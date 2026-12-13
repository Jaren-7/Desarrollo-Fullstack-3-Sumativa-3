import { AbstractControl, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';

export const MENSAJE_PASSWORD =
  'La contraseña debe tener entre 8 y 20 caracteres, al menos una mayúscula y un número';

export const VALIDADORES_PASSWORD = [
  Validators.minLength(8),
  Validators.maxLength(20),
  Validators.pattern(/^(?=.*[A-Z])(?=.*\d).*$/),
];

export function passwordsIgualesValidator(campo: string, confirmacion: string): ValidatorFn {
  return (grupo: AbstractControl): ValidationErrors | null => {
    const valor = grupo.get(campo)?.value;
    const confirmar = grupo.get(confirmacion)?.value;
    if (!confirmar) {
      return null;
    }
    return valor === confirmar ? null : { passwordsDistintas: true };
  };
}
