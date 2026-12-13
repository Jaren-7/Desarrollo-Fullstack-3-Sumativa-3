package com.fullstack3.biblioteca.model;

import java.time.LocalDateTime;

import lombok.Data;

@Data
public class PrestamoModel {

    private int idprestamo;
    private int idlibro;
    private String titulo;
    private String autor;
    private String username;
    private LocalDateTime fecha_prestamo;
    private LocalDateTime fecha_limite;
    private LocalDateTime fecha_devolucion;
    private String estado;

}
