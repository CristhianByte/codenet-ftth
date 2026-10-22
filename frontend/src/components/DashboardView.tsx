import React, { useState, useEffect } from 'react';
import {
  ClipboardList,
  DollarSign,
  Calendar,
  Layers,
  Sparkles,
  ArrowUpRight,
  TrendingUp,
  Clock,
  CheckCircle2,
  FileDown,
  PlusCircle,
  Activity,
  HardDrive,
} from 'lucide-react';
import { api } from '../services/api';
import type { NavigationTab } from './Sidebar';

interface DashboardViewProps {
  onNavigate: (tab: NavigationTab) => void;
  user: any;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onNavigate, user }) => {
  const [stats, setStats] = useState<any>(null);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [statsData, ordersData] = await Promise.all([
        api.getStatistics(),
        api.getWorkOrders({ limit: 5 }),
      ]);
      setStats(statsData);
      setRecentOrders(ordersData.data || []);
    } catch (err) {
      console.error('Error al cargar datos del dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="space-y-6">
      {/* Saludo y Resumen */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-[#16253b] to-slate-900 p-5 rounded-2xl border border-slate-800 shadow-xl">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-black text-white">
              Bienvenido, {user?.nombre || 'Técnico'}
            </h2>
            <span className="px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800 text-[10px] font-bold">
              En Línea
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Panel de Control de Instalaciones FTTH • Contratista JH7 SRL LPZ
          </p>
        </div>

        {/* Acciones Rápidas */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('ai-scanner')}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#f58a3a] to-[#ffb066] hover:from-[#ea7925] hover:to-[#ffa24d] text-slate-950 font-extrabold text-xs shadow-md transition-all"
          >
            <Sparkles className="w-3.5 h-3.5 text-slate-950" />
            <span>Escanear OT con IA</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('work-orders')}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs border border-slate-700 transition-all"
          >
            <PlusCircle className="w-3.5 h-3.5 text-sky-400" />
            <span>Nueva Orden</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('reports')}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs border border-slate-700 transition-all"
          >
            <FileDown className="w-3.5 h-3.5 text-orange-400" />
            <span>Reporte PDF</span>
          </button>
        </div>
      </div>

      {/* Tarjetas KPI Principales */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Total Liquidación Ganancias en Bs */}
        <div className="glass-panel p-4 rounded-2xl relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Total Liquidación (Bs)</span>
            <div className="p-2 rounded-xl bg-emerald-950/80 border border-emerald-800/60 text-emerald-400">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-white">
              {stats?.kpis?.totalGananciasBs?.toLocaleString() || '0'} <span className="text-xs font-normal text-emerald-400">Bs</span>
            </div>
            <div className="text-xs text-slate-400 flex items-center gap-1 mt-1">
              <span>Equivalente:</span>
              <span className="font-bold text-white">
                ${stats?.kpis?.totalGananciasUsd?.toLocaleString() || '0'} USD
              </span>
            </div>
          </div>
        </div>

        {/* KPI 2: Total Órdenes Registradas */}
        <div className="glass-panel p-4 rounded-2xl relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Órdenes Procesadas</span>
            <div className="p-2 rounded-xl bg-sky-950/80 border border-sky-800/60 text-sky-400">
              <ClipboardList className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-white">
              {stats?.kpis?.totalOrdenes || 0}
            </div>
            <div className="text-xs text-slate-400 flex items-center gap-1 mt-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Instalaciones validadas</span>
            </div>
          </div>
        </div>

        {/* KPI 3: Metros de Cable Drop Instalados */}
        <div className="glass-panel p-4 rounded-2xl relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Cable Drop Óptico</span>
            <div className="p-2 rounded-xl bg-orange-950/80 border border-orange-800/60 text-orange-400">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-white">
              {stats?.kpis?.totalMetrosFibra || 0} <span className="text-xs font-normal text-orange-400">metros</span>
            </div>
            <div className="text-xs text-slate-400 flex items-center gap-1 mt-1">
              <span>Tendido aéreo postes Entel</span>
            </div>
          </div>
        </div>

        {/* KPI 4: Tarifa de Conversión y Moneda */}
        <div className="glass-panel p-4 rounded-2xl relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Cotización Vigente</span>
            <div className="p-2 rounded-xl bg-slate-800 border border-slate-700 text-cyan-400">
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-white">1$ = 12 Bs</div>
            <div className="text-xs text-slate-400 flex items-center gap-1 mt-1">
              <span>Nueva Instalación: 160 Bs</span>
            </div>
          </div>
        </div>
      </div>

      {/* Gráficos Estadísticos Interactivos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gráfico 1: Distribución por Tipo de Instalación */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#f58a3a]" />
                Distribución por Tipo de Evento / Instalación
              </h3>
              <p className="text-[11px] text-slate-400">Cantidad acumulada según tarifario contratista</p>
            </div>
          </div>

          <div className="space-y-3 mt-4">
            {stats?.graficoTiposInstalacion?.map((item: any, i: number) => {
              const maxVal = Math.max(...stats.graficoTiposInstalacion.map((t: any) => t.value), 1);
              const pct = Math.round((item.value / maxVal) * 100);
              return (
                <div key={i} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-300 font-medium">{item.name}</span>
                    <span className="text-white font-bold">{item.value} órdenes</span>
                  </div>
                  <div className="w-full bg-slate-800/80 rounded-full h-2.5 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.max(pct, 4)}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Gráfico 2: Consumo de Materiales en Campo */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <HardDrive className="w-4 h-4 text-sky-400" />
                Consumo Total de Materiales en el Mes
              </h3>
              <p className="text-[11px] text-slate-400">Sumatoria física utilizada por los técnicos</p>
            </div>
          </div>

          <div className="space-y-3 mt-4">
            {stats?.graficoMateriales?.map((mat: any, i: number) => {
              const maxMat = Math.max(...stats.graficoMateriales.map((m: any) => m.cantidad), 1);
              const pct = Math.round((mat.cantidad / maxMat) * 100);
              return (
                <div key={i} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-300 font-medium">{mat.material}</span>
                    <span className="text-white font-bold">{mat.cantidad}</span>
                  </div>
                  <div className="w-full bg-slate-800/80 rounded-full h-2.5 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.max(pct, 4)}%`,
                        backgroundColor: mat.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Tabla de Órdenes Recientes */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-800">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-white">Órdenes de Trabajo Recientes (MOA)</h3>
            <p className="text-[11px] text-slate-400">Últimas instalaciones sincronizadas en el sistema</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('work-orders')}
            className="text-xs text-sky-400 hover:text-sky-300 font-semibold flex items-center gap-1"
          >
            <span>Ver todas las órdenes</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/80 text-slate-400 text-[11px] uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-2.5 px-3">Solicitud</th>
                <th className="py-2.5 px-3">Cliente</th>
                <th className="py-2.5 px-3">Ubicación</th>
                <th className="py-2.5 px-3">Caja NAP</th>
                <th className="py-2.5 px-3">Tarifa</th>
                <th className="py-2.5 px-3">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {recentOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-6 text-slate-500">
                    No hay órdenes recientes disponibles.
                  </td>
                </tr>
              ) : (
                recentOrders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-2.5 px-3 font-mono font-bold text-[#ffb066]">
                      {ord.numSolicitud}
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-white">
                      {ord.nombreCliente}
                    </td>
                    <td className="py-2.5 px-3 text-slate-300">
                      {ord.ciudadLocalidad} • {ord.direccion?.slice(0, 24)}...
                    </td>
                    <td className="py-2.5 px-3 text-cyan-300 font-mono">
                      {ord.cajaNap || 'S/N'} {ord.puertoNap}
                    </td>
                    <td className="py-2.5 px-3 font-bold text-emerald-400">
                      {ord.precioTotalBs} Bs <span className="text-[10px] text-slate-400">(${ord.precioTotalUsd})</span>
                    </td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          ord.estadoOt === 'COMPLETADA'
                            ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                            : ord.estadoOt === 'HOY'
                            ? 'bg-sky-950 text-sky-400 border border-sky-800'
                            : ord.estadoOt === 'REZAGADA'
                            ? 'bg-red-950 text-red-400 border border-red-800'
                            : 'bg-amber-950 text-amber-400 border border-amber-800'
                        }`}
                      >
                        {ord.estadoOt}
                      </span>
                    </td>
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
