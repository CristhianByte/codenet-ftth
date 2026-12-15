import React from 'react';
import { Download, Printer, ClipboardList, MapPin, Users, Boxes, FileText } from 'lucide-react';
import { useApp } from '../context/appContext';
import type { Orden } from '../types';
import { descargarCsv, formatoBs, formatoUsd, formatFecha, num } from '../utils/format';
import { etiquetaEstado, etiquetaTipoEvento } from '../utils/precios';
import { Modal } from './ui';
import { formatearTecnicos, nombreUsuario, nombreTecnico2 } from '../utils/nombres';

const Dato: React.FC<{ etiqueta: string; valor?: string | number | null; ancho?: boolean }> = ({
  etiqueta,
  valor,
  ancho,
}) => (
  <div className={ancho ? 'sm:col-span-2' : ''}>
    <div className="gd-etiqueta">{etiqueta}</div>
    <div className="gd-texto text-sm break-words mt-0.5">
      {valor !== undefined && valor !== null && String(valor).trim() !== '' ? valor : '—'}
    </div>
  </div>
);

const Seccion: React.FC<{ titulo: string; icono: React.ReactNode; children: React.ReactNode }> = ({
  titulo,
  icono,
  children,
}) => (
  <section className="gd-seccion mb-3">
    <h4 className="gd-titulo text-sm flex items-center gap-2 mb-3">
      {icono} {titulo}
    </h4>
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-3">{children}</div>
  </section>
);

interface OrderDetailModalProps {
  orden: Orden;
  onClose: () => void;
}

export const OrderDetailModal: React.FC<OrderDetailModalProps> = ({ orden, onClose }) => {
  const { perfiles, tecnicos } = useApp();
  const tecnico = tecnicos.find((t) => t.id === orden.tecnicoId);
  const tipoCambio = tecnico?.exchangeRate || 6.96;
  const usdActual = Number((num(orden.precioBs) / tipoCambio).toFixed(2));

  const exportarCsv = () => {
    descargarCsv(`Orden_${orden.numSolicitud}`, [
      ['Campo', 'Valor'],
      ['N° Solicitud', orden.numSolicitud],
      ['ID OT', orden.idOt],
      ['Cliente', orden.nombreCliente],
      ['Teléfono', orden.telefonoCliente],
      ['Fecha recepción', formatFecha(orden.fechaRecepcion)],
      ['Registrada', formatFecha(orden.fechaRegistro)],
      ['Última actualización', formatFecha(orden.fechaActualizacion)],
      ['Departamento', orden.departamento],
      ['Provincia', orden.provincia],
      ['Localidad', orden.ciudadLocalidad],
      ['Dirección', orden.direccion],
      ['Tipo de evento', etiquetaTipoEvento(orden.tipoEvento)],
      ['Estado', etiquetaEstado(orden.estadoOt)],
      ['Caja NAP', orden.cajaNap],
      ['Puerto NAP', orden.puertoNap],
      ['Nodo OLT', orden.nodoOlt],
      ['Marca ONT', orden.equipoMarca],
      ['Modelo ONT', orden.equipoModelo],
      ['Serie ONT', orden.equipoSerie],
      ['Técnico', formatearTecnicos(perfiles, orden)],
      ['Técnico 2', nombreTecnico2(perfiles, orden.tecnico2Id, orden.tecnico2Externo)],
      ['Cinta de acero', orden.materiales.cintaAcero],
      ['Anillas guía', orden.materiales.anillasGuia],
      ['Adaptador caja NAP', orden.materiales.adaptadorCajaNap],
      ['Tensor drop', orden.materiales.tensorDrop],
      ['Cable drop (m)', orden.materiales.cableDrop],
      ['Cable canal (m)', orden.materiales.cableCanal],
      ['Cable UTP (m)', orden.materiales.cableUtp],
      ['Grampas 8 mm', orden.materiales.grampas8mm],
      ['Precintos', orden.materiales.precintos],
      ['Evillas', orden.materiales.evillas],
      ['Cinta aislante', orden.materiales.cintaAislante],
      ['Roseta óptica', orden.materiales.kit.rosetaOptica],
      ['Patch cord SC-SC', orden.materiales.kit.patchCordScSc],
      ['Adaptador AC/DC', orden.materiales.kit.adaptadorAcDc],
      ['Patch cord UTP', orden.materiales.kit.patchCordUtp],
      ['Terminal SC', orden.materiales.kit.terminalSc],
      ['Observaciones', orden.observaciones],
      ['Total Bs', orden.precioBs],
      ['Total USD', usdActual],
    ]);
  };

  return (
    <Modal
      titulo={`Detalle de Orden N° ${orden.numSolicitud}`}
      subtitulo="Registro completo de la orden"
      onClose={onClose}
      ancho="max-w-5xl"
      pie={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-5">
            <div>
              <div className="gd-etiqueta">Total a liquidar</div>
              <div className="gd-acento text-lg font-extrabold">{formatoBs(orden.precioBs)}</div>
            </div>
            <div>
              <div className="gd-etiqueta">Equivalente USD</div>
              <div className="gd-dorado text-lg font-extrabold">{formatoUsd(usdActual)}</div>
            </div>
          </div>
          <div className="flex gap-2 no-print">
            <button type="button" className="gd-btn" onClick={exportarCsv}>
              <Download className="w-4 h-4" /> Exportar CSV
            </button>
            <button type="button" className="gd-btn gd-btn-gold" onClick={() => window.print()}>
              <Printer className="w-4 h-4" /> Imprimir / PDF
            </button>
          </div>
        </div>
      }
    >
      <div className="flex flex-wrap gap-2 mb-4">
        <span className="gd-chip gd-chip-azul">{etiquetaEstado(orden.estadoOt)}</span>
        <span className="gd-chip">{etiquetaTipoEvento(orden.tipoEvento)}</span>
        {orden.createdByAdmin && (
          <span className="gd-chip gd-chip-dorado">Agregada por Administrador</span>
        )}
      </div>

      <Seccion titulo="Datos generales" icono={<ClipboardList className="w-4 h-4 gd-acento" />}>
        <Dato etiqueta="N° Solicitud" valor={orden.numSolicitud} />
        <Dato etiqueta="ID OT" valor={orden.idOt} />
        <Dato etiqueta="Cliente" valor={orden.nombreCliente} />
        <Dato etiqueta="Teléfono" valor={orden.telefonoCliente} />
        <Dato etiqueta="Fecha de recepción" valor={formatFecha(orden.fechaRecepcion)} />
        <Dato etiqueta="Cantidad de STB" valor={orden.cantidadStb} />
      </Seccion>

      <Seccion titulo="Ubicación" icono={<MapPin className="w-4 h-4 gd-acento" />}>
        <Dato etiqueta="Departamento" valor={orden.departamento || 'La Paz'} />
        <Dato etiqueta="Provincia" valor={orden.provincia} />
        <Dato etiqueta="Localidad" valor={orden.ciudadLocalidad} />
        <Dato etiqueta="Dirección" valor={orden.direccion} ancho />
      </Seccion>

      <Seccion titulo="Asignación y registro" icono={<Users className="w-4 h-4 gd-acento" />}>
        <Dato etiqueta="Técnicos asignados" valor={formatearTecnicos(perfiles, orden)} ancho />
        <Dato etiqueta="Técnico responsable" valor={nombreUsuario(perfiles, orden.tecnicoId) || '—'} />
        <Dato
          etiqueta="Técnico 2"
          valor={nombreTecnico2(perfiles, orden.tecnico2Id, orden.tecnico2Externo)}
        />
        <Dato etiqueta="Registrada" valor={formatFecha(orden.fechaRegistro)} />
        <Dato etiqueta="Última actualización" valor={formatFecha(orden.fechaActualizacion)} />
      </Seccion>

      <Seccion titulo="Caja NAP, Puerto NAP y Equipo ONT" icono={<Boxes className="w-4 h-4 gd-acento" />}>
        <Dato etiqueta="Caja NAP" valor={orden.cajaNap} />
        <Dato etiqueta="Puerto NAP" valor={orden.puertoNap} />
        <Dato etiqueta="Nodo OLT" valor={orden.nodoOlt} />
        <Dato etiqueta="Marca" valor={orden.equipoMarca} />
        <Dato etiqueta="Modelo" valor={orden.equipoModelo} />
        <Dato etiqueta="Serie del equipo (S/N)" valor={orden.equipoSerie} />
      </Seccion>

      <Seccion titulo="Materiales utilizados" icono={<Boxes className="w-4 h-4 gd-acento" />}>
        <Dato etiqueta="Cinta de acero" valor={num(orden.materiales.cintaAcero)} />
        <Dato etiqueta="Anillas guía" valor={num(orden.materiales.anillasGuia)} />
        <Dato etiqueta="Adaptador caja NAP" valor={num(orden.materiales.adaptadorCajaNap)} />
        <Dato etiqueta="Tensor drop" valor={num(orden.materiales.tensorDrop)} />
        <Dato etiqueta="Cable drop (m)" valor={num(orden.materiales.cableDrop)} />
        <Dato etiqueta="Cable canal (m)" valor={num(orden.materiales.cableCanal)} />
        <Dato etiqueta="Cable UTP (m)" valor={num(orden.materiales.cableUtp)} />
        <Dato etiqueta="Grampas 8 mm" valor={num(orden.materiales.grampas8mm)} />
        <Dato etiqueta="Precintos" valor={num(orden.materiales.precintos)} />
        <Dato etiqueta="Evillas" valor={num(orden.materiales.evillas)} />
        <Dato etiqueta="Cinta aislante" valor={num(orden.materiales.cintaAislante)} />
        <Dato etiqueta="Decodificadores STB" valor={num(orden.materiales.stbDecodificadores)} />
      </Seccion>

      <Seccion titulo="Kit Estándar de Equipo" icono={<Boxes className="w-4 h-4 gd-dorado" />}>
        <Dato etiqueta="Roseta óptica" valor={orden.materiales.kit.rosetaOptica} />
        <Dato etiqueta="Patch cord SC-SC" valor={orden.materiales.kit.patchCordScSc} />
        <Dato etiqueta="Adaptador AC/DC" valor={orden.materiales.kit.adaptadorAcDc} />
        <Dato etiqueta="Patch cord UTP" valor={orden.materiales.kit.patchCordUtp} />
        <Dato etiqueta="Terminal SC" valor={orden.materiales.kit.terminalSc} />
      </Seccion>

      <Seccion titulo="Observaciones y liquidación" icono={<FileText className="w-4 h-4 gd-acento" />}>
        <Dato etiqueta="Observaciones" valor={orden.observaciones} ancho />
        <Dato etiqueta="Tipo de cambio del técnico" valor={`${tipoCambio.toFixed(2)} Bs/USD`} />
        <Dato etiqueta="Total Bs" valor={formatoBs(orden.precioBs)} />
        <Dato etiqueta="Total USD" valor={formatoUsd(usdActual)} />
      </Seccion>
    </Modal>
  );
};
