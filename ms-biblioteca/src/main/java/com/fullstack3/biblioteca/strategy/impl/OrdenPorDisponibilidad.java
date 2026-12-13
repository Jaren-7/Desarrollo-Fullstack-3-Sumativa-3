package com.fullstack3.biblioteca.strategy.impl;

import java.util.Comparator;

import org.springframework.stereotype.Component;

import com.fullstack3.biblioteca.model.LibroModel;
import com.fullstack3.biblioteca.strategy.IOrdenLibroStrategy;

@Component
public class OrdenPorDisponibilidad implements IOrdenLibroStrategy {

    @Override
    public String getNombre() {
        return "disponibles";
    }

    @Override
    public Comparator<LibroModel> getComparador() {
        return Comparator.comparingInt(LibroModel::getDisponibles).reversed()
            .thenComparing(LibroModel::getTitulo, String.CASE_INSENSITIVE_ORDER);
    }
}
