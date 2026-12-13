package com.fullstack3.gestion.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.fullstack3.gestion.dto.request.LibroRequestDTO;
import com.fullstack3.gestion.dto.response.LibroResponseDTO;
import com.fullstack3.gestion.dto.response.MensajeResponseDTO;
import com.fullstack3.gestion.service.interfaces.ILibroService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/gestion/libro")
public class GestionLibroController {

    private final ILibroService _service;

    public GestionLibroController(ILibroService service) {
        _service = service;
    }

    @PostMapping("/crear")
    public ResponseEntity<LibroResponseDTO> CrearLibro(@Valid @RequestBody LibroRequestDTO.Create request) {
        LibroResponseDTO nuevoLibro = _service.crearLibro(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(nuevoLibro);
    }

    @PutMapping("/actualizar")
    public ResponseEntity<MensajeResponseDTO> ActualizarLibro(@Valid @RequestBody LibroRequestDTO.Update request) {
        return ResponseEntity.ok(_service.actualizarLibro(request));
    }

    @DeleteMapping("/eliminar")
    public ResponseEntity<Void> EliminarLibro(@RequestParam int id) {
        _service.eliminarLibro(id);
        return ResponseEntity.noContent().build();
    }
}
