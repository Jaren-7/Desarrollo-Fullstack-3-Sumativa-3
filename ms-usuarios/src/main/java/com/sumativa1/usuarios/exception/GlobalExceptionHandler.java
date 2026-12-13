package com.sumativa1.usuarios.exception;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

import com.sumativa1.usuarios.dto.response.ErrorResponseDTO;

@RestControllerAdvice
public class GlobalExceptionHandler {

	private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

	@ExceptionHandler(UserAlreadyExistsException.class)
	public ResponseEntity<ErrorResponseDTO> handleUserAlreadyExists(UserAlreadyExistsException ex) {
		return construir(HttpStatus.CONFLICT, "El usuario ya existe", ex.getMessage());
	}

	@ExceptionHandler(ResourceNotFoundException.class)
	public ResponseEntity<ErrorResponseDTO> handleNotFound(ResourceNotFoundException ex) {
		return construir(HttpStatus.NOT_FOUND, "Recurso no encontrado", ex.getMessage());
	}

	@ExceptionHandler(BadRequestException.class)
	public ResponseEntity<ErrorResponseDTO> handleBadRequest(BadRequestException ex) {
		return construir(HttpStatus.BAD_REQUEST, "Error de validación", ex.getMessage());
	}

	@ExceptionHandler(UnauthorizedException.class)
	public ResponseEntity<ErrorResponseDTO> handleUnauthorized(UnauthorizedException ex) {
		return construir(HttpStatus.UNAUTHORIZED, "No autorizado", ex.getMessage());
	}

	@ExceptionHandler(ForbiddenException.class)
	public ResponseEntity<ErrorResponseDTO> handleForbidden(ForbiddenException ex) {
		return construir(HttpStatus.FORBIDDEN, "Acceso denegado", ex.getMessage());
	}

	@ExceptionHandler(MethodArgumentNotValidException.class)
	public ResponseEntity<ErrorResponseDTO> handleValidationErrors(MethodArgumentNotValidException ex) {
		String primerError = ex.getBindingResult().getAllErrors().get(0).getDefaultMessage();
		return construir(HttpStatus.BAD_REQUEST, "Error de validación en los datos enviados", primerError);
	}

	@ExceptionHandler(HttpMessageNotReadableException.class)
	public ResponseEntity<ErrorResponseDTO> handleJsonInvalido(HttpMessageNotReadableException ex) {
		return construir(HttpStatus.BAD_REQUEST, "Error de validación", "El cuerpo de la petición no es un JSON válido");
	}

	@ExceptionHandler({ MissingServletRequestParameterException.class, MethodArgumentTypeMismatchException.class })
	public ResponseEntity<ErrorResponseDTO> handleParametros(Exception ex) {
		return construir(HttpStatus.BAD_REQUEST, "Error de validación", "Parámetro faltante o con formato incorrecto");
	}

	@ExceptionHandler(Exception.class)
	public ResponseEntity<ErrorResponseDTO> handleGeneralError(Exception ex) {

		log.error("Error no controlado", ex);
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
