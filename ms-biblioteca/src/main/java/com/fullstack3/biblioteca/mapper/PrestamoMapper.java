package com.fullstack3.biblioteca.mapper;

import java.time.LocalDate;
import java.util.List;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import com.fullstack3.biblioteca.dto.response.PrestamoResponseDTO;
import com.fullstack3.biblioteca.model.PrestamoModel;

@Mapper(componentModel = "spring")
public interface PrestamoMapper {

    @Mapping(target = "vencido", expression = "java(esVencido(prestamo))")
    PrestamoResponseDTO toResponse(PrestamoModel prestamo);

    List<PrestamoResponseDTO> toResponseList(List<PrestamoModel> prestamos);

    default boolean esVencido(PrestamoModel prestamo) {
        return "ACTIVO".equals(prestamo.getEstado())
            && prestamo.getFecha_limite() != null
            && prestamo.getFecha_limite().toLocalDate().isBefore(LocalDate.now());
    }
}
