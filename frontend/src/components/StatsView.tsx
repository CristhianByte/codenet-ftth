import React, { useMemo, useState } from 'react';
import { BarChart3, TrendingUp, PieChart, Users } from 'lucide-react';
import { useApp } from '../context/appContext';
import { formatoBs, formatoUsd, nombreMes, num, partesFecha } from '../utils/format';
import { etiquetaTipoEvento, usdDeOrden } from '../utils/precios';
import { coincideTecnico } from '../utils/ordenes';
import { FiltrosBar } from './ui';
import { nombreTecnico } from '../utils/nombres';

const TIPOS = ['NUEVA_CONEXION', 'INSTALACION_CON_STB', 'ADICION_STB', 'FALLA_RECLAMO'] as const;
const COLORES = [
  'var(--gd-pie-1)',
  'var(--gd-pie-2)',
  'var(--gd-pie-3)',
  'var(--gd-pie-4)',
];

interface SegmentoPastel {
  etiqueta: string;
  cantidad: number;
  bs: number;
  color: string;
  porcentaje: number;
  longitud: number;
  desplazamiento: number;
}

/** Gráfico de dona en SVG puro, interactivo y adaptativo a tema claro/oscuro. */
const GraficoPastel: React.FC<{ datos: { etiqueta: string; cantidad: number; bs: number }[] }> = ({
  datos,
}) => {
  const [activo, setActivo] = useState<number | null>(null);
  const total = datos.reduce((suma, dato) => suma + dato.cantidad, 0);
  const radio = 58;
  const circunferencia = 2 * Math.PI * radio;
  const longitudDe = (cantidad: number): number =>
    total > 0 ? (cantidad / total) * circunferencia : 0;

  const segmentos: SegmentoPastel[] = datos.map((dato, indice) => {
    const porcentaje = total > 0 ? (dato.cantidad / total) * 100 : 0;
    const longitud = longitudDe(dato.cantidad);
    const desplazamiento = datos
      .slice(0, indice)
      .reduce((suma, anterior) => suma + longitudDe(anterior.cantidad), 0);
    return {
      etiqueta: dato.etiqueta,
      cantidad: dato.cantidad,
      bs: dato.bs,
      color: COLORES[indice % COLORES.length],
      porcentaje,
      longitud,
      desplazamiento,
    };
  });

  if (total === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-6">
        <svg viewBox="0 0 160 160" className="w-40 h-40" role="img" aria-label="Sin órdenes registradas">
          <circle cx="80" cy="80" r={radio} fill="none" stroke="var(--gd-pie-fondo)" strokeWidth="20" />
        </svg>
        <p className="gd-suave text-xs text-center">Sin órdenes registradas en este período</p>
      </div>
    );
  }

  const resaltado = activo === null ? null : segmentos[activo];

  return (
    <div className="flex flex-col lg:flex-row items-center gap-6">
      <div className="relative w-full max-w-[220px] aspect-square shrink-0">
        <svg viewBox="0 0 160 160" className="w-full h-full" style={{ transform: 'rotate(-90deg)' }}>
          <circle cx="80" cy="80" r={radio} fill="none" stroke="var(--gd-pie-fondo)" strokeWidth="20" />
          {segmentos.map(
            (segmento, indice) =>
              segmento.longitud > 0 && (
                <circle
                  key={segmento.etiqueta}
                  cx="80"
                  cy="80"
                  r={radio}
                  fill="none"
                  stroke={segmento.color}
                  strokeWidth={activo === indice ? 24 : 20}
                  strokeDasharray={`${segmento.longitud} ${circunferencia - segmento.longitud}`}
                  strokeDashoffset={-segmento.desplazamiento}
                  tabIndex={0}
                  role="button"
                  aria-label={`${segmento.etiqueta}: ${segmento.cantidad} órdenes`}
                  className="cursor-pointer outline-none transition-all"
                  onMouseEnter={() => setActivo(indice)}
                  onMouseLeave={() => setActivo(null)}
                  onFocus={() => setActivo(indice)}
                  onBlur={() => setActivo(null)}
                />
              ),
          )}
        </svg>
        {resaltado ? (
          <div
            className="absolute left-1/2 top-1/2 z-10 w-40 -translate-x-1/2 -translate-y-1/2 rounded-xl border border-white/10 bg-[var(--gd-card-fuerte)] px-3 py-2 text-center shadow-xl"
            style={{ color: 'var(--gd-pie-texto)' }}
          >
            <p className="text-[10px] font-bold uppercase tracking-wide">{resaltado.etiqueta}</p>
            <p className="text-lg font-extrabold">{resaltado.porcentaje.toFixed(1)}%</p>
            <p className="text-[10px]">{resaltado.cantidad} órdenes</p>
            <p className="text-[10px]">{formatoBs(resaltado.bs)}</p>
          </div>
        ) : (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-extrabold" style={{ color: 'var(--gd-pie-texto)' }}>{total}</span>
            <span className="gd-etiqueta">órdenes</span>
          </div>
        )}
      </div>

      <div className="grid w-full flex-1 grid-cols-1 gap-2 sm:grid-cols-2">
        {segmentos.map((segmento, indice) => (
          <button
            key={segmento.etiqueta}
            type="button"
            onMouseEnter={() => setActivo(indice)}
            onMouseLeave={() => setActivo(null)}
            onFocus={() => setActivo(indice)}
            onBlur={() => setActivo(null)}
            className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition ${
              activo === indice ? 'border-sky-400/50 bg-sky-400/10' : 'border-white/10 bg-white/5'
            }`}
          >
            <span className="flex min-w-0 items-center gap-2">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: segmento.color }} />
              <span className="truncate text-[11px] gd-texto">{segmento.etiqueta}</span>
            </span>
            <span className="shrink-0 text-right">
              <span className="block text-[11px] font-bold gd-texto">{segmento.cantidad}</span>
              <span className="block text-[10px] gd-suave">{formatoBs(segmento.bs)}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};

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
      etiqueta: etiquetaTipoEvento(tipo),
      cantidad: ordenesVisibles.filter((o) => o.tipoEvento === tipo).length,
      bs: ordenesVisibles
        .filter((o) => o.tipoEvento === tipo)
        .reduce((s, o) => s + num(o.precioBs), 0),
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

      <FiltrosBar periodoInicial="actual" />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="glass-card p-5">
          <h3 className="gd-titulo text-sm flex items-center gap-2 mb-4">
            <PieChart className="w-4 h-4 gd-dorado" /> Órdenes por tipo de evento
          </h3>
          <GraficoPastel datos={datos.porTipo.map(({ etiqueta, cantidad, bs }) => ({ etiqueta, cantidad, bs }))} />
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
          <TrendingUp className="gd-acento w-4 h-4" /> Distribución mensual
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
