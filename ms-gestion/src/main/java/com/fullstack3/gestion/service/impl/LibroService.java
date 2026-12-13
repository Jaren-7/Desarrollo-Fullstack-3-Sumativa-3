package com.fullstack3.gestion.service.impl;

import java.time.Year;
import java.util.List;

import org.springframework.stereotype.Service;

import com.fullstack3.gestion.dto.request.LibroRequestDTO;
import com.fullstack3.gestion.dto.response.LibroResponseDTO;
import com.fullstack3.gestion.dto.response.MensajeResponseDTO;
import com.fullstack3.gestion.exception.BadRequestException;
import com.fullstack3.gestion.exception.ResourceNotFoundException;
import com.fullstack3.gestion.mapper.LibroMapper;
import com.fullstack3.gestion.model.LibroModel;
import com.fullstack3.gestion.repository.interfaces.ILibroRepository;
import com.fullstack3.gestion.service.interfaces.ILibroService;

@Service
public class LibroService implements ILibroService {

    // Deben coincidir con los generos que expone ms-biblioteca en /biblioteca/generos
    private static final List<String> GENEROS = List.of(
        "Novela", "Fantasía", "Ciencia Ficción", "Misterio", "Historia", "Poesía", "Infantil"
    );

    private final ILibroRepository _repo;
    private final LibroMapper _mapper;

    public LibroService(ILibroRepository repo, LibroMapper mapper) {
        _repo = repo;
        _mapper = mapper;
    }

    @Override
    public LibroResponseDTO crearLibro(LibroRequestDTO.Create request) {

        validarPublicacion(request.getPublicacion());

        LibroModel libro = _mapper.toEntityCreate(request);
        libro.setGenero(normalizarGenero(request.getGenero()));

        int id = _repo.create(libro);
        return _mapper.toResponse(buscarOFallar(id));
    }

    @Override
    public MensajeResponseDTO actualizarLibro(LibroRequestDTO.Update request) {

        LibroModel libro = _mapper.toEntityUpdate(request);
        buscarOFallar(libro.getIdlibro());

        validarPublicacion(request.getPublicacion());
        libro.setGenero(normalizarGenero(request.getGenero()));

        int prestados = _repo.contarPrestamosActivos(libro.getIdlibro());
        if (libro.getEjemplares() < prestados) {
            throw new BadRequestException("El libro tiene " + prestados
                + " ejemplares prestados; no puede quedar con menos ejemplares");
        }

        _repo.update(libro);

        return new MensajeResponseDTO("Libro actualizado con éxito");
    }

    @Override
    public void eliminarLibro(int id) {

        buscarOFallar(id);

        if (_repo.contarPrestamosActivos(id) > 0) {
            throw new BadRequestException("No se puede eliminar un libro con préstamos activos");
        }

        _repo.delete(id);
    }

    private LibroModel buscarOFallar(int id) {
        LibroModel libro = _repo.getById(id);

        if (libro == null) {
            throw new ResourceNotFoundException("Libro no encontrado con ID: " + id);
        }

        return libro;
    }

    private String normalizarGenero(String genero) {
        return GENEROS.stream()
            .filter(g -> g.equalsIgnoreCase(genero.trim()))
            .findFirst()
            .orElseThrow(() -> new BadRequestException(
                "Género no válido: " + genero + ". Géneros disponibles: " + GENEROS));
    }

    private void validarPublicacion(int publicacion) {
        if (publicacion > Year.now().getValue()) {
            throw new BadRequestException("El año de publicación no puede ser posterior al año actual");
        }
    }
}
