import { Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';

const logger = new Logger('MigracionHistorica');

interface ParejaColumna {
  heredada: string;
  actual: string;
  conversion?: string;
}

interface ColumnaInfo {
  column_name: string;
  data_type: string;
  udt_name: string;
}

/** Columnas antiguas en snake_case que pueden existir en una BD ya poblada. */
const PAREJAS: ParejaColumna[] = [
  { heredada: 'numero_solicitud', actual: 'numeroSolicitud' },
  { heredada: 'id_ot', actual: 'idOt' },
  {
    heredada: 'fecha_recepcion',
    actual: 'fechaRecepcion',
    conversion: `CASE
      WHEN "fecha_recepcion"::text ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}' THEN "fecha_recepcion"::date
      WHEN "fecha_recepcion"::text ~ '^[0-9]{2}/[0-9]{2}/[0-9]{4}' THEN to_date("fecha_recepcion"::text, 'DD/MM/YYYY')
      ELSE NULL END`,
  },
  { heredada: 'tipo_evento', actual: 'tipoEvento' },
  { heredada: 'nombre_cliente', actual: 'nombreCliente' },
  { heredada: 'telefono_cliente', actual: 'telefonoCliente' },
  { heredada: 'departamento', actual: 'departamento' },
  { heredada: 'provincia', actual: 'provincia' },
  { heredada: 'localidad', actual: 'localidad' },
  { heredada: 'direccion', actual: 'direccion' },
  { heredada: 'estado', actual: 'estado' },
  { heredada: 'caja_nap', actual: 'cajaNap' },
  { heredada: 'puerto_nap', actual: 'puertoNap' },
  { heredada: 'nodo_olt', actual: 'nodoOlt' },
  { heredada: 'observaciones', actual: 'observaciones' },
];

/** Columnas heredadas de access_logs hacia el esquema actual de AccessLog. */
const LOG_PAREJAS: { heredadas: string[]; actual: string; fecha?: boolean }[] = [
  { heredadas: ['created_at', 'createdAt', 'fecha'], actual: 'fechaHora', fecha: true },
  { heredadas: ['username', 'user', 'email'], actual: 'usuario' },
  { heredadas: ['ip_address', 'ipAddress'], actual: 'ip' },
  { heredadas: ['action', 'event', 'tipo'], actual: 'evento' },
  { heredadas: ['user_agent', 'userAgent', 'navegador'], actual: 'browser' },
  { heredadas: ['details', 'description', 'descripcion'], actual: 'detalle' },
];

/** Rescata los 104 registros históricos de access_logs a las columnas actuales. */
const rescatarLogs = async (dataSource: DataSource): Promise<void> => {
  let columnas: Array<{ column_name: string }>;
  try {
    columnas = await dataSource.query(
      `SELECT column_name FROM information_schema.columns
       WHERE table_schema = 'public' AND table_name = 'access_logs'`,
    );
  } catch (error) {
    logger.warn(`No se pudo inspeccionar access_logs: ${String(error)}`);
    return;
  }

  const existentes = new Set(columnas.map((columna) => columna.column_name));
  for (const pareja of LOG_PAREJAS) {
    if (!existentes.has(pareja.actual)) continue;
    const heredada = pareja.heredadas.find((nombre) => existentes.has(nombre));
    if (!heredada) continue;

    const valor = pareja.fecha
      ? `CASE
          WHEN "${heredada}"::text ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}' THEN "${heredada}"::timestamp
          WHEN "${heredada}"::text ~ '^[0-9]{2}/[0-9]{2}/[0-9]{4}' THEN to_timestamp("${heredada}"::text, 'DD/MM/YYYY HH24:MI:SS')
          ELSE "${heredada}"::timestamp END`
      : `"${heredada}"::varchar`;

    const sql = `UPDATE "access_logs"
      SET "${pareja.actual}" = ${valor}
      WHERE ("${pareja.actual}" IS NULL OR "${pareja.actual}" = '')
        AND "${heredada}" IS NOT NULL`;

    try {
      await dataSource.query(sql);
      logger.log(`♻️ Rescatado access_logs: ${heredada} → ${pareja.actual}`);
    } catch (error) {
      logger.warn(`No se pudo migrar ${heredada}: ${String(error)}`);
    }
  }
};

/** Columnas que nunca deben rellenarse automáticamente. */
const EXCLUIDAS = new Set(['id', 'username', 'email', 'numeroSerie']);

/** Claves foráneas: rellenarlas con 0 rompe las restricciones FK en PostgreSQL. */
const esClaveForanea = (nombre: string): boolean =>
  nombre.endsWith('Id') || nombre.endsWith('_id');

/** Valores especiales por nombre de columna antes de aplicar la regla por tipo. */
const VALORES_ESPECIALES: Record<string, string> = {
  departamento: `'La Paz'`,
  equipoMarca: `'ZTE'`,
  equipoModelo: `'F6600P'`,
  exchangeRate: '6.96',
};

/** Rellena cualquier NULL con un valor compatible para evitar ALTER ... SET NOT NULL. */
const sanearNulos = async (dataSource: DataSource): Promise<void> => {
  const tablas: Array<{ table_name: string }> = await dataSource.query(
    `SELECT table_name FROM information_schema.tables
     WHERE table_schema = 'public' AND table_type = 'BASE TABLE'`,
  );

  for (const tabla of tablas) {
    const nombreTabla = tabla.table_name;
    const columnas: ColumnaInfo[] = await dataSource.query(
      `SELECT column_name, data_type, udt_name FROM information_schema.columns
       WHERE table_schema = 'public' AND table_name = $1`,
      [nombreTabla],
    );

    for (const columna of columnas) {
      const nombre = columna.column_name;
      if (EXCLUIDAS.has(nombre) || esClaveForanea(nombre)) continue;

      let valor: string | null = null;
      if (nombre === 'isActive' || nombre === 'activo') valor = 'true';
      else if (VALORES_ESPECIALES[nombre]) valor = VALORES_ESPECIALES[nombre];
      else {
        const tipo = columna.data_type.toLowerCase();
        if (tipo === 'character varying' || tipo === 'text' || tipo === 'character') valor = `''`;
        else if (
          tipo === 'integer' ||
          tipo === 'bigint' ||
          tipo === 'smallint' ||
          tipo === 'numeric' ||
          tipo === 'decimal' ||
          tipo === 'double precision' ||
          tipo === 'real'
        ) {
          valor = '0';
        } else if (tipo === 'boolean') valor = 'false';
      }
      if (!valor) continue;

      const sql = `UPDATE "${nombreTabla}" SET "${nombre}" = ${valor} WHERE "${nombre}" IS NULL`;
      try {
        await dataSource.query(sql);
      } catch (error) {
        logger.warn(`No se pudo sanear ${nombreTabla}.${nombre}: ${String(error)}`);
      }
    }
  }
};

/** Pone en NULL las referencias de técnico que no existen en "usuarios" (ceros huérfanos). */
const limpiarTecnicosHuerfanos = async (dataSource: DataSource): Promise<void> => {
  let columnas: Array<{ column_name: string }> = [];
  try {
    columnas = await dataSource.query(
      `SELECT column_name FROM information_schema.columns
       WHERE table_schema = 'public' AND table_name = 'ordenes_trabajo'`,
    );
  } catch (error) {
    logger.warn(`No se pudieron inspeccionar las FK de ordenes_trabajo: ${String(error)}`);
    return;
  }

  const existentes = new Set(columnas.map((columna) => columna.column_name));
  for (const columna of ['tecnicoId', 'tecnico2Id']) {
    if (!existentes.has(columna)) continue;
    const sql = `UPDATE "ordenes_trabajo" ot
      SET "${columna}" = NULL
      WHERE ot."${columna}" IS NOT NULL
        AND NOT EXISTS (SELECT 1 FROM "usuarios" u WHERE u.id = ot."${columna}")`;
    try {
      await dataSource.query(sql);
      logger.log(`🧹 Limpiadas referencias huérfanas en ordenes_trabajo.${columna}`);
    } catch (error) {
      logger.warn(`No se pudo limpiar ordenes_trabajo.${columna}: ${String(error)}`);
    }
  }
};

/**
 * 1) Rescata columnas snake_case hacia camelCase en ordenes_trabajo.
 * 2) Rescata columnas heredadas de access_logs.
 * 3) Sanea NULL evitando claves foráneas.
 * 4) Limpia referencias de técnico huérfanas antes de synchronize().
 * No borra tablas ni filas.
 */
export const rescatarColumnasHistoricas = async (dataSource: DataSource): Promise<void> => {
  if (!dataSource.isInitialized) return;

  let columnas: Array<{ column_name: string }>;
  try {
    columnas = await dataSource.query(
      `SELECT column_name FROM information_schema.columns
       WHERE table_schema = 'public' AND table_name = 'ordenes_trabajo'`,
    );
  } catch (error) {
    logger.warn(`No se pudo inspeccionar ordenes_trabajo: ${String(error)}`);
    return;
  }

  const existentes = new Set(columnas.map((columna) => columna.column_name));
  for (const pareja of PAREJAS) {
    if (!existentes.has(pareja.heredada) || !existentes.has(pareja.actual)) continue;

    const valor = pareja.conversion || `"${pareja.heredada}"::varchar`;
    const sql = `UPDATE "ordenes_trabajo"
      SET "${pareja.actual}" = ${valor}
      WHERE ("${pareja.actual}" IS NULL OR "${pareja.actual}" = '')
        AND "${pareja.heredada}" IS NOT NULL`;

    try {
      await dataSource.query(sql);
      logger.log(`♻️ Rescatado ${pareja.heredada} → ${pareja.actual}`);
    } catch (error) {
      logger.warn(`No se pudo migrar ${pareja.heredada}: ${String(error)}`);
    }
  }

  await rescatarLogs(dataSource);
  await sanearNulos(dataSource);
  // Antes de synchronize(): evita FK con id 0 que no existe en "usuarios".
  await limpiarTecnicosHuerfanos(dataSource);
};
