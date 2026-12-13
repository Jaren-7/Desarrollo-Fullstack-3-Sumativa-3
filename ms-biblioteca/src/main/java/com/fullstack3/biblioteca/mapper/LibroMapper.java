package com.fullstack3.biblioteca.mapper;

import org.mapstruct.Mapper;

import com.fullstack3.biblioteca.dto.response.LibroResponseDTO;
import com.fullstack3.biblioteca.model.LibroModel;
import java.util.List;

@Mapper(componentModel = "spring")
public interface LibroMapper {

    List<LibroResponseDTO> toResponseList(List<LibroModel> libros);

    LibroResponseDTO toResponse(LibroModel libro);

}
