import React, { useMemo } from 'react';
import { BarChart3, TrendingUp, PieChart, Users } from 'lucide-react';
import { useApp } from '../context/appContext';
import { formatoBs, formatoUsd, nombreMes, num, partesFecha } from '../utils/format';
import { etiquetaTipoEvento, usdDeOrden } from '../utils/precios';
import { coincideTecnico } from '../utils/ordenes';
import { FiltrosBar } from './ui';
import { nombreTecnico } from '../utils/nombres';

const TIPOS = ['NUEVA_CONEXION', 'INSTALACION_CON_STB', 'ADICION_STB', 'FALLA_RECLAMO'] as const;

const Barra: React.FC<{ etiqueta: string; valor: number; maximo: number; sufijo?: string }> = ({
  etiqueta,
  valor,
  maximo,
  sufijo = '',
}) => (
  <div className="mb-3">
    <div className="flex justify-between text-xs mb-1">
      <span className="gd-texto">{etiqueta}</span>
      <span className="gd-acento font-bold">{valor}{sufijo}</span>
    </div>
    <div className="gd-barra">
      <div style={{ width: `${maximo > 0 ? Math.max(3, (valor / maximo) * 100) : 0}%` }} />
    </div>
  </div>
);

export const StatsView: React.FC = () => {
  const { ordenesVisibles, perfiles, tecnicos, currentUser, esAdmin } = useApp();

  const datos = useMemo(() => {
    const porTipo = TIPOS.map((tipo) => ({
      tipo,
      cantidad: ordenesVisibles.filter((o) => o.tipoEvento === tipo).length,
      bs: ordenesVisibles.filter((o) => o.tipoEvento === tipo).reduce((s, o) => s + num(o.precioBs), 0),
    }));
    // Un técnico solo puede verse a sí mismo: nunca se calculan ni se muestran otras producciones.
    const tecnicosVisibles = esAdmin
      ? tecnicos
      : tecnicos.filter((tecnico) => tecnico.id === currentUser?.id);
    const porTecnico = tecnicosVisibles.map((tecnico) => {
      const propias = ordenesVisibles.filter((o) => coincideTecnico(o, tecnico.id, perfiles));
      return {
        tecnico,
        cantidad: propias.length,
        bs: propias.reduce((s, o) => s + num(o.precioBs), 0),
        usd: propias.reduce((s, o) => s + usdDeOrden(o, perfiles), 0),
      };
    });
    const porMes = Array.from({ length: 12 }, (_, i) => ({
      mes: i + 1,
      cantidad: ordenesVisibles.filter((o) => partesFecha(o.fechaRecepcion).mes === i + 1).length,
    }));
    const totalBs = ordenesVisibles.reduce((s, o) => s + num(o.precioBs), 0);
    const totalUsd = ordenesVisibles.reduce((s, o) => s + usdDeOrden(o, perfiles), 0);
    return { porTipo, porTecnico, porMes, totalBs, totalUsd };
  }, [ordenesVisibles, perfiles, tecnicos, currentUser, esAdmin]);

  const maxTipo = Math.max(1, ...datos.porTipo.map((d) => d.cantidad));
  const maxTecnico = Math.max(1, ...datos.porTecnico.map((d) => d.cantidad));
  const maxMes = Math.max(1, ...datos.porMes.map((d) => d.cantidad));

  return (
    <div className="space-y-5">
      <div>
        <h2 className="gd-titulo text-2xl flex items-center gap-2">
          <BarChart3 className="w-6 h-6 gd-acento" /> Gráficos Estadísticos
        </h2>
        <p className="gd-suave text-xs mt-1">Producción e ingresos del período seleccionado</p>
      </div>

      <FiltrosBar />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="glass-card p-5">
          <h3 className="gd-titulo text-sm flex items-center gap-2 mb-4">
            <PieChart className="w-4 h-4 gd-dorado" /> Órdenes por tipo de evento
          </h3>
          {datos.porTipo.map((fila) => (
            <Barra
              key={fila.tipo}
              etiqueta={etiquetaTipoEvento(fila.tipo)}
              valor={fila.cantidad}
              maximo={maxTipo}
            />
          ))}
          <div className="gd-divider my-3" />
          {datos.porTipo.map((fila) => (
            <div key={fila.tipo} className="flex justify-between text-xs py-0.5">
              <span className="gd-suave">{etiquetaTipoEvento(fila.tipo)}</span>
              <span className="gd-texto font-semibold">{formatoBs(fila.bs)}</span>
            </div>
          ))}
        </div>

        <div className="glass-card p-5">
          <h3 className="gd-titulo text-sm flex items-center gap-2 mb-4">
            <Users className="w-4 h-4 gd-acento" />
            {esAdmin ? 'Producción por técnico' : 'Mi Producción del Período'}
          </h3>
          {datos.porTecnico.map((fila) => (
            <Barra
              key={fila.tecnico.id}
              etiqueta={
                esAdmin ? nombreTecnico(perfiles, fila.tecnico.id) : 'Mis órdenes del período'
              }
              valor={fila.cantidad}
              maximo={maxTecnico}
            />
          ))}
          {!esAdmin && (
            <p className="gd-suave text-[10px] mt-1">
              Privacidad activa: solo se muestran tus propias estadísticas.
            </p>
          )}
          <div className="gd-divider my-3" />
          <div className="flex justify-between text-xs"><span className="gd-suave">Total Bs</span><b className="gd-acento">{formatoBs(datos.totalBs)}</b></div>
          <div className="flex justify-between text-xs mt-1"><span className="gd-suave">Total USD</span><b className="gd-dorado">{formatoUsd(datos.totalUsd)}</b></div>
        </div>
      </div>

      <div className="glass-card p-5">
        <h3 className="gd-titulo text-sm flex items-center gap-2 mb-4">
          <TrendingUp className="w-4 h-4 gd-acento" /> Distribución mensual
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-12 gap-2">
          {datos.porMes.map((fila) => (
            <div key={fila.mes} className="rounded-xl border border-white/10 bg-white/5 p-2 text-center">
              <div className="gd-etiqueta text-[9px]">{nombreMes(fila.mes).slice(0, 3)}</div>
              <div className="gd-texto font-extrabold mt-1">{fila.cantidad}</div>
              <div className="gd-barra mt-2">
                <div style={{ width: `${maxMes > 0 ? (fila.cantidad / maxMes) * 100 : 0}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
