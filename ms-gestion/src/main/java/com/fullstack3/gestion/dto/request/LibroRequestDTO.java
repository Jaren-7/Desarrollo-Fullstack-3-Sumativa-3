package com.fullstack3.gestion.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

public class LibroRequestDTO {

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class Create {

        @NotBlank(message = "El título no puede estar vacío")
        @Size(max = 150, message = "El título no puede superar 150 caracteres")
        private String titulo;

        @NotBlank(message = "El autor no puede estar vacío")
        @Size(max = 100, message = "El autor no puede superar 100 caracteres")
        private String autor;

        @NotNull(message = "El año de publicación no puede estar vacío")
        @Min(value = 1000, message = "El año de publicación no es válido")
        @Max(value = 9999, message = "El año de publicación no es válido")
        private Integer publicacion;

        @NotBlank(message = "El género no puede estar vacío")
        private String genero;

        @NotNull(message = "La cantidad de ejemplares no puede estar vacía")
        @Min(value = 1, message = "Debe existir al menos 1 ejemplar")
        private Integer ejemplares;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class Update {

        @NotNull(message = "Para actualizar un libro debe indicar obligatoriamente un ID")
        private Integer idlibro;

        @NotBlank(message = "El título no puede estar vacío")
        @Size(max = 150, message = "El título no puede superar 150 caracteres")
        private String titulo;

        @NotBlank(message = "El autor no puede estar vacío")
        @Size(max = 100, message = "El autor no puede superar 100 caracteres")
        private String autor;

        @NotNull(message = "El año de publicación no puede estar vacío")
        @Min(value = 1000, message = "El año de publicación no es válido")
        @Max(value = 9999, message = "El año de publicación no es válido")
        private Integer publicacion;

        @NotBlank(message = "El género no puede estar vacío")
        private String genero;

        @NotNull(message = "La cantidad de ejemplares no puede estar vacía")
        @Min(value = 1, message = "Debe existir al menos 1 ejemplar")
        private Integer ejemplares;
    }
}
