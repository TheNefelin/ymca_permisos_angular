import { isValidRut } from './rut-validator';

describe('isValidRut', () => {
  it('acepta RUT con dígito verificador correcto', () => {
    expect(isValidRut('12345678-5')).toBe(true);
    expect(isValidRut('11111111-1')).toBe(true);
    expect(isValidRut('22222222-2')).toBe(true);
  });

  it('normaliza puntos y mayúsculas', () => {
    expect(isValidRut('12.345.678-5')).toBe(true);
    expect(isValidRut('11.111.111-k')).toBe(false);
  });

  it('rechaza un dígito verificador incorrecto', () => {
    expect(isValidRut('12345678-9')).toBe(false);
    expect(isValidRut('11111111-2')).toBe(false);
  });

  it('rechaza RUT mal formados', () => {
    expect(isValidRut('')).toBe(false);
    expect(isValidRut('12345678')).toBe(false);
    expect(isValidRut('123456789')).toBe(false);
    expect(isValidRut('123456789-1')).toBe(false);
    expect(isValidRut('abcdefgh-1')).toBe(false);
  });
});
