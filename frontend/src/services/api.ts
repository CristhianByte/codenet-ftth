import axios, { type AxiosError } from 'axios';
import type {
  AuditLog,
  EstadoOrden,
  FiltrosGlobales,
  Materiales,
  Orden,
  Tarifas,
  UserProfile,
} from '../types';

/** Cliente HTTP real: todo se lee y se guarda en PostgreSQL a través del backend NestJS. */
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('codenet_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (respuesta) => respuesta,
  (error: AxiosError<{ message?: string | string[]; remainingSeconds?: number }>) => {
    if (error.response?.status === 401) {
      sessionStorage.removeItem('codenet_token');
      sessionStorage.removeItem('codenet_session');
    }
    return Promise.reject(error);
  },
);

export const mensajeError = (error: unknown): string => {
  const e = error as AxiosError<{ message?: string | string[] }>;
  const mensaje = e.response?.data?.message;
  if (Array.isArray(mensaje)) return mensaje.join(', ');
  return mensaje || 'No se pudo conectar con el servidor CodeNet FTTH';
};

export const segundosBloqueo = (error: unknown): number => {
  const e = error as AxiosError<{ remainingSeconds?: number }>;
  return Number(e.response?.data?.remainingSeconds) || 0;
};

// ---------- Formatos del servidor ----------
interface ApiUser {
  id: number;
  nombre: string;
  apellidoPaterno: string;
  username: string;
  correo: string;
  telefono: string;
  ubicacion: string;
  role: string;
  exchangeRate: number | string;
  photo: string | null;
  activo: boolean;
}

interface ApiMaterial {
  cintaAcero?: number | string;
  anillasGuia?: number | string;
  adaptadorCajaNap?: number | string;
  tensorDrop?: number | string;
  cableDrop?: number | string;
  cableCanal?: number | string;
  cableUtp?: number | string;
  grampas?: number | string;
  precintos?: number | string;
  evillas?: number | string;
  cintaAislante?: number | string;
  stbDecodificadores?: number | string;
  rosetaOptica?: number | string;
  patchCordScSc?: number | string;
  adaptadorAcDc?: number | string;
  patchCordUtp?: number | string;
  terminalSc?: number | string;
  observaciones?: string | null;
}

interface ApiOrden {
  id: number;
  numeroSolicitud: string;
  idOt: string;
  fechaRecepcion: string;
  tipoEvento: Orden['tipoEvento'];
  cantidadStb: number | string;
  estado: string;
  nombreCliente: string;
  telefonoCliente: string | null;
  departamento: string;
  provincia: string | null;
  localidad: string | null;
  direccion: string | null;
  tecnicoId: number | null;
  tecnico2Id: number | null;
  tecnico2Externo: string | null;
  tecnico?: { name?: string; username?: string } | null;
  tecnico2?: { name?: string; username?: string } | null;
  createdByAdmin: boolean;
  cajaNap: string | null;
  puertoNap: string | null;
  nodoOlt: string | null;
  equipoMarca: string;
  equipoModelo: string;
  equipoSerie: string | null;
  observaciones: string | null;
  tarifaBs: number | string;
  tarifaUsd: number | string;
  createdAt?: string;
  updatedAt?: string;
  material: ApiMaterial | null;
}

interface ApiTarifa {
  instalacionNueva: number | string;
  stbAdicional: number | string;
  adicionSolaStb: number | string;
  fallaReclamo: number | string;
}

interface ApiLog {
  id: number;
  fechaHora?: string | null;
  fechaHoraIso?: string | null;
  created_at?: string | null;
  createdAt?: string | null;
  fecha?: string | null;
  usuario?: string | null;
  username?: string | null;
  usernameIntentado?: string | null;
  email?: string | null;
  ip?: string | null;
  ipAddress?: string | null;
  ip_address?: string | null;
  evento?: string | null;
  action?: string | null;
  event?: string | null;
  tipo?: string | null;
  browser?: string | null;
  user_agent?: string | null;
  userAgent?: string | null;
  navegador?: string | null;
  detalle?: string | null;
  detalles?: string | null;
  description?: string | null;
  descripcion?: string | null;
  details?: string | null;
  user?: unknown;
}

const n = (valor: number | string | null | undefined): number => Number(valor) || 0;
const s = (valor: string | null | undefined): string => String(valor || '');

/** Primera cadena no vacía de las recibidas (para columnas heredadas). */
const primero = (...valores: Array<string | null | undefined>): string => {
  for (const valor of valores) {
    if (s(valor).trim()) return s(valor).trim();
  }
  return '—';
};

/** Normaliza cualquier fecha a DD/MM/YYYY HH:mm:ss para la tabla de auditoría. */
const formatearFechaHoraLog = (valor: string): string => {
  const texto = s(valor);
  if (/^\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}:\d{2}$/.test(texto)) return texto;
  const fecha = new Date(texto);
  if (Number.isNaN(fecha.getTime())) return texto || '—';
  const dd = String(fecha.getDate()).padStart(2, '0');
  const mm = String(fecha.getMonth() + 1).padStart(2, '0');
  const aa = fecha.getFullYear();
  const hh = String(fecha.getHours()).padStart(2, '0');
  const mi = String(fecha.getMinutes()).padStart(2, '0');
  const ss = String(fecha.getSeconds()).padStart(2, '0');
  return `${dd}/${mm}/${aa} ${hh}:${mi}:${ss}`;
};

/** Normaliza IPv4-mapeado y loopback IPv6. */
const normalizarIpLog = (valor: string): string => {
  let ip = valor.trim() || '127.0.0.1';
  if (ip.startsWith('::ffff:')) ip = ip.slice(7);
  if (ip === '::1') ip = '127.0.0.1';
  return ip;
};

/** Resume un User-Agent a "Navegador · SO". */
const limpiarBrowserLog = (valor: string): string => {
  const agente = valor.trim();
  if (!agente) return 'Desconocido';
  if (!/mozilla/i.test(agente)) return agente;
  let navegador = 'Navegador';
  if (/Edg\//i.test(agente)) navegador = 'Edge';
  else if (/OPR\//i.test(agente)) navegador = 'Opera';
  else if (/Firefox\//i.test(agente)) navegador = 'Firefox';
  else if (/Chrome\//i.test(agente)) navegador = 'Chrome';
  else if (/Safari\//i.test(agente)) navegador = 'Safari';
  let sistema = 'Desconocido';
  if (/Windows/i.test(agente)) sistema = 'Windows';
  else if (/Android/i.test(agente)) sistema = 'Android';
  else if (/iPhone|iPad|iOS/i.test(agente)) sistema = 'iOS';
  else if (/Mac OS X|Macintosh/i.test(agente)) sistema = 'macOS';
  else if (/Linux/i.test(agente)) sistema = 'Linux';
  return `${navegador} · ${sistema}`;
};

export const mapUsuario = (u: ApiUser): UserProfile => ({
  id: String(u.id),
  nombre: u.nombre,
  apellidoPaterno: u.apellidoPaterno,
  username: u.username,
  password: '',
  correo: u.correo || '',
  telefono: u.telefono || '',
  ubicacion: u.ubicacion || '',
  // PostgreSQL guarda ADMIN / SUPERVISOR / TECNICO en mayúsculas; también aceptamos 'admin'.
  role: ['ADMIN', 'SUPERVISOR'].includes(String(u.role || '').toUpperCase()) ? 'admin' : 'tecnico',
  exchangeRate: n(u.exchangeRate) || 6.96,
  photo: u.photo || '',
  activo: u.activo,
});

const mapMateriales = (m: ApiMaterial | null): Materiales => ({
  cintaAcero: n(m?.cintaAcero),
  anillasGuia: n(m?.anillasGuia),
  adaptadorCajaNap: n(m?.adaptadorCajaNap),
  tensorDrop: n(m?.tensorDrop),
  cableDrop: n(m?.cableDrop),
  cableCanal: n(m?.cableCanal),
  cableUtp: n(m?.cableUtp),
  grampas8mm: n(m?.grampas),
  precintos: n(m?.precintos),
  evillas: n(m?.evillas),
  cintaAislante: n(m?.cintaAislante),
  stbDecodificadores: n(m?.stbDecodificadores),
  observaciones: s(m?.observaciones),
  kit: {
    rosetaOptica: m?.rosetaOptica === undefined ? 1 : n(m.rosetaOptica),
    patchCordScSc: m?.patchCordScSc === undefined ? 1 : n(m.patchCordScSc),
    adaptadorAcDc: m?.adaptadorAcDc === undefined ? 1 : n(m.adaptadorAcDc),
    patchCordUtp: m?.patchCordUtp === undefined ? 1 : n(m.patchCordUtp),
    terminalSc: m?.terminalSc === undefined ? 2 : n(m.terminalSc),
  },
});

export const mapOrden = (o: ApiOrden): Orden => ({
  id: String(o.id),
  numSolicitud: o.numeroSolicitud || o.idOt,
  idOt: s(o.idOt),
  nombreCliente: o.nombreCliente,
  telefonoCliente: s(o.telefonoCliente),
  departamento: o.departamento || 'La Paz',
  provincia: s(o.provincia),
  ciudadLocalidad: s(o.localidad),
  direccion: s(o.direccion),
  tipoEvento: o.tipoEvento,
  fechaRecepcion: s(o.fechaRecepcion).slice(0, 10),
  fechaRegistro: s(o.createdAt).slice(0, 10) || s(o.fechaRecepcion).slice(0, 10),
  fechaActualizacion: s(o.updatedAt).slice(0, 10) || s(o.createdAt).slice(0, 10),
  cajaNap: s(o.cajaNap),
  puertoNap: s(o.puertoNap),
  nodoOlt: s(o.nodoOlt),
  equipoMarca: o.equipoMarca || 'ZTE',
  equipoModelo: o.equipoModelo || 'F6600P',
  equipoSerie: s(o.equipoSerie),
  cantidadStb: n(o.cantidadStb),
  estadoOt: (o.estado === 'FINALIZADO' || o.estado === 'EN_PROCESO' || o.estado === 'FUTURA'
    ? o.estado
    : 'FINALIZADO') as EstadoOrden,
  tecnicoId: String(o.tecnicoId || ''),
  tecnico2Id: String(o.tecnico2Id || ''),
  tecnico2Externo: s(o.tecnico2Externo),
  tecnicoNombre: s(o.tecnico?.name) || undefined,
  tecnico2Nombre: s(o.tecnico2?.name) || undefined,
  createdByAdmin: Boolean(o.createdByAdmin),
  observaciones: s(o.observaciones),
  materiales: mapMateriales(o.material),
  precioBs: n(o.tarifaBs),
  precioUsd: n(o.tarifaUsd),
});

const mapTarifas = (t: ApiTarifa): Tarifas => ({
  instalacionNuevaBs: n(t.instalacionNueva),
  stbAdicionalBs: n(t.stbAdicional),
  adicionStbBs: n(t.adicionSolaStb),
  fallaReclamoBs: n(t.fallaReclamo),
});

const mapLog = (l: ApiLog): AuditLog => {
  const fechaHoraIso = primero(l.fechaHoraIso, l.fechaHora, l.created_at, l.createdAt, l.fecha);
  const fechaHora = formatearFechaHoraLog(fechaHoraIso);
  const usuario = primero(l.usuario, l.usernameIntentado, l.username, l.email);
  const detalle = primero(l.detalle, l.detalles, l.description, l.descripcion, l.details);
  return {
    id: String(l.id),
    fecha: fechaHora.slice(0, 10),
    fechaHora,
    fechaHoraIso: fechaHoraIso === '—' ? '' : fechaHoraIso,
    usuario: usuario === '—' ? 'Sistema' : usuario,
    ip: normalizarIpLog(primero(l.ip, l.ipAddress, l.ip_address)),
    browser: limpiarBrowserLog(primero(l.browser, l.user_agent, l.userAgent, l.navegador)),
    evento: primero(l.evento, l.action, l.event, l.tipo),
    detalle: detalle === '—' ? '' : detalle,
  };
};

// ---------- Autenticación ----------
export interface CaptchaRespuesta {
  captchaId: string;
  question: string;
  visualText: string;
  /** Vigencia en segundos devuelta por el backend. */
  expiresIn: number;
}

export interface RegistroPayload {
  nombre: string;
  apellidoPaterno: string;
  username: string;
  /** Correo obligatorio validado en el servidor (formato + registros MX). */
  email: string;
  telefono: string;
  password: string;
}

export const apiAuth = {
  captcha: async (): Promise<CaptchaRespuesta> => (await api.get<CaptchaRespuesta>('/auth/captcha')).data,
  login: async (usuario: string, contrasena: string, captchaId: string, captchaAnswer: string) => {
    const respuesta = await api.post<{ accessToken: string; user: ApiUser }>('/auth/login', {
      username: usuario,
      password: contrasena,
      captchaId,
      captchaAnswer,
    });
    sessionStorage.setItem('codenet_token', respuesta.data.accessToken);
    return mapUsuario(respuesta.data.user);
  },
  perfil: async (): Promise<UserProfile> => mapUsuario((await api.get<ApiUser>('/auth/profile')).data),
  logout: () => api.post('/auth/logout'),
  register: (datos: RegistroPayload) => api.post('/auth/register', datos),
  /** El PIN NO se devuelve: se envía por correo con la API de Brevo. */
  forgot: async (email: string) =>
    (await api.post<{ message: string; email: string; expiresInMinutes: number }>(
      '/auth/forgot-password',
      { email },
    )).data,
  reset: (email: string, code: string, newPassword: string) =>
    api.post('/auth/reset-password', { email, code, newPassword }),
  fuerza: async (password: string) =>
    (await api.post<{ strength: string; score: number; feedback: string[] }>('/auth/check-password-strength', { password })).data,
};

// ---------- Usuarios ----------
export const apiUsuarios = {
  listar: async (): Promise<UserProfile[]> =>
    (await api.get<ApiUser[]>('/users')).data.map(mapUsuario),
  tecnicos: async (): Promise<UserProfile[]> =>
    (await api.get<ApiUser[]>('/users/technicians')).data.map(mapUsuario),
  actualizarPerfil: async (id: string, cambios: Partial<UserProfile>): Promise<UserProfile> =>
    mapUsuario(
      (
        await api.patch<ApiUser>('/users/me', {
          name: `${cambios.nombre || ''} ${cambios.apellidoPaterno || ''}`.trim() || undefined,
          email: cambios.correo,
          phone: cambios.telefono,
          location: cambios.ubicacion,
          avatarUrl: cambios.photo,
          exchangeRate: cambios.exchangeRate,
        })
      ).data,
    ),
  crear: async (perfil: UserProfile, password: string): Promise<UserProfile> =>
    mapUsuario(
      (
        await api.post<ApiUser>('/users', {
          name: `${perfil.nombre} ${perfil.apellidoPaterno}`.trim(),
          username: perfil.username,
          email: perfil.correo,
          phone: perfil.telefono,
          password,
          role: perfil.role === 'admin' ? 'ADMIN' : 'TECNICO',
        })
      ).data,
    ),
  alternar: (id: string) => api.patch(`/users/${id}/toggle-active`),
};

// ---------- Tarifas ----------
export const apiTarifas = {
  obtener: async (): Promise<Tarifas> => mapTarifas((await api.get<ApiTarifa>('/tariffs')).data),
  guardar: async (t: Tarifas): Promise<Tarifas> =>
    mapTarifas(
      (
        await api.patch<ApiTarifa>('/tariffs', {
          instalacionNueva: t.instalacionNuevaBs,
          stbAdicional: t.stbAdicionalBs,
          adicionSolaStb: t.adicionStbBs,
          fallaReclamo: t.fallaReclamoBs,
        })
      ).data,
    ),
};

// ---------- Órdenes ----------
export interface OrdenApiPayload {
  numeroSolicitud: string;
  fechaRecepcion: string;
  tipoEvento: string;
  cantidadStb: number;
  estado: EstadoOrden;
  nombreCliente: string;
  telefonoCliente: string;
  departamento: string;
  provincia: string;
  localidad: string;
  direccion: string;
  tecnicoId: number;
  tecnico2Id?: number;
  tecnico2Externo: string;
  cajaNap: string;
  puertoNap: string;
  nodoOlt: string;
  equipoMarca: string;
  equipoModelo: string;
  equipoSerie: string;
  observaciones: string;
  materiales: Record<string, number | string>;
}

export const apiOrdenes = {
  listar: async (filtros: FiltrosGlobales): Promise<Orden[]> => {
    const respuesta = await api.get<{ data: ApiOrden[] }>('/work-orders', {
      params: {
        limit: 500,
        tecnicoId: filtros.tecnicoId === 'todos' ? undefined : filtros.tecnicoId,
        anio: filtros.anio === 'todos' ? undefined : filtros.anio,
        mes: filtros.mes === 'todos' ? undefined : filtros.mes,
      },
    });
    return respuesta.data.data.map(mapOrden);
  },
  anios: async (): Promise<number[]> => (await api.get<number[]>('/work-orders/anios')).data,
  siguienteIdOt: async (tecnicoId: string, fecha: string): Promise<string> =>
    (await api.get<{ idOt: string }>('/work-orders/next-id', { params: { tecnicoId, fecha } })).data.idOt,
  crear: async (payload: OrdenApiPayload): Promise<Orden> =>
    mapOrden((await api.post<ApiOrden>('/work-orders', payload)).data),
  actualizar: async (id: string, payload: Partial<OrdenApiPayload>): Promise<Orden> =>
    mapOrden((await api.put<ApiOrden>(`/work-orders/${id}`, payload)).data),
  eliminar: (id: string) => api.delete(`/work-orders/${id}`),
  cambiarEstado: async (id: string, estado: EstadoOrden): Promise<Orden> =>
    mapOrden((await api.patch<ApiOrden>(`/work-orders/${id}/status`, { estado })).data),
};

/** Acepta respuesta directa [...] o envuelta { data: [...] }. */
const extraerLogs = (respuesta: ApiLog[] | { data?: ApiLog[] }): ApiLog[] =>
  Array.isArray(respuesta) ? respuesta : Array.isArray(respuesta.data) ? respuesta.data : [];

export const apiLogs = {
  /** Endpoint principal GET /logs; alias /audit-logs como respaldo. */
  listar: async (): Promise<AuditLog[]> => {
    try {
      return extraerLogs((await api.get<ApiLog[] | { data?: ApiLog[] }>('/logs')).data).map(mapLog);
    } catch (error) {
      const codigo = (error as AxiosError).response?.status;
      if (codigo === 401) throw error;
      return extraerLogs(
        (await api.get<ApiLog[] | { data?: ApiLog[] }>('/audit-logs')).data,
      ).map(mapLog);
    }
  },
};

/** Convierte la orden del frontend al payload que espera PostgreSQL. */
export const aPayloadOrden = (orden: Orden, tecnicoId: number): OrdenApiPayload => ({
  numeroSolicitud: orden.numSolicitud,
  fechaRecepcion: orden.fechaRecepcion,
  tipoEvento: orden.tipoEvento,
  cantidadStb: orden.cantidadStb,
  estado: orden.estadoOt,
  nombreCliente: orden.nombreCliente,
  telefonoCliente: orden.telefonoCliente,
  departamento: orden.departamento,
  provincia: orden.provincia,
  localidad: orden.ciudadLocalidad,
  direccion: orden.direccion,
  tecnicoId,
  tecnico2Id: orden.tecnico2Id ? Number(orden.tecnico2Id) : undefined,
  tecnico2Externo: orden.tecnico2Externo,
  cajaNap: orden.cajaNap,
  puertoNap: orden.puertoNap,
  nodoOlt: orden.nodoOlt,
  equipoMarca: orden.equipoMarca,
  equipoModelo: orden.equipoModelo,
  equipoSerie: orden.equipoSerie,
  observaciones: orden.observaciones,
  materiales: {
    cintaAcero: orden.materiales.cintaAcero,
    anillasGuia: orden.materiales.anillasGuia,
    adaptadorCajaNap: orden.materiales.adaptadorCajaNap,
    tensorDrop: orden.materiales.tensorDrop,
    cableDrop: orden.materiales.cableDrop,
    cableCanal: orden.materiales.cableCanal,
    cableUtp: orden.materiales.cableUtp,
    grampas: orden.materiales.grampas8mm,
    precintos: orden.materiales.precintos,
    evillas: orden.materiales.evillas,
    cintaAislante: orden.materiales.cintaAislante,
    stbDecodificadores: orden.materiales.stbDecodificadores,
    rosetaOptica: orden.materiales.kit.rosetaOptica,
    patchCordScSc: orden.materiales.kit.patchCordScSc,
    adaptadorAcDc: orden.materiales.kit.adaptadorAcDc,
    patchCordUtp: orden.materiales.kit.patchCordUtp,
    terminalSc: orden.materiales.kit.terminalSc,
    observaciones: orden.materiales.observaciones,
  },
});
