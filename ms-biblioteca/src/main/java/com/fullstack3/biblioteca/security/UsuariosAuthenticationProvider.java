package com.fullstack3.biblioteca.security;

import java.time.Duration;
import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.AuthenticationServiceException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;

import com.fullstack3.biblioteca.dto.response.UsuarioAutenticadoDTO;

@Component
public class UsuariosAuthenticationProvider implements AuthenticationProvider {

    private final RestClient _restClient;

    public UsuariosAuthenticationProvider(@Value("${usuarios.api.url}") String usuariosUrl) {

        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofSeconds(3));
        factory.setReadTimeout(Duration.ofSeconds(5));

        _restClient = RestClient.builder()
            .baseUrl(usuariosUrl)
            .requestFactory(factory)
            .build();
    }

    private record LoginRequest(String username, String password) {}

    @Override
    public Authentication authenticate(Authentication authentication) throws AuthenticationException {

        String username = authentication.getName();
        String password = String.valueOf(authentication.getCredentials());

        try {
            UsuarioAutenticadoDTO usuario = _restClient.post()
                .uri("/usuarios/login")
                .contentType(MediaType.APPLICATION_JSON)
                .body(new LoginRequest(username, password))
                .retrieve()
                .body(UsuarioAutenticadoDTO.class);

            if (usuario == null || usuario.getRol() == null) {
                throw new BadCredentialsException("Credenciales inválidas");
            }

            return UsernamePasswordAuthenticationToken.authenticated(
                usuario.getUsername(),
                null,
                List.of(new SimpleGrantedAuthority("ROLE_" + usuario.getRol().toUpperCase()))
            );

        } catch (HttpClientErrorException ex) {

            throw new BadCredentialsException("Credenciales inválidas");

        } catch (ResourceAccessException | HttpServerErrorException ex) {

            throw new AuthenticationServiceException("ms-usuarios no disponible", ex);
        }
    }

    @Override
    public boolean supports(Class<?> authentication) {
        return UsernamePasswordAuthenticationToken.class.isAssignableFrom(authentication);
    }
}
