export type PasswordStrength = 'DEBIL' | 'INTERMEDIO' | 'FUERTE';

export interface PasswordAnalysis {
  strength: PasswordStrength;
  score: number; // 0 a 100
  feedback: string[];
}

export function evaluatePasswordStrength(password: string): PasswordAnalysis {
  let score = 0;
  const feedback: string[] = [];

  if (!password) {
    return { strength: 'DEBIL', score: 0, feedback: ['La contraseña no puede estar vacía'] };
  }

  // Longitud
  if (password.length >= 8) {
    score += 30;
  } else {
    feedback.push('Debe tener al menos 8 caracteres');
  }

  if (password.length >= 12) {
    score += 15;
  }

  // Minúsculas y Mayúsculas
  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);

  if (hasLower && hasUpper) {
    score += 25;
  } else if (hasLower || hasUpper) {
    score += 10;
    feedback.push('Combine letras mayúsculas y minúsculas');
  } else {
    feedback.push('Agregue letras');
  }

  // Números
  if (/\d/.test(password)) {
    score += 15;
  } else {
    feedback.push('Agregue al menos un número');
  }

  // Caracteres especiales
  if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    score += 15;
  } else {
    feedback.push('Agregue un carácter especial (@, $, !, %, *, etc.)');
  }

  let strength: PasswordStrength = 'DEBIL';
  if (score >= 70) {
    strength = 'FUERTE';
  } else if (score >= 45) {
    strength = 'INTERMEDIO';
  } else {
    strength = 'DEBIL';
  }

  return { strength, score, feedback };
}
