import React, { useState, useEffect } from 'react';
import {
  Search,
  Plus,
  RefreshCw,
  Edit2,
  Trash2,
  RotateCcw,
  CheckCircle,
  Clock,
  AlertCircle,
  Eye,
  Layers,
  Sparkles,
  Wifi,
  Radio,
  X,
  Filter,
} from 'lucide-react';
import { api } from '../services/api';

export const WorkOrdersView: React.FC = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [activeSubTab, setActiveSubTab] = useState<'HOY' | 'REZAGADA' | 'FUTURA' | 'TODOS'>('TODOS');
  const [searchTerm, setSearchTerm] = useState('');
  const [includeDeleted, setIncludeDeleted] = useState(false);
  const [loading, setLoading] = useState(false);

  // Modal Crear / Editar
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<any | null>(null);
  const [formData, setFormData] = useState({
    numSolicitud: '',
    idOt: '',
    idFtth: '',
    loid: '',
    nombreCliente: '',
    telefonoCliente: '',
    tipoEvento: 'NUEVA_CONEXION',
    fechaRecepcion: new Date().toISOString().split('T')[0],
    ciudadLocalidad: 'EL ALTO',
    direccion: '',
    referencia: '',
    cajaNap: '110A',
    puertoNap: '/1/6',
    nodoOlt: 'OLT_CIUDAD_SATELITE_-_EL_ALTO',
    marcaOnt: 'ZTE',
    modeloOnt: 'F660',
    cantidadStb: 0,
    estadoOt: 'HOY',
    ayudante: 'NESTOR',
    observaciones: '',
  });

  // Modal Procesar Orden / Activar Router LOID (App MOA)
  const [processingOrder, setProcessingOrder] = useState<any | null>(null);
  const [loidInput, setLoidInput] = useState('');
  const [ontMarca, setOntMarca] = useState('ZTE');
  const [activationSuccess, setActivationSuccess] = useState(false);

  // Modal Editar Materiales de la Orden
  const [materialOrder, setMaterialOrder] = useState<any | null>(null);
  const [materialsData, setMaterialsData] = useState<any>({
    tensorDrop: 4,
    cintaAcero: 0,
    anillasGuia: 0,
    cableDrop: 90,
    cableCanal: 3.5,
    grampas8mm: 10,
    precintos: 4,
    evillas: 0,
    stbDecodificadores: 0,
    conectorC1: 0,
    cintaAislante: 0,
  });

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await api.getWorkOrders({
        search: searchTerm,
        estadoOt: activeSubTab === 'TODOS' ? undefined : activeSubTab,
        includeDeleted,
        limit: 100,
      });
      setOrders(res.data || []);
      setTotal(res.total || 0);
    } catch (err) {
      console.error('Error al cargar órdenes:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [activeSubTab, includeDeleted]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadOrders();
  };

  // Abrir Modal para Crear
  const handleOpenCreate = () => {
    setEditingOrder(null);
    setFormData({
      numSolicitud: `34${Math.floor(1000000 + Math.random() * 9000000)}`,
      idOt: `${Math.floor(5400000 + Math.random() * 100000)}`,
      idFtth: `${Math.floor(2000000 + Math.random() * 100000)}`,
      loid: `2610${Math.floor(100000 + Math.random() * 900000)}`,
      nombreCliente: '',
      telefonoCliente: '',
      tipoEvento: 'NUEVA_CONEXION',
      fechaRecepcion: new Date().toISOString().split('T')[0],
      ciudadLocalidad: 'EL ALTO',
      direccion: '',
      referencia: '',
      cajaNap: '110A',
      puertoNap: '/1/6',
      nodoOlt: 'OLT_CIUDAD_SATELITE_-_EL_ALTO',
      marcaOnt: 'ZTE',
      modeloOnt: 'F660',
      cantidadStb: 0,
      estadoOt: activeSubTab === 'TODOS' ? 'HOY' : activeSubTab,
      ayudante: 'NESTOR',
      observaciones: '',
    });
    setIsModalOpen(true);
  };

  // Abrir Modal para Editar
  const handleOpenEdit = (ord: any) => {
    setEditingOrder(ord);
    setFormData({
      numSolicitud: ord.numSolicitud,
      idOt: ord.idOt || '',
      idFtth: ord.idFtth || '',
      loid: ord.loid || '',
      nombreCliente: ord.nombreCliente,
      telefonoCliente: ord.telefonoCliente || '',
      tipoEvento: ord.tipoEvento,
      fechaRecepcion: ord.fechaRecepcion || '',
      ciudadLocalidad: ord.ciudadLocalidad || 'EL ALTO',
      direccion: ord.direccion || '',
      referencia: ord.referencia || '',
      cajaNap: ord.cajaNap || '',
      puertoNap: ord.puertoNap || '',
      nodoOlt: ord.nodoOlt || '',
      marcaOnt: ord.marcaOnt || 'ZTE',
      modeloOnt: ord.modeloOnt || 'F660',
      cantidadStb: ord.cantidadStb || 0,
      estadoOt: ord.estadoOt,
      ayudante: ord.ayudante || '',
      observaciones: ord.observaciones || '',
    });
    setIsModalOpen(true);
  };

  // Guardar Orden
  const handleSaveOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingOrder) {
        await api.updateWorkOrder(editingOrder.id, formData);
      } else {
        await api.createWorkOrder(formData);
      }
      setIsModalOpen(false);
      loadOrders();
    } catch (err: any) {
      alert(err.message || 'Error al guardar la orden de trabajo');
    }
  };

  // Eliminación Lógica (Punto 3 de la rúbrica)
  const handleSoftDelete = async (id: number, num: string) => {
    if (confirm(`¿Está seguro de eliminar lógicamente la orden N° ${num}? El registro quedará archivado.`)) {
      try {
        await api.deleteWorkOrder(id);
        loadOrders();
      } catch (err: any) {
        alert(err.message || 'Error al eliminar');
      }
    }
  };

  // Restaurar Registro Eliminado Lógicamente
  const handleRestore = async (id: number) => {
    try {
      await api.restoreWorkOrder(id);
      loadOrders();
    } catch (err: any) {
      alert(err.message || 'Error al restaurar');
    }
  };

  // Procesar y Activar LOID Router (App MOA)
  const handleOpenProcess = (ord: any) => {
    setProcessingOrder(ord);
    setLoidInput(ord.loid || `2610${Math.floor(100000 + Math.random() * 900000)}`);
    setOntMarca(ord.marcaOnt || 'ZTE');
    setActivationSuccess(false);
  };

  const handleActivateLoid = async () => {
    if (!processingOrder) return;
    try {
      await api.updateWorkOrder(processingOrder.id, {
        loid: loidInput,
        marcaOnt: ontMarca,
        estadoOt: 'COMPLETADA',
      });
      setActivationSuccess(true);
      setTimeout(() => {
        setProcessingOrder(null);
        loadOrders();
      }, 1400);
    } catch (err: any) {
      alert(err.message || 'Error al activar router');
    }
  };

  // Editar Materiales
  const handleOpenMaterials = (ord: any) => {
    setMaterialOrder(ord);
    const m = ord.material || {};
    setMaterialsData({
      tensorDrop: m.tensorDrop ?? 4,
      cintaAcero: m.cintaAcero ?? 0,
      anillasGuia: m.anillasGuia ?? 0,
      cableDrop: m.cableDrop ?? 90,
      cableCanal: m.cableCanal ?? 3.5,
      grampas8mm: m.grampas8mm ?? 10,
      precintos: m.precintos ?? 4,
      evillas: m.evillas ?? 0,
      stbDecodificadores: m.stbDecodificadores ?? ord.cantidadStb ?? 0,
      conectorC1: m.conectorC1 ?? 0,
      cintaAislante: m.cintaAislante ?? 0,
    });
  };

  const handleSaveMaterials = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!materialOrder) return;
    try {
      await api.updateWorkOrderMaterials(materialOrder.id, materialsData);
      setMaterialOrder(null);
      loadOrders();
    } catch (err: any) {
      alert(err.message || 'Error al actualizar materiales');
    }
  };

  return (
    <div className="space-y-5">
      {/* Cabecera y Sub-Tabs estilo MOA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
            <Radio className="w-6 h-6 text-[#f58a3a]" />
            Módulo de Órdenes de Trabajo (MOA)
          </h2>
          <p className="text-xs text-slate-400">
            Control de órdenes FTTH, aceptación, activación de routers LOID y eliminación lógica
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#326080] to-[#20435b] hover:from-[#3a6e92] hover:to-[#2e5572] text-white font-bold text-xs shadow-lg transition-all"
        >
          <Plus className="w-4 h-4 text-sky-300" />
          <span>Nueva Orden de Trabajo</span>
        </button>
      </div>

      {/* Pestañas de la App MOA: Hoy Día, Rezagados, Trabajos Futuros, Todos */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/90 p-2 rounded-2xl border border-slate-800">
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveSubTab('HOY')}
            className={`px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5 ${
              activeSubTab === 'HOY'
                ? 'bg-[#326080] text-white shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Clock className="w-3.5 h-3.5 text-sky-400" />
            <span>Hoy Día</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('REZAGADA')}
            className={`px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5 ${
              activeSubTab === 'REZAGADA'
                ? 'bg-red-950 text-red-200 border border-red-800 shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <AlertCircle className="w-3.5 h-3.5 text-red-400" />
            <span>Rezagados</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('FUTURA')}
            className={`px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5 ${
              activeSubTab === 'FUTURA'
                ? 'bg-amber-950 text-amber-200 border border-amber-800 shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            <span>Trabajos Futuros</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('TODOS')}
            className={`px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5 ${
              activeSubTab === 'TODOS'
                ? 'bg-slate-800 text-white shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <span>Todos ({total})</span>
          </button>
        </div>

        {/* Checkbox Eliminación Lógica (Punto 3) */}
        <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer pr-2 select-none">
          <input
            type="checkbox"
            checked={includeDeleted}
            onChange={(e) => setIncludeDeleted(e.target.checked)}
            className="rounded border-slate-700 bg-slate-800 text-sky-500 focus:ring-0"
          />
          <span className="text-[11px]">Ver archivados / eliminados</span>
        </label>
      </div>

      {/* Barra de Búsqueda y Filtros */}
      <form onSubmit={handleSearchSubmit} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por Nro Solicitud, Nombre de Cliente, Caja NAP o Zona..."
            className="w-full bg-slate-900/80 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#f58a3a]"
          />
        </div>
        <button
          type="submit"
          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold rounded-xl border border-slate-700 transition-colors flex items-center gap-1.5"
        >
          <Filter className="w-3.5 h-3.5 text-[#f58a3a]" />
          <span>Filtrar</span>
        </button>
        <button
          type="button"
          onClick={() => { setSearchTerm(''); loadOrders(); }}
          className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl border border-slate-700"
          title="Actualizar lista"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </form>

      {/* Tabla Principal CRUD */}
      <div className="glass-panel rounded-2xl overflow-hidden border border-slate-800">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0b1320] text-slate-400 text-[11px] uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-3">N° Solicitud</th>
                <th className="py-3 px-3">Cliente</th>
                <th className="py-3 px-3">Tipo de Instalación</th>
                <th className="py-3 px-3">Ubicación / Dirección</th>
                <th className="py-3 px-3">Caja NAP / OLT</th>
                <th className="py-3 px-3">Tarifa (Bs)</th>
                <th className="py-3 px-3">Estado</th>
                <th className="py-3 px-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-500">
                    No se encontraron órdenes para este filtro.
                  </td>
                </tr>
              ) : (
                orders.map((ord) => {
                  const isDeleted = !ord.isActive;
                  return (
                    <tr
                      key={ord.id}
                      className={`hover:bg-slate-800/40 transition-colors ${
                        isDeleted ? 'opacity-50 bg-red-950/10' : ''
                      }`}
                    >
                      {/* Nro Solicitud & ID OT */}
                      <td className="py-3 px-3 font-mono">
                        <div className="font-bold text-[#ffb066]">{ord.numSolicitud}</div>
                        {ord.idOt && <div className="text-[10px] text-slate-500">OT: {ord.idOt}</div>}
                        {isDeleted && (
                          <span className="text-[9px] uppercase px-1 rounded bg-red-900/60 text-red-300">
                            Eliminado Lógico
                          </span>
                        )}
                      </td>

                      {/* Cliente */}
                      <td className="py-3 px-3">
                        <div className="font-semibold text-white">{ord.nombreCliente}</div>
                        {ord.telefonoCliente && (
                          <div className="text-[10px] text-slate-400">Tel: {ord.telefonoCliente}</div>
                        )}
                      </td>

                      {/* Tipo Evento */}
                      <td className="py-3 px-3">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                            ord.tipoEvento === 'INSTALACION_CON_STB'
                              ? 'bg-orange-950 text-orange-400 border border-orange-800/60'
                              : ord.tipoEvento === 'ADICION_STB'
                              ? 'bg-purple-950 text-purple-300 border border-purple-800/60'
                              : 'bg-sky-950 text-sky-400 border border-sky-800/60'
                          }`}
                        >
                          {ord.tipoEvento === 'INSTALACION_CON_STB'
                            ? `Nueva + STB (${ord.cantidadStb || 1})`
                            : ord.tipoEvento === 'ADICION_STB'
                            ? 'Solo Adición STB'
                            : 'Nueva Conexión'}
                        </span>
                      </td>

                      {/* Ubicación */}
                      <td className="py-3 px-3 text-slate-300 max-w-[200px] truncate">
                        <span className="font-bold text-sky-400 text-[11px]">{ord.ciudadLocalidad}</span>
                        <div className="text-[11px] text-slate-400 truncate">{ord.direccion}</div>
                      </td>

                      {/* Caja NAP / Puerto */}
                      <td className="py-3 px-3 font-mono text-[11px]">
                        <span className="text-cyan-300 font-bold">{ord.cajaNap || 'S/N'}</span>
                        <span className="text-slate-400"> {ord.puertoNap}</span>
                        {ord.marcaOnt && (
                          <div className="text-[10px] text-slate-500">ONT: {ord.marcaOnt} {ord.modeloOnt}</div>
                        )}
                      </td>

                      {/* Tarifa Bs / USD */}
                      <td className="py-3 px-3 font-bold text-emerald-400">
                        {ord.precioTotalBs} Bs
                        <div className="text-[10px] text-slate-400 font-normal">
                          ${ord.precioTotalUsd} USD
                        </div>
                      </td>

                      {/* Estado */}
                      <td className="py-3 px-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${
                            ord.estadoOt === 'COMPLETADA'
                              ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                              : ord.estadoOt === 'HOY'
                              ? 'bg-sky-950 text-sky-400 border border-sky-800'
                              : ord.estadoOt === 'REZAGADA'
                              ? 'bg-red-950 text-red-400 border border-red-800'
                              : 'bg-amber-950 text-amber-400 border border-amber-800'
                          }`}
                        >
                          {ord.estadoOt}
                        </span>
                      </td>

                      {/* Botones de Acción */}
                      <td className="py-3 px-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Procesar Orden en MOA (Activar LOID) */}
                          <button
                            type="button"
                            onClick={() => handleOpenProcess(ord)}
                            className="p-1.5 rounded-lg bg-[#326080]/80 hover:bg-[#326080] text-sky-200"
                            title="Procesar y Activar LOID en MOA"
                          >
                            <Wifi className="w-3.5 h-3.5" />
                          </button>

                          {/* Materiales */}
                          <button
                            type="button"
                            onClick={() => handleOpenMaterials(ord)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-orange-400"
                            title="Ver / Editar Materiales de la OT"
                          >
                            <Layers className="w-3.5 h-3.5" />
                          </button>

                          {/* Editar */}
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(ord)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                            title="Editar Orden"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          {/* Eliminación Lógica o Restauración */}
                          {isDeleted ? (
                            <button
                              type="button"
                              onClick={() => handleRestore(ord.id)}
                              className="p-1.5 rounded-lg bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300"
                              title="Restaurar registro archivado"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleSoftDelete(ord.id, ord.numSolicitud)}
                              className="p-1.5 rounded-lg bg-red-950/60 hover:bg-red-950 text-red-400"
                              title="Eliminación Lógica"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ================= MODAL CREAR / EDITAR ORDEN ================= */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="glass-card w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 rounded-3xl border border-slate-700 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Radio className="w-4 h-4 text-[#f58a3a]" />
                {editingOrder ? `Editar Orden: ${editingOrder.numSolicitud}` : 'Registrar Nueva Orden de Trabajo'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-slate-400 hover:text-white rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveOrder} className="space-y-4 text-xs">
              {/* Fila 1: Solicitud, ID OT, Tipo Evento */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">N° Solicitud *</label>
                  <input
                    type="text"
                    value={formData.numSolicitud}
                    onChange={(e) => setFormData({ ...formData, numSolicitud: e.target.value })}
                    required
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">ID Orden Trabajo</label>
                  <input
                    type="text"
                    value={formData.idOt}
                    onChange={(e) => setFormData({ ...formData, idOt: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Tipo de Evento *</label>
                  <select
                    value={formData.tipoEvento}
                    onChange={(e) => setFormData({ ...formData, tipoEvento: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-white"
                  >
                    <option value="NUEVA_CONEXION">Nueva Conexión (160 Bs)</option>
                    <option value="INSTALACION_CON_STB">Instalación + Decodificador STB (180 Bs)</option>
                    <option value="ADICION_STB">Solo Adición STB (60 Bs)</option>
                    <option value="FALLA_RECLAMO">Falla / Reclamo Técnico (50 Bs)</option>
                  </select>
                </div>
              </div>

              {/* Fila 2: Nombre Cliente y Teléfono */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Nombre Completo del Cliente *</label>
                  <input
                    type="text"
                    value={formData.nombreCliente}
                    onChange={(e) => setFormData({ ...formData, nombreCliente: e.target.value })}
                    placeholder="CRISPIN MAMANI CABALLERO"
                    required
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Teléfono / Móvil Cliente</label>
                  <input
                    type="text"
                    value={formData.telefonoCliente}
                    onChange={(e) => setFormData({ ...formData, telefonoCliente: e.target.value })}
                    placeholder="68081134"
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
                  />
                </div>
              </div>

              {/* Fila 3: Ubicación y Dirección */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Ciudad / Localidad</label>
                  <input
                    type="text"
                    value={formData.ciudadLocalidad}
                    onChange={(e) => setFormData({ ...formData, ciudadLocalidad: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-300 mb-1">Dirección Exacta</label>
                  <input
                    type="text"
                    value={formData.direccion}
                    onChange={(e) => setFormData({ ...formData, direccion: e.target.value })}
                    placeholder="ZONA PASANKERI, CALLE 7 DE AGOSTO, CASA 485"
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
                  />
                </div>
              </div>

              {/* Fila 4: Datos Técnicos FTTH (Caja NAP, Puerto, OLT) */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-slate-950/60 p-3 rounded-xl border border-slate-800">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Caja NAP</label>
                  <input
                    type="text"
                    value={formData.cajaNap}
                    onChange={(e) => setFormData({ ...formData, cajaNap: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-cyan-300 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Puerto NAP</label>
                  <input
                    type="text"
                    value={formData.puertoNap}
                    onChange={(e) => setFormData({ ...formData, puertoNap: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-cyan-300 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Marca Router ONT</label>
                  <select
                    value={formData.marcaOnt}
                    onChange={(e) => setFormData({ ...formData, marcaOnt: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-white"
                  >
                    <option value="ZTE">ZTE</option>
                    <option value="HUAWEI">HUAWEI</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Decodificadores STB</label>
                  <input
                    type="number"
                    min="0"
                    max="5"
                    value={formData.cantidadStb}
                    onChange={(e) => setFormData({ ...formData, cantidadStb: parseInt(e.target.value, 10) || 0 })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-white"
                  />
                </div>
              </div>

              {/* Fila 5: Estado y Ayudante */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Estado de la Orden</label>
                  <select
                    value={formData.estadoOt}
                    onChange={(e) => setFormData({ ...formData, estadoOt: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-white"
                  >
                    <option value="HOY">Hoy Día (Asignada para hoy)</option>
                    <option value="REZAGADA">Rezagada (Vencida de fecha)</option>
                    <option value="FUTURA">Trabajo Futuro</option>
                    <option value="EN_PROCESO">En Proceso de Instalación</option>
                    <option value="COMPLETADA">Completada y Activada</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Técnico Ayudante</label>
                  <input
                    type="text"
                    value={formData.ayudante}
                    onChange={(e) => setFormData({ ...formData, ayudante: e.target.value })}
                    placeholder="NESTOR / CRIS"
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
                  />
                </div>
              </div>

              {/* Botones */}
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-gradient-to-r from-[#f58a3a] to-[#ffb066] hover:from-[#ea7925] text-slate-950 font-bold rounded-xl shadow-lg"
                >
                  {editingOrder ? 'Actualizar Orden' : 'Guardar Orden en MOA'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL PROCESAR ORDEN / ACTIVAR LOID ROUTER ================= */}
      {processingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="glass-card w-full max-w-md p-6 rounded-3xl border border-slate-700 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Wifi className="w-4 h-4 text-emerald-400" />
                Aceptar y Procesar Orden (App MOA)
              </h3>
              <button
                type="button"
                onClick={() => setProcessingOrder(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-400">Solicitud:</span>
                  <span className="font-bold text-[#ffb066] font-mono">{processingOrder.numSolicitud}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Cliente:</span>
                  <span className="font-semibold text-white">{processingOrder.nombreCliente}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">NAP / Puerto:</span>
                  <span className="font-mono text-cyan-300">{processingOrder.cajaNap} {processingOrder.puertoNap}</span>
                </div>
              </div>

              {/* Activación de LOID */}
              <div className="p-3 rounded-xl bg-sky-950/40 border border-sky-800/60 space-y-2">
                <div className="font-bold text-sky-300 flex items-center gap-1.5">
                  <Radio className="w-4 h-4 text-sky-400" />
                  Activación de Router ONT & LOID
                </div>
                <p className="text-[11px] text-slate-300">
                  Marcas compatibles: ZTE / HUAWEI. Configure el identificador LOID de la orden.
                </p>

                <div className="grid grid-cols-2 gap-2 mt-2">
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1 font-semibold">Marca ONT</label>
                    <select
                      value={ontMarca}
                      onChange={(e) => setOntMarca(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-white"
                    >
                      <option value="ZTE">ZTE (F660)</option>
                      <option value="HUAWEI">HUAWEI (HG8245H)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1 font-semibold">LOID del Equipo</label>
                    <input
                      type="text"
                      value={loidInput}
                      onChange={(e) => setLoidInput(e.target.value)}
                      placeholder="2610717091"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-cyan-300 font-mono"
                    />
                  </div>
                </div>
              </div>

              {activationSuccess && (
                <div className="p-3 bg-emerald-950/80 border border-emerald-500 rounded-xl text-emerald-300 text-center font-bold text-xs flex items-center justify-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  ¡Router activado y orden completada con éxito!
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setProcessingOrder(null)}
                  className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl"
                >
                  Cerrar
                </button>
                <button
                  type="button"
                  onClick={handleActivateLoid}
                  disabled={activationSuccess}
                  className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 text-white font-bold rounded-xl shadow-lg flex items-center gap-1.5"
                >
                  <Wifi className="w-3.5 h-3.5" />
                  <span>Activar LOID y Completar</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL EDITAR MATERIALES DE LA ORDEN ================= */}
      {materialOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="glass-card w-full max-w-lg p-6 rounded-3xl border border-slate-700 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Layers className="w-4 h-4 text-orange-400" />
                  Materiales Instalados: OT {materialOrder.numSolicitud}
                </h3>
                <p className="text-[11px] text-slate-400">{materialOrder.nombreCliente}</p>
              </div>
              <button
                type="button"
                onClick={() => setMaterialOrder(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveMaterials} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[11px] text-slate-300 font-semibold mb-1">Tensores Drop</label>
                  <input
                    type="number"
                    min="0"
                    value={materialsData.tensorDrop}
                    onChange={(e) => setMaterialsData({ ...materialsData, tensorDrop: parseInt(e.target.value, 10) || 0 })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-300 font-semibold mb-1">Cable Drop (m)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    value={materialsData.cableDrop}
                    onChange={(e) => setMaterialsData({ ...materialsData, cableDrop: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-300 font-semibold mb-1">Cable Canal (m)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    value={materialsData.cableCanal}
                    onChange={(e) => setMaterialsData({ ...materialsData, cableCanal: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-300 font-semibold mb-1">Grampas 8mm</label>
                  <input
                    type="number"
                    min="0"
                    value={materialsData.grampas8mm}
                    onChange={(e) => setMaterialsData({ ...materialsData, grampas8mm: parseInt(e.target.value, 10) || 0 })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-300 font-semibold mb-1">Precintos</label>
                  <input
                    type="number"
                    min="0"
                    value={materialsData.precintos}
                    onChange={(e) => setMaterialsData({ ...materialsData, precintos: parseInt(e.target.value, 10) || 0 })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-300 font-semibold mb-1">Evillas</label>
                  <input
                    type="number"
                    min="0"
                    value={materialsData.evillas}
                    onChange={(e) => setMaterialsData({ ...materialsData, evillas: parseInt(e.target.value, 10) || 0 })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-300 font-semibold mb-1">Cinta Acero</label>
                  <input
                    type="number"
                    min="0"
                    value={materialsData.cintaAcero}
                    onChange={(e) => setMaterialsData({ ...materialsData, cintaAcero: parseInt(e.target.value, 10) || 0 })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-300 font-semibold mb-1">Anillas Guía</label>
                  <input
                    type="number"
                    min="0"
                    value={materialsData.anillasGuia}
                    onChange={(e) => setMaterialsData({ ...materialsData, anillasGuia: parseInt(e.target.value, 10) || 0 })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-300 font-semibold mb-1">Decodificadores STB</label>
                  <input
                    type="number"
                    min="0"
                    value={materialsData.stbDecodificadores}
                    onChange={(e) => setMaterialsData({ ...materialsData, stbDecodificadores: parseInt(e.target.value, 10) || 0 })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setMaterialOrder(null)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#f58a3a] hover:bg-[#ea7925] text-slate-950 font-bold rounded-xl"
                >
                  Guardar Materiales
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
