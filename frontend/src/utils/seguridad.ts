/** Utilidades de seguridad: hash SHA-256, fuerza de contraseña, CAPTCHA y datos de sesión. */

export type FuerzaContrasena = 'debil' | 'intermedio' | 'fuerte';

/** Hash SHA-256 en cliente mediante Web Crypto API. */
export const hashPassword = async (valor: string): Promise<string> => {
  const datos = new TextEncoder().encode(valor);
  const digest = await crypto.subtle.digest('SHA-256', datos);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
};

/** Detecta si un valor guardado ya es un hash SHA-256. */
export const esHash = (valor: string): boolean => /^[a-f0-9]{64}$/i.test(valor);

/** Alias cortos admitidos para las cuentas base del sistema. */
export const ALIAS_USUARIOS: Record<string, string> = {
  admin: 'admin',
  nestor: 'nestor.tecnico',
  cristian: 'cristhian.paye',
  cristhian: 'cristhian.paye',
  jorge: 'jorge.paye',
};

/** Normaliza el usuario (trim + minúsculas) y resuelve alias cortos. */
export const resolverUsuario = (valor: string): string => {
  const nombre = String(valor || '').trim().toLowerCase();
  return ALIAS_USUARIOS[nombre] || nombre;
};

/** Acepta contraseña en plano o su hash SHA-256 ya guardado. */
export const verificarContrasena = async (guardada: string, contrasena: string): Promise<boolean> => {
  if (!guardada) return false;
  const hash = await hashPassword(contrasena);
  return guardada === contrasena || guardada === hash || (esHash(guardada) && hash === guardada);
};

/** Tres niveles de fuerza: Débil, Intermedio y Fuerte. */
export const fuerzaContrasena = (clave: string): FuerzaContrasena => {
  if (clave.length < 6) return 'debil';
  const tieneLetras = /[a-zA-Z]/.test(clave);
  const tieneNumeros = /\d/.test(clave);
  if (!tieneLetras || !tieneNumeros) return 'debil';
  if (
    clave.length >= 8 &&
    /[a-z]/.test(clave) &&
    /[A-Z]/.test(clave) &&
    tieneNumeros &&
    /[^A-Za-z0-9]/.test(clave)
  ) {
    return 'fuerte';
  }
  return 'intermedio';
};

export const etiquetaFuerza = (fuerza: FuerzaContrasena): string => {
  if (fuerza === 'fuerte') return 'Fuerte';
  if (fuerza === 'intermedio') return 'Intermedio';
  return 'Débil';
};

export interface OperacionCaptcha {
  a: number;
  b: number;
  operador: '+' | '-';
  respuesta: number;
}

/** Genera una operación aritmética sencilla con resultado positivo. */
export const crearCaptcha = (): OperacionCaptcha => {
  const a = Math.floor(Math.random() * 9) + 1;
  const b = Math.floor(Math.random() * 9) + 1;
  if (a < b) return { a, b, operador: '+', respuesta: a + b };
  const operador = Math.random() > 0.5 ? '+' : '-';
  return { a, b, operador, respuesta: operador === '+' ? a + b : a - b };
};

/** IP simulada asignada por sesión (sessionStorage) para la auditoría. */
export const ipSesion = (): string => {
  try {
    const guardada = sessionStorage.getItem('codenet_ip');
    if (guardada) return guardada;
    const nueva = `192.168.1.${Math.floor(Math.random() * 200) + 20}`;
    sessionStorage.setItem('codenet_ip', nueva);
    return nueva;
  } catch {
    return '192.168.1.45';
  }
};

/** Navegador y sistema operativo detectados desde el user agent. */
export const infoNavegador = (): string => {
  const agente = navigator.userAgent;
  let navegador = 'Navegador';
  if (/Edg\//.test(agente)) navegador = 'Edge';
  else if (/OPR\//.test(agente)) navegador = 'Opera';
  else if (/Firefox\//.test(agente)) navegador = 'Firefox';
  else if (/Chrome\//.test(agente)) navegador = 'Chrome';
  else if (/Safari\//.test(agente)) navegador = 'Safari';

  let sistema = 'Desconocido';
  if (/Windows/i.test(agente)) sistema = 'Windows';
  else if (/Android/i.test(agente)) sistema = 'Android';
  else if (/iPhone|iPad|iOS/i.test(agente)) sistema = 'iOS';
  else if (/Mac OS X|Macintosh/i.test(agente)) sistema = 'macOS';
  else if (/Linux/i.test(agente)) sistema = 'Linux';

  return `${navegador} · ${sistema}`;
};

/** Fecha y hora completa para logs: DD/MM/YYYY HH:mm:ss. */
export const fechaHoraActual = (): string => {
  const ahora = new Date();
  const dd = String(ahora.getDate()).padStart(2, '0');
  const mm = String(ahora.getMonth() + 1).padStart(2, '0');
  const aa = ahora.getFullYear();
  const hh = String(ahora.getHours()).padStart(2, '0');
  const mi = String(ahora.getMinutes()).padStart(2, '0');
  const ss = String(ahora.getSeconds()).padStart(2, '0');
  return `${dd}/${mm}/${aa} ${hh}:${mi}:${ss}`;
};

/** Normaliza texto para comparar técnicos por nombre o usuario. */
export const normalizarTexto = (valor: string): string =>
  String(valor || '')
    .toLowerCase()
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ');
