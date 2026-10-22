import React, { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, PieChart, Layers, HardDrive, RefreshCw } from 'lucide-react';
import { api } from '../services/api';

export const StatsView: React.FC = () => {
  const [stats, setStats] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);

  const loadStats = async () => {
    setLoading(true);
    try {
      const data = await api.getStatistics();
      setStats(data);
    } catch (err) {
      console.error('Error al cargar estadísticas:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  return (
    <div className="space-y-6">
      {/* Cabecera */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-[#f58a3a]" />
            Gráficos y Métricas Estadísticas del Sistema
          </h2>
          <p className="text-xs text-slate-400">
            Visualización analítica de rendimiento, producción económica e inventario de materiales
          </p>
        </div>
        <button
          type="button"
          onClick={loadStats}
          className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Grid de Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gráfico 1: Producción por Tipo de Evento / Instalación */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-400" />
                Instalaciones por Tipo de Conexión
              </h3>
              <p className="text-[11px] text-slate-400">Distribución de servicios ejecutados en campo</p>
            </div>
            <span className="text-xs font-bold text-emerald-400">
              Total: {stats?.kpis?.totalOrdenes || 0} órdenes
            </span>
          </div>

          <div className="space-y-3 mt-4">
            {stats?.graficoTiposInstalacion?.map((item: any, i: number) => {
              const maxVal = Math.max(...stats.graficoTiposInstalacion.map((t: any) => t.value), 1);
              const pct = Math.round((item.value / maxVal) * 100);
              return (
                <div key={i} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-300 font-semibold">{item.name}</span>
                    <span className="text-white font-bold">{item.value} ({pct}%)</span>
                  </div>
                  <div className="w-full bg-slate-800/80 rounded-full h-3 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${Math.max(pct, 5)}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Gráfico 2: Consumo Físico de Materiales en Campo */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <HardDrive className="w-4 h-4 text-sky-400" />
                Consumo de Materiales Físicos en Campo
              </h3>
              <p className="text-[11px] text-slate-400">Métricas de tensores, cable drop, grampas y STBs</p>
            </div>
          </div>

          <div className="space-y-3 mt-4">
            {stats?.graficoMateriales?.map((mat: any, i: number) => {
              const maxVal = Math.max(...stats.graficoMateriales.map((m: any) => m.cantidad), 1);
              const pct = Math.round((mat.cantidad / maxVal) * 100);
              return (
                <div key={i} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-300 font-semibold">{mat.material}</span>
                    <span className="text-white font-bold">{mat.cantidad}</span>
                  </div>
                  <div className="w-full bg-slate-800/80 rounded-full h-3 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${Math.max(pct, 5)}%`,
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

      {/* Gráfico 3: Estado de Órdenes de Trabajo (Completadas vs Pendientes) */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-800">
        <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
          <Layers className="w-4 h-4 text-orange-400" />
          Proporción de Cumplimiento de Órdenes MOA
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          {stats?.graficoEstados?.map((st: any, i: number) => (
            <div key={i} className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
              <span className="text-xs text-slate-400 block font-semibold mb-1">
                {st.estado}
              </span>
              <span className="text-2xl font-black text-white">{st.cantidad}</span>
              <span className="text-[10px] text-slate-500 block mt-1">órdenes asignadas</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
