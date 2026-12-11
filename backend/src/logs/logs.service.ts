import { Injectable, Logger } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

const logger = new Logger('LogsService');

export interface LogFormateado {
  id: number;
  fechaHora: string;
  fechaHoraIso: string;
  usuario: string;
  ip: string;
  evento: string;
  browser: string;
  detalle: string;
}

/** Convierte un timestamp cualquiera a DD/MM/YYYY HH:mm:ss. */
const formatearFechaHora = (valor: string): string => {
  const texto = String(valor || '').trim();
  if (/^\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}:\d{2}$/.test(texto)) return texto;
  const fecha = new Date(texto);
  if (Number.isNaN(fecha.getTime())) return texto || '—';
  const pad = (numero: number) => String(numero).padStart(2, '0');
  return `${pad(fecha.getDate())}/${pad(fecha.getMonth() + 1)}/${fecha.getFullYear()} ${pad(fecha.getHours())}:${pad(fecha.getMinutes())}:${pad(fecha.getSeconds())}`;
};

/** Normaliza IPv4-mapped IPv6 y loopback. */
const normalizarIp = (valor: string): string => {
  let ip = String(valor || '').trim() || '127.0.0.1';
  if (ip.startsWith('::ffff:')) ip = ip.slice(7);
  if (ip === '::1') ip = '127.0.0.1';
  return ip;
};

/** Resume un User-Agent largo a "Navegador · SO". */
const limpiarBrowser = (valor: string): string => {
  const agente = String(valor || '').trim();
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

/** Consulta directa sobre access_logs con LEFT JOIN: no se pierde ningún registro histórico. */
@Injectable()
export class LogsService {
  constructor(@InjectDataSource() private dataSource: DataSource) {}

  async findAll(): Promise<LogFormateado[]> {
    const sql = `SELECT
        log.id::int AS id,
        log."fechaHora" AS "fechaHoraIso",
        COALESCE(NULLIF(TRIM(log."usernameIntentado"), ''), u.username, 'Sistema') AS usuario,
        COALESCE(NULLIF(TRIM(log."ipAddress"), ''), '127.0.0.1') AS ip,
        COALESCE(NULLIF(TRIM(log."evento"), ''), 'SIN EVENTO') AS evento,
        COALESCE(NULLIF(TRIM(log."browser"), ''), 'Desconocido') AS browser,
        COALESCE(log."detalles", '') AS detalle
      FROM "access_logs" log
      LEFT JOIN "usuarios" u ON u.id = log."userId"
      ORDER BY log."fechaHora" DESC NULLS LAST, log.id DESC`;

    try {
      const filas: LogFormateado[] = await this.dataSource.query(sql);
      return filas.map((fila) => ({
        id: Number(fila.id),
        fechaHora: formatearFechaHora(String(fila.fechaHoraIso || '')),
        fechaHoraIso: String(fila.fechaHoraIso || ''),
        usuario: String(fila.usuario || 'Sistema'),
        ip: normalizarIp(String(fila.ip || '')),
        evento: String(fila.evento || 'SIN EVENTO'),
        browser: limpiarBrowser(String(fila.browser || '')),
        detalle: String(fila.detalle || ''),
      }));
    } catch (error) {
      logger.warn(`Error al consultar access_logs: ${String(error)}`);
      return [];
    }
  }

  /** Alias conservado para compatibilidad con controladores anteriores. */
  async findAllFormateados(): Promise<LogFormateado[]> {
    return this.findAll();
  }
}
