import React, { useEffect } from 'react';
import { X, AlertTriangle, Users, Inbox } from 'lucide-react';
import { useApp } from '../context/appContext';
import { nombreMes } from '../utils/format';
import type { UserProfile } from '../types';

interface ModalProps {
  titulo: string;
  subtitulo?: string;
  onClose: () => void;
  children: React.ReactNode;
  pie?: React.ReactNode;
  ancho?: string;
}

export const Modal: React.FC<ModalProps> = ({
  titulo,
  subtitulo,
  onClose,
  children,
  pie,
  ancho = 'max-w-4xl',
}) => {
  useEffect(() => {
    const manejarTecla = (evento: KeyboardEvent) => {
      if (evento.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', manejarTecla);
    return () => window.removeEventListener('keydown', manejarTecla);
  }, [onClose]);

  return (
    <div className="gd-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`gd-modal ${ancho}`} role="dialog" aria-modal="true" aria-label={titulo}>
        <div className="gd-modal-cabecera no-print">
          <div>
            <h3 className="gd-titulo text-lg">{titulo}</h3>
            {subtitulo && <p className="gd-suave text-xs mt-0.5">{subtitulo}</p>}
          </div>
          <button type="button" onClick={onClose} className="gd-btn gd-btn-icon" aria-label="Cerrar">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="gd-modal-cuerpo gd-scroll">{children}</div>
        {pie && <div className="gd-modal-pie no-print">{pie}</div>}
      </div>
    </div>
  );
};

export const ConfirmModal: React.FC<{
  mensaje: string;
  onCancel: () => void;
  onConfirm: () => void;
}> = ({ mensaje, onCancel, onConfirm }) => (
  <Modal titulo="Confirmar eliminación" onClose={onCancel} ancho="max-w-md">
    <div className="flex gap-3 items-start">
      <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/30 shrink-0">
        <AlertTriangle className="w-5 h-5 text-red-400" />
      </div>
      <p className="gd-texto text-sm leading-relaxed">{mensaje}</p>
    </div>
    <div className="flex justify-end gap-2 mt-6">
      <button type="button" className="gd-btn" onClick={onCancel}>Cancelar</button>
      <button type="button" className="gd-btn gd-btn-danger" onClick={onConfirm}>Sí, eliminar</button>
    </div>
  </Modal>
);

export const Campo: React.FC<{
  etiqueta: string;
  children: React.ReactNode;
  className?: string;
  obligatorio?: boolean;
}> = ({ etiqueta, children, className = '', obligatorio }) => (
  <label className={`flex flex-col gap-1.5 min-w-0 ${className}`}>
    <span className="gd-etiqueta">
      {etiqueta} {obligatorio && <span className="text-red-400">*</span>}
    </span>
    {children}
  </label>
);

/** Filtro global por técnico, año y mes (el técnico no filtra por técnico). */
export const FiltrosBar: React.FC<{
  onChange?: () => void;
  /** "actual" = año/mes del sistema; "todos" = histórico completo (Dashboard). */
  periodoInicial?: 'actual' | 'todos';
}> = ({ onChange, periodoInicial = 'todos' }) => {
  const { tecnicos, aniosDisponibles, filtros, setFiltros, esAdmin } = useApp();
  const meses = Array.from({ length: 12 }, (_, i) => i + 1);
  const ahora = new Date();
  const anioActual = ahora.getFullYear();
  const mesActual = String(ahora.getMonth() + 1).padStart(2, '0');
  const anios = Array.from(new Set([anioActual, ...aniosDisponibles])).sort((a, b) => b - a);

  useEffect(() => {
    const temporizador = window.setTimeout(() => {
      setFiltros((previo) => ({
        ...previo,
        anio: periodoInicial === 'actual' ? String(anioActual) : 'todos',
        mes: periodoInicial === 'actual' ? mesActual : 'todos',
      }));
    }, 0);
    return () => window.clearTimeout(temporizador);
  }, [periodoInicial, anioActual, mesActual, setFiltros]);

  return (
    <div className="glass-panel no-print px-3 py-2.5 mb-5 flex flex-wrap items-center gap-3">
      <div className="flex items-center gap-2 gd-suave text-xs font-semibold">
        <Users className="w-4 h-4 gd-acento" /> Filtros
      </div>
      {esAdmin && (
        <div className="w-52">
          <select
            className="gd-select"
            value={filtros.tecnicoId}
            onChange={(e) => {
              setFiltros((prev) => ({ ...prev, tecnicoId: e.target.value }));
              onChange?.();
            }}
            aria-label="Filtrar por técnico"
          >
            <option value="todos">Todos los técnicos</option>
            {tecnicos.map((tecnico) => (
              <option key={tecnico.id} value={tecnico.id}>
                {tecnico.nombre} {tecnico.apellidoPaterno}
              </option>
            ))}
          </select>
        </div>
      )}
      <div className="w-36">
        <select
          className="gd-select"
          value={filtros.anio}
          onChange={(e) => {
            setFiltros((prev) => ({ ...prev, anio: e.target.value }));
            onChange?.();
          }}
          aria-label="Filtrar por año"
        >
          <option value="todos">Todos los años</option>
          {anios.map((anio) => (
            <option key={anio} value={String(anio)}>{anio}</option>
          ))}
        </select>
      </div>
      <div className="w-48">
        <select
          className="gd-select"
          value={filtros.mes}
          onChange={(e) => {
            setFiltros((prev) => ({ ...prev, mes: e.target.value }));
            onChange?.();
          }}
          aria-label="Filtrar por mes"
        >
          <option value="todos">Todos los meses</option>
          {meses.map((mes) => (
            <option key={mes} value={String(mes).padStart(2, '0')}>
              {nombreMes(mes)}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

export const Avatar: React.FC<{ perfil: UserProfile; className?: string }> = ({
  perfil,
  className = 'w-8 h-8',
}) => {
  if (perfil.photo) {
    return (
      <img
        src={perfil.photo}
        alt={`Foto de ${perfil.nombre}`}
        className={`${className} rounded-full object-cover ring-2 ring-sky-400/40 shrink-0`}
      />
    );
  }
  return (
    <div
      className={`${className} rounded-full bg-gradient-to-br from-sky-500/80 to-sky-900 flex items-center justify-center font-bold text-white text-xs shrink-0 ring-2 ring-sky-400/30`}
    >
      {perfil.nombre.charAt(0).toUpperCase()}
    </div>
  );
};

export const EstadoVacio: React.FC<{ texto?: string }> = ({ texto = 'No hay registros para mostrar' }) => (
  <div className="flex flex-col items-center justify-center py-12 gap-2 gd-suave">
    <Inbox className="w-9 h-9 opacity-50" />
    <p className="text-sm">{texto}</p>
  </div>
);

