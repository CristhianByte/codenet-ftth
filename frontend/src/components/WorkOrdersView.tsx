import React, { useMemo, useState } from 'react';
import {
  Search,
  Plus,
  Eye,
  Pencil,
  Trash2,
  ClipboardList,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useApp } from '../context/appContext';
import type { EstadoOrden, Orden } from '../types';
import { descargarCsv, formatoBs, formatoUsd, formatFecha, num } from '../utils/format';
import { etiquetaEstado, etiquetaTipoEvento, usdDeOrden } from '../utils/precios';
import { ConfirmModal, EstadoVacio, FiltrosBar } from './ui';
import { nombreTecnico, nombreTecnico2 } from '../utils/nombres';
import { OrderDetailModal } from './OrderDetailModal';
import { OrderForm } from './OrderForm';

type SubTab = 'TODOS' | EstadoOrden;

const PESTANAS: { id: SubTab; texto: string }[] = [
  { id: 'TODOS', texto: 'Todas' },
  { id: 'FINALIZADO', texto: 'Finalizadas' },
  { id: 'EN_PROCESO', texto: 'En proceso' },
  { id: 'FUTURA', texto: 'Futuras' },
];

const POR_PAGINA = 10;

export const WorkOrdersView: React.FC = () => {
  const {
    ordenesVisibles,
    perfiles,
    esAdmin,
    eliminarOrden,
    cambiarEstadoOrden,
  } = useApp();

  const [busqueda, setBusqueda] = useState('');
  const [subTab, setSubTab] = useState<SubTab>('TODOS');
  const [pagina, setPagina] = useState(1);
  const [detalle, setDetalle] = useState<Orden | null>(null);
  const [formulario, setFormulario] = useState<{ abierto: boolean; orden: Orden | null }>({
    abierto: false,
    orden: null,
  });
  const [eliminando, setEliminando] = useState<Orden | null>(null);

  const filtradas = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    return ordenesVisibles
      .filter((orden) => (subTab === 'TODOS' ? true : orden.estadoOt === subTab))
      .filter((orden) => {
        if (!texto) return true;
        return [
          orden.numSolicitud,
          orden.nombreCliente,
          orden.idOt,
          nombreTecnico(perfiles, orden.tecnicoId),
        ]
          .join(' ')
          .toLowerCase()
          .includes(texto);
      })
      .sort((a, b) => b.fechaRecepcion.localeCompare(a.fechaRecepcion));
  }, [ordenesVisibles, subTab, busqueda, perfiles]);

  const totalPaginas = Math.max(1, Math.ceil(filtradas.length / POR_PAGINA));
  const paginaSegura = Math.min(pagina, totalPaginas);
  const visibles = filtradas.slice((paginaSegura - 1) * POR_PAGINA, paginaSegura * POR_PAGINA);

  const conteos = useMemo(
    () => ({
      TODOS: ordenesVisibles.length,
      FINALIZADO: ordenesVisibles.filter((o) => o.estadoOt === 'FINALIZADO').length,
      EN_PROCESO: ordenesVisibles.filter((o) => o.estadoOt === 'EN_PROCESO').length,
      FUTURA: ordenesVisibles.filter((o) => o.estadoOt === 'FUTURA').length,
    }),
    [ordenesVisibles],
  );

  const exportarCsv = () => {
    descargarCsv('Ordenes_Trabajo_FTTH', [
      [
        'N° Solicitud', 'ID OT', 'Cliente', 'Teléfono',
        'Fecha recepción', 'Departamento', 'Provincia', 'Localidad', 'Dirección',
        'Tipo evento', 'Estado', 'Caja NAP', 'Puerto NAP', 'Nodo OLT',
        'Marca ONT', 'Modelo ONT', 'Serie ONT', 'Técnico', 'Técnico 2',
        'Cinta acero', 'Anillas guía', 'Adaptador caja NAP', 'Total Bs', 'Total USD', 'Observaciones',
      ],
      ...filtradas.map((o) => [
        o.numSolicitud, o.idOt, o.nombreCliente, o.telefonoCliente,
        formatFecha(o.fechaRecepcion), o.departamento, o.provincia, o.ciudadLocalidad, o.direccion,
        etiquetaTipoEvento(o.tipoEvento), etiquetaEstado(o.estadoOt), o.cajaNap, o.puertoNap, o.nodoOlt,
        o.equipoMarca, o.equipoModelo, o.equipoSerie,
        nombreTecnico(perfiles, o.tecnicoId),
        nombreTecnico2(perfiles, o.tecnico2Id, o.tecnico2Externo),
        num(o.materiales.cintaAcero), num(o.materiales.anillasGuia),
        num(o.materiales.adaptadorCajaNap), o.precioBs, usdDeOrden(o, perfiles), o.observaciones,
      ]),
    ]);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="gd-titulo text-2xl flex items-center gap-2">
            <ClipboardList className="w-6 h-6 gd-acento" /> Órdenes de Trabajo
          </h2>
          <p className="gd-suave text-xs mt-1">
            Gestión completa de instalaciones FTTH • {esAdmin ? 'Todos los técnicos' : 'Tus órdenes asignadas'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="gd-btn" onClick={exportarCsv}>
            Exportar CSV
          </button>
          <button
            className="gd-btn gd-btn-primary"
            onClick={() => setFormulario({ abierto: true, orden: null })}
          >
            <Plus className="w-4 h-4" /> Nueva Orden
          </button>
        </div>
      </div>

      <FiltrosBar onChange={() => setPagina(1)} />

      <div className="glass-card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 p-3 border-b border-white/10">
          <div className="flex flex-wrap gap-1.5">
            {PESTANAS.map((pestana) => (
              <button
                key={pestana.id}
                type="button"
                onClick={() => { setSubTab(pestana.id); setPagina(1); }}
                className={`gd-btn text-[11px] ${subTab === pestana.id ? 'gd-btn-primary' : ''}`}
              >
                {pestana.texto} <span className="opacity-70">({conteos[pestana.id]})</span>
              </button>
            ))}
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="gd-icono-input w-4 h-4" />
            <input
              className="gd-input gd-input-con-icono"
              placeholder="Buscar solicitud, cliente o técnico"
              value={busqueda}
              onChange={(e) => { setBusqueda(e.target.value); setPagina(1); }}
            />
          </div>
        </div>

        {visibles.length === 0 ? (
          <EstadoVacio texto="No hay órdenes que coincidan con los filtros" />
        ) : (
          <div className="overflow-x-auto gd-scroll">
            <table className="gd-tabla">
              <thead>
                <tr>
                  <th>SOLICITUD</th>
                  <th>CLIENTE</th>
                  <th>Fecha</th>
                  <th>Evento</th>
                  <th>Técnico / Técnico 2</th>
                  <th>Estado</th>
                  <th className="text-right">Bs / USD</th>
                  <th className="text-right no-print">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {visibles.map((orden) => (
                  <tr key={orden.id}>
                    <td className="font-bold whitespace-nowrap">
                      {orden.numSolicitud}
                      {orden.createdByAdmin && (
                        <div className="mt-1">
                          <span className="gd-chip gd-chip-dorado text-[9px]">Agregada por Administrador</span>
                        </div>
                      )}
                    </td>
                    <td>{orden.nombreCliente}</td>
                    <td className="whitespace-nowrap">{formatFecha(orden.fechaRecepcion)}</td>
                    <td className="whitespace-nowrap gd-suave">{etiquetaTipoEvento(orden.tipoEvento)}</td>
                    <td className="whitespace-nowrap">
                      {nombreTecnico(perfiles, orden.tecnicoId)}
                      {(orden.tecnico2Id || orden.tecnico2Externo) && (
                        <span className="block gd-suave text-[10px]">
                          + {nombreTecnico2(perfiles, orden.tecnico2Id, orden.tecnico2Externo)}
                        </span>
                      )}
                    </td>
                    <td>
                      <select
                        className="gd-select !py-1 !text-[11px] w-36"
                        value={orden.estadoOt}
                        onChange={(e) => cambiarEstadoOrden(orden.id, e.target.value as EstadoOrden)}
                        aria-label="Cambiar estado"
                      >
                        <option value="FINALIZADO">Finalizado</option>
                        <option value="EN_PROCESO">En proceso</option>
                        <option value="FUTURA">Futura instalación</option>
                      </select>
                    </td>
                    <td className="text-right whitespace-nowrap">
                      <div className="gd-acento font-bold">{formatoBs(orden.precioBs)}</div>
                      <div className="gd-dorado text-[11px]">{formatoUsd(usdDeOrden(orden, perfiles))}</div>
                    </td>
                    <td className="text-right no-print">
                      <div className="flex justify-end gap-1">
                        <button className="gd-btn gd-btn-icon" title="Ver detalle" onClick={() => setDetalle(orden)}>
                          <Eye className="w-4 h-4" />
                        </button>
                        {!esAdmin && (
                          <button
                            className="gd-btn gd-btn-icon"
                            title="Editar orden"
                            onClick={() => setFormulario({ abierto: true, orden })}
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                        )}
                        <button className="gd-btn gd-btn-icon gd-btn-danger" title="Eliminar orden" onClick={() => setEliminando(orden)}>
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex items-center justify-between px-4 py-3 border-t border-white/10 no-print">
          <span className="gd-suave text-[11px]">
            Mostrando {visibles.length} de {filtradas.length} órdenes
          </span>
          <div className="flex items-center gap-2">
            <button
              className="gd-btn gd-btn-icon"
              disabled={paginaSegura <= 1}
              onClick={() => setPagina((p) => Math.max(1, p - 1))}
              aria-label="Página anterior"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="gd-suave text-xs">Página {paginaSegura} / {totalPaginas}</span>
            <button
              className="gd-btn gd-btn-icon"
              disabled={paginaSegura >= totalPaginas}
              onClick={() => setPagina((p) => Math.min(totalPaginas, p + 1))}
              aria-label="Página siguiente"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {detalle && <OrderDetailModal orden={detalle} onClose={() => setDetalle(null)} />}
      {formulario.abierto && (
        <OrderForm orden={formulario.orden} onClose={() => setFormulario({ abierto: false, orden: null })} />
      )}
      {eliminando && (
        <ConfirmModal
          mensaje="¿Estás seguro de eliminar esta orden? Se eliminará permanentemente de todos los datos, materiales y reportes."
          onCancel={() => setEliminando(null)}
          onConfirm={() => { eliminarOrden(eliminando.id); setEliminando(null); }}
        />
      )}
    </div>
  );
};
