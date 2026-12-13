package com.fullstack3.biblioteca.service.interfaces;

import com.fullstack3.biblioteca.dto.response.LibroResponseDTO;
import java.util.List;

public interface ILibroService {

    List<LibroResponseDTO> obtenerLibros();

    List<LibroResponseDTO> buscarLibros(String texto, String genero, String orden);

    List<String> obtenerGeneros();

    List<String> obtenerOrdenes();

    LibroResponseDTO obtenerLibroPorId(int id);
}
