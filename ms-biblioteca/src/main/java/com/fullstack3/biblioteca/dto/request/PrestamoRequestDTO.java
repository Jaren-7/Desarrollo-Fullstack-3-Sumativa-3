package com.fullstack3.biblioteca.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

public class PrestamoRequestDTO {

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class Create {

        @NotNull(message = "Debe indicar el libro a solicitar")
        @Min(value = 1, message = "El ID del libro no es válido")
        private Integer idlibro;
    }
}
