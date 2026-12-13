package com.fullstack3.gestion.repository.impl;

import org.jdbi.v3.core.Handle;
import org.jdbi.v3.core.Jdbi;
import org.springframework.stereotype.Repository;

import com.fullstack3.gestion.model.LibroModel;
import com.fullstack3.gestion.repository.interfaces.ILibroRepository;

@Repository
public class LibroRepository implements ILibroRepository {

    private final Jdbi _jdbi;

    public LibroRepository(Jdbi jdbi) {
        _jdbi = jdbi;
    }

    @Override
    public LibroModel getById(int id) {
        return _jdbi.withHandle(handle ->
            handle.createQuery("""
                SELECT
                l.idlibro
                , l.titulo
                , l.autor
                , l.publicacion
                , l.genero
                , l.ejemplares
                , l.ejemplares - (
                    SELECT COUNT(*) FROM prestamo p
                    WHERE p.idlibro = l.idlibro AND p.estado = 'ACTIVO'
                  ) AS disponibles
                FROM libros l
                WHERE l.idlibro = :id
            """)
            .bind("id", id)
            .mapToBean(LibroModel.class)
            .findOne()
            .orElse(null)
        );
    }

    @Override
    public int create(LibroModel libro) {
        return _jdbi.withHandle(handle ->
            handle.createUpdate("""
                INSERT INTO libros (titulo, autor, publicacion, genero, ejemplares)
                VALUES (:titulo, :autor, :publicacion, :genero, :ejemplares)
            """)
            .bind("titulo", libro.getTitulo())
            .bind("autor", libro.getAutor())
            .bind("publicacion", libro.getPublicacion())
            .bind("genero", libro.getGenero())
            .bind("ejemplares", libro.getEjemplares())
            .executeAndReturnGeneratedKeys("idlibro")
            .mapTo(int.class)
            .one()
        );
    }

    @Override
    public int update(LibroModel libro) {
        return _jdbi.withHandle(handle ->
            handle.createUpdate("""
                UPDATE libros
                SET titulo = :titulo,
                    autor = :autor,
                    publicacion = :publicacion,
                    genero = :genero,
                    ejemplares = :ejemplares
                WHERE idlibro = :idlibro
            """)
            .bind("titulo", libro.getTitulo())
            .bind("autor", libro.getAutor())
            .bind("publicacion", libro.getPublicacion())
            .bind("genero", libro.getGenero())
            .bind("ejemplares", libro.getEjemplares())
            .bind("idlibro", libro.getIdlibro())
            .execute()
        );
    }

    @Override
    public void delete(int id) {
        // Se borra el historial de prestamos del libro antes del libro por la FK
        _jdbi.useTransaction((Handle handle) -> {
            handle.createUpdate("DELETE FROM prestamo WHERE idlibro = :id")
                .bind("id", id)
                .execute();

            handle.createUpdate("DELETE FROM libros WHERE idlibro = :id")
                .bind("id", id)
                .execute();
        });
    }

    @Override
    public int contarPrestamosActivos(int idlibro) {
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
}
