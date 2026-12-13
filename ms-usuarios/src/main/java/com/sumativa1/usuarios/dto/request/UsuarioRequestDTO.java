package com.sumativa1.usuarios.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

public class UsuarioRequestDTO {

    public static final String REGEX_PASSWORD = "^(?=.*[A-Z])(?=.*\\d).{8,20}$";
    public static final String MSG_PASSWORD =
        "La contraseña debe tener entre 8 y 20 caracteres, al menos una mayúscula y un número";

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class Create {
        @NotBlank(message = "El usuario es obligatorio")
        @Size(min = 4, max = 20, message = "El usuario debe tener entre 4 y 20 caracteres")
        private String username;

        @NotBlank(message = "La contraseña es obligatoria")
        @Pattern(regexp = REGEX_PASSWORD, message = MSG_PASSWORD)
        private String password;

        @NotBlank(message = "El nombre es obligatorio")
        @Size(max = 100, message = "El nombre no puede superar 100 caracteres")
        private String nombre;

        @NotBlank(message = "El email es obligatorio")
        @Email(message = "El email no tiene un formato válido")
        @Size(max = 100, message = "El email no puede superar 100 caracteres")
        private String email;

        @NotBlank(message = "El rol es obligatorio")
        private String rol;

        @NotNull(message = "El estado activo es obligatorio")
        @Min(value = 0, message = "Activo debe ser 0 o 1")
        @Max(value = 1, message = "Activo debe ser 0 o 1")
        private Integer activo;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class Registro {
        @NotBlank(message = "El usuario es obligatorio")
        @Size(min = 4, max = 20, message = "El usuario debe tener entre 4 y 20 caracteres")
        private String username;

        @NotBlank(message = "La contraseña es obligatoria")
        @Pattern(regexp = REGEX_PASSWORD, message = MSG_PASSWORD)
        private String password;

        @NotBlank(message = "El nombre es obligatorio")
        @Size(max = 100, message = "El nombre no puede superar 100 caracteres")
        private String nombre;

        @NotBlank(message = "El email es obligatorio")
        @Email(message = "El email no tiene un formato válido")
        @Size(max = 100, message = "El email no puede superar 100 caracteres")
        private String email;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class Update {
        @NotNull(message = "Para actualizar un usuario debe indicar obligatoriamente un ID")
        private Integer idusuario;

        @NotBlank(message = "El nombre es obligatorio")
        @Size(max = 100, message = "El nombre no puede superar 100 caracteres")
        private String nombre;

        @NotBlank(message = "El email es obligatorio")
        @Email(message = "El email no tiene un formato válido")
        @Size(max = 100, message = "El email no puede superar 100 caracteres")
        private String email;

        @NotBlank(message = "El rol es obligatorio")
        private String rol;

        @NotNull(message = "El estado activo es obligatorio")
        @Min(value = 0, message = "Activo debe ser 0 o 1")
        @Max(value = 1, message = "Activo debe ser 0 o 1")
        private Integer activo;

        @Pattern(regexp = REGEX_PASSWORD, message = MSG_PASSWORD)
        private String password;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class Perfil {
        @NotBlank(message = "El nombre es obligatorio")
        @Size(max = 100, message = "El nombre no puede superar 100 caracteres")
        private String nombre;

        @NotBlank(message = "El email es obligatorio")
        @Email(message = "El email no tiene un formato válido")
        @Size(max = 100, message = "El email no puede superar 100 caracteres")
        private String email;

        private String passwordActual;

        @Pattern(regexp = REGEX_PASSWORD, message = MSG_PASSWORD)
        private String nuevaPassword;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class Login {
        @NotBlank(message = "El usuario es obligatorio")
        private String username;

        @NotBlank(message = "La contraseña es obligatoria")
        private String password;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class Recuperar {
        @NotBlank(message = "El email es obligatorio")
        @Email(message = "El email no tiene un formato válido")
        private String email;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class Restablecer {
        @NotBlank(message = "El email es obligatorio")
        @Email(message = "El email no tiene un formato válido")
        private String email;

        @NotBlank(message = "La nueva contraseña es obligatoria")
        @Pattern(regexp = REGEX_PASSWORD, message = MSG_PASSWORD)
        private String nuevaPassword;
    }
}
