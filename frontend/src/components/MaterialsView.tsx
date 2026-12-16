import React, { useMemo } from 'react';
import { Wrench, Download, Printer, Layers } from 'lucide-react';
import { useApp } from '../context/appContext';
import type { KitEstandar, Materiales } from '../types';
import { descargarCsv, formatFecha, num } from '../utils/format';

type ClaveMaterial = Exclude<keyof Materiales, 'kit' | 'observaciones'>;
type ClaveKit = keyof KitEstandar;
import { EstadoVacio, FiltrosBar } from './ui';
import { formatearTecnicos } from '../utils/nombres';

const COLUMNAS: { clave: string; etiqueta: string }[] = [
  { clave: 'cintaAcero', etiqueta: 'Cinta de acero' },
  { clave: 'anillasGuia', etiqueta: 'Anillas guía' },
  { clave: 'adaptadorCajaNap', etiqueta: 'Adaptador Caja NAP' },
  { clave: 'tensorDrop', etiqueta: 'Tensores drop' },
  { clave: 'cableDrop', etiqueta: 'Cable drop (m)' },
  { clave: 'cableCanal', etiqueta: 'Cable canal (m)' },
  { clave: 'cableUtp', etiqueta: 'Cable UTP (m)' },
  { clave: 'grampas8mm', etiqueta: 'Grampas 8 mm' },
  { clave: 'precintos', etiqueta: 'Precintos' },
  { clave: 'evillas', etiqueta: 'Evillas' },
  { clave: 'cintaAislante', etiqueta: 'Cinta aislante' },
  { clave: 'stbDecodificadores', etiqueta: 'Decos STB' },
];

const KIT_COLUMNAS: { clave: string; etiqueta: string }[] = [
  { clave: 'rosetaOptica', etiqueta: 'Roseta óptica' },
  { clave: 'patchCordScSc', etiqueta: 'Patch cord SC-SC' },
  { clave: 'adaptadorAcDc', etiqueta: 'Adaptador AC/DC' },
  { clave: 'patchCordUtp', etiqueta: 'Patch cord UTP' },
  { clave: 'terminalSc', etiqueta: 'Terminal SC' },
];

export const MaterialsView: React.FC = () => {
  const { ordenesVisibles, perfiles } = useApp();

  const totales = useMemo(() => {
    const resultado: Record<string, number> = {};
    for (const columna of [...COLUMNAS, ...KIT_COLUMNAS]) resultado[columna.clave] = 0;
    for (const orden of ordenesVisibles) {
      for (const columna of COLUMNAS) {
        resultado[columna.clave] += num(orden.materiales[columna.clave as ClaveMaterial]);
      }
      for (const columna of KIT_COLUMNAS) {
        resultado[columna.clave] += num(orden.materiales.kit[columna.clave as ClaveKit]);
      }
    }
    return resultado;
  }, [ordenesVisibles]);

  const exportarCsv = () => {
    descargarCsv('Materiales_CodeNet_FTTH', [
      [
        'Solicitud', 'Fecha', 'Técnico',
        ...COLUMNAS.map((c) => c.etiqueta),
        ...KIT_COLUMNAS.map((c) => c.etiqueta),
        'Observaciones',
      ],
      ...ordenesVisibles.map((o) => [
        o.numSolicitud,
        formatFecha(o.fechaRecepcion),
        formatearTecnicos(perfiles, o),
        ...COLUMNAS.map((c) => num(o.materiales[c.clave as ClaveMaterial])),
        ...KIT_COLUMNAS.map((c) => num(o.materiales.kit[c.clave as ClaveKit])),
        o.materiales.observaciones || o.observaciones,
      ]),
      [
        'TOTALES', '', '',
        ...COLUMNAS.map((c) => totales[c.clave]),
        ...KIT_COLUMNAS.map((c) => totales[c.clave]),
        '',
      ],
    ]);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="gd-titulo text-2xl flex items-center gap-2">
            <Wrench className="w-6 h-6 gd-acento" /> Materiales y Planilla
          </h2>
          <p className="gd-suave text-xs mt-1">Control físico de materiales por orden y consolidado general</p>
        </div>
        <div className="flex flex-wrap gap-2 no-print">
          <button className="gd-btn" onClick={exportarCsv}><Download className="w-4 h-4" /> Exportar CSV</button>
          <button className="gd-btn gd-btn-gold" onClick={() => window.print()}><Printer className="w-4 h-4" /> Imprimir / PDF</button>
        </div>
      </div>

      <FiltrosBar periodoInicial="actual" />

      <div className="glass-card p-5">
        <h3 className="gd-titulo text-sm flex items-center gap-2 mb-4">
          <Layers className="w-4 h-4 gd-dorado" /> Consumos totales del período
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
          {[...COLUMNAS, ...KIT_COLUMNAS].map((columna) => (
            <div key={columna.clave} className="rounded-xl border border-white/10 bg-white/5 p-3">
              <div className="gd-etiqueta text-[9px] leading-tight">{columna.etiqueta}</div>
              <div className="gd-texto font-extrabold text-lg mt-1">{totales[columna.clave]}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="p-4 border-b border-white/10">
          <h3 className="gd-titulo text-sm">Detalle por orden ({ordenesVisibles.length})</h3>
        </div>
        {ordenesVisibles.length === 0 ? (
          <EstadoVacio />
        ) : (
          <div className="overflow-x-auto gd-scroll">
            <table className="gd-tabla">
              <thead>
                <tr>
                  <th>Solicitud</th>
                  <th>Fecha</th>
                  <th>Técnico</th>
                  {COLUMNAS.map((c) => <th key={c.clave} className="text-right">{c.etiqueta}</th>)}
                  {KIT_COLUMNAS.map((c) => <th key={c.clave} className="text-right">{c.etiqueta}</th>)}
                </tr>
              </thead>
              <tbody>
                {ordenesVisibles.map((o) => (
                  <tr key={o.id}>
                    <td className="font-bold whitespace-nowrap">{o.numSolicitud}</td>
                    <td className="whitespace-nowrap">{formatFecha(o.fechaRecepcion)}</td>
                    <td className="whitespace-nowrap">{formatearTecnicos(perfiles, o)}</td>
                    {COLUMNAS.map((c) => (
                      <td key={c.clave} className="text-right">{num(o.materiales[c.clave as ClaveMaterial])}</td>
                    ))}
                    {KIT_COLUMNAS.map((c) => (
                      <td key={c.clave} className="text-right gd-dorado">{num(o.materiales.kit[c.clave as ClaveKit])}</td>
                    ))}
                  </tr>
                ))}
                <tr className="font-bold">
                  <td colSpan={3}>TOTALES</td>
                  {[...COLUMNAS, ...KIT_COLUMNAS].map((c) => (
                    <td key={c.clave} className="text-right gd-acento">{totales[c.clave]}</td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
