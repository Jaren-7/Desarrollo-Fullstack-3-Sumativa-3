package com.fullstack3.biblioteca.strategy.impl;

import java.util.Comparator;

import org.springframework.stereotype.Component;

import com.fullstack3.biblioteca.model.LibroModel;
import com.fullstack3.biblioteca.strategy.IOrdenLibroStrategy;

@Component
public class OrdenPorRecientes implements IOrdenLibroStrategy {

    @Override
    public String getNombre() {
        return "recientes";
    }

    @Override
    public Comparator<LibroModel> getComparador() {
        return Comparator.comparingInt(LibroModel::getPublicacion).reversed();
    }
}
