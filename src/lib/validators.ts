export interface ValidationResult {
  valid: boolean;
  message?: string;
}

export function validateDni(input: string): ValidationResult {
  const value = input.trim();
  if (!value) return { valid: false, message: 'Por favor ingrese el número de DNI.' };
  if (!/^\d+$/.test(value)) {
    return { valid: false, message: 'El DNI debe contener únicamente caracteres numéricos.' };
  }
  if (value.length !== 8) {
    return {
      valid: false,
      message: `Longitud inválida (${value.length} dígitos). El DNI peruano requiere exactamente 8 dígitos.`,
    };
  }
  return { valid: true };
}

/** RUC peruano: 11 dígitos con dígito verificador (módulo 11) y prefijo válido. */
export function validateRuc(input: string): ValidationResult {
  const value = input.trim();
  if (!/^\d{11}$/.test(value)) {
    return { valid: false, message: 'El RUC debe tener exactamente 11 dígitos numéricos.' };
  }
  if (!['10', '15', '16', '17', '20'].includes(value.slice(0, 2))) {
    return { valid: false, message: 'El RUC tiene un prefijo no válido.' };
  }
  const weights = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
  const sum = weights.reduce((acc, w, i) => acc + w * Number(value[i]), 0);
  const check = (11 - (sum % 11)) % 10;
  if (check !== Number(value[10])) {
    return { valid: false, message: 'El dígito verificador del RUC no es válido.' };
  }
  return { valid: true };
}

/** DNI (8) o RUC (11) del solicitante en Mesa de Partes. */
export function validateDniOrRuc(input: string): ValidationResult {
  const value = input.trim();
  if (value.length === 11) return validateRuc(value);
  return validateDni(value);
}

export function validateEmail(input: string): ValidationResult {
  const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.trim());
  return ok ? { valid: true } : { valid: false, message: 'Correo electrónico no válido.' };
}

/** Teléfono móvil peruano: 9 dígitos que empiezan con 9. */
export function validatePhone(input: string): ValidationResult {
  const ok = /^9\d{8}$/.test(input.trim());
  return ok ? { valid: true } : { valid: false, message: 'El celular debe tener 9 dígitos y empezar con 9.' };
}

/** Escapa caracteres HTML para mostrar texto de usuario de forma segura fuera de React. */
export function sanitizeInput(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}
