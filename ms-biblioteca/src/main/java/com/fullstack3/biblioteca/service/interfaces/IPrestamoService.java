package com.fullstack3.biblioteca.service.interfaces;

import java.util.List;

import com.fullstack3.biblioteca.dto.request.PrestamoRequestDTO;
import com.fullstack3.biblioteca.dto.response.MensajeResponseDTO;
import com.fullstack3.biblioteca.dto.response.PrestamoResponseDTO;

public interface IPrestamoService {

    List<PrestamoResponseDTO> obtenerPrestamos(String estado);

    List<PrestamoResponseDTO> obtenerPrestamosDeUsuario(String username);

    PrestamoResponseDTO obtenerPrestamo(int id, String username, boolean esPersonal);

    PrestamoResponseDTO solicitarPrestamo(PrestamoRequestDTO.Create request, String username);

    MensajeResponseDTO devolverPrestamo(int id);

    void eliminarPrestamo(int id);
}
