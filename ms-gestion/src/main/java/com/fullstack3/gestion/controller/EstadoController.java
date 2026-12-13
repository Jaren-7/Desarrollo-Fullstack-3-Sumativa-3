package com.fullstack3.gestion.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class EstadoController {

    @GetMapping("/estado")
    public ResponseEntity<String> Estado() {
        return ResponseEntity.ok("Microservicio en funcionamiento");
    }
}
