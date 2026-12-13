package com.fullstack3.biblioteca.repository.impl;

import org.springframework.stereotype.Repository;
import com.fullstack3.biblioteca.repository.interfaces.ILibroRepository;
import com.fullstack3.biblioteca.model.LibroModel;
import org.jdbi.v3.core.Jdbi;

import java.util.List;

@Repository
public class LibroRepository implements ILibroRepository {

    private static final String SELECT_LIBRO = """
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
        """;

    private final Jdbi _jdbi;

    public LibroRepository(Jdbi jdbi) {
        _jdbi = jdbi;
    }

    @Override
    public List<LibroModel> getAllLibros() {
        return buscar(null, null);
    }

    @Override
    public List<LibroModel> buscar(String texto, String genero) {

        return _jdbi.withHandle(handle ->
            handle.createQuery(SELECT_LIBRO + """
                WHERE (:texto IS NULL
                       OR UPPER(l.titulo) LIKE '%' || UPPER(:texto) || '%'
                       OR UPPER(l.autor) LIKE '%' || UPPER(:texto) || '%')
                AND (:genero IS NULL OR UPPER(l.genero) = UPPER(:genero))
                ORDER BY l.idlibro
            """)
            .bind("texto", texto)
            .bind("genero", genero)
            .mapToBean(LibroModel.class)
            .list()
        );
    }

    @Override
    public LibroModel getById(int id) {
        return _jdbi.withHandle(handle ->
            handle.createQuery(SELECT_LIBRO + """
                WHERE l.idlibro = :id
            """)
            .bind("id", id)
            .mapToBean(LibroModel.class)
            .findOne()
            .orElse(null)
        );
    }
}
