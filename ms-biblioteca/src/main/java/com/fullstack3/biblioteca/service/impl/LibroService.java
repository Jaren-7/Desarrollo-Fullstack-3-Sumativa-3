package com.fullstack3.biblioteca.service.impl;

import org.springframework.stereotype.Service;

import com.fullstack3.biblioteca.dto.response.LibroResponseDTO;
import com.fullstack3.biblioteca.model.LibroModel;
import com.fullstack3.biblioteca.repository.interfaces.ILibroRepository;
import com.fullstack3.biblioteca.service.interfaces.ILibroService;
import com.fullstack3.biblioteca.strategy.IOrdenLibroStrategy;
import com.fullstack3.biblioteca.mapper.LibroMapper;
import com.fullstack3.biblioteca.exception.BadRequestException;
import com.fullstack3.biblioteca.exception.ResourceNotFoundException;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class LibroService implements ILibroService {

    private static final List<String> GENEROS = List.of(
        "Novela", "Fantasía", "Ciencia Ficción", "Misterio", "Historia", "Poesía", "Infantil"
    );

    private static final String ORDEN_POR_DEFECTO = "titulo";

    private final ILibroRepository _repo;
    private final LibroMapper _mapper;
    private final Map<String, IOrdenLibroStrategy> _ordenes = new LinkedHashMap<>();

    public LibroService(ILibroRepository repo, LibroMapper mapper,
                        List<IOrdenLibroStrategy> estrategias) {
        _repo = repo;
        _mapper = mapper;
        estrategias.forEach(e -> _ordenes.put(e.getNombre(), e));
    }

    @Override
    public List<LibroResponseDTO> obtenerLibros() {
        List<LibroModel> libros = _repo.getAllLibros();
        return _mapper.toResponseList(libros);
    }

    @Override
    public List<LibroResponseDTO> buscarLibros(String texto, String genero, String orden) {

        String textoBusqueda = (texto == null || texto.isBlank()) ? null : texto.trim();
        String generoBusqueda = (genero == null || genero.isBlank()) ? null : normalizarGenero(genero);

        IOrdenLibroStrategy estrategia = _ordenes.get(
            (orden == null || orden.isBlank()) ? ORDEN_POR_DEFECTO : orden.trim().toLowerCase()
        );

        if (estrategia == null) {
            throw new BadRequestException("Orden no válido: " + orden + ". Opciones: " + _ordenes.keySet());
        }

        List<LibroModel> libros = new ArrayList<>(_repo.buscar(textoBusqueda, generoBusqueda));
        libros.sort(estrategia.getComparador());

        return _mapper.toResponseList(libros);
    }

    @Override
    public List<String> obtenerGeneros() {
        return GENEROS;
    }

    @Override
    public List<String> obtenerOrdenes() {
        return new ArrayList<>(_ordenes.keySet());
    }

    @Override
    public LibroResponseDTO obtenerLibroPorId(int id) {
        LibroModel libro = _repo.getById(id);

        if (libro == null) {
            throw new ResourceNotFoundException("Libro no encontrado con ID: " + id);
        }

        return _mapper.toResponse(libro);
    }

    private String normalizarGenero(String genero) {
        return GENEROS.stream()
            .filter(g -> g.equalsIgnoreCase(genero.trim()))
            .findFirst()
            .orElseThrow(() -> new BadRequestException(
                "Género no válido: " + genero + ". Géneros disponibles: " + GENEROS));
    }
}
