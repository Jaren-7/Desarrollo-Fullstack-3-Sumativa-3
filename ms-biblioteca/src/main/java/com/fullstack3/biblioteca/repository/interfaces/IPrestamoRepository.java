package com.fullstack3.biblioteca.repository.interfaces;

import java.util.List;

import com.fullstack3.biblioteca.model.PrestamoModel;

public interface IPrestamoRepository {

    List<PrestamoModel> getAll(String estado);

    List<PrestamoModel> getByUsername(String username);

    PrestamoModel getById(int id);

    int contarActivosPorUsuario(String username);

    int contarVencidosPorUsuario(String username);

    int contarActivosPorLibro(int idlibro);

    boolean tieneActivoDelLibro(String username, int idlibro);

    Integer crearSiHayDisponibilidad(int idlibro, String username, int diasPlazo);

    int devolver(int id);

    int delete(int id);
}
