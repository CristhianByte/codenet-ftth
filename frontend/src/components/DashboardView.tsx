import React, { useMemo } from 'react';
import {
  ClipboardList,
  CheckCircle2,
  Clock3,
  CalendarClock,
  Wallet,
  DollarSign,
  ArrowUpRight,
  Plus,
  FileText,
} from 'lucide-react';
import { useApp } from '../context/appContext';
import type { NavigationTab } from './Sidebar';
import { FiltrosBar, EstadoVacio } from './ui';
import { formatearTecnicos } from '../utils/nombres';
import { formatoBs, formatoUsd, formatFecha } from '../utils/format';
import { etiquetaEstado, usdDeOrden } from '../utils/precios';

interface DashboardViewProps {
  onNavigate: (tab: NavigationTab) => void;
}

const Kpi: React.FC<{ titulo: string; valor: string; icono: React.ReactNode; color?: string }> = ({
  titulo,
  valor,
  icono,
  color = 'gd-acento',
}) => (
  <div className="gd-kpi flex items-start justify-between gap-3">
    <div>
      <div className="gd-etiqueta">{titulo}</div>
      <div className="gd-kpi-valor mt-1">{valor}</div>
    </div>
    <div className={`${color} opacity-80 shrink-0`}>{icono}</div>
  </div>
);

export const DashboardView: React.FC<DashboardViewProps> = ({ onNavigate }) => {
  const { ordenesVisibles, perfiles, esAdmin, currentUser, tecnicos } = useApp();

  const resumen = useMemo(() => {
    const finalizadas = ordenesVisibles.filter((o) => o.estadoOt === 'FINALIZADO');
    return {
      finalizadas: finalizadas.length,
      enProceso: ordenesVisibles.filter((o) => o.estadoOt === 'EN_PROCESO').length,
      futuras: ordenesVisibles.filter((o) => o.estadoOt === 'FUTURA').length,
      totalBs: ordenesVisibles.reduce((suma, o) => suma + Number(o.precioBs || 0), 0),
      totalUsd: ordenesVisibles.reduce((suma, o) => suma + usdDeOrden(o, perfiles), 0),
    };
  }, [ordenesVisibles, perfiles]);

  const recientes = useMemo(
    () => [...ordenesVisibles].sort((a, b) => b.fechaRecepcion.localeCompare(a.fechaRecepcion)).slice(0, 8),
    [ordenesVisibles],
  );

  const miTecnico = tecnicos.find((t) => t.id === currentUser?.id);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="gd-titulo text-2xl">Panel de Control</h2>
          <p className="gd-suave text-xs mt-1">
            {esAdmin
              ? 'Vista general de todas las órdenes, materiales y liquidaciones'
              : `Tu producción personal • ${miTecnico?.exchangeRate.toFixed(2) || '6.96'} Bs/USD`}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="gd-btn gd-btn-primary" onClick={() => onNavigate('work-orders')}>
            <Plus className="w-4 h-4" /> Nueva Orden
          </button>
          <button className="gd-btn" onClick={() => onNavigate('reports')}>
            <FileText className="w-4 h-4" /> Reportes
          </button>
        </div>
      </div>

      <FiltrosBar periodoInicial="todos" />

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <Kpi titulo="Órdenes visibles" valor={String(ordenesVisibles.length)} icono={<ClipboardList className="w-6 h-6" />} />
        <Kpi titulo="Finalizadas" valor={String(resumen.finalizadas)} icono={<CheckCircle2 className="w-6 h-6" />} />
        <Kpi titulo="En proceso" valor={String(resumen.enProceso)} icono={<Clock3 className="w-6 h-6" />} color="gd-dorado" />
        <Kpi titulo="Futuras" valor={String(resumen.futuras)} icono={<CalendarClock className="w-6 h-6" />} />
        <Kpi titulo="Liquidación total" valor={formatoBs(resumen.totalBs)} icono={<Wallet className="w-6 h-6" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        <div className="glass-card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="gd-titulo text-sm">Órdenes recientes</h3>
            <button className="gd-btn text-[11px]" onClick={() => onNavigate('work-orders')}>
              Ver todas <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
          {recientes.length === 0 ? (
            <EstadoVacio texto="No hay órdenes en el período seleccionado" />
          ) : (
            <div className="overflow-x-auto gd-scroll">
              <table className="gd-tabla">
                <thead>
                  <tr>
                    <th>Solicitud</th>
                    <th>Cliente</th>
                    <th>Fecha</th>
                    <th>Técnico</th>
                    <th>Estado</th>
                    <th className="text-right">Bs</th>
                  </tr>
                </thead>
                <tbody>
                  {recientes.map((orden) => (
                    <tr key={orden.id}>
                      <td className="font-semibold">{orden.numSolicitud}</td>
                      <td>{orden.nombreCliente}</td>
                      <td>{formatFecha(orden.fechaRecepcion)}</td>
                      <td>{formatearTecnicos(perfiles, orden)}</td>
                      <td><span className="gd-chip gd-chip-azul">{etiquetaEstado(orden.estadoOt)}</span></td>
                      <td className="text-right gd-acento font-bold">{formatoBs(orden.precioBs)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="space-y-3">
          <div className="glass-card p-5">
            <h3 className="gd-titulo text-sm mb-4 flex items-center gap-2">
              <DollarSign className="w-4 h-4 gd-dorado" /> Liquidación estimada
            </h3>
            <div className="gd-acento text-3xl font-extrabold tracking-tight">{formatoBs(resumen.totalBs)}</div>
            <div className="gd-dorado text-xl font-bold mt-1">{formatoUsd(resumen.totalUsd)}</div>
            <p className="gd-suave text-[11px] mt-3">
             USD calculado con el tipo de cambio individual de cada técnico.
            </p>
          </div>

          <div className="glass-card p-5">
            <h3 className="gd-titulo text-sm mb-3">Accesos rápidos</h3>
            <div className="space-y-2">
              {([
                ['work-orders', 'Órdenes de trabajo'],
                ['materials', 'Control de materiales'],
                ['stats', 'Estadísticas'],
                ['tariffs', 'Tarifario'],
              ] as [NavigationTab, string][]).map(([tab, texto]) => (
                <button key={tab} type="button" onClick={() => onNavigate(tab)} className="gd-btn w-full justify-between">
                  {texto} <ArrowUpRight className="w-3.5 h-3.5 gd-acento" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
