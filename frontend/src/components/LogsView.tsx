import React, { useState, useEffect } from 'react';
import { ShieldCheck, RefreshCw, Filter, Globe, Monitor, Clock, AlertTriangle } from 'lucide-react';
import { api } from '../services/api';

export const LogsView: React.FC = () => {
  const [logs, setLogs] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [filterEvento, setFilterEvento] = useState('TODOS');
  const [loading, setLoading] = useState(false);

  const loadLogs = async () => {
    setLoading(true);
    try {
      const res = await api.getAccessLogs({
        evento: filterEvento === 'TODOS' ? undefined : filterEvento,
        limit: 100,
      });
      setLogs(res.data || []);
      setTotal(res.total || 0);
    } catch (err) {
      console.error('Error al cargar logs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, [filterEvento]);

  return (
    <div className="space-y-6">
      {/* Cabecera */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-[#f58a3a]" />
            Auditoría y Logs de Acceso al Sistema
          </h2>
          <p className="text-xs text-slate-400">
            Registro de eventos de autenticación, ingresos, salidas, dirección IP, navegador y bloqueos de seguridad
          </p>
        </div>

        {/* Filtro por Evento y Recarga */}
        <div className="flex items-center gap-2">
          <select
            value={filterEvento}
            onChange={(e) => setFilterEvento(e.target.value)}
            className="bg-slate-900 border border-slate-700 text-xs text-white rounded-xl px-3 py-2 font-semibold"
          >
            <option value="TODOS">Todos los Eventos ({total})</option>
            <option value="INGRESO">Ingresos Exitosos</option>
            <option value="SALIDA">Cierres de Sesión</option>
            <option value="INTENTO_FALLIDO">Intentos Fallidos</option>
            <option value="BLOQUEO_CUENTA">Bloqueos de Cuenta (3 Intentos)</option>
            <option value="RECUPERACION_PASSWORD">Recuperación de Clave</option>
          </select>

          <button
            type="button"
            onClick={loadLogs}
            className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl"
            title="Recargar logs"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Tabla de Logs de Auditoría */}
      <div className="glass-panel rounded-2xl overflow-hidden border border-slate-800">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0b1320] text-slate-400 text-[11px] uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-3">Fecha y Hora</th>
                <th className="py-3 px-3">Usuario</th>
                <th className="py-3 px-3">Evento</th>
                <th className="py-3 px-3">Dirección IP</th>
                <th className="py-3 px-3">Navegador / Browser</th>
                <th className="py-3 px-3">Detalles</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    No hay registros de auditoría para este filtro.
                  </td>
                </tr>
              ) : (
                logs.map((log) => {
                  const dateStr = new Date(log.fechaHora).toLocaleString('es-BO', {
                    dateStyle: 'short',
                    timeStyle: 'medium',
                  });

                  return (
                    <tr key={log.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-2.5 px-3 font-mono text-slate-300 whitespace-nowrap">
                        <Clock className="w-3 h-3 text-slate-500 inline mr-1" />
                        {dateStr}
                      </td>
                      <td className="py-2.5 px-3 font-bold text-white">
                        {log.user ? `${log.user.nombre} (${log.user.username})` : log.usernameIntentado || 'Desconocido'}
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-black ${
                            log.evento === 'INGRESO'
                              ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                              : log.evento === 'SALIDA'
                              ? 'bg-slate-800 text-slate-300 border border-slate-700'
                              : log.evento === 'BLOQUEO_CUENTA'
                              ? 'bg-red-950 text-red-300 border border-red-700 animate-pulse'
                              : log.evento === 'RECUPERACION_PASSWORD'
                              ? 'bg-sky-950 text-sky-300 border border-sky-800'
                              : 'bg-amber-950 text-amber-300 border border-amber-800'
                          }`}
                        >
                          {log.evento}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-cyan-300">
                        <Globe className="w-3 h-3 text-cyan-500 inline mr-1" />
                        {log.ipAddress}
                      </td>
                      <td className="py-2.5 px-3 text-slate-400 max-w-[200px] truncate">
                        <Monitor className="w-3 h-3 text-slate-500 inline mr-1" />
                        {log.browser}
                      </td>
                      <td className="py-2.5 px-3 text-slate-300 text-[11px]">
                        {log.detalles || '-'}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
