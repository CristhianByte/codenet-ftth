/** Tipos centrales de CodeNet FTTH (aplicación 100% frontend). */

export type Role = 'admin' | 'tecnico';

export type EstadoOrden = 'FINALIZADO' | 'EN_PROCESO' | 'FUTURA';

export type TipoEvento =
  | 'NUEVA_CONEXION'
  | 'INSTALACION_CON_STB'
  | 'ADICION_STB'
  | 'FALLA_RECLAMO';

export interface UserProfile {
  id: string;
  nombre: string;
  apellidoPaterno: string;
  apellidoMaterno?: string;
  username: string;
  password: string;
  correo: string;
  telefono: string;
  ubicacion: string;
  role: Role;
  /** Cotización personal del dólar en Bs (por defecto 6.96). */
  exchangeRate: number;
  /** Foto de perfil redimensionada a 200x200 en Base64. */
  photo?: string;
  activo: boolean;
}

export interface KitEstandar {
  rosetaOptica: number;
  patchCordScSc: number;
  adaptadorAcDc: number;
  patchCordUtp: number;
  terminalSc: number;
}

export interface Materiales {
  cintaAcero: number;
  anillasGuia: number;
  adaptadorCajaNap: number;
  tensorDrop: number;
  cableDrop: number;
  cableCanal: number;
  cableUtp: number;
  grampas8mm: number;
  precintos: number;
  evillas: number;
  cintaAislante: number;
  stbDecodificadores: number;
  kit: KitEstandar;
  observaciones: string;
}

export interface Orden {
  id: string;
  numSolicitud: string;
  idOt: string;
  nombreCliente: string;
  telefonoCliente: string;
  departamento: string;
  provincia: string;
  ciudadLocalidad: string;
  direccion: string;
  tipoEvento: TipoEvento;
  /** Fechas se guardan siempre como YYYY-MM-DD y se muestran como DD/MM/YYYY. */
  fechaRecepcion: string;
  fechaRegistro: string;
  fechaActualizacion: string;
  cajaNap: string;
  puertoNap: string;
  nodoOlt: string;
  equipoMarca: string;
  equipoModelo: string;
  equipoSerie: string;
  cantidadStb: number;
  estadoOt: EstadoOrden;
  tecnicoId: string;
  tecnico2Id: string;
  /** Nombre del ayudante externo cuando Técnico 2 = "Otro". */
  tecnico2Externo: string;
  /** Nombres resueltos por el backend (respaldo cuando el perfil no está en memoria). */
  tecnicoNombre?: string;
  tecnico2Nombre?: string;
  createdByAdmin: boolean;
  observaciones: string;
  materiales: Materiales;
  precioBs: number;
  precioUsd: number;
}

export interface Tarifas {
  instalacionNuevaBs: number;
  stbAdicionalBs: number;
  adicionStbBs: number;
  fallaReclamoBs: number;
}

export interface AuditLog {
  id: string;
  /** Fecha ISO para compatibilidad con registros anteriores. */
  fecha: string;
  /** Fecha y hora completa en DD/MM/YYYY HH:mm:ss. */
  fechaHora: string;
  /** Valor ISO original, útil para ordenar. */
  fechaHoraIso?: string;
  usuario: string;
  ip: string;
  browser: string;
  evento: string;
  detalle: string;
}

/** Valores del formulario: los campos numéricos se guardan como texto para permitir borrar el 0 inicial. */
export interface OrderFormValues {
  numSolicitud: string;
  idOt: string;
  nombreCliente: string;
  telefonoCliente: string;
  tipoEvento: TipoEvento;
  fechaRecepcion: string;
  departamento: string;
  provincia: string;
  ciudadLocalidad: string;
  direccion: string;
  cajaNap: string;
  puertoNap: string;
  nodoOlt: string;
  equipoMarca: string;
  equipoModelo: string;
  equipoSerie: string;
  cantidadStb: string;
  estadoOt: EstadoOrden;
  tecnicoId: string;
  tecnico2Id: string;
  tecnico2Externo: string;
  observaciones: string;
}

export interface MaterialFormValues {
  cintaAcero: string;
  anillasGuia: string;
  tensorDrop: string;
  cableDrop: string;
  cableCanal: string;
  cableUtp: string;
  grampas8mm: string;
  precintos: string;
  evillas: string;
  cintaAislante: string;
  stbDecodificadores: string;
  observaciones: string;
  kit: Record<keyof KitEstandar, string>;
}

export interface FiltrosGlobales {
  tecnicoId: string;
  anio: string;
  mes: string;
}
