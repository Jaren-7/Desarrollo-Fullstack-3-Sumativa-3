package com.sumativa1.usuarios.repository.impl;

import org.springframework.stereotype.Repository;
import org.jdbi.v3.core.Jdbi;
import com.sumativa1.usuarios.repository.interfaces.IUsuarioRepository;
import com.sumativa1.usuarios.model.UsuarioModel;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public class UsuarioRepository implements IUsuarioRepository {

    private final Jdbi _jdbi;

    public UsuarioRepository(Jdbi jdbi) {
        _jdbi = jdbi;
    }

    @Override
    public List<UsuarioModel> getAll() {
        return _jdbi.withHandle(handle ->
            handle.createQuery("""
                SELECT
                idusuario
                , username
                , nombre
                , email
                , rol
                , activo
                , fecha_creacion
                FROM usuario
                ORDER BY idusuario
            """)
                .mapToBean(UsuarioModel.class)
                .list()
        );
    }

    @Override
    public UsuarioModel getById(int idusuario) {
        return _jdbi.withHandle(handle ->
            handle.createQuery("""
                SELECT
                idusuario
                , username
                , password_hash
                , nombre
                , email
                , rol
                , activo
                , fecha_creacion
                FROM usuario WHERE idusuario = :idusuario
            """)
                .bind("idusuario", idusuario)
                .mapToBean(UsuarioModel.class)
                .findOne()
                .orElse(null)
        );
    }

    @Override
    public UsuarioModel getByUsername(String username) {
        return _jdbi.withHandle(handle ->
            handle.createQuery("""
                SELECT
                idusuario
                , username
                , password_hash
                , nombre
                , email
                , rol
                , activo
                , fecha_creacion
                FROM usuario WHERE UPPER(username) = UPPER(:username)
            """)
                .bind("username", username)
                .mapToBean(UsuarioModel.class)
                .findOne()
                .orElse(null)
        );
    }

    @Override
    public UsuarioModel getByEmail(String email) {
        return _jdbi.withHandle(handle ->
            handle.createQuery("""
                SELECT
                idusuario
                , username
                , password_hash
                , nombre
                , email
                , rol
                , activo
                , fecha_creacion
                FROM usuario WHERE UPPER(email) = UPPER(:email)
            """)
                .bind("email", email)
                .mapToBean(UsuarioModel.class)
                .findOne()
                .orElse(null)
        );
    }

    @Override
    public int validationUser(UsuarioModel usuario) {

        return _jdbi.withHandle(handle ->
            handle.createQuery("""
                SELECT
                COUNT(*)
                FROM usuario
                WHERE UPPER(username) = UPPER(:username) OR UPPER(email) = UPPER(:email)
            """)
                .bind("username", usuario.getUsername())
                .bind("email", usuario.getEmail())
                .mapTo(Integer.class)
                .one()
        );
    }

    @Override
    public int existeEmailEnOtroUsuario(String email, int idusuario) {
        return _jdbi.withHandle(handle ->
            handle.createQuery("""
                SELECT
                COUNT(*)
                FROM usuario
                WHERE UPPER(email) = UPPER(:email) AND idusuario <> :idusuario
            """)
                .bind("email", email)
                .bind("idusuario", idusuario)
                .mapTo(Integer.class)
                .one()
        );
    }

    @Override
    public int create(UsuarioModel usuario) {

        LocalDateTime now = LocalDateTime.now();
        usuario.setFecha_creacion(now);

        return _jdbi.withHandle(handle ->
            handle.createUpdate("""
                INSERT INTO usuario (username, password_hash, nombre, email, rol, activo, fecha_creacion)
                VALUES (:username, :password_hash, :nombre, :email, :rol, :activo, :fecha_creacion)
            """)
                .bind("username", usuario.getUsername())
                .bind("password_hash", usuario.getPassword_hash())
                .bind("nombre", usuario.getNombre())
                .bind("email", usuario.getEmail())
                .bind("rol", usuario.getRol())
                .bind("activo", usuario.getActivo())
                .bind("fecha_creacion", usuario.getFecha_creacion())
                .executeAndReturnGeneratedKeys("idusuario")
                .mapTo(int.class)
                .one()
        );
    }

    @Override
    public int update(UsuarioModel usuario) {
        return _jdbi.withHandle(handle ->
            handle.createUpdate("""
                UPDATE usuario
                SET nombre = :nombre,
                    email = :email,
                    rol = :rol,
                    activo = :activo
                WHERE idusuario = :idusuario
            """)
                .bind("nombre", usuario.getNombre())
                .bind("email", usuario.getEmail())
                .bind("rol", usuario.getRol())
                .bind("activo", usuario.getActivo())
                .bind("idusuario", usuario.getIdusuario())
                .execute()
        );
    }

    @Override
    public int updatePassword(int idusuario, String passwordHash) {
        return _jdbi.withHandle(handle ->
            handle.createUpdate("""
                UPDATE usuario
                SET password_hash = :password_hash
                WHERE idusuario = :idusuario
            """)
                .bind("password_hash", passwordHash)
                .bind("idusuario", idusuario)
                .execute()
        );
    }

    @Override
    public int delete(int idusuario) {
        return _jdbi.withHandle(handle ->
            handle.createUpdate("""
                DELETE FROM usuario
                WHERE idusuario = :idusuario
            """)
                .bind("idusuario", idusuario)
                .execute()
        );
    }

}
