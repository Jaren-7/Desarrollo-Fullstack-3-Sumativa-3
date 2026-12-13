package com.sumativa1.usuarios.repository.interfaces;

import com.sumativa1.usuarios.model.UsuarioModel;

import java.util.List;

public interface IUsuarioRepository {

    List<UsuarioModel> getAll();

    UsuarioModel getById(int idusuario);

    UsuarioModel getByUsername(String username);

    UsuarioModel getByEmail(String email);

    int validationUser(UsuarioModel usuario);

    int existeEmailEnOtroUsuario(String email, int idusuario);

    int create(UsuarioModel usuario);

    int update(UsuarioModel usuario);

    int updatePassword(int idusuario, String passwordHash);

    int delete(int idusuario);
}
