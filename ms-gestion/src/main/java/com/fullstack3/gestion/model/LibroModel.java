package com.fullstack3.gestion.model;

import lombok.Data;

@Data
public class LibroModel {

    private int idlibro;
    private String titulo;
    private String autor;
    private int publicacion;
    private String genero;
    private int ejemplares;
    private int disponibles;

}
