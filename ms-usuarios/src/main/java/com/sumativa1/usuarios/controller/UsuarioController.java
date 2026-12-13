package com.sumativa1.usuarios.controller;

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

import com.sumativa1.usuarios.dto.request.UsuarioRequestDTO;
import com.sumativa1.usuarios.dto.response.MensajeResponseDTO;
import com.sumativa1.usuarios.dto.response.RecuperacionResponseDTO;
import com.sumativa1.usuarios.dto.response.UsuarioResponseDTO;
import com.sumativa1.usuarios.exception.ForbiddenException;
import com.sumativa1.usuarios.service.interfaces.IUsuarioService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/usuarios")
public class UsuarioController {

    private final IUsuarioService _service;

    public UsuarioController(IUsuarioService service) {
        _service = service;
    }

    @PostMapping("/login")
    public ResponseEntity<UsuarioResponseDTO> Login(@Valid @RequestBody UsuarioRequestDTO.Login request) {
        return ResponseEntity.ok(_service.login(request));
    }

    @PostMapping("/registro")
    public ResponseEntity<UsuarioResponseDTO> RegistrarUsuario(@Valid @RequestBody UsuarioRequestDTO.Registro request) {
        UsuarioResponseDTO nuevoUsuario = _service.registrarUsuario(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(nuevoUsuario);
    }

    @PostMapping("/recuperar")
    public ResponseEntity<RecuperacionResponseDTO> VerificarEmailRecuperacion(@Valid @RequestBody UsuarioRequestDTO.Recuperar request) {
        return ResponseEntity.ok(_service.verificarEmailRecuperacion(request));
    }

    @PutMapping("/recuperar/restablecer")
    public ResponseEntity<MensajeResponseDTO> RestablecerPassword(@Valid @RequestBody UsuarioRequestDTO.Restablecer request) {
        return ResponseEntity.ok(_service.restablecerPassword(request));
    }

    @GetMapping("/perfil")
    public ResponseEntity<UsuarioResponseDTO> MiPerfil(Authentication authentication) {
        return ResponseEntity.ok(_service.buscarUsuario(authentication.getName()));
    }

    @PutMapping("/perfil")
    public ResponseEntity<UsuarioResponseDTO> ActualizarPerfil(Authentication authentication,@Valid @RequestBody UsuarioRequestDTO.Perfil request) {
        return ResponseEntity.ok(_service.actualizarPerfil(authentication.getName(), request));
    }

    @GetMapping("/consultar")
    public ResponseEntity<UsuarioResponseDTO> BuscarUsuario(@RequestParam String username, Authentication authentication) {

        if (!esAdmin(authentication) && !authentication.getName().equalsIgnoreCase(username)) {
            throw new ForbiddenException("Solo puede consultar su propio usuario");
        }

        return ResponseEntity.ok(_service.buscarUsuario(username));
    }

    @GetMapping
    public ResponseEntity<List<UsuarioResponseDTO>> Usuarios() {
        return ResponseEntity.ok(_service.listarUsuarios());
    }

    @PostMapping("/crear")
    public ResponseEntity<UsuarioResponseDTO> CrearUsuario(@Valid @RequestBody UsuarioRequestDTO.Create request) {
        UsuarioResponseDTO nuevoUsuario = _service.crearUsuario(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(nuevoUsuario);
    }

    @PutMapping("/actualizar")
    public ResponseEntity<MensajeResponseDTO> ActualizarUsuario(@Valid @RequestBody UsuarioRequestDTO.Update request) {
        return ResponseEntity.ok(_service.actualizarUsuario(request));
    }

    @DeleteMapping("/eliminar")
    public ResponseEntity<Void> EliminarUsuario(@RequestParam int id, Authentication authentication) {
        _service.eliminarUsuario(id, authentication.getName());
        return ResponseEntity.noContent().build();
    }

    private boolean esAdmin(Authentication authentication) {
        return authentication.getAuthorities().stream()
            .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
    }
}
