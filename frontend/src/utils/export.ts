/** Plantillas de exportación PDF de liquidación CodeNet FTTH. */

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { addLogoWatermark } from '../services/pdfWatermark';
import type { Orden, UserProfile } from '../types';
import { formatoBs, formatoUsd, formatFecha, nombreMes, textoPdf } from './format';
import { formatearTecnicos } from './nombres';
import { etiquetaTipoEvento, usdDeOrden } from './precios';

type DocConTabla = jsPDF & { lastAutoTable?: { finalY: number } };

export interface FilaConsolidadoExport {
  tecnicoId: string;
  ordenes: number;
  completadas: number;
  desglose: { cantidad: number }[];
  totalBs: number;
  exchangeRate: number;
  totalUsd: number;
}

export interface DatosExportacionPdf {
  ordenes: Orden[];
  perfiles: UserProfile[];
  mes: string;
  anio: string;
  totalBs: number;
  totalUsd: number;
  consolidado: FilaConsolidadoExport[];
}

export type ModoPdf = 'detalle' | 'consolidado';

export const tituloPeriodo = (mes: string, anio: string): string => {
  const anioTexto = anio === 'todos' ? String(new Date().getFullYear()) : anio;
  const mesTexto = mes === 'todos' ? 'TODOS LOS MESES' : nombreMes(Number(mes)).toUpperCase();
  return `${mesTexto} ${anioTexto}`;
};

/** Columnas del detalle de liquidación: sin materiales, con observaciones. */
export const filasDetalle = (ordenes: Orden[], perfiles: UserProfile[]): (string | number)[][] =>
  ordenes.map((orden) => [
    orden.numSolicitud,
    orden.nombreCliente,
    formatFecha(orden.fechaRecepcion),
    etiquetaTipoEvento(orden.tipoEvento),
    formatearTecnicos(perfiles, orden),
    orden.estadoOt,
    orden.observaciones?.trim() || '—',
    Number(orden.precioBs || 0),
    usdDeOrden(orden, perfiles),
  ]);

export const CABECERA_DETALLE = [
  'N° Solicitud', 'Cliente', 'Fecha', 'Tipo de evento', 'Técnico',
  'Estado', 'OBSERVACIONES', 'Total Bs', 'Total USD',
];

/** Genera y descarga la planilla PDF de liquidación o la consolidada por técnico. */
export const generarPdfLiquidacion = async (
  datos: DatosExportacionPdf,
  modo: ModoPdf,
): Promise<void> => {
  const doc: DocConTabla = new jsPDF('landscape', 'pt', 'letter');
  const ancho = doc.internal.pageSize.getWidth();

  doc.setFillColor(7, 13, 25);
  doc.rect(0, 0, ancho, 70, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.setTextColor(255, 255, 255);
  doc.text(
    modo === 'consolidado'
      ? 'CODENET FTTH - PLANILLA CONSOLIDADA POR TECNICO'
      : 'CODENET FTTH - PLANILLA DE LIQUIDACION MENSUAL',
    36,
    30,
  );
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(190, 230, 210);
  doc.text(`PERIODO: ${tituloPeriodo(datos.mes, datos.anio)}`, 36, 50);

  if (modo === 'consolidado') {
    autoTable(doc, {
      startY: 84,
      head: [[
        'Tecnico', 'Ordenes', 'Completadas', 'Nueva', 'Nueva + STB',
        'Solo STB', 'Falla/Reclamo', 'Total Bs', 'Cambio', 'Total USD',
      ]],
      body: datos.consolidado.map((fila) => [
        textoPdf(formatearTecnicos(datos.perfiles, { tecnicoId: fila.tecnicoId })),
        fila.ordenes,
        fila.completadas,
        ...fila.desglose.map((d) => d.cantidad),
        fila.totalBs.toFixed(2),
        fila.exchangeRate.toFixed(2),
        fila.totalUsd.toFixed(2),
      ]),
      theme: 'striped',
      headStyles: { fillColor: [37, 99, 235], textColor: 255, fontSize: 8, fontStyle: 'bold' },
      styles: { fontSize: 8, cellPadding: 5 },
      margin: { left: 36, right: 36 },
    });
  } else {
    autoTable(doc, {
      startY: 84,
      head: [[
        'N Solicitud', 'Cliente', 'Fecha', 'Tipo de evento', 'Tecnico',
        'Estado', 'OBSERVACIONES', 'Bs', 'USD',
      ]],
      body: filasDetalle(datos.ordenes, datos.perfiles).map((fila) =>
        fila.map((celda) => textoPdf(String(celda))),
      ),
      theme: 'striped',
      headStyles: { fillColor: [37, 99, 235], textColor: 255, fontSize: 8, fontStyle: 'bold' },
      styles: { fontSize: 7.5, cellPadding: 4 },
      margin: { left: 36, right: 36 },
    });
  }

  const finalY = (doc.lastAutoTable?.finalY || 100) + 24;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(37, 99, 235);
  doc.text(
    modo === 'consolidado'
      ? `TOTAL GENERAL: ${datos.consolidado.reduce((s, f) => s + f.totalBs, 0).toFixed(2)} Bs / ${datos.consolidado.reduce((s, f) => s + f.totalUsd, 0).toFixed(2)} USD`
      : `${formatoBs(datos.totalBs)} / ${formatoUsd(datos.totalUsd)}`,
    36,
    finalY,
  );
  doc.setFontSize(8);
  doc.setTextColor(90, 100, 95);
  doc.text('Generado por CodeNet FTTH • Bolivia', 36, finalY + 16);

  await addLogoWatermark(doc, { width: 280, opacity: 0.06 });
  doc.save(
    modo === 'consolidado'
      ? 'Planilla_Consolidada_Tecnicos.pdf'
      : `Liquidacion_FTTH_${datos.anio}_${datos.mes}.pdf`,
  );
};
