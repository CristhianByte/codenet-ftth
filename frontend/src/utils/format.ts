/** Utilidades de formato: fechas bolivianas DD/MM/YYYY, dinero y exportación CSV. */

const MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

export const nombreMes = (mes: number): string => MESES[mes - 1] || '';

/** Convierte cualquier fecha (YYYY-MM-DD o ISO con hora) a DD/MM/YYYY sin desfase de zona horaria. */
export const formatFecha = (valor?: string | Date | null): string => {
  if (!valor) return '—';
  const texto = valor instanceof Date ? valor.toISOString() : String(valor);
  const soloFecha = texto.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (soloFecha) return `${soloFecha[3]}/${soloFecha[2]}/${soloFecha[1]}`;
  const fecha = new Date(texto);
  if (Number.isNaN(fecha.getTime())) return '—';
  const dd = String(fecha.getDate()).padStart(2, '0');
  const mm = String(fecha.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${fecha.getFullYear()}`;
};

/** Fecha de hoy en YYYY-MM-DD para inputs type="date". */
export const hoyISO = (): string => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};

/** Año y mes de una fecha guardada como YYYY-MM-DD. */
export const partesFecha = (valor?: string) => {
  const texto = String(valor || '');
  const anio = Number(texto.slice(0, 4)) || 0;
  const mes = Number(texto.slice(5, 7)) || 0;
  return { anio, mes };
};

export const formatoBs = (valor: number): string =>
  `Bs ${Number(valor || 0).toLocaleString('es-BO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const formatoUsd = (valor: number): string =>
  `$${Number(valor || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const num = (valor: string | number | undefined | null): number => Number(valor) || 0;

/** Descarga un CSV con BOM para que Excel respete los acentos. */
export const descargarCsv = (nombre: string, filas: (string | number)[][]): void => {
  const contenido = filas
    .map((fila) =>
      fila
        .map((celda) => `"${String(celda ?? '').replace(/"/g, '""')}"`)
        .join(','),
    )
    .join('\r\n');
  const blob = new Blob([`\uFEFF${contenido}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = nombre.endsWith('.csv') ? nombre : `${nombre}.csv`;
  document.body.appendChild(enlace);
  enlace.click();
  document.body.removeChild(enlace);
  URL.revokeObjectURL(url);
};

/** Escape basic para imprimir texto en PDF con jsPDF (helvetica no soporta todos los unicode). */
export const textoPdf = (valor: string): string =>
  String(valor || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\x20-\x7E]/g, '');
