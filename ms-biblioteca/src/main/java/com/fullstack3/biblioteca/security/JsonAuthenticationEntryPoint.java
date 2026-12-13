package com.fullstack3.biblioteca.security;

import java.io.IOException;
import java.time.LocalDateTime;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.AuthenticationServiceException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.stereotype.Component;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class JsonAuthenticationEntryPoint implements AuthenticationEntryPoint {

    @Override
    public void commence(HttpServletRequest request, HttpServletResponse response,
                         AuthenticationException authException) throws IOException {

        boolean servicioCaido = authException instanceof AuthenticationServiceException;

        HttpStatus status = servicioCaido ? HttpStatus.SERVICE_UNAVAILABLE : HttpStatus.UNAUTHORIZED;
        String mensaje = servicioCaido ? "Servicio no disponible" : "No autorizado";
        String detalle = servicioCaido
            ? "No fue posible validar las credenciales con el microservicio de usuarios"
            : "Debe autenticarse con usuario y contraseña válidos (HTTP Basic)";

        response.setStatus(status.value());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding("UTF-8");
        response.getWriter().write("""
            {"timestamp":"%s","status":%d,"mensaje":"%s","detalle":"%s"}
            """.formatted(LocalDateTime.now(), status.value(), mensaje, detalle).trim());
    }
}
