import type { Orden, UserProfile } from '../types';

/** Nombre completo de un usuario registrado ('' si no existe). */
export const nombreUsuario = (perfiles: UserProfile[], id: string): string => {
  const perfil = perfiles.find((p) => p.id === id);
  return perfil ? `${perfil.nombre} ${perfil.apellidoPaterno}`.trim() : '';
};

/** Nombre completo de un usuario; compatibilidad con código que espera "Sin asignar". */
export const nombreTecnico = (perfiles: UserProfile[], id: string): string =>
  nombreUsuario(perfiles, id) || 'Sin asignar';

/** Técnico 2: usuario registrado o ayudante externo escrito a mano. */
export const nombreTecnico2 = (perfiles: UserProfile[], id: string, externo?: string): string => {
  if (externo && externo.trim()) return externo.trim();
  if (!id) return 'Sin Técnico 2';
  return nombreTecnico(perfiles, id);
};

/** Referencias de técnicos presentes en una orden (o en cualquier fila de exportación). */
export interface ReferenciasTecnicos {
  tecnicoId?: string | number | null;
  tecnico2Id?: string | number | null;
  tecnico2Externo?: string | null;
  /** Nombres ya resueltos por el backend, como respaldo si el perfil no está en memoria. */
  tecnicoNombre?: string | null;
  tecnico2Nombre?: string | null;
}

/**
 * Formato único para pantalla, impresión y Excel/CSV:
 * - Principal + técnico 2 registrado → "Nombre 1 / Nombre 2"
 * - Principal + ayudante externo     → "Nombre 1 / Nombre Ayudante"
 * - Solo principal                   → "Nombre 1"
 * - Sin ninguno                      → "Sin asignar"
 */
export const formatearTecnicos = (
  perfiles: UserProfile[],
  orden: ReferenciasTecnicos | Orden | null | undefined,
): string => {
  if (!orden) return 'Sin asignar';

  const principalId = orden.tecnicoId ? String(orden.tecnicoId) : '';
  const segundoId = orden.tecnico2Id ? String(orden.tecnico2Id) : '';
  const principal =
    nombreUsuario(perfiles, principalId) ||
    String(orden.tecnicoNombre || '').trim();
  const segundo =
    (segundoId ? nombreUsuario(perfiles, segundoId) : '') ||
    String(orden.tecnico2Externo || '').trim() ||
    String(orden.tecnico2Nombre || '').trim();

  if (!principal && !segundo) return 'Sin asignar';
  if (principal && segundo) return `${principal} / ${segundo}`;
  return principal || segundo;
};

/** Identificador único para nuevas órdenes y registros. */
export const idUnico = (prefijo: string): string =>
  `${prefijo}-${typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : Math.floor(Math.random() * 1e12)}`;
