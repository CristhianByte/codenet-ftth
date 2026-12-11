import React, { useState } from 'react';
import { DollarSign, LockKeyhole, PencilLine, CircleDollarSign } from 'lucide-react';
import { useApp } from '../context/appContext';
import { formatoBs, formatoUsd, num } from '../utils/format';
import type { Tarifas } from '../types';

const SERVICIOS: { clave: keyof Tarifas; etiqueta: string; descripcion: string }[] = [
  { clave: 'instalacionNuevaBs', etiqueta: 'Instalación Nueva', descripcion: 'Router ONT en Bs' },
  { clave: 'stbAdicionalBs', etiqueta: 'STB Adicional', descripcion: 'Por decodificador extra en Bs' },
  { clave: 'adicionStbBs', etiqueta: 'Solo STB', descripcion: 'Adición de equipo Android TV en Bs' },
  { clave: 'fallaReclamoBs', etiqueta: 'Falla / Reclamo', descripcion: 'Visita técnica en Bs' },
];

export const TariffsView: React.FC = () => {
  const { tarifas, guardarTarifas, currentUser, guardarPerfil, esAdmin } = useApp();
  const [precios, setPrecios] = useState<Record<keyof Tarifas, string>>(() => ({
    instalacionNuevaBs: String(tarifas.instalacionNuevaBs),
    stbAdicionalBs: String(tarifas.stbAdicionalBs),
    adicionStbBs: String(tarifas.adicionStbBs),
    fallaReclamoBs: String(tarifas.fallaReclamoBs),
  }));
  const [cambio, setCambio] = useState<string>(() => String(currentUser?.exchangeRate ?? 6.96));
  const [mensaje, setMensaje] = useState('');

  const cambioActual = num(cambio) > 0 ? num(cambio) : 6.96;

  const guardarPrecios = (evento: React.FormEvent) => {
    evento.preventDefault();
    guardarTarifas({
      instalacionNuevaBs: num(precios.instalacionNuevaBs),
      stbAdicionalBs: num(precios.stbAdicionalBs),
      adicionStbBs: num(precios.adicionStbBs),
      fallaReclamoBs: num(precios.fallaReclamoBs),
    });
    setMensaje('Tarifas actualizadas correctamente.');
  };

  const guardarCambio = () => {
    if (!currentUser) return;
    guardarPerfil(currentUser.id, { exchangeRate: cambioActual });
    setMensaje('Tu tipo de cambio se aplicó a nuevas órdenes, dashboard y reportes.');
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="gd-titulo text-2xl flex items-center gap-2">
          <DollarSign className="w-6 h-6 gd-acento" /> Tarifario y Precios
        </h2>
        <p className="gd-suave text-xs mt-1">
          {esAdmin
            ? 'Administra las tarifas de servicios en Bs de la contratista'
            : 'Tarifas en Bs (solo lectura) y cotización personal del dólar'}
        </p>
      </div>

      <form onSubmit={guardarPrecios} className="glass-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="gd-titulo text-sm flex items-center gap-2">
            {esAdmin ? <PencilLine className="w-4 h-4 gd-dorado" /> : <LockKeyhole className="w-4 h-4 gd-suave" />}
            Precios de servicios (Bs)
          </h3>
          <span className="gd-chip gd-chip-azul">
            {esAdmin ? 'Editable por Administrador' : 'Solo lectura para Técnicos'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {SERVICIOS.map((servicio) => (
            <label key={servicio.clave} className="flex flex-col gap-1.5">
              <span className="gd-etiqueta">{servicio.etiqueta}</span>
              {esAdmin ? (
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  className="gd-input"
                  value={precios[servicio.clave]}
                  onChange={(e) => setPrecios((p) => ({ ...p, [servicio.clave]: e.target.value }))}
                  onBlur={() =>
                    setPrecios((p) => ({
                      ...p,
                      [servicio.clave]: String(num(p[servicio.clave])),
                    }))
                  }
                />
              ) : (
                <div className="gd-input text-base font-bold gd-acento flex items-center justify-between">
                  {formatoBs(num(tarifas[servicio.clave]))}
                  <LockKeyhole className="w-3.5 h-3.5 gd-suave" />
                </div>
              )}
              <span className="gd-suave text-[10px]">{servicio.descripcion}</span>
              <span className="gd-suave text-[10px]">
                ≈ {formatoUsd(num(tarifas[servicio.clave]) / cambioActual)}
              </span>
            </label>
          ))}
        </div>

        {esAdmin && (
          <div className="flex justify-end">
            <button type="submit" className="gd-btn gd-btn-primary">Guardar tarifas</button>
          </div>
        )}
      </form>

      {!esAdmin && (
        <div className="glass-card p-5">
          <h3 className="gd-titulo text-sm flex items-center gap-2 mb-3">
            <CircleDollarSign className="w-4 h-4 gd-dorado" /> Mi Tipo de Cambio (Bs / USD)
          </h3>
          <p className="gd-suave text-xs mb-3">
            Define tu propia cotización del dólar. Se usa para calcular tus equivalencias en USD en Nueva Orden, Dashboard y Reportes.
          </p>
          <div className="flex flex-wrap items-end gap-3">
            <label className="w-52 flex flex-col gap-1.5">
              <span className="gd-etiqueta">Bs por 1 USD</span>
              <input
                type="number"
                min="0.01"
                step="0.01"
                className="gd-input"
                value={cambio}
                onChange={(e) => setCambio(e.target.value)}
                onBlur={() => setCambio(String(num(cambio) || 6.96))}
              />
            </label>
            <button type="button" onClick={guardarCambio} className="gd-btn gd-btn-gold">
              Aplicar mi cotización
            </button>
            <span className="gd-texto text-sm font-bold">
              1 USD = {cambioActual.toFixed(2)} Bs
            </span>
          </div>
        </div>
      )}

      {mensaje && <p className="gd-acento text-xs">{mensaje}</p>}
    </div>
  );
};
