import React, { useMemo } from 'react';
import {
  FileText,
  Download,
  Printer,
  DollarSign,
  Users,
  FileSpreadsheet,
} from 'lucide-react';
import { useApp } from '../context/appContext';
import type { TipoEvento } from '../types';
import { descargarCsv, formatoBs, formatoUsd, formatFecha, num } from '../utils/format';
import {
  CABECERA_DETALLE,
  filasDetalle,
  generarPdfLiquidacion,
  tituloPeriodo,
} from '../utils/export';
import { etiquetaTipoEvento, usdDeOrden } from '../utils/precios';
import { coincideTecnico } from '../utils/ordenes';
import { FiltrosBar } from './ui';
import { formatearTecnicos } from '../utils/nombres';

const TIPOS: TipoEvento[] = ['NUEVA_CONEXION', 'INSTALACION_CON_STB', 'ADICION_STB', 'FALLA_RECLAMO'];

export const ReportsView: React.FC = () => {
  const { ordenesVisibles, perfiles, tecnicos, filtros, esAdmin } = useApp();

  const consolidado = useMemo(
    () =>
      tecnicos.map((tecnico) => {
        const propias = ordenesVisibles.filter((o) => coincideTecnico(o, tecnico.id, perfiles));
        const completadas = propias.filter((o) => o.estadoOt === 'FINALIZADO');
        const desglose = TIPOS.map((tipo) => ({
          tipo,
          cantidad: completadas.filter((o) => o.tipoEvento === tipo).length,
        }));
        const totalBs = completadas.reduce((suma, o) => suma + num(o.precioBs), 0);
        const cambio = num(tecnico.exchangeRate) > 0 ? num(tecnico.exchangeRate) : 6.96;
        return {
          tecnico,
          tecnicoId: tecnico.id,
          ordenes: propias.length,
          completadas: completadas.length,
          desglose,
          totalBs: Number(totalBs.toFixed(2)),
          exchangeRate: cambio,
          totalUsd: Number((totalBs / cambio).toFixed(2)),
        };
      }),
    [tecnicos, perfiles, ordenesVisibles],
  );

  const totalGeneralBs = ordenesVisibles.reduce((suma, o) => suma + num(o.precioBs), 0);
  const totalGeneralUsd = ordenesVisibles.reduce((suma, o) => suma + usdDeOrden(o, perfiles), 0);

  const descargarDetalleCsv = () => {
    descargarCsv('Reporte_Liquidacion_FTTH', [
      CABECERA_DETALLE,
      ...filasDetalle(ordenesVisibles, perfiles),
    ]);
  };

  const descargarConsolidadoCsv = () => {
    descargarCsv('Planilla_Consolidada_Tecnicos', [
      [
        'Técnico', 'Órdenes', 'Completadas', 'Nueva conexión', 'Nueva + STB',
        'Solo STB', 'Falla / Reclamo', 'Total Bs', 'Tipo de cambio', 'Total USD',
      ],
      ...consolidado.map((fila) => [
        formatearTecnicos(perfiles, { tecnicoId: fila.tecnico.id }),
        fila.ordenes,
        fila.completadas,
        ...fila.desglose.map((d) => d.cantidad),
        fila.totalBs,
        fila.exchangeRate,
        fila.totalUsd,
      ]),
      [
        'TOTAL GENERAL',
        consolidado.reduce((s, f) => s + f.ordenes, 0),
        consolidado.reduce((s, f) => s + f.completadas, 0),
        ...TIPOS.map((_, i) => consolidado.reduce((s, f) => s + f.desglose[i].cantidad, 0)),
        consolidado.reduce((s, f) => s + f.totalBs, 0),
        '',
        consolidado.reduce((s, f) => s + f.totalUsd, 0),
      ],
    ]);
  };

  const generarPdf = (modo: 'detalle' | 'consolidado') => {
    void generarPdfLiquidacion(
      {
        ordenes: ordenesVisibles,
        perfiles,
        mes: filtros.mes,
        anio: filtros.anio,
        totalBs: totalGeneralBs,
        totalUsd: totalGeneralUsd,
        consolidado,
      },
      modo,
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="gd-titulo text-2xl flex items-center gap-2">
            <FileText className="w-6 h-6 gd-acento" /> Reporte PDF y Liquidación
          </h2>
          <p className="gd-suave text-xs mt-1">Planilla mensual y liquidación en Bs y USD por técnico</p>
        </div>
        <div className="flex flex-wrap gap-2 no-print">
          <button className="gd-btn" onClick={descargarDetalleCsv}>
            <FileSpreadsheet className="w-4 h-4" /> CSV detalle
          </button>
          <button className="gd-btn gd-btn-primary" onClick={() => generarPdf('detalle')}>
            <Download className="w-4 h-4" /> PDF liquidación
          </button>
          <button className="gd-btn gd-btn-gold" onClick={() => window.print()}>
            <Printer className="w-4 h-4" /> Imprimir
          </button>
        </div>
      </div>

      <FiltrosBar periodoInicial="actual" />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="gd-kpi">
          <div className="gd-etiqueta">Órdenes del período</div>
          <div className="gd-kpi-valor mt-1">{ordenesVisibles.length}</div>
        </div>
        <div className="gd-kpi">
          <div className="gd-etiqueta">Finalizadas</div>
          <div className="gd-kpi-valor mt-1">{ordenesVisibles.filter((o) => o.estadoOt === 'FINALIZADO').length}</div>
        </div>
        <div className="gd-kpi">
          <div className="gd-etiqueta">Total Bs</div>
          <div className="gd-kpi-valor mt-1 gd-acento">{formatoBs(totalGeneralBs)}</div>
        </div>
        <div className="gd-kpi">
          <div className="gd-etiqueta">Total USD</div>
          <div className="gd-kpi-valor mt-1 gd-dorado">{formatoUsd(totalGeneralUsd)}</div>
        </div>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="p-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
          <h3 className="gd-titulo text-sm">Detalle de liquidación</h3>
          <span className="gd-suave text-[11px]">{tituloPeriodo(filtros.mes, filtros.anio)}</span>
        </div>
        <div className="overflow-x-auto gd-scroll">
          <table className="gd-tabla">
            <thead>
              <tr>
                <th>N° Solicitud</th>
                <th>Cliente</th>
                <th>Fecha</th>
                <th>Tipo de evento</th>
                <th>Técnico</th>
                <th>Estado</th>
                <th>OBSERVACIONES</th>
                <th className="text-right">Bs</th>
                <th className="text-right">USD</th>
              </tr>
            </thead>
            <tbody>
              {ordenesVisibles.map((orden) => (
                <tr key={orden.id}>
                  <td className="font-bold whitespace-nowrap">{orden.numSolicitud}</td>
                  <td>{orden.nombreCliente}</td>
                  <td className="whitespace-nowrap">{formatFecha(orden.fechaRecepcion)}</td>
                  <td className="gd-suave">{etiquetaTipoEvento(orden.tipoEvento)}</td>
                  <td className="whitespace-nowrap">{formatearTecnicos(perfiles, orden)}</td>
                  <td>{orden.estadoOt === 'FINALIZADO' ? <span className="gd-chip gd-chip-azul">Finalizado</span> : orden.estadoOt}</td>
                  <td className="gd-suave max-w-xs truncate" title={orden.observaciones || ''}>
                    {orden.observaciones?.trim() || '—'}
                  </td>
                  <td className="text-right gd-acento font-bold">{formatoBs(orden.precioBs)}</td>
                  <td className="text-right gd-dorado font-bold">{formatoUsd(usdDeOrden(orden, perfiles))}</td>
                </tr>
              ))}
              {ordenesVisibles.length === 0 && (
                <tr><td colSpan={9} className="text-center gd-suave py-8">Sin datos en el período</td></tr>
              )}
              <tr className="font-bold">
                <td colSpan={7}>TOTAL GENERAL</td>
                <td className="text-right gd-acento">{formatoBs(totalGeneralBs)}</td>
                <td className="text-right gd-dorado">{formatoUsd(totalGeneralUsd)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {esAdmin && (
        <div className="glass-card overflow-hidden">
          <div className="p-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="gd-titulo text-sm flex items-center gap-2">
                <Users className="w-4 h-4 gd-dorado" /> Planilla Consolidada de Totales por Técnico
              </h3>
              <p className="gd-suave text-[11px] mt-1">
                Órdenes completadas, desglose por tipo y totales con el tipo de cambio individual de cada técnico
              </p>
            </div>
            <div className="flex gap-2 no-print">
              <button className="gd-btn" onClick={descargarConsolidadoCsv}>
                <FileSpreadsheet className="w-4 h-4" /> Exportar CSV
              </button>
              <button className="gd-btn gd-btn-gold" onClick={() => generarPdf('consolidado')}>
                <Download className="w-4 h-4" /> Exportar PDF
              </button>
            </div>
          </div>
          <div className="overflow-x-auto gd-scroll">
            <table className="gd-tabla">
              <thead>
                <tr>
                  <th>Técnico</th>
                  <th className="text-right">Órdenes</th>
                  <th className="text-right">Completadas</th>
                  <th className="text-right">Nueva</th>
                  <th className="text-right">Nueva + STB</th>
                  <th className="text-right">Solo STB</th>
                  <th className="text-right">Falla / Reclamo</th>
                  <th className="text-right">Total Bs</th>
                  <th className="text-right">Cambio</th>
                  <th className="text-right">Total USD</th>
                </tr>
              </thead>
              <tbody>
                {consolidado.map((fila) => (
                  <tr key={fila.tecnico.id}>
                    <td className="whitespace-nowrap font-semibold">
                      {formatearTecnicos(perfiles, { tecnicoId: fila.tecnico.id })}
                    </td>
                    <td className="text-right">{fila.ordenes}</td>
                    <td className="text-right"><span className="gd-chip gd-chip-azul">{fila.completadas}</span></td>
                    {fila.desglose.map((d) => <td key={d.tipo} className="text-right">{d.cantidad}</td>)}
                    <td className="text-right gd-acento font-bold">{formatoBs(fila.totalBs)}</td>
                    <td className="text-right gd-suave">{fila.exchangeRate.toFixed(2)}</td>
                    <td className="text-right gd-dorado font-bold">{formatoUsd(fila.totalUsd)}</td>
                  </tr>
                ))}
                <tr className="font-bold">
                  <td colSpan={2}>TOTAL GENERAL</td>
                  <td className="text-right">{consolidado.reduce((s, f) => s + f.completadas, 0)}</td>
                  {TIPOS.map((tipo, i) => (
                    <td key={tipo} className="text-right">{consolidado.reduce((s, f) => s + f.desglose[i].cantidad, 0)}</td>
                  ))}
                  <td className="text-right gd-acento">{formatoBs(consolidado.reduce((s, f) => s + f.totalBs, 0))}</td>
                  <td />
                  <td className="text-right gd-dorado">{formatoUsd(consolidado.reduce((s, f) => s + f.totalUsd, 0))}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-4 gd-suave text-[11px]">
        <span className="flex items-center gap-1.5"><DollarSign className="w-3.5 h-3.5 gd-dorado" /> USD según cotización individual de cada técnico</span>
      </div>
    </div>
  );
};
