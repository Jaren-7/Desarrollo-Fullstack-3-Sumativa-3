import { FormControl, FormGroup, Validators } from '@angular/forms';
import { VALIDADORES_PASSWORD, passwordsIgualesValidator } from './password-validator';

describe('Validaciones de contraseña', () => {
  const control = (valor: string) => new FormControl(valor, [Validators.required, ...VALIDADORES_PASSWORD]);

  it.each([
    ['Ab1', 'minlength'],
    ['Abcdefgh1234567890123', 'maxlength'],
    ['abcdefg1', 'pattern'],
    ['Abcdefgh', 'pattern'],
    ['', 'required'],
  ])('rechaza "%s" por %s', (valor, error) => {
    expect(control(valor).hasError(error)).toBe(true);
  });

  it('acepta una contraseña que cumple todas las reglas', () => {
    expect(control('Biblio2026').valid).toBe(true);
  });

  it('compara la contraseña con su confirmación', () => {
    const grupo = new FormGroup(
      { password: new FormControl('Clave123'), confirmar: new FormControl('') },
      { validators: passwordsIgualesValidator('password', 'confirmar') },
    );

    expect(grupo.hasError('passwordsDistintas')).toBe(false);

    grupo.controls.confirmar.setValue('Otra1234');
    expect(grupo.hasError('passwordsDistintas')).toBe(true);

    grupo.controls.confirmar.setValue('Clave123');
    expect(grupo.hasError('passwordsDistintas')).toBe(false);
  });
});
