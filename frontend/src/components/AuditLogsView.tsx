import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ShieldCheck, Search, Download, RefreshCw } from 'lucide-react';
import { useApp } from '../context/appContext';
import { descargarCsv } from '../utils/format';
import { EstadoVacio } from './ui';

export const AuditLogsView: React.FC = () => {
  const { logs, recargarLogs } = useApp();
  const [busqueda, setBusqueda] = useState('');
  const [cargando, setCargando] = useState(true);
  const [errorRed, setErrorRed] = useState('');

  /** Recarga desde GET /logs al abrir la vista y al pulsar Actualizar. */
  const actualizar = useCallback(async () => {
    setCargando(true);
    try {
      await recargarLogs();
      setErrorRed('');
    } catch (error) {
      console.error('Error al cargar los logs de auditoría:', error);
      setErrorRed('No se pudieron cargar los logs. Verifique la conexión con el servidor.');
    } finally {
      setCargando(false);
    }
  }, [recargarLogs]);

  useEffect(() => {
    const temporizador = window.setTimeout(() => {
      void actualizar();
    }, 0);
    return () => window.clearTimeout(temporizador);
  }, [actualizar]);

  const visibles = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    return logs.filter((entrada) =>
      !texto ||
      `${entrada.usuario} ${entrada.ip} ${entrada.evento} ${entrada.browser} ${entrada.detalle}`
        .toLowerCase()
        .includes(texto),
    );
  }, [logs, busqueda]);

  const exportarCsv = () => {
    descargarCsv('Logs_Acceso_CodeNet', [
      ['FECHA Y HORA', 'USUARIO', 'IP', 'EVENTO', 'BROWSER', 'DETALLE'],
      ...visibles.map((entrada) => [
        entrada.fechaHora,
        entrada.usuario,
        entrada.ip,
        entrada.evento,
        entrada.browser,
        entrada.detalle,
      ]),
    ]);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="gd-titulo text-2xl flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 gd-dorado" /> Logs de Auditoría
          </h2>
          <p className="gd-suave text-xs mt-1">
            {cargando ? 'Cargando registros del servidor…' : `${logs.length} registros reales en PostgreSQL • exclusivo del Administrador`}
          </p>
          {errorRed && <p className="text-xs text-red-400 mt-1">{errorRed}</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="relative w-full sm:w-64">
            <Search className="gd-icono-input w-4 h-4" />
            <input
              className="gd-input gd-input-con-icono"
              placeholder="Buscar usuario, IP o evento"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>
          <button type="button" className="gd-btn" disabled={cargando} onClick={() => void actualizar()}>
            <RefreshCw className={`w-4 h-4 ${cargando ? 'animate-spin' : ''}`} /> Actualizar
          </button>
          <button type="button" className="gd-btn" onClick={exportarCsv}>
            <Download className="w-4 h-4" /> Exportar CSV
          </button>
        </div>
      </div>

      <div className="glass-card overflow-hidden">
        {visibles.length === 0 ? (
          <EstadoVacio texto="Todavía no hay eventos registrados" />
        ) : (
          <div className="overflow-x-auto gd-scroll">
            <table className="gd-tabla">
              <thead>
                <tr>
                  <th>FECHA Y HORA</th>
                  <th>USUARIO</th>
                  <th>IP</th>
                  <th>EVENTO</th>
                  <th>BROWSER</th>
                  <th>DETALLE</th>
                </tr>
              </thead>
              <tbody>
                {visibles.map((entrada) => (
                  <tr key={entrada.id}>
                    <td className="whitespace-nowrap font-mono text-[11px]">{entrada.fechaHora}</td>
                    <td className="font-semibold whitespace-nowrap">{entrada.usuario}</td>
                    <td className="whitespace-nowrap gd-suave font-mono text-[11px]">{entrada.ip}</td>
                    <td><span className="gd-chip gd-chip-azul">{entrada.evento}</span></td>
                    <td className="whitespace-nowrap gd-suave text-[11px]">{entrada.browser}</td>
                    <td className="gd-suave">{entrada.detalle}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
