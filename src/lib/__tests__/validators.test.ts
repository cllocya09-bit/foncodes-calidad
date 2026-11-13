import { describe, expect, it } from 'vitest';
import { sanitizeInput, validateDni, validateDniOrRuc, validateEmail, validatePhone, validateRuc } from '../validators';

describe('validateDni', () => {
  it.each(['45812903', ' 45812903 ', '00000000'])('acepta %j', (v) => expect(validateDni(v).valid).toBe(true));
  it.each(['', '1234567', '123456789', '4581A903', '4581 903'])('rechaza %j', (v) => {
    const r = validateDni(v);
    expect(r.valid).toBe(false);
    expect(r.message).toBeTruthy();
  });
});

describe('validateRuc', () => {
  it('acepta un RUC con dígito verificador correcto', () => expect(validateRuc('20100070970').valid).toBe(true));
  it('rechaza dígito verificador incorrecto', () => expect(validateRuc('20100070971').valid).toBe(false));
  it('rechaza prefijo inexistente', () => expect(validateRuc('30100070970').valid).toBe(false));
  it('rechaza longitud distinta de 11', () => expect(validateRuc('2010007097').valid).toBe(false));
});

describe('validateDniOrRuc', () => {
  it('rechaza 9 y 10 dígitos (antes se aceptaban)', () => {
    expect(validateDniOrRuc('123456789').valid).toBe(false);
    expect(validateDniOrRuc('1234567890').valid).toBe(false);
  });
  it('enruta 11 dígitos al validador de RUC', () => expect(validateDniOrRuc('20100070970').valid).toBe(true));
});

describe('correo y celular', () => {
  it('correo', () => {
    expect(validateEmail('ana@correo.pe').valid).toBe(true);
    expect(validateEmail('ana@correo').valid).toBe(false);
    expect(validateEmail('ana correo@x.pe').valid).toBe(false);
  });
  it('celular', () => {
    expect(validatePhone('984512301').valid).toBe(true);
    expect(validatePhone('884512301').valid).toBe(false);
    expect(validatePhone('98451230').valid).toBe(false);
  });
});

describe('sanitizeInput', () => {
  it('escapa los caracteres peligrosos', () => {
    expect(sanitizeInput('<script>alert("x")</script>')).toBe('&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;');
    expect(sanitizeInput("'&")).toBe('&#x27;&amp;');
  });
  it('no altera texto normal', () => expect(sanitizeInput('Haku Wiñay 2026')).toBe('Haku Wiñay 2026'));
});
