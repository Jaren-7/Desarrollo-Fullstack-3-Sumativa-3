package com.fullstack3.biblioteca.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.fullstack3.biblioteca.dto.response.LibroResponseDTO;
import com.fullstack3.biblioteca.service.interfaces.ILibroService;

// Consulta del catalogo. La creacion, edicion y eliminacion de libros esta en ms-gestion
@RestController
@RequestMapping ("/biblioteca")
public class BibliotecaController {

    private final ILibroService _service;

    public BibliotecaController(ILibroService service) {
        _service = service;
    }

    @GetMapping
    public ResponseEntity<List<LibroResponseDTO>> Libros(@RequestParam(required = false) String texto,
                                                         @RequestParam(required = false) String genero,
                                                         @RequestParam(required = false) String orden) {
        List<LibroResponseDTO> libros = _service.buscarLibros(texto, genero, orden);
        return ResponseEntity.ok(libros);
    }

    @GetMapping("/generos")
    public ResponseEntity<List<String>> Generos() {
        return ResponseEntity.ok(_service.obtenerGeneros());
    }

    @GetMapping("/ordenes")
    public ResponseEntity<List<String>> Ordenes() {
        return ResponseEntity.ok(_service.obtenerOrdenes());
    }

    @GetMapping("/libro")
    public ResponseEntity<LibroResponseDTO> BuscarLibroPorId(@RequestParam int id) {
        LibroResponseDTO libro = _service.obtenerLibroPorId(id);
        return ResponseEntity.ok(libro);
    }
}
