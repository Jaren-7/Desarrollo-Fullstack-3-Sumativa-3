package com.fullstack3.biblioteca.strategy.impl;

import java.util.Comparator;

import org.springframework.stereotype.Component;

import com.fullstack3.biblioteca.model.LibroModel;
import com.fullstack3.biblioteca.strategy.IOrdenLibroStrategy;

@Component
public class OrdenPorAutor implements IOrdenLibroStrategy {

    @Override
    public String getNombre() {
        return "autor";
    }

    @Override
    public Comparator<LibroModel> getComparador() {
        return Comparator.comparing(LibroModel::getAutor, String.CASE_INSENSITIVE_ORDER)
            .thenComparing(LibroModel::getTitulo, String.CASE_INSENSITIVE_ORDER);
    }
}
