import type { Orden, Tarifas, TipoEvento, UserProfile } from '../types';
import { num } from './format';

/** Liquidación en Bs y su equivalente USD según el tipo de cambio individual del técnico. */
export const calcularPrecio = (
  tipoEvento: TipoEvento,
  cantidadStb: string | number,
  tarifas: Tarifas,
  exchangeRate: number,
): { bs: number; usd: number } => {
  const stb = Math.max(0, Math.floor(num(cantidadStb)));
  const cambio = num(exchangeRate) > 0 ? num(exchangeRate) : 6.96;
  let bs: number;

  if (tipoEvento === 'INSTALACION_CON_STB') {
    bs = num(tarifas.instalacionNuevaBs) + num(tarifas.stbAdicionalBs) * Math.max(stb, 1);
  } else if (tipoEvento === 'ADICION_STB') {
    bs = num(tarifas.adicionStbBs) * Math.max(stb, 1);
  } else if (tipoEvento === 'FALLA_RECLAMO') {
    bs = num(tarifas.fallaReclamoBs);
  } else {
    bs = num(tarifas.instalacionNuevaBs) + num(tarifas.stbAdicionalBs) * stb;
  }

  return {
    bs: Number(bs.toFixed(2)),
    usd: Number((bs / cambio).toFixed(2)),
  };
};

/** Recalcula el equivalente USD de una orden con la cotización vigente de su técnico. */
export const usdDeOrden = (
  orden: Pick<Orden, 'precioBs' | 'tecnicoId'>,
  perfiles: UserProfile[],
): number => {
  const cambio = num(perfiles.find((p) => p.id === orden.tecnicoId)?.exchangeRate) || 6.96;
  return Number((num(orden.precioBs) / cambio).toFixed(2));
};

export const etiquetaTipoEvento = (tipo?: TipoEvento | string): string => {
  if (tipo === 'INSTALACION_CON_STB') return 'Nueva Conexión + STB';
  if (tipo === 'ADICION_STB') return 'Solo Adición STB';
  if (tipo === 'FALLA_RECLAMO') return 'Falla / Reclamo';
  return 'Nueva Conexión';
};

export const etiquetaEstado = (estado?: string): string => {
  if (estado === 'FINALIZADO') return 'Finalizado';
  if (estado === 'EN_PROCESO') return 'En proceso';
  return 'Futura instalación';
};
