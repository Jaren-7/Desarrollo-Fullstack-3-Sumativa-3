package com.fullstack3.gestion.repository.interfaces;

import com.fullstack3.gestion.model.LibroModel;

public interface ILibroRepository {

    LibroModel getById(int id);

    int create(LibroModel libro);

    int update(LibroModel libro);

    void delete(int id);

    int contarPrestamosActivos(int idlibro);
}
