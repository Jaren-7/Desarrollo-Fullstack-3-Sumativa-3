package com.fullstack3.gestion.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import com.fullstack3.gestion.config.SecurityConfig;
import com.fullstack3.gestion.dto.request.LibroRequestDTO;
import com.fullstack3.gestion.dto.response.LibroResponseDTO;
import com.fullstack3.gestion.security.JsonAccessDeniedHandler;
import com.fullstack3.gestion.security.JsonAuthenticationEntryPoint;
import com.fullstack3.gestion.security.UsuariosAuthenticationProvider;
import com.fullstack3.gestion.service.interfaces.ILibroService;

// Comprueba que la API rechaza las operaciones de gestion segun el rol, sin depender del frontend
@WebMvcTest(GestionLibroController.class)
@Import({ SecurityConfig.class, JsonAuthenticationEntryPoint.class, JsonAccessDeniedHandler.class })
class GestionLibroControllerTest {

    private static final String LIBRO_JSON = """
        {"titulo":"Rayuela","autor":"Julio Cortázar","publicacion":1963,"genero":"Novela","ejemplares":2}
        """;

    @Autowired
    private MockMvc mvc;

    @MockitoBean
    private ILibroService service;

    @MockitoBean
    private UsuariosAuthenticationProvider usuariosProvider;

    @Test
    void sinCredencialesResponde401() throws Exception {
        mvc.perform(post("/gestion/libro/crear").contentType(MediaType.APPLICATION_JSON).content(LIBRO_JSON))
            .andExpect(status().isUnauthorized());

        verify(service, never()).crearLibro(any());
    }

    @Test
    void lectorNoPuedeCrearLibros() throws Exception {
        mvc.perform(post("/gestion/libro/crear").with(user("lector1").roles("LECTOR"))
                .contentType(MediaType.APPLICATION_JSON).content(LIBRO_JSON))
            .andExpect(status().isForbidden())
            .andExpect(jsonPath("$.mensaje").value("Acceso denegado"));

        verify(service, never()).crearLibro(any());
    }

    @Test
    void lectorNoPuedeEliminarLibros() throws Exception {
        mvc.perform(delete("/gestion/libro/eliminar").param("id", "1").with(user("lector1").roles("LECTOR")))
            .andExpect(status().isForbidden());

        verify(service, never()).eliminarLibro(1);
    }

    @Test
    void bibliotecarioPuedeCrearLibros() throws Exception {
        when(service.crearLibro(any(LibroRequestDTO.Create.class)))
            .thenReturn(LibroResponseDTO.builder().idlibro(20).titulo("Rayuela").build());

        mvc.perform(post("/gestion/libro/crear").with(user("bibliotecario").roles("BIBLIOTECARIO"))
                .contentType(MediaType.APPLICATION_JSON).content(LIBRO_JSON))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.idlibro").value(20));
    }

    @Test
    void adminPuedeEliminarLibros() throws Exception {
        mvc.perform(delete("/gestion/libro/eliminar").param("id", "5").with(user("admin").roles("ADMIN")))
            .andExpect(status().isNoContent());

        verify(service).eliminarLibro(5);
    }

    @Test
    void datosInvalidosResponde400() throws Exception {
        mvc.perform(post("/gestion/libro/crear").with(user("admin").roles("ADMIN"))
                .contentType(MediaType.APPLICATION_JSON).content("{\"titulo\":\"\"}"))
            .andExpect(status().isBadRequest());

        verify(service, never()).crearLibro(any());
    }
}
