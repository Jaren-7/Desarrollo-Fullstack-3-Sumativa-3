package com.fullstack3.biblioteca.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.fullstack3.biblioteca.dto.request.PrestamoRequestDTO;
import com.fullstack3.biblioteca.dto.response.MensajeResponseDTO;
import com.fullstack3.biblioteca.dto.response.PrestamoResponseDTO;
import com.fullstack3.biblioteca.service.interfaces.IPrestamoService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/prestamos")
public class PrestamoController {

    private final IPrestamoService _service;

    public PrestamoController(IPrestamoService service) {
        _service = service;
    }

    @GetMapping
    public ResponseEntity<List<PrestamoResponseDTO>> Prestamos(@RequestParam(required = false) String estado) {
        return ResponseEntity.ok(_service.obtenerPrestamos(estado));
    }

    @GetMapping("/mios")
    public ResponseEntity<List<PrestamoResponseDTO>> MisPrestamos(Authentication authentication) {
        return ResponseEntity.ok(_service.obtenerPrestamosDeUsuario(authentication.getName()));
    }

    @GetMapping("/prestamo")
    public ResponseEntity<PrestamoResponseDTO> PrestamoDetalle(@RequestParam int id, Authentication authentication) {
        return ResponseEntity.ok(_service.obtenerPrestamo(id, authentication.getName(), esPersonal(authentication)));
    }

    @PostMapping("/crear")
    public ResponseEntity<PrestamoResponseDTO> SolicitarPrestamo(@Valid @RequestBody PrestamoRequestDTO.Create request,
                                                                 Authentication authentication) {
        PrestamoResponseDTO prestamo = _service.solicitarPrestamo(request, authentication.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(prestamo);
    }

    @PutMapping("/devolver")
    public ResponseEntity<MensajeResponseDTO> DevolverPrestamo(@RequestParam int id) {
        return ResponseEntity.ok(_service.devolverPrestamo(id));
    }

    @DeleteMapping("/eliminar")
    public ResponseEntity<Void> EliminarPrestamo(@RequestParam int id) {
        _service.eliminarPrestamo(id);
        return ResponseEntity.noContent().build();
    }

    private boolean esPersonal(Authentication authentication) {
        return authentication.getAuthorities().stream()
            .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN") || a.getAuthority().equals("ROLE_BIBLIOTECARIO"));
    }
}
