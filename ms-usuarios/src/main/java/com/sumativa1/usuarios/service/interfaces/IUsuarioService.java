package com.sumativa1.usuarios.service.interfaces;

import com.sumativa1.usuarios.dto.response.MensajeResponseDTO;
import com.sumativa1.usuarios.dto.response.RecuperacionResponseDTO;
import com.sumativa1.usuarios.dto.response.UsuarioResponseDTO;
import com.sumativa1.usuarios.dto.request.UsuarioRequestDTO;

import java.util.List;

public interface IUsuarioService {

    List<UsuarioResponseDTO> listarUsuarios();

    UsuarioResponseDTO buscarUsuario(String username);

    UsuarioResponseDTO crearUsuario(UsuarioRequestDTO.Create usuario);

    UsuarioResponseDTO registrarUsuario(UsuarioRequestDTO.Registro usuario);

    UsuarioResponseDTO login(UsuarioRequestDTO.Login request);

    MensajeResponseDTO actualizarUsuario(UsuarioRequestDTO.Update request);

    UsuarioResponseDTO actualizarPerfil(String username, UsuarioRequestDTO.Perfil request);

    void eliminarUsuario(int idusuario, String usernameSolicitante);

    RecuperacionResponseDTO verificarEmailRecuperacion(UsuarioRequestDTO.Recuperar request);

    MensajeResponseDTO restablecerPassword(UsuarioRequestDTO.Restablecer request);
}
