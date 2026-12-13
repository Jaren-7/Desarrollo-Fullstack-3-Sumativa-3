package ${package}.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import ${package}.dto.response.ErrorResponseDTO;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ErrorResponseDTO> handleNotFound(ResourceNotFoundException ex) {
        return construir(HttpStatus.NOT_FOUND, "Recurso no encontrado", ex.getMessage());
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponseDTO> handleValidacion(MethodArgumentNotValidException ex) {
        String detalle = ex.getBindingResult().getAllErrors().get(0).getDefaultMessage();
        return construir(HttpStatus.BAD_REQUEST, "Error de validación", detalle);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponseDTO> handleGeneral(Exception ex) {
        return construir(HttpStatus.INTERNAL_SERVER_ERROR, "Error interno del servidor", "Ocurrió un error inesperado");
    }

    private ResponseEntity<ErrorResponseDTO> construir(HttpStatus status, String mensaje, String detalle) {
        ErrorResponseDTO error = ErrorResponseDTO.builder()
            .status(status.value())
            .mensaje(mensaje)
            .detalle(detalle)
            .build();

        return ResponseEntity.status(status).body(error);
    }
}
