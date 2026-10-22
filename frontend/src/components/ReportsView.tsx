import React, { useState, useEffect } from 'react';
import {
  FileText,
  Download,
  DollarSign,
  Printer,
  Calendar,
  CheckCircle2,
  FileSpreadsheet,
  Layers,
  Sparkles,
} from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { api } from '../services/api';

export const ReportsView: React.FC = () => {
  const [report, setReport] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState<number>(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());

  const loadReport = async () => {
    setLoading(true);
    try {
      const data = await api.getMonthlyReport(selectedYear, selectedMonth);
      setReport(data);
    } catch (err) {
      console.error('Error al cargar reporte mensual:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReport();
  }, [selectedMonth, selectedYear]);

  // Generador de Reporte PDF Oficial con jsPDF
  const generatePdfReport = () => {
    if (!report) return;

    const doc = new jsPDF('portrait', 'pt', 'letter');
    const pageWidth = doc.internal.pageSize.getWidth();

    // 1. Cabecera Institucional
    doc.setFillColor(15, 23, 42); // slate-900
    doc.rect(0, 0, pageWidth, 75, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(255, 255, 255);
    doc.text('CODENET FTTH • PLANILLA DE LIQUIDACIÓN DE INSTALACIONES', 40, 32);

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(181, 210, 230); // marina sky
    doc.text('CONTRATISTA TELECOMUNICACIONES: JH7 SRL LPZ • ENTEL BOLIVIA', 40, 48);

    doc.setTextColor(245, 138, 58); // orange brand
    doc.text(`PERÍODO: MES ${selectedMonth} / ${selectedYear} • TIPO DE CAMBIO: 1 USD = 12 Bs`, 40, 62);

    // 2. Resumen Económico
    const econ = report.resumenEconomico || {};
    doc.setFillColor(241, 245, 249);
    doc.roundedRect(40, 90, pageWidth - 80, 55, 6, 6, 'F');

    doc.setFontSize(9);
    doc.setTextColor(30, 41, 59);
    doc.setFont('helvetica', 'bold');
    doc.text('RESUMEN DE PRODUCCIÓN Y LIQUIDACIÓN:', 50, 106);

    doc.setFont('helvetica', 'normal');
    doc.text(`Total Instalaciones: ${econ.totalInstalaciones || 0}`, 50, 122);
    doc.text(`Nuevas (160 Bs): ${econ.totalNuevas || 0}`, 170, 122);
    doc.text(`Con STB (+20 Bs): ${econ.totalConStb || 0}`, 280, 122);
    doc.text(`Solo STB (60 Bs): ${econ.totalSoloStb || 0}`, 390, 122);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(5, 150, 105); // emerald
    doc.text(`TOTAL A PAGAR: ${econ.totalBs?.toLocaleString()} Bs  ($${econ.totalUsd?.toLocaleString()} USD)`, 50, 137);

    // 3. Tabla de Órdenes Detallada con autoTable
    const tableRows = (report.instalaciones || []).map((o: any) => [
      o.nro,
      o.numSolicitud,
      o.nombreCliente,
      o.fecha,
      o.tipoEvento === 'INSTALACION_CON_STB'
        ? 'Inst. + STB'
        : o.tipoEvento === 'ADICION_STB'
        ? 'Solo STB'
        : 'Nueva Conexión',
      `${o.montoBs} Bs`,
      `$${o.montoUsd}`,
      o.ayudante || 'NESTOR',
    ]);

    autoTable(doc, {
      startY: 155,
      head: [['N°', 'Solicitud', 'Cliente', 'Fecha', 'Tipo Evento', 'Tarifa (Bs)', 'USD', 'Técnico / Ayudante']],
      body: tableRows,
      theme: 'striped',
      headStyles: {
        fillColor: [50, 96, 128], // Marina blue
        textColor: 255,
        fontSize: 8,
        fontStyle: 'bold',
      },
      styles: {
        fontSize: 7.5,
        cellPadding: 4,
      },
      columnStyles: {
        0: { cellWidth: 25, halign: 'center' },
        1: { cellWidth: 65, fontStyle: 'bold' },
        2: { cellWidth: 150 },
        3: { cellWidth: 60, halign: 'center' },
        4: { cellWidth: 75 },
        5: { cellWidth: 50, halign: 'right', fontStyle: 'bold' },
        6: { cellWidth: 45, halign: 'right' },
        7: { cellWidth: 60 },
      },
      margin: { left: 40, right: 40 },
    });

    // 4. Firmas de Conformidad
    const finalY = (doc as any).lastAutoTable.finalY + 45;
    if (finalY < 720) {
      doc.setDrawColor(148, 163, 184);
      doc.line(70, finalY, 230, finalY);
      doc.line(pageWidth - 230, finalY, pageWidth - 70, finalY);

      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 116, 139);
      doc.text('Firma y Aclaración del Técnico', 85, finalY + 12);
      doc.text('JH7 SRL LPZ - Contratista', 100, finalY + 22);

      doc.text('Firma y Sello del Supervisor', pageWidth - 215, finalY + 12);
      doc.text('Operaciones FTTH Entel', pageWidth - 200, finalY + 22);
    }

    doc.save(`Reporte_Liquidacion_FTTH_${selectedMonth}_${selectedYear}.pdf`);
  };

  const meses = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
  ];

  return (
    <div className="space-y-6">
      {/* Cabecera */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
            <FileText className="w-6 h-6 text-[#f58a3a]" />
            Liquidación de Instalaciones y Reporte en PDF
          </h2>
          <p className="text-xs text-slate-400">
            Cálculo exacto de liquidación mensual según tarifas de la contratista con generación oficial en PDF
          </p>
        </div>

        {/* Filtros de Mes / Año y Botón Descargar PDF */}
        <div className="flex items-center gap-2">
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(parseInt(e.target.value, 10))}
            className="bg-slate-900 border border-slate-700 text-xs text-white rounded-xl px-3 py-2 font-semibold"
          >
            {meses.map((m, i) => (
              <option key={i + 1} value={i + 1}>
                {m}
              </option>
            ))}
          </select>

          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value, 10))}
            className="bg-slate-900 border border-slate-700 text-xs text-white rounded-xl px-3 py-2 font-semibold"
          >
            <option value={2026}>2026</option>
            <option value={2025}>2025</option>
          </select>

          <button
            type="button"
            onClick={generatePdfReport}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white font-extrabold text-xs shadow-lg shadow-red-950/40 transition-all"
          >
            <Download className="w-4 h-4" />
            <span>Descargar Reporte en PDF</span>
          </button>
        </div>
      </div>

      {/* Tarjeta de Resumen Económico */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div>
            <span className="text-[10px] uppercase font-bold text-sky-400 tracking-wider">
              Resumen de Liquidación Económica
            </span>
            <h3 className="text-lg font-bold text-white">
              Planilla de Liquidación • {meses[selectedMonth - 1]} {selectedYear}
            </h3>
          </div>
          <div className="text-right">
            <span className="text-xs text-slate-400">Total a Percibir:</span>
            <div className="text-2xl font-black text-emerald-400">
              {report?.resumenEconomico?.totalBs?.toLocaleString() || 0} Bs
              <span className="text-xs font-normal text-slate-400 ml-1.5">
                (${report?.resumenEconomico?.totalUsd?.toLocaleString() || 0} USD)
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-400 block font-semibold">Total Instalaciones</span>
            <span className="text-xl font-bold text-white">
              {report?.resumenEconomico?.totalInstalaciones || 0}
            </span>
          </div>

          <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-400 block font-semibold">Nuevas (160 Bs)</span>
            <span className="text-xl font-bold text-sky-400">
              {report?.resumenEconomico?.totalNuevas || 0}
            </span>
          </div>

          <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-400 block font-semibold">Con STB (+20 Bs)</span>
            <span className="text-xl font-bold text-orange-400">
              {report?.resumenEconomico?.totalConStb || 0}
            </span>
          </div>

          <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-400 block font-semibold">Solo STB (60 Bs)</span>
            <span className="text-xl font-bold text-purple-400">
              {report?.resumenEconomico?.totalSoloStb || 0}
            </span>
          </div>
        </div>
      </div>

      {/* Tabla Previsualización del Reporte */}
      <div className="glass-panel rounded-2xl overflow-hidden border border-slate-800">
        <div className="p-4 bg-[#0b1320] border-b border-slate-800 flex justify-between items-center">
          <h4 className="text-xs font-bold text-white uppercase tracking-wider">
            Detalle Individual de Instalaciones por Orden de Trabajo
          </h4>
          <span className="text-xs text-slate-400">
            Tipo de cambio: 1$ = 12 Bs
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 text-[11px] uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-3">N°</th>
                <th className="py-3 px-3">Solicitud</th>
                <th className="py-3 px-3">Cliente</th>
                <th className="py-3 px-3">Fecha</th>
                <th className="py-3 px-3">Tipo de Evento</th>
                <th className="py-3 px-3">Liquidación (Bs)</th>
                <th className="py-3 px-3">Equivalente USD</th>
                <th className="py-3 px-3">Técnico / Ayudante</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {report?.instalaciones?.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-500">
                    No hay instalaciones registradas para este período.
                  </td>
                </tr>
              ) : (
                report?.instalaciones?.map((o: any) => (
                  <tr key={o.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-2.5 px-3 font-bold text-slate-400">{o.nro}</td>
                    <td className="py-2.5 px-3 font-mono font-bold text-[#ffb066]">{o.numSolicitud}</td>
                    <td className="py-2.5 px-3 font-semibold text-white">{o.nombreCliente}</td>
                    <td className="py-2.5 px-3 text-slate-300">{o.fecha}</td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-200">
                        {o.tipoEvento}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-bold text-emerald-400">{o.montoBs} Bs</td>
                    <td className="py-2.5 px-3 font-medium text-slate-300">${o.montoUsd} USD</td>
                    <td className="py-2.5 px-3 text-slate-400">{o.ayudante || o.tecnico}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
