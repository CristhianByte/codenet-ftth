import type { Orden, UserProfile } from '../types';
import { partesFecha } from './format';
import { normalizarTexto } from './seguridad';

/** Identificadores válidos de un técnico: id, usuario, nombre completo y nombre. */
const identificadores = (perfil: UserProfile | undefined, filtro: string): string[] => {
  const valores = [filtro];
  if (perfil) {
    valores.push(
      perfil.id,
      perfil.username,
      perfil.nombre,
      `${perfil.nombre} ${perfil.apellidoPaterno}`,
    );
  }
  return Array.from(new Set(valores.map(normalizarTexto))).filter(Boolean);
};

/**
 * Compara la orden con el técnico filtrado por id y también por nombre/usuario normalizado.
 * Así las órdenes guardadas con el nombre del técnico aparecen igualmente en sus filtros.
 */
export const coincideTecnico = (
  orden: Orden,
  filtroTecnicoId: string,
  perfiles: UserProfile[],
): boolean => {
  if (!filtroTecnicoId || filtroTecnicoId === 'todos') return true;

  const filtroNorm = normalizarTexto(filtroTecnicoId);
  const perfil = perfiles.find(
    (p) =>
      normalizarTexto(p.id) === filtroNorm ||
      normalizarTexto(p.username) === filtroNorm ||
      normalizarTexto(`${p.nombre} ${p.apellidoPaterno}`) === filtroNorm,
  );
  const ids = identificadores(perfil, filtroTecnicoId);
  const valorOrden = normalizarTexto(orden.tecnicoId);
  const extras = ['tecnico', 'tecnicoNombre', 'nombreTecnico', 'ayudante'].map((clave) =>
    normalizarTexto(String((orden as unknown as Record<string, unknown>)[clave] || '')),
  );

  return ids.some((id) => id === valorOrden || extras.includes(id));
};

/** Correlativo mensual: máximo idOt del técnico en el mes/año de la fecha + 1. */
export const idOtAuto = (
  ordenes: Orden[],
  tecnicoId: string,
  fechaRecepcion: string,
  perfiles: UserProfile[],
): string => {
  const periodo = partesFecha(fechaRecepcion);
  if (!periodo.anio || !periodo.mes) return '1';

  let maximo = 0;
  for (const orden of ordenes) {
    const fecha = partesFecha(orden.fechaRecepcion);
    if (
      fecha.anio === periodo.anio &&
      fecha.mes === periodo.mes &&
      coincideTecnico(orden, tecnicoId, perfiles)
    ) {
      maximo = Math.max(maximo, Number(orden.idOt) || 0);
    }
  }
  return String(maximo + 1);
};
