package com.sumativa1.usuarios.security;

import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import com.sumativa1.usuarios.model.UsuarioModel;
import com.sumativa1.usuarios.repository.interfaces.IUsuarioRepository;

@Service
public class UsuarioDetailsService implements UserDetailsService {

    private final IUsuarioRepository _repo;

    public UsuarioDetailsService(IUsuarioRepository repo) {
        _repo = repo;
    }

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {

        UsuarioModel usuario = _repo.getByUsername(username);

        if (usuario == null) {
            throw new UsernameNotFoundException("Usuario no encontrado");
        }

        return User.withUsername(usuario.getUsername())
            .password(usuario.getPassword_hash())
            .roles(usuario.getRol())
            .disabled(usuario.getActivo() == null || usuario.getActivo() != 1)
            .build();
    }
}
