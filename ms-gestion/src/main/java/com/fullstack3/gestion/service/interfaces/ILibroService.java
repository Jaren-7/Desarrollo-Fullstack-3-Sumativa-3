package com.fullstack3.gestion.service.interfaces;

import com.fullstack3.gestion.dto.request.LibroRequestDTO;
import com.fullstack3.gestion.dto.response.LibroResponseDTO;
import com.fullstack3.gestion.dto.response.MensajeResponseDTO;

public interface ILibroService {

    LibroResponseDTO crearLibro(LibroRequestDTO.Create request);

    MensajeResponseDTO actualizarLibro(LibroRequestDTO.Update request);

    void eliminarLibro(int id);
}
