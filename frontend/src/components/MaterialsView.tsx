import React, { useState, useEffect } from 'react';
import {
  Wrench,
  Layers,
  RefreshCw,
  Calendar,
  Download,
  Filter,
  CheckCircle,
  FileSpreadsheet,
} from 'lucide-react';
import { api } from '../services/api';

export const MaterialsView: React.FC = () => {
  const [report, setReport] = useState<any | null>(null);
  const [summary, setSummary] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState<number>(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());

  const loadMaterials = async () => {
    setLoading(true);
    try {
      const [reportData, summaryData] = await Promise.all([
        api.getMonthlyReport(selectedYear, selectedMonth),
        api.getMaterialsSummary(selectedYear, selectedMonth),
      ]);
      setReport(reportData);
      setSummary(summaryData);
    } catch (err) {
      console.error('Error al cargar reporte de materiales:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMaterials();
  }, [selectedMonth, selectedYear]);

  // Exportar a CSV estilo Excel
  const handleExportCSV = () => {
    if (!report || !report.instalaciones) return;
    const headers = [
      'N°',
      'SOLICITUD',
      'CLIENTE',
      'FECHA',
      'TENSOR',
      'ACERO',
      'ANILLA',
      'DROP (m)',
      'CANAL (m)',
      'EQUIPO',
      'GRAMPAS',
      'PRECINTOS',
      'EVILLA',
      'TV STB',
      'C1',
      'C2',
      'C3',
      'AISLANTE',
      'TECNICO / AYUDANTE',
    ];

    const rows = report.instalaciones.map((o: any) => {
      const m = o.materiales || {};
      return [
        o.nro,
        o.numSolicitud,
        `"${o.nombreCliente}"`,
        o.fecha,
        m.tensorDrop ?? 0,
        m.cintaAcero ?? 0,
        m.anillasGuia ?? 0,
        m.cableDrop ?? 0,
        m.cableCanal ?? 0,
        m.equiposRouter ?? 1,
        m.grampas8mm ?? 0,
        m.precintos ?? 0,
        m.evillas ?? 0,
        m.stbDecodificadores ? `${m.stbDecodificadores}A` : '',
        m.conectorC1 ?? 0,
        m.conectorC2 ?? 0,
        m.conectorC3 ?? 0,
        m.cintaAislante ? `${m.cintaAislante}M` : '',
        `"${o.ayudante || o.tecnico}"`,
      ].join(';');
    });

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(';'), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Planilla_Materiales_${selectedMonth}_${selectedYear}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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
            <Wrench className="w-6 h-6 text-[#f58a3a]" />
            Planilla y Control Mensual de Materiales
          </h2>
          <p className="text-xs text-slate-400">
            Formato oficial de la contratista JH7 SRL LPZ con sumatoria total de consumos físicos
          </p>
        </div>

        {/* Filtros de Mes / Año y Botón Exportar */}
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
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs border border-slate-700 transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline">Exportar CSV</span>
          </button>
        </div>
      </div>

      {/* Tarjetas de Sumatoria Total del Mes (Punto 2 de la solución) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800 text-center">
          <span className="text-[10px] text-slate-400 uppercase font-semibold block">Total Drop Óptico</span>
          <span className="text-xl font-black text-orange-400">
            {summary?.totales?.cableDropMetros?.toLocaleString() || 0} <span className="text-xs font-normal">m</span>
          </span>
        </div>

        <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800 text-center">
          <span className="text-[10px] text-slate-400 uppercase font-semibold block">Cable Canal</span>
          <span className="text-xl font-black text-white">
            {summary?.totales?.cableCanalMetros || 0} <span className="text-xs font-normal">m</span>
          </span>
        </div>

        <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800 text-center">
          <span className="text-[10px] text-slate-400 uppercase font-semibold block">Total Tensores</span>
          <span className="text-xl font-black text-sky-400">
            {summary?.totales?.tensorDrop || 0}
          </span>
        </div>

        <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800 text-center">
          <span className="text-[10px] text-slate-400 uppercase font-semibold block">Grampas 8mm</span>
          <span className="text-xl font-black text-white">
            {summary?.totales?.grampas8mm || 0}
          </span>
        </div>

        <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800 text-center">
          <span className="text-[10px] text-slate-400 uppercase font-semibold block">Decos STB</span>
          <span className="text-xl font-black text-purple-400">
            {summary?.totales?.stbDecodificadores || 0}
          </span>
        </div>

        <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800 text-center">
          <span className="text-[10px] text-slate-400 uppercase font-semibold block">Routers ONT</span>
          <span className="text-xl font-black text-cyan-400">
            {summary?.totales?.equiposRouter || 0}
          </span>
        </div>
      </div>

      {/* Planilla de Excel Réplica Exacta */}
      <div className="glass-panel rounded-2xl overflow-hidden border border-slate-800">
        <div className="p-4 bg-[#0b1320] border-b border-slate-800 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              PLANILLA DE INSTALACIONES {meses[selectedMonth - 1]?.toUpperCase()} {selectedYear}
            </h3>
          </div>
          <span className="text-xs text-slate-400">
            {report?.instalaciones?.length || 0} registros registrados
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-center text-xs border-collapse">
            <thead className="bg-slate-950 text-slate-300 text-[10px] uppercase font-extrabold tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-2.5 px-2 border-r border-slate-800">N°</th>
                <th className="py-2.5 px-3 border-r border-slate-800 text-left">SOLICITUD</th>
                <th className="py-2.5 px-4 border-r border-slate-800 text-left">NOMBRE DEL CLIENTE</th>
                <th className="py-2.5 px-2 border-r border-slate-800">FECHA</th>
                <th className="py-2.5 px-2 border-r border-slate-800">TENSOR</th>
                <th className="py-2.5 px-2 border-r border-slate-800">ACERO</th>
                <th className="py-2.5 px-2 border-r border-slate-800">ANILLA</th>
                <th className="py-2.5 px-2 border-r border-slate-800 text-[#ffb066]">DROP</th>
                <th className="py-2.5 px-2 border-r border-slate-800">CANAL</th>
                <th className="py-2.5 px-2 border-r border-slate-800">EQUIPO</th>
                <th className="py-2.5 px-2 border-r border-slate-800">GRAM</th>
                <th className="py-2.5 px-2 border-r border-slate-800">PRESINTO</th>
                <th className="py-2.5 px-2 border-r border-slate-800">EVILLA</th>
                <th className="py-2.5 px-2 border-r border-slate-800 text-pink-400">TV STB</th>
                <th className="py-2.5 px-1.5 border-r border-slate-800">C.1</th>
                <th className="py-2.5 px-1.5 border-r border-slate-800">C.2</th>
                <th className="py-2.5 px-1.5 border-r border-slate-800">C.3</th>
                <th className="py-2.5 px-2 border-r border-slate-800">AISLANTE</th>
                <th className="py-2.5 px-3 text-left">OBS. / TÉCNICO</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono text-[11px]">
              {report?.instalaciones?.length === 0 ? (
                <tr>
                  <td colSpan={19} className="py-10 text-center text-slate-500 font-sans">
                    No hay instalaciones registradas en este mes.
                  </td>
                </tr>
              ) : (
                report?.instalaciones?.map((o: any) => {
                  const m = o.materiales || {};
                  return (
                    <tr key={o.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-2 px-2 border-r border-slate-800 font-bold text-slate-400">
                        {o.nro}.-
                      </td>
                      <td className="py-2 px-3 border-r border-slate-800 font-bold text-[#ffb066] text-left">
                        {o.numSolicitud}
                      </td>
                      <td className="py-2 px-4 border-r border-slate-800 font-sans font-semibold text-white text-left whitespace-nowrap">
                        {o.nombreCliente}
                      </td>
                      <td className="py-2 px-2 border-r border-slate-800 text-slate-300">
                        {o.fecha}
                      </td>
                      <td className="py-2 px-2 border-r border-slate-800 font-bold text-white">
                        {m.tensorDrop ?? '-'}
                      </td>
                      <td className="py-2 px-2 border-r border-slate-800 text-slate-400">
                        {m.cintaAcero ? m.cintaAcero : ''}
                      </td>
                      <td className="py-2 px-2 border-r border-slate-800 text-slate-400">
                        {m.anillasGuia ? m.anillasGuia : ''}
                      </td>
                      <td className="py-2 px-2 border-r border-slate-800 font-black text-orange-400">
                        {m.cableDrop ?? 0}
                      </td>
                      <td className="py-2 px-2 border-r border-slate-800 text-slate-300">
                        {m.cableCanal ? Number(m.cableCanal).toFixed(2) : ''}
                      </td>
                      <td className="py-2 px-2 border-r border-slate-800 font-bold text-cyan-300">
                        {m.equiposRouter ?? 1}
                      </td>
                      <td className="py-2 px-2 border-r border-slate-800 text-slate-300">
                        {m.grampas8mm ?? 0}
                      </td>
                      <td className="py-2 px-2 border-r border-slate-800 text-slate-400">
                        {m.precintos ? m.precintos : ''}
                      </td>
                      <td className="py-2 px-2 border-r border-slate-800 text-slate-400">
                        {m.evillas ? m.evillas : ''}
                      </td>
                      {/* Columna TV STB Destacada en Rosa como en el Excel */}
                      <td className="py-2 px-2 border-r border-slate-800 bg-pink-950/40 text-pink-300 font-black">
                        {m.stbDecodificadores ? `${m.stbDecodificadores}A` : ''}
                      </td>
                      <td className="py-2 px-1.5 border-r border-slate-800 text-slate-400">
                        {m.conectorC1 ? m.conectorC1 : ''}
                      </td>
                      <td className="py-2 px-1.5 border-r border-slate-800 text-slate-400">
                        {m.conectorC2 ? m.conectorC2 : ''}
                      </td>
                      <td className="py-2 px-1.5 border-r border-slate-800 text-slate-400">
                        {m.conectorC3 ? m.conectorC3 : ''}
                      </td>
                      <td className="py-2 px-2 border-r border-slate-800 text-slate-400">
                        {m.cintaAislante ? `${m.cintaAislante}M.` : ''}
                      </td>
                      <td className="py-2 px-3 font-sans text-left text-slate-300 font-semibold uppercase text-[10px]">
                        {o.ayudante || 'NESTOR'}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
            {/* Fila Inferior con Sumatorias Totales */}
            {report?.instalaciones?.length > 0 && (
              <tfoot className="bg-[#0f172a] font-extrabold text-[11px] text-white border-t-2 border-slate-700">
                <tr>
                  <td colSpan={4} className="py-3 px-3 text-right font-sans uppercase text-sky-400 border-r border-slate-800">
                    TOTALES ACUMULADOS DEL MES:
                  </td>
                  <td className="py-3 px-2 border-r border-slate-800 font-black text-sky-300">
                    {summary?.totales?.tensorDrop}
                  </td>
                  <td className="py-3 px-2 border-r border-slate-800">
                    {summary?.totales?.cintaAcero}
                  </td>
                  <td className="py-3 px-2 border-r border-slate-800">
                    {summary?.totales?.anillasGuia}
                  </td>
                  <td className="py-3 px-2 border-r border-slate-800 font-black text-orange-400 text-sm">
                    {summary?.totales?.cableDropMetros}m
                  </td>
                  <td className="py-3 px-2 border-r border-slate-800">
                    {summary?.totales?.cableCanalMetros}m
                  </td>
                  <td className="py-3 px-2 border-r border-slate-800 text-cyan-300">
                    {summary?.totales?.equiposRouter}
                  </td>
                  <td className="py-3 px-2 border-r border-slate-800">
                    {summary?.totales?.grampas8mm}
                  </td>
                  <td className="py-3 px-2 border-r border-slate-800">
                    {summary?.totales?.precintos}
                  </td>
                  <td className="py-3 px-2 border-r border-slate-800">
                    {summary?.totales?.evillas}
                  </td>
                  <td className="py-3 px-2 border-r border-slate-800 text-pink-300 bg-pink-950/60 font-black">
                    {summary?.totales?.stbDecodificadores}A
                  </td>
                  <td className="py-3 px-1.5 border-r border-slate-800">
                    {summary?.totales?.conectorC1}
                  </td>
                  <td className="py-3 px-1.5 border-r border-slate-800">
                    {summary?.totales?.conectorC2}
                  </td>
                  <td className="py-3 px-1.5 border-r border-slate-800">
                    {summary?.totales?.conectorC3}
                  </td>
                  <td className="py-3 px-2 border-r border-slate-800">
                    {summary?.totales?.cintaAislante}
                  </td>
                  <td className="py-3 px-3 text-emerald-400 font-sans text-xs">
                    {report?.instalaciones?.length} ÓRDENES
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </div>
  );
};
