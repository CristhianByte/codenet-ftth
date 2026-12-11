import type { OrderFormValues } from '../types';
import { hoyISO } from './format';

/** Valores iniciales del formulario (sin datos simulados). */
export const ordenVacia = (): OrderFormValues => ({
  numSolicitud: `34${Math.floor(1000000 + Math.random() * 9000000)}`,
  idOt: '',
  nombreCliente: '',
  telefonoCliente: '',
  tipoEvento: 'NUEVA_CONEXION',
  fechaRecepcion: hoyISO(),
  departamento: 'La Paz',
  provincia: '',
  ciudadLocalidad: 'LA PAZ',
  direccion: '',
  cajaNap: '',
  puertoNap: '/ /',
  nodoOlt: '',
  equipoMarca: 'ZTE',
  equipoModelo: 'F6600P',
  equipoSerie: '',
  cantidadStb: '0',
  estadoOt: 'FINALIZADO',
  tecnicoId: '',
  tecnico2Id: '',
  tecnico2Externo: '',
  observaciones: '',
});

export const materialesFormVacios = (): Record<string, string> => ({
  cintaAcero: '',
  anillasGuia: '',
  adaptadorCajaNap: '',
  tensorDrop: '',
  cableDrop: '',
  cableCanal: '',
  cableUtp: '',
  grampas8mm: '',
  precintos: '',
  evillas: '',
  cintaAislante: '',
  stbDecodificadores: '',
  observaciones: '',
  rosetaOptica: '1',
  patchCordScSc: '1',
  adaptadorAcDc: '1',
  patchCordUtp: '1',
  terminalSc: '2',
});
