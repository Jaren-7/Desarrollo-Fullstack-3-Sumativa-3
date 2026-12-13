package com.fullstack3.biblioteca.strategy;

import java.util.Comparator;

import com.fullstack3.biblioteca.model.LibroModel;

public interface IOrdenLibroStrategy {

    String getNombre();

    Comparator<LibroModel> getComparador();
}
