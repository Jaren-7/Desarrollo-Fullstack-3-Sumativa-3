package com.fullstack3.biblioteca.service.impl;

import java.util.List;
import java.util.Set;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.fullstack3.biblioteca.dto.request.PrestamoRequestDTO;
import com.fullstack3.biblioteca.dto.response.MensajeResponseDTO;
import com.fullstack3.biblioteca.dto.response.PrestamoResponseDTO;
import com.fullstack3.biblioteca.exception.BadRequestException;
import com.fullstack3.biblioteca.exception.ForbiddenException;
import com.fullstack3.biblioteca.exception.ResourceNotFoundException;
import com.fullstack3.biblioteca.mapper.PrestamoMapper;
import com.fullstack3.biblioteca.model.PrestamoModel;
import com.fullstack3.biblioteca.repository.interfaces.ILibroRepository;
import com.fullstack3.biblioteca.repository.interfaces.IPrestamoRepository;
import com.fullstack3.biblioteca.service.interfaces.IPrestamoService;

@Service
public class PrestamoService implements IPrestamoService {

    private static final Set<String> ESTADOS = Set.of("ACTIVO", "DEVUELTO");

    private final IPrestamoRepository _repo;
    private final ILibroRepository _libros;
    private final PrestamoMapper _mapper;
    private final int _diasPlazo;
    private final int _maximoActivos;

    public PrestamoService(IPrestamoRepository repo, ILibroRepository libros, PrestamoMapper mapper,
                           @Value("${app.prestamos.dias-plazo:14}") int diasPlazo,
                           @Value("${app.prestamos.maximo-activos-por-lector:3}") int maximoActivos) {
        _repo = repo;
        _libros = libros;
        _mapper = mapper;
        _diasPlazo = diasPlazo;
        _maximoActivos = maximoActivos;
    }

    @Override
    public List<PrestamoResponseDTO> obtenerPrestamos(String estado) {

        String filtro = null;

        if (estado != null && !estado.isBlank()) {
            filtro = estado.trim().toUpperCase();
            if (!ESTADOS.contains(filtro)) {
                throw new BadRequestException("Estado no válido: " + estado + ". Estados: " + ESTADOS);
            }
        }

        return _mapper.toResponseList(_repo.getAll(filtro));
    }

    @Override
    public List<PrestamoResponseDTO> obtenerPrestamosDeUsuario(String username) {
        return _mapper.toResponseList(_repo.getByUsername(username));
    }

    @Override
    public PrestamoResponseDTO obtenerPrestamo(int id, String username, boolean esPersonal) {

        PrestamoModel prestamo = buscarOFallar(id);

        if (!esPersonal && !prestamo.getUsername().equalsIgnoreCase(username)) {
            throw new ForbiddenException("Solo puede consultar sus propios préstamos");
        }

        return _mapper.toResponse(prestamo);
    }

    @Override
    public PrestamoResponseDTO solicitarPrestamo(PrestamoRequestDTO.Create request, String username) {

        int idlibro = request.getIdlibro();

        if (_libros.getById(idlibro) == null) {
            throw new ResourceNotFoundException("Libro no encontrado con ID: " + idlibro);
        }

        if (_repo.contarVencidosPorUsuario(username) > 0) {
            throw new BadRequestException("Tiene préstamos vencidos. Debe devolverlos antes de solicitar uno nuevo");
        }

        if (_repo.contarActivosPorUsuario(username) >= _maximoActivos) {
            throw new BadRequestException("Alcanzó el máximo de " + _maximoActivos + " préstamos activos");
        }

        if (_repo.tieneActivoDelLibro(username, idlibro)) {
            throw new BadRequestException("Ya tiene un préstamo activo de este libro");
        }

        Integer idprestamo = _repo.crearSiHayDisponibilidad(idlibro, username, _diasPlazo);

        if (idprestamo == null) {
            throw new BadRequestException("No hay ejemplares disponibles de este libro");
        }

        return _mapper.toResponse(_repo.getById(idprestamo));
    }

    @Override
    public MensajeResponseDTO devolverPrestamo(int id) {

        PrestamoModel prestamo = buscarOFallar(id);

        if (!"ACTIVO".equals(prestamo.getEstado())) {
            throw new BadRequestException("El préstamo ya se encuentra " + prestamo.getEstado());
        }

        _repo.devolver(id);

        return new MensajeResponseDTO("Préstamo " + id + " devuelto con éxito");
    }

    @Override
    public void eliminarPrestamo(int id) {

        int rows = _repo.delete(id);

        if (rows == 0) {
            throw new ResourceNotFoundException("Préstamo no encontrado con ID: " + id);
        }
    }

    private PrestamoModel buscarOFallar(int id) {

        PrestamoModel prestamo = _repo.getById(id);

        if (prestamo == null) {
            throw new ResourceNotFoundException("Préstamo no encontrado con ID: " + id);
        }

        return prestamo;
    }
}
