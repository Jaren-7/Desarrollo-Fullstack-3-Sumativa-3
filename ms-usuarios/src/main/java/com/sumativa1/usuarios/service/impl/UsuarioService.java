package com.sumativa1.usuarios.service.impl;

import org.springframework.stereotype.Service;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.sumativa1.usuarios.service.interfaces.IUsuarioService;
import com.sumativa1.usuarios.dto.response.MensajeResponseDTO;
import com.sumativa1.usuarios.dto.response.RecuperacionResponseDTO;
import com.sumativa1.usuarios.dto.response.UsuarioResponseDTO;
import com.sumativa1.usuarios.dto.request.UsuarioRequestDTO;
import com.sumativa1.usuarios.repository.interfaces.IUsuarioRepository;
import com.sumativa1.usuarios.model.UsuarioModel;
import com.sumativa1.usuarios.mapper.UsuarioMapper;
import com.sumativa1.usuarios.exception.BadRequestException;
import com.sumativa1.usuarios.exception.ResourceNotFoundException;
import com.sumativa1.usuarios.exception.UnauthorizedException;
import com.sumativa1.usuarios.exception.UserAlreadyExistsException;

import java.util.List;
import java.util.Set;

@Service
public class UsuarioService implements IUsuarioService {

    private static final Set<String> ROLES_PERMITIDOS =
        Set.of("ADMIN", "BIBLIOTECARIO", "LECTOR");

    private static final String ROL_REGISTRO_PUBLICO = "LECTOR";

    private final PasswordEncoder _passwordEncoder;
    private final IUsuarioRepository _repo;
    private final UsuarioMapper _mapper;
    public UsuarioService(IUsuarioRepository repo, UsuarioMapper mapper, PasswordEncoder passwordEncoder) {
        _repo = repo;
        _mapper = mapper;
        _passwordEncoder = passwordEncoder;
    }

    @Override
    public List<UsuarioResponseDTO> listarUsuarios() {
        return _mapper.toResponseList(_repo.getAll());
    }

    @Override
    public UsuarioResponseDTO buscarUsuario(String username) {

        UsuarioModel usuario = _repo.getByUsername(username);

        if (usuario == null) {
            throw new ResourceNotFoundException("Usuario " + username + " no encontrado");
        }

        return _mapper.toResponse(usuario);
    }

    @Override
    public UsuarioResponseDTO crearUsuario(UsuarioRequestDTO.Create usuario) {

        String rol = validarRol(usuario.getRol());

        UsuarioModel usuarioModel = _mapper.toEntityCreate(usuario);
        usuarioModel.setRol(rol);

        return guardarNuevoUsuario(usuarioModel);
    }

    @Override
    public UsuarioResponseDTO registrarUsuario(UsuarioRequestDTO.Registro usuario) {

        UsuarioModel usuarioModel = _mapper.toEntityRegistro(usuario);

        usuarioModel.setRol(ROL_REGISTRO_PUBLICO);
        usuarioModel.setActivo(1);

        return guardarNuevoUsuario(usuarioModel);
    }

    @Override
    public UsuarioResponseDTO login(UsuarioRequestDTO.Login request) {

        UsuarioModel usuario = _repo.getByUsername(request.getUsername());

        if (usuario == null || !_passwordEncoder.matches(request.getPassword(), usuario.getPassword_hash())) {
            throw new UnauthorizedException("Usuario o contraseña incorrectos");
        }

        if (usuario.getActivo() == null || usuario.getActivo() != 1) {
            throw new UnauthorizedException("La cuenta se encuentra desactivada");
        }

        return _mapper.toResponse(usuario);
    }

    @Override
    public MensajeResponseDTO actualizarUsuario(UsuarioRequestDTO.Update request) {

        UsuarioModel usuario = _repo.getById(request.getIdusuario());

        if (usuario == null) {
            throw new ResourceNotFoundException("Usuario no encontrado con ID: " + request.getIdusuario());
        }

        if (_repo.existeEmailEnOtroUsuario(request.getEmail(), usuario.getIdusuario()) > 0) {
            throw new UserAlreadyExistsException("El email ya está registrado por otro usuario");
        }

        usuario.setNombre(request.getNombre());
        usuario.setEmail(request.getEmail());
        usuario.setRol(validarRol(request.getRol()));
        usuario.setActivo(request.getActivo());

        _repo.update(usuario);

        if (request.getPassword() != null) {
            _repo.updatePassword(usuario.getIdusuario(), _passwordEncoder.encode(request.getPassword()));
        }

        return new MensajeResponseDTO("Usuario actualizado con éxito");
    }

    @Override
    public UsuarioResponseDTO actualizarPerfil(String username, UsuarioRequestDTO.Perfil request) {

        UsuarioModel usuario = _repo.getByUsername(username);

        if (usuario == null) {
            throw new ResourceNotFoundException("Usuario " + username + " no encontrado");
        }

        if (_repo.existeEmailEnOtroUsuario(request.getEmail(), usuario.getIdusuario()) > 0) {
            throw new UserAlreadyExistsException("El email ya está registrado por otro usuario");
        }

        usuario.setNombre(request.getNombre());
        usuario.setEmail(request.getEmail());
        _repo.update(usuario);

        if (request.getNuevaPassword() != null) {

            if (request.getPasswordActual() == null
                || !_passwordEncoder.matches(request.getPasswordActual(), usuario.getPassword_hash())) {
                throw new BadRequestException("La contraseña actual es incorrecta");
            }

            if (_passwordEncoder.matches(request.getNuevaPassword(), usuario.getPassword_hash())) {
                throw new BadRequestException("La nueva contraseña debe ser distinta a la actual");
            }

            _repo.updatePassword(usuario.getIdusuario(), _passwordEncoder.encode(request.getNuevaPassword()));
        }

        return _mapper.toResponse(_repo.getById(usuario.getIdusuario()));
    }

    @Override
    public void eliminarUsuario(int idusuario, String usernameSolicitante) {

        UsuarioModel usuario = _repo.getById(idusuario);

        if (usuario == null) {
            throw new ResourceNotFoundException("Usuario no encontrado con ID: " + idusuario);
        }

        if (usuario.getUsername().equalsIgnoreCase(usernameSolicitante)) {
            throw new BadRequestException("Un administrador no puede eliminar su propia cuenta");
        }

        _repo.delete(idusuario);
    }

    @Override
    public RecuperacionResponseDTO verificarEmailRecuperacion(UsuarioRequestDTO.Recuperar request) {

        UsuarioModel usuario = buscarCuentaActivaPorEmail(request.getEmail());

        return new RecuperacionResponseDTO(
            "Email verificado. Ingrese su nueva contraseña para recuperar la cuenta",
            usuario.getUsername()
        );
    }

    @Override
    public MensajeResponseDTO restablecerPassword(UsuarioRequestDTO.Restablecer request) {

        UsuarioModel usuario = buscarCuentaActivaPorEmail(request.getEmail());

        if (_passwordEncoder.matches(request.getNuevaPassword(), usuario.getPassword_hash())) {
            throw new BadRequestException("La nueva contraseña debe ser distinta a la actual");
        }

        _repo.updatePassword(usuario.getIdusuario(), _passwordEncoder.encode(request.getNuevaPassword()));

        return new MensajeResponseDTO("Contraseña restablecida con éxito. Ya puede iniciar sesión");
    }

    private UsuarioResponseDTO guardarNuevoUsuario(UsuarioModel usuarioModel) {

        if (_repo.validationUser(usuarioModel) > 0) {
            throw new UserAlreadyExistsException("El usuario ya existe con el mismo username o email");
        }

        String hashedPassword = _passwordEncoder.encode(usuarioModel.getPassword_hash());
        usuarioModel.setPassword_hash(hashedPassword);

        int id = _repo.create(usuarioModel);
        return _mapper.toResponse(_repo.getById(id));
    }

    private UsuarioModel buscarCuentaActivaPorEmail(String email) {

        UsuarioModel usuario = _repo.getByEmail(email);

        if (usuario == null) {
            throw new ResourceNotFoundException("No existe una cuenta asociada al email " + email);
        }

        if (usuario.getActivo() == null || usuario.getActivo() != 1) {
            throw new BadRequestException("La cuenta asociada a este email se encuentra desactivada");
        }

        return usuario;
    }

    private String validarRol(String rol) {

        String rolNormalizado = rol == null ? "" : rol.trim().toUpperCase();

        if (!ROLES_PERMITIDOS.contains(rolNormalizado)) {
            throw new BadRequestException("Rol no permitido: " + rol + ". Roles válidos: " + ROLES_PERMITIDOS);
        }

        return rolNormalizado;
    }
}
