package com.fullstack3.gestion.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import com.fullstack3.gestion.dto.request.LibroRequestDTO;
import com.fullstack3.gestion.dto.response.LibroResponseDTO;
import com.fullstack3.gestion.model.LibroModel;

@Mapper(componentModel = "spring")
public interface LibroMapper {

    @Mapping(target = "idlibro", ignore = true)
    @Mapping(target = "disponibles", ignore = true)
    LibroModel toEntityCreate(LibroRequestDTO.Create request);

    @Mapping(target = "disponibles", ignore = true)
    LibroModel toEntityUpdate(LibroRequestDTO.Update request);

    LibroResponseDTO toResponse(LibroModel libro);
}
