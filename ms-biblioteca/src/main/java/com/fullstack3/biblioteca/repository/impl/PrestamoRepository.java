package com.fullstack3.biblioteca.repository.impl;

import java.util.List;

import org.jdbi.v3.core.Handle;
import org.jdbi.v3.core.Jdbi;
import org.springframework.stereotype.Repository;

import com.fullstack3.biblioteca.model.PrestamoModel;
import com.fullstack3.biblioteca.repository.interfaces.IPrestamoRepository;

@Repository
public class PrestamoRepository implements IPrestamoRepository {

    private static final String SELECT_PRESTAMO = """
        SELECT
        p.idprestamo
        , p.idlibro
        , l.titulo
        , l.autor
        , p.username
        , p.fecha_prestamo
        , p.fecha_limite
        , p.fecha_devolucion
        , p.estado
        FROM prestamo p
        INNER JOIN libros l ON l.idlibro = p.idlibro
        """;

    private final Jdbi _jdbi;

    public PrestamoRepository(Jdbi jdbi) {
        _jdbi = jdbi;
    }

    @Override
    public List<PrestamoModel> getAll(String estado) {
        return _jdbi.withHandle(handle ->
            handle.createQuery(SELECT_PRESTAMO + """
                WHERE (:estado IS NULL OR p.estado = :estado)
                ORDER BY p.idprestamo DESC
            """)
            .bind("estado", estado)
            .mapToBean(PrestamoModel.class)
            .list()
        );
    }

    @Override
    public List<PrestamoModel> getByUsername(String username) {
        return _jdbi.withHandle(handle ->
            handle.createQuery(SELECT_PRESTAMO + """
                WHERE UPPER(p.username) = UPPER(:username)
                ORDER BY p.idprestamo DESC
            """)
            .bind("username", username)
            .mapToBean(PrestamoModel.class)
            .list()
        );
    }

    @Override
    public PrestamoModel getById(int id) {
        return _jdbi.withHandle(handle ->
            handle.createQuery(SELECT_PRESTAMO + """
                WHERE p.idprestamo = :id
            """)
            .bind("id", id)
            .mapToBean(PrestamoModel.class)
            .findOne()
            .orElse(null)
        );
    }

    @Override
    public int contarActivosPorUsuario(String username) {
        return _jdbi.withHandle(handle ->
            handle.createQuery("""
                SELECT COUNT(*) FROM prestamo
                WHERE UPPER(username) = UPPER(:username) AND estado = 'ACTIVO'
            """)
            .bind("username", username)
            .mapTo(Integer.class)
            .one()
        );
    }

    @Override
    public int contarVencidosPorUsuario(String username) {
        return _jdbi.withHandle(handle ->
            handle.createQuery("""
                SELECT COUNT(*) FROM prestamo
                WHERE UPPER(username) = UPPER(:username)
                AND estado = 'ACTIVO'
                AND fecha_limite < TRUNC(SYSDATE)
            """)
            .bind("username", username)
            .mapTo(Integer.class)
            .one()
        );
    }

    @Override
    public int contarActivosPorLibro(int idlibro) {
        return _jdbi.withHandle(handle ->
            handle.createQuery("""
                SELECT COUNT(*) FROM prestamo
                WHERE idlibro = :idlibro AND estado = 'ACTIVO'
            """)
            .bind("idlibro", idlibro)
            .mapTo(Integer.class)
            .one()
        );
    }

    @Override
    public boolean tieneActivoDelLibro(String username, int idlibro) {
        return _jdbi.withHandle(handle ->
            handle.createQuery("""
                SELECT COUNT(*) FROM prestamo
                WHERE UPPER(username) = UPPER(:username)
                AND idlibro = :idlibro
                AND estado = 'ACTIVO'
            """)
            .bind("username", username)
            .bind("idlibro", idlibro)
            .mapTo(Integer.class)
            .one() > 0
        );
    }

    @Override
    public Integer crearSiHayDisponibilidad(int idlibro, String username, int diasPlazo) {

        return _jdbi.inTransaction((Handle handle) -> {

            Integer ejemplares = handle.createQuery("""
                    SELECT ejemplares FROM libros
                    WHERE idlibro = :idlibro
                    FOR UPDATE
                """)
                .bind("idlibro", idlibro)
                .mapTo(Integer.class)
                .findOne()
                .orElse(null);

            if (ejemplares == null) {
                return null;
            }

            int activos = handle.createQuery("""
                    SELECT COUNT(*) FROM prestamo
                    WHERE idlibro = :idlibro AND estado = 'ACTIVO'
                """)
                .bind("idlibro", idlibro)
                .mapTo(Integer.class)
                .one();

            if (activos >= ejemplares) {
                return null;
            }

            return handle.createUpdate("""
                    INSERT INTO prestamo (idlibro, username, fecha_prestamo, fecha_limite, estado)
                    VALUES (:idlibro, :username, SYSTIMESTAMP, TRUNC(SYSDATE) + :dias, 'ACTIVO')
                """)
                .bind("idlibro", idlibro)
                .bind("username", username)
                .bind("dias", diasPlazo)
                .executeAndReturnGeneratedKeys("idprestamo")
                .mapTo(Integer.class)
                .one();
        });
    }

    @Override
    public int devolver(int id) {
        return _jdbi.withHandle(handle ->
            handle.createUpdate("""
                UPDATE prestamo
                SET estado = 'DEVUELTO',
                    fecha_devolucion = SYSTIMESTAMP
                WHERE idprestamo = :id AND estado = 'ACTIVO'
            """)
            .bind("id", id)
            .execute()
        );
    }

    @Override
    public int delete(int id) {
        return _jdbi.withHandle(handle ->
            handle.createUpdate("""
                DELETE FROM prestamo
                WHERE idprestamo = :id
            """)
            .bind("id", id)
            .execute()
        );
    }
}
