package com.sumativa1.usuarios.mapper;

import com.sumativa1.usuarios.dto.response.UsuarioResponseDTO;
import com.sumativa1.usuarios.dto.request.UsuarioRequestDTO;
import com.sumativa1.usuarios.model.UsuarioModel;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

@Mapper(componentModel = "spring")
public interface UsuarioMapper {

    UsuarioResponseDTO toResponse(UsuarioModel usuario);

    List<UsuarioResponseDTO> toResponseList(List<UsuarioModel> usuarios);

    @Mapping(source = "password", target = "password_hash")
    @Mapping(target = "idusuario", ignore = true)
    @Mapping(target = "fecha_creacion", ignore = true)
    UsuarioModel toEntityCreate(UsuarioRequestDTO.Create usuario);

    @Mapping(source = "password", target = "password_hash")
    @Mapping(target = "idusuario", ignore = true)
    @Mapping(target = "rol", ignore = true)
    @Mapping(target = "activo", ignore = true)
    @Mapping(target = "fecha_creacion", ignore = true)
    UsuarioModel toEntityRegistro(UsuarioRequestDTO.Registro usuario);
}
