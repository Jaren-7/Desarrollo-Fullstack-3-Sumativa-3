package com.fullstack3.biblioteca.dto.response;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PrestamoResponseDTO {
    private int idprestamo;
    private int idlibro;
    private String titulo;
    private String autor;
    private String username;
    private LocalDateTime fecha_prestamo;
    private LocalDateTime fecha_limite;
    private LocalDateTime fecha_devolucion;
    private String estado;
    private boolean vencido;
}
