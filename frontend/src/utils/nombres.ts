import type { UserProfile } from '../types';

/** Nombre completo de un usuario a partir de su id. */
export const nombreTecnico = (perfiles: UserProfile[], id: string): string => {
  const perfil = perfiles.find((p) => p.id === id);
  return perfil ? `${perfil.nombre} ${perfil.apellidoPaterno}`.trim() : 'Sin asignar';
};

/** Técnico 2: usuario registrado o ayudante externo escrito a mano. */
export const nombreTecnico2 = (perfiles: UserProfile[], id: string, externo?: string): string => {
  if (externo && externo.trim()) return externo.trim();
  if (!id) return 'Sin Técnico 2';
  return nombreTecnico(perfiles, id);
};

/** Identificador único para nuevas órdenes y registros. */
export const idUnico = (prefijo: string): string =>
  `${prefijo}-${typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : Math.floor(Math.random() * 1e12)}`;
