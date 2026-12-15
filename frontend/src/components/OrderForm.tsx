import React, { useEffect, useRef, useState } from 'react';
import { Save, X, Boxes, MapPin, Users, HardDrive, Wallet, Info, ChevronDown, ChevronUp, CalendarDays } from 'lucide-react';
import { useApp } from '../context/appContext';
import { materialesFormVacios, ordenVacia } from '../utils/formulario';
import type { EstadoOrden, Materiales, Orden, OrderFormValues, TipoEvento, UserProfile } from '../types';
import { formatoBs, formatoUsd, formatFecha, hoyISO, num } from '../utils/format';
import { apiOrdenes, apiUsuarios } from '../services/api';
import { calcularPrecio } from '../utils/precios';
import { idUnico, nombreTecnico } from '../utils/nombres';
import { Campo, Modal } from './ui';

interface OrderFormProps {
  orden?: Orden | null;
  onClose: () => void;
}

const CAMPOS_NUMERICOS: { clave: string; etiqueta: string; paso?: string }[] = [
  { clave: 'cintaAcero', etiqueta: 'Cinta de acero' },
  { clave: 'anillasGuia', etiqueta: 'Anillas guía' },
  { clave: 'adaptadorCajaNap', etiqueta: 'Adaptador Caja NAP' },
  { clave: 'tensorDrop', etiqueta: 'Tensores drop' },
  { clave: 'cableDrop', etiqueta: 'Cable drop (m)' },
  { clave: 'cableCanal', etiqueta: 'Cable canal (m)', paso: '0.1' },
  { clave: 'cableUtp', etiqueta: 'Cable UTP (m)' },
  { clave: 'grampas8mm', etiqueta: 'Grampas 8 mm' },
  { clave: 'precintos', etiqueta: 'Precintos' },
  { clave: 'evillas', etiqueta: 'Evillas' },
  { clave: 'cintaAislante', etiqueta: 'Cinta aislante' },
];

const CAMPOS_KIT: { clave: string; etiqueta: string }[] = [
  { clave: 'rosetaOptica', etiqueta: 'Roseta óptica' },
  { clave: 'patchCordScSc', etiqueta: 'Patch cord SC-SC' },
  { clave: 'adaptadorAcDc', etiqueta: 'Adaptador AC/DC' },
  { clave: 'patchCordUtp', etiqueta: 'Patch cord UTP' },
  { clave: 'terminalSc', etiqueta: 'Terminal SC' },
];

const OPCION_OTRO = '__otro__';
const OBLIGATORIOS = ['numSolicitud', 'fechaRecepcion', 'nombreCliente'];

const textoNumero = (valor: number): string => (num(valor) === 0 ? '' : String(valor));
const permiteStb = (tipo: TipoEvento): boolean =>
  tipo === 'INSTALACION_CON_STB' || tipo === 'ADICION_STB';

/** Inserta las barras automáticamente mientras se escribe DD/MM/YYYY. */
const formatearDigitosFecha = (valor: string): string => {
  const digitos = valor.replace(/\D/g, '').slice(0, 8);
  if (digitos.length <= 2) return digitos;
  if (digitos.length <= 4) return `${digitos.slice(0, 2)}/${digitos.slice(2)}`;
  return `${digitos.slice(0, 2)}/${digitos.slice(2, 4)}/${digitos.slice(4)}`;
};

/** Valida día 01–31, mes 01–12 y año de 4 cifras (incluye días reales del mes). */
const validarFechaTexto = (texto: string): boolean => {
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(texto)) return false;
  const [dd, mm, aa] = texto.split('/').map(Number);
  if (dd < 1 || dd > 31 || mm < 1 || mm > 12 || aa < 1900 || aa > 2100) return false;
  const fecha = new Date(aa, mm - 1, dd);
  return fecha.getFullYear() === aa && fecha.getMonth() === mm - 1 && fecha.getDate() === dd;
};

const fechaTextoAIso = (texto: string): string => {
  const [dd, mm, aa] = texto.split('/');
  return `${aa}-${mm}-${dd}`;
};

export const OrderForm: React.FC<OrderFormProps> = ({ orden, onClose }) => {
  const { currentUser, tecnicos, tarifas, guardarOrden, esAdmin } = useApp();

  // Los mismos técnicos registrados alimentan "Técnico responsable" y "Técnico 2".
  const [tecnicosRemotos, setTecnicosRemotos] = useState<UserProfile[]>([]);
  useEffect(() => {
    let activo = true;
    const temporizador = window.setTimeout(async () => {
      try {
        const lista = await apiUsuarios.tecnicos();
        if (activo) setTecnicosRemotos(lista);
      } catch {
        // Se conserva la lista del contexto si falla la consulta.
      }
    }, 0);
    return () => {
      activo = false;
      window.clearTimeout(temporizador);
    };
  }, []);
  const listaTecnicos = tecnicosRemotos.length > 0 ? tecnicosRemotos : tecnicos;

  const inicialTecnico = orden?.tecnicoId || (esAdmin ? listaTecnicos[0]?.id || '' : currentUser?.id || '');
  const inicialFecha = orden?.fechaRecepcion || hoyISO();

  const [form, setForm] = useState<OrderFormValues>(() => {
    if (!orden) {
      return {
        ...ordenVacia(),
        tecnicoId: inicialTecnico,
        fechaRecepcion: inicialFecha,
        idOt: '',
        cantidadStb: '0',
      };
    }
    return {
      numSolicitud: orden.numSolicitud,
      idOt: orden.idOt,
      nombreCliente: orden.nombreCliente,
      telefonoCliente: orden.telefonoCliente,
      tipoEvento: orden.tipoEvento,
      fechaRecepcion: orden.fechaRecepcion,
      departamento: orden.departamento || 'La Paz',
      provincia: orden.provincia || '',
      ciudadLocalidad: orden.ciudadLocalidad,
      direccion: orden.direccion,
      cajaNap: orden.cajaNap,
      puertoNap: orden.puertoNap,
      nodoOlt: orden.nodoOlt,
      equipoMarca: orden.equipoMarca || 'ZTE',
      equipoModelo: orden.equipoModelo || 'F6600P',
      equipoSerie: orden.equipoSerie || '',
      cantidadStb: permiteStb(orden.tipoEvento) ? String(orden.cantidadStb || '0') : '0',
      estadoOt: orden.estadoOt,
      tecnicoId: orden.tecnicoId,
      tecnico2Id: orden.tecnico2Id || '',
      tecnico2Externo: orden.tecnico2Externo || '',
      observaciones: orden.observaciones || '',
    };
  });

  const [materiales, setMateriales] = useState<Record<string, string>>(() => {
    if (!orden) return materialesFormVacios();
    const m: Materiales = orden.materiales;
    return {
      ...materialesFormVacios(),
      cintaAcero: textoNumero(m.cintaAcero),
      anillasGuia: textoNumero(m.anillasGuia),
      adaptadorCajaNap: textoNumero(m.adaptadorCajaNap),
      tensorDrop: textoNumero(m.tensorDrop),
      cableDrop: textoNumero(m.cableDrop),
      cableCanal: textoNumero(m.cableCanal),
      cableUtp: textoNumero(m.cableUtp),
      grampas8mm: textoNumero(m.grampas8mm),
      precintos: textoNumero(m.precintos),
      evillas: textoNumero(m.evillas),
      cintaAislante: textoNumero(m.cintaAislante),
      observaciones: m.observaciones || '',
      rosetaOptica: textoNumero(m.kit?.rosetaOptica ?? 1),
      patchCordScSc: textoNumero(m.kit?.patchCordScSc ?? 1),
      adaptadorAcDc: textoNumero(m.kit?.adaptadorAcDc ?? 1),
      patchCordUtp: textoNumero(m.kit?.patchCordUtp ?? 1),
      terminalSc: textoNumero(m.kit?.terminalSc ?? 2),
    };
  });

  const [error, setError] = useState('');
  const [camposInvalidos, setCamposInvalidos] = useState<string[]>([]);
  const [errorFecha, setErrorFecha] = useState('');
  const fechaOcultaRef = useRef<HTMLInputElement>(null);
  const [fechaTexto, setFechaTexto] = useState<string>(() => {
    const texto = formatFecha(form.fechaRecepcion);
    return texto === '—' ? '' : texto;
  });

  const esEdicion = Boolean(orden);

  /** ID OT auto-correlativo calculado por NestJS (MAX idOt + 1 del técnico en ese mes/año). */
  useEffect(() => {
    let activo = true;
    if (esEdicion || !form.tecnicoId || !form.fechaRecepcion) return;
    const cargar = async () => {
      try {
        const correlativo = await apiOrdenes.siguienteIdOt(form.tecnicoId, form.fechaRecepcion);
        if (activo) setForm((previo) => ({ ...previo, idOt: correlativo }));
      } catch {
        // El backend asigna el correlativo al guardar si no se pudo consultar.
      }
    };
    void cargar();
    return () => {
      activo = false;
    };
  }, [esEdicion, form.tecnicoId, form.fechaRecepcion]);
  const [tecnico2Otro, setTecnico2Otro] = useState<boolean>(() => Boolean(orden?.tecnico2Externo));
  const [napAbierto, setNapAbierto] = useState<boolean>(() => {
    if (!orden) return false;
    return Boolean(orden.cajaNap || orden.puertoNap || orden.nodoOlt || orden.equipoSerie);
  });

  const cambiar = <K extends keyof OrderFormValues>(clave: K, valor: OrderFormValues[K]) => {
    setCamposInvalidos((previos) => previos.filter((campo) => campo !== clave));
    setError('');
    setForm((previo) => {
      const siguiente: OrderFormValues = { ...previo, [clave]: valor };
      if (clave === 'tecnicoId' && previo.tecnico2Id && previo.tecnico2Id === valor) {
        siguiente.tecnico2Id = '';
      }
      if (clave === 'tipoEvento' && !permiteStb(valor as TipoEvento)) {
        siguiente.cantidadStb = '0';
      }
      return siguiente;
    });
  };

  /** Escritura manual DD/MM/YYYY con barras automáticas y fecha ISO sincronizada. */
  const cambiarFechaTexto = (valor: string) => {
    const texto = formatearDigitosFecha(valor);
    setFechaTexto(texto);
    setErrorFecha('');
    if (validarFechaTexto(texto)) cambiar('fechaRecepcion', fechaTextoAIso(texto));
  };

  const seleccionarFechaCalendario = (valor: string) => {
    if (!valor) return;
    setFechaTexto(formatFecha(valor));
    setErrorFecha('');
    cambiar('fechaRecepcion', valor);
  };

  const abrirCalendario = () => {
    const entrada = fechaOcultaRef.current as
      | (HTMLInputElement & { showPicker?: () => void })
      | null;
    if (!entrada) return;
    try {
      if (typeof entrada.showPicker === 'function') entrada.showPicker();
      else entrada.click();
    } catch {
      entrada.click();
    }
  };

  const cambiarMaterial = (clave: string, valor: string) =>
    setMateriales((previo) => ({ ...previo, [clave]: valor }));

  const normalizarMaterial = (clave: string) =>
    setMateriales((previo) => ({ ...previo, [clave]: String(num(previo[clave])) }));

  const cambiarMarca = (marca: string) =>
    setForm((previo) => ({
      ...previo,
      equipoMarca: marca,
      equipoModelo: marca === 'Huawei' ? 'HG8245H5' : 'F6600P',
    }));

  const cambiarTecnico2 = (valor: string) => {
    setTecnico2Otro(valor === OPCION_OTRO);
    setForm((previo) => ({
      ...previo,
      tecnico2Id: valor === OPCION_OTRO ? '' : valor,
      tecnico2Externo: '',
    }));
  };

  const tecnicoAsignado = listaTecnicos.find((t) => t.id === form.tecnicoId);
  const tipoCambio = tecnicoAsignado?.exchangeRate || currentUser?.exchangeRate || 6.96;
  const precio = calcularPrecio(form.tipoEvento, form.cantidadStb, tarifas, tipoCambio);
  const stbHabilitado = permiteStb(form.tipoEvento);

  const guardar = (evento: React.FormEvent) => {
    evento.preventDefault();
    if (!validarFechaTexto(fechaTexto)) {
      setErrorFecha('Fecha inválida. Use DD/MM/YYYY (día 01–31, mes 01–12 y año YYYY).');
      setCamposInvalidos((previos) => [...new Set([...previos, 'fechaRecepcion'])]);
      setError('Corrija la Fecha de Recepción antes de guardar.');
      return;
    }
    const invalidos = OBLIGATORIOS.filter((campo) => {
      const valor = form[campo as keyof OrderFormValues];
      return !String(valor || '').trim();
    });
    if (invalidos.length > 0) {
      setCamposInvalidos(invalidos);
      setError('Los campos marcados con * son obligatorios: Número de Solicitud, Fecha de Recepción y Nombre del Cliente.');
      return;
    }
    if (!form.tecnicoId) {
      setError('Seleccione el técnico responsable de la orden.');
      return;
    }
    setCamposInvalidos([]);
    setError('');

    const materialesGuardados: Materiales = {
      cintaAcero: num(materiales.cintaAcero),
      anillasGuia: num(materiales.anillasGuia),
      adaptadorCajaNap: num(materiales.adaptadorCajaNap),
      tensorDrop: num(materiales.tensorDrop),
      cableDrop: num(materiales.cableDrop),
      cableCanal: num(materiales.cableCanal),
      cableUtp: num(materiales.cableUtp),
      grampas8mm: num(materiales.grampas8mm),
      precintos: num(materiales.precintos),
      evillas: num(materiales.evillas),
      cintaAislante: num(materiales.cintaAislante),
      stbDecodificadores: stbHabilitado ? num(form.cantidadStb) : 0,
      observaciones: materiales.observaciones || '',
      kit: {
        rosetaOptica: num(materiales.rosetaOptica),
        patchCordScSc: num(materiales.patchCordScSc),
        adaptadorAcDc: num(materiales.adaptadorAcDc),
        patchCordUtp: num(materiales.patchCordUtp),
        terminalSc: num(materiales.terminalSc),
      },
    };

    const nuevaOrden: Orden = {
      id: orden?.id || idUnico('o'),
      numSolicitud: form.numSolicitud.trim(),
      idOt: form.idOt,
      nombreCliente: form.nombreCliente.trim(),
      telefonoCliente: form.telefonoCliente,
      departamento: 'La Paz',
      provincia: form.provincia.trim(),
      ciudadLocalidad: form.ciudadLocalidad || 'LA PAZ',
      direccion: form.direccion,
      tipoEvento: form.tipoEvento,
      fechaRecepcion: form.fechaRecepcion,
      fechaRegistro: orden?.fechaRegistro || hoyISO(),
      fechaActualizacion: hoyISO(),
      cajaNap: form.cajaNap,
      puertoNap: form.puertoNap,
      nodoOlt: form.nodoOlt,
      equipoMarca: form.equipoMarca,
      equipoModelo: form.equipoModelo,
      equipoSerie: form.equipoSerie,
      cantidadStb: stbHabilitado ? num(form.cantidadStb) : 0,
      estadoOt: form.estadoOt,
      tecnicoId: form.tecnicoId,
      tecnico2Id: form.tecnico2Id,
      tecnico2Externo: tecnico2Otro ? form.tecnico2Externo.trim() : '',
      createdByAdmin: esAdmin ? true : orden?.createdByAdmin || false,
      observaciones: form.observaciones,
      materiales: materialesGuardados,
      precioBs: precio.bs,
      precioUsd: precio.usd,
    };

    guardarOrden(nuevaOrden);
    onClose();
  };

  const inputNumero = (clave: string, etiqueta: string, paso?: string) => (
    <Campo etiqueta={etiqueta} key={clave}>
      <input
        type="number"
        min="0"
        step={paso || '1'}
        className="gd-input"
        value={materiales[clave] ?? ''}
        onChange={(e) => cambiarMaterial(clave, e.target.value)}
        onBlur={() => normalizarMaterial(clave)}
      />
    </Campo>
  );

  const claseError = (campo: string, adicional = false) =>
    `gd-input ${camposInvalidos.includes(campo) || adicional ? 'gd-input-error' : ''}`;

  return (
    <Modal
      titulo={orden ? 'Editar Orden de Trabajo' : 'Nueva Orden de Trabajo'}
      subtitulo="Registro completo de instalación FTTH"
      onClose={onClose}
      ancho="max-w-6xl"
      pie={
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <div>
              <div className="gd-etiqueta">Monto a liquidar</div>
              <div className="gd-acento text-xl font-extrabold">{formatoBs(precio.bs)}</div>
            </div>
            <div className="gd-divider h-10 w-px" />
            <div>
              <div className="gd-etiqueta">Equivalente USD</div>
              <div className="gd-dorado text-xl font-extrabold">{formatoUsd(precio.usd)}</div>
            </div>
            <div className="gd-suave text-[11px] hidden md:block">
              Tipo de cambio del técnico: <b className="gd-texto">{tipoCambio.toFixed(2)} Bs/USD</b>
            </div>
          </div>
          <div className="flex gap-2 ml-auto">
            <button type="button" className="gd-btn" onClick={onClose}>
              <X className="w-4 h-4" /> Cancelar
            </button>
            <button type="submit" form="formulario-orden" className="gd-btn gd-btn-primary">
              <Save className="w-4 h-4" /> Guardar orden
            </button>
          </div>
        </div>
      }
    >
      <form id="formulario-orden" onSubmit={guardar} className="space-y-4" noValidate>
        {error && (
          <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300">
            {error}
          </div>
        )}

        <section className="gd-seccion">
          <h4 className="gd-titulo text-sm flex items-center gap-2 mb-3">
            <MapPin className="w-4 h-4 gd-acento" /> Datos de la solicitud y ubicación
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            <Campo etiqueta="Número de Solicitud" obligatorio>
              <input
                className={claseError('numSolicitud')}
                value={form.numSolicitud}
                onChange={(e) => cambiar('numSolicitud', e.target.value)}
              />
            </Campo>
            <Campo etiqueta="ID OT">
              <input
                className="gd-input font-mono font-bold gd-acento"
                value={form.idOt}
                readOnly
                title="Auto-correlativo mensual por técnico"
              />
              <span className="gd-suave text-[10px]">Auto-correlativo mensual por técnico</span>
            </Campo>
            <Campo etiqueta="Fecha de Recepción" obligatorio>
              <div className="relative">
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="DD/MM/YYYY"
                  maxLength={10}
                  className={`${claseError('fechaRecepcion', Boolean(errorFecha))} gd-input-con-ojo`}
                  value={fechaTexto}
                  onChange={(e) => cambiarFechaTexto(e.target.value)}
                  onBlur={() => {
                    if (fechaTexto && !validarFechaTexto(fechaTexto)) {
                      setErrorFecha('Fecha inválida. Use DD/MM/YYYY (día 01–31, mes 01–12 y año YYYY).');
                    }
                  }}
                />
                <input
                  ref={fechaOcultaRef}
                  type="date"
                  tabIndex={-1}
                  aria-hidden="true"
                  className="absolute left-0 top-0 w-px h-px opacity-0 pointer-events-none"
                  value={form.fechaRecepcion}
                  onChange={(e) => seleccionarFechaCalendario(e.target.value)}
                />
                <button
                  type="button"
                  className="gd-boton-ojo p-1 gd-suave"
                  onClick={abrirCalendario}
                  title="Abrir calendario"
                  aria-label="Abrir calendario"
                >
                  <CalendarDays className="w-4 h-4" />
                </button>
              </div>
              {errorFecha && <span className="text-[10px] text-red-400">{errorFecha}</span>}
            </Campo>
            <Campo etiqueta="Tipo de evento">
              <select
                className="gd-select"
                value={form.tipoEvento}
                onChange={(e) => cambiar('tipoEvento', e.target.value as TipoEvento)}
              >
                <option value="NUEVA_CONEXION">Nueva Conexión</option>
                <option value="INSTALACION_CON_STB">Nueva Conexión + STB</option>
                <option value="ADICION_STB">Solo Adición STB</option>
                <option value="FALLA_RECLAMO">Falla / Reclamo</option>
              </select>
            </Campo>
            <Campo etiqueta="Cantidad de STB">
              <input
                type="number"
                min="0"
                className="gd-input"
                disabled={!stbHabilitado}
                value={stbHabilitado ? form.cantidadStb : '0'}
                onChange={(e) => cambiar('cantidadStb', e.target.value)}
                onBlur={() => cambiar('cantidadStb', String(num(form.cantidadStb)))}
              />
              <span className="gd-suave text-[10px]">
                {stbHabilitado ? 'Habilitado para este evento' : 'Solo disponible en eventos con STB'}
              </span>
            </Campo>
            <Campo etiqueta="Estado">
              <select
                className="gd-select"
                value={form.estadoOt}
                onChange={(e) => cambiar('estadoOt', e.target.value as EstadoOrden)}
              >
                <option value="FINALIZADO">Finalizado</option>
                <option value="EN_PROCESO">En proceso</option>
                <option value="FUTURA">Futura instalación</option>
              </select>
            </Campo>
            <Campo etiqueta="Nombre del Cliente" obligatorio>
              <input
                className={claseError('nombreCliente')}
                value={form.nombreCliente}
                onChange={(e) => cambiar('nombreCliente', e.target.value)}
              />
            </Campo>
            <Campo etiqueta="Teléfono del cliente">
              <input
                className="gd-input"
                value={form.telefonoCliente}
                onChange={(e) => cambiar('telefonoCliente', e.target.value)}
              />
            </Campo>
            <Campo etiqueta="Departamento">
              <input className="gd-input" value="La Paz" readOnly />
            </Campo>
            <Campo etiqueta="Provincia (opcional)">
              <input
                className="gd-input"
                placeholder="Ej. Murillo, Ingavi"
                value={form.provincia}
                onChange={(e) => cambiar('provincia', e.target.value)}
              />
            </Campo>
            <Campo etiqueta="Localidad" className="sm:col-span-2">
              <input
                className="gd-input"
                value={form.ciudadLocalidad}
                onChange={(e) => cambiar('ciudadLocalidad', e.target.value)}
              />
            </Campo>
            <Campo etiqueta="Dirección" className="sm:col-span-2">
              <input
                className="gd-input"
                value={form.direccion}
                onChange={(e) => cambiar('direccion', e.target.value)}
              />
            </Campo>
          </div>
        </section>

        <section className="gd-seccion">
          <h4 className="gd-titulo text-sm flex items-center gap-2 mb-3">
            <Users className="w-4 h-4 gd-acento" /> Asignación y observaciones
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Campo etiqueta="Técnico responsable" obligatorio>
              <select
                className="gd-select"
                value={form.tecnicoId}
                disabled={!esAdmin}
                onChange={(e) => cambiar('tecnicoId', e.target.value)}
              >
                <option value="">Seleccione un técnico</option>
                {(esAdmin
                  ? listaTecnicos
                  : listaTecnicos.filter((t) => t.id === currentUser?.id)
                ).map((t) => (
                  <option key={t.id} value={t.id}>{nombreTecnico([t], t.id)}</option>
                ))}
              </select>
            </Campo>
            <Campo etiqueta="Técnico 2">
              <select
                className="gd-select"
                value={tecnico2Otro ? OPCION_OTRO : form.tecnico2Id}
                onChange={(e) => cambiarTecnico2(e.target.value)}
              >
                <option value="">Sin Técnico 2</option>
                {listaTecnicos
                  .filter((t) => t.activo !== false && t.id !== form.tecnicoId)
                  .map((t) => (
                    <option key={t.id} value={t.id}>{nombreTecnico([t], t.id)}</option>
                  ))}
                <option value={OPCION_OTRO}>Otro (ayudante externo)</option>
              </select>
            </Campo>
            <Campo etiqueta="Observaciones (opcional)">
              <textarea
                className="gd-textarea"
                rows={2}
                placeholder="Notas adicionales de la orden"
                value={form.observaciones}
                onChange={(e) => cambiar('observaciones', e.target.value)}
              />
            </Campo>
          </div>
          {tecnico2Otro ? (
            <div className="mt-3 max-w-sm">
              <Campo etiqueta="Nombre del ayudante externo">
                <input
                  className="gd-input"
                  placeholder="Nombre completo (no pertenece a la empresa)"
                  value={form.tecnico2Externo}
                  onChange={(e) =>
                    setForm((previo) => ({ ...previo, tecnico2Externo: e.target.value }))
                  }
                />
              </Campo>
            </div>
          ) : null}
          {esAdmin && (
            <p className="gd-suave text-[11px] mt-2 flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5" /> La orden quedará marcada como "Agregada por Administrador".
            </p>
          )}
        </section>

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="gd-btn" onClick={() => setNapAbierto((abierto) => !abierto)}>
            {napAbierto ? (
              <><ChevronUp className="w-4 h-4" /> Ocultar Caja NAP y Equipo ONT</>
            ) : (
              <><ChevronDown className="w-4 h-4" /> + Registrar Caja NAP y Equipo ONT</>
            )}
          </button>
          {!napAbierto && (
            <span className="gd-suave text-[11px]">
              Los datos de NAP y equipo ONT permanecen ocultos hasta registrarlos.
            </span>
          )}
        </div>

        {napAbierto && (
          <section className="gd-seccion border-sky-400/25">
            <h4 className="gd-titulo text-sm flex items-center gap-2 mb-3">
              <Boxes className="w-4 h-4 gd-acento" /> Caja NAP, Puerto NAP y Equipo ONT
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              <Campo etiqueta="Caja NAP">
                <input className="gd-input" value={form.cajaNap} onChange={(e) => cambiar('cajaNap', e.target.value)} />
              </Campo>
              <Campo etiqueta="Puerto NAP">
                <input className="gd-input" value={form.puertoNap} onChange={(e) => cambiar('puertoNap', e.target.value)} />
              </Campo>
              <Campo etiqueta="Nodo OLT">
                <input className="gd-input" value={form.nodoOlt} onChange={(e) => cambiar('nodoOlt', e.target.value)} />
              </Campo>
              <Campo etiqueta="Marca del equipo ONT">
                <select className="gd-select" value={form.equipoMarca} onChange={(e) => cambiarMarca(e.target.value)}>
                  <option value="ZTE">ZTE</option>
                  <option value="Huawei">Huawei</option>
                </select>
              </Campo>
              <Campo etiqueta="Modelo del equipo">
                <input className="gd-input" value={form.equipoModelo} onChange={(e) => cambiar('equipoModelo', e.target.value)} />
              </Campo>
              <Campo etiqueta="Serie del equipo (S/N) (opcional)">
                <input
                  className="gd-input"
                  placeholder="S/N"
                  value={form.equipoSerie}
                  onChange={(e) => cambiar('equipoSerie', e.target.value)}
                />
              </Campo>
            </div>
          </section>
        )}

        <section className="gd-seccion">
          <h4 className="gd-titulo text-sm flex items-center gap-2 mb-3">
            <HardDrive className="w-4 h-4 gd-acento" /> Materiales utilizados
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {CAMPOS_NUMERICOS.map((campo) => inputNumero(campo.clave, campo.etiqueta, campo.paso))}
          </div>
          <div className="mt-3">
            <Campo etiqueta="Observaciones de materiales (opcional)">
              <textarea
                className="gd-textarea"
                rows={2}
                value={materiales.observaciones || ''}
                onChange={(e) => cambiarMaterial('observaciones', e.target.value)}
              />
            </Campo>
          </div>
        </section>

        <section className="gd-seccion border-sky-400/25">
          <h4 className="gd-titulo text-sm flex items-center gap-2 mb-3">
            <Boxes className="w-4 h-4 gd-dorado" /> Kit Estándar de Equipo
            <span className="gd-chip gd-chip-dorado">Precargado</span>
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {CAMPOS_KIT.map((campo) => inputNumero(campo.clave, campo.etiqueta))}
          </div>
        </section>

        <div className="flex items-center justify-between rounded-xl border border-sky-400/25 bg-sky-400/5 px-4 py-3">
          <div className="flex items-center gap-2 gd-suave text-xs">
            <Wallet className="w-4 h-4 gd-acento" /> Liquidación calculada con el tipo de cambio del técnico asignado
          </div>
          <div className="flex gap-5 text-right">
            <div>
              <div className="gd-etiqueta">Bs</div>
              <div className="gd-acento font-extrabold">{formatoBs(precio.bs)}</div>
            </div>
            <div>
              <div className="gd-etiqueta">USD</div>
              <div className="gd-dorado font-extrabold">{formatoUsd(precio.usd)}</div>
            </div>
          </div>
        </div>
      </form>
    </Modal>
  );
};
