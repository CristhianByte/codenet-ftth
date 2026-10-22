import React, { useState, useEffect, useRef } from 'react';
import {
  Package,
  QrCode,
  Camera,
  CheckCircle,
  Clock,
  Tv,
  Wifi,
  FileCheck,
  RefreshCw,
  Plus,
  Trash2,
  PenTool,
  Upload,
} from 'lucide-react';
import { api } from '../services/api';

export const DevicesView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'install' | 'assigned'>('install');
  const [devices, setDevices] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Formulario de Instalación / Activación (Almacén OYM)
  const [formData, setFormData] = useState({
    tipoEquipo: 'STB_ANDROID_TV',
    numSolicitud: '',
    numeroSerie: '',
    fotoFrontal: '',
    fotoTrasera: '',
  });

  const [signatureData, setSignatureData] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Canvas para la Firma del Cliente (Punto 1.4 de Almacén OYM)
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  const loadDevices = async () => {
    setLoading(true);
    try {
      const data = await api.getDevices();
      setDevices(data || []);
    } catch (err) {
      console.error('Error al cargar equipos:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDevices();
  }, [activeTab]);

  // Manejadores de Dibujo de Firma en Pantalla
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = 'touches' in e ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
    const y = 'touches' in e ? e.touches[0].clientY - rect.top : e.clientY - rect.top;
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = 'touches' in e ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
    const y = 'touches' in e ? e.touches[0].clientY - rect.top : e.clientY - rect.top;
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#f58a3a';
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    const canvas = canvasRef.current;
    if (canvas) {
      setSignatureData(canvas.toDataURL());
    }
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
      setSignatureData(null);
    }
  };

  // Simular escaneo de número de serie mediante cámara
  const handleScanBarcode = () => {
    const mockSerials = [
      'ZTEGC9011823',
      'ZTEGC9011824',
      'ZTEGC9011825',
      'ZTEGC8819201',
      '4857544321A881',
      `ZTEGC${Math.floor(1000000 + Math.random() * 9000000)}`,
    ];
    const picked = mockSerials[Math.floor(Math.random() * mockSerials.length)];
    setFormData({ ...formData, numeroSerie: picked });
  };

  // Enviar activación de equipo
  const handleInstallSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!formData.numeroSerie) {
      setErrorMsg('Debe ingresar o escanear el número de serie del equipo.');
      return;
    }

    try {
      await api.installDevice({
        numSolicitud: formData.numSolicitud || '344439933',
        numeroSerie: formData.numeroSerie,
        fotoFrontal: formData.fotoFrontal || 'foto_frontal_stb.jpg',
        fotoTrasera: formData.fotoTrasera || 'foto_trasera_serial.jpg',
        firmaCliente: signatureData || '',
      });

      setSuccessMsg(`¡Equipo ${formData.numeroSerie} activado e instalado exitosamente!`);
      setFormData({
        tipoEquipo: 'STB_ANDROID_TV',
        numSolicitud: '',
        numeroSerie: '',
        fotoFrontal: '',
        fotoTrasera: '',
      });
      clearCanvas();
      loadDevices();
    } catch (err: any) {
      setErrorMsg(err.message || 'Error al activar el equipo.');
    }
  };

  const assignedCount = devices.filter((d) => d.estado === 'ASIGNADO').length;
  const installedCount = devices.filter((d) => d.estado === 'INSTALADO').length;

  return (
    <div className="space-y-6">
      {/* Cabecera */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
            <Package className="w-6 h-6 text-[#f58a3a]" />
            Almacén OYM • Inventario y Activación de Equipos
          </h2>
          <p className="text-xs text-slate-400">
            Control de equipos Android TV (STB) y Routers ONT, captura de fotos y firma digital del cliente
          </p>
        </div>

        {/* Pestañas de Almacén OYM */}
        <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab('install')}
            className={`px-4 py-2 rounded-lg transition-all ${
              activeTab === 'install'
                ? 'bg-[#326080] text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            1. Instalación y Activación
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('assigned')}
            className={`px-4 py-2 rounded-lg transition-all ${
              activeTab === 'assigned'
                ? 'bg-[#326080] text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            2. Equipos Asignados e Historial ({devices.length})
          </button>
        </div>
      </div>

      {/* ================= PESTAÑA 1: INSTALACIÓN Y ACTIVACIÓN ================= */}
      {activeTab === 'install' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Formulario de Activación de Campo */}
          <div className="lg:col-span-2 glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 pb-3 border-b border-slate-800">
              <Tv className="w-4 h-4 text-orange-400" />
              Paso a Paso: Activación de Equipo en Campo
            </h3>

            {successMsg && (
              <div className="p-3 bg-emerald-950/80 border border-emerald-500 rounded-xl text-emerald-300 text-xs flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            {errorMsg && (
              <div className="p-3 bg-red-950/80 border border-red-500 rounded-xl text-red-300 text-xs flex items-center gap-2">
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleInstallSubmit} className="space-y-4 text-xs">
              {/* 1.1 Tipo de Equipo */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  1.1 Seleccionar Tipo de Equipo *
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, tipoEquipo: 'STB_ANDROID_TV' })}
                    className={`p-3 rounded-xl border flex items-center gap-2.5 text-xs font-bold transition-all ${
                      formData.tipoEquipo === 'STB_ANDROID_TV'
                        ? 'bg-orange-950/60 border-[#f58a3a] text-orange-300 shadow-md'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    <Tv className="w-4 h-4 text-[#f58a3a]" />
                    <span>STB (Deco Android TV)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, tipoEquipo: 'ONT_ROUTER' })}
                    className={`p-3 rounded-xl border flex items-center gap-2.5 text-xs font-bold transition-all ${
                      formData.tipoEquipo === 'ONT_ROUTER'
                        ? 'bg-sky-950/60 border-sky-400 text-sky-300 shadow-md'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    <Wifi className="w-4 h-4 text-sky-400" />
                    <span>Router ONT (ZTE/Huawei)</span>
                  </button>
                </div>
              </div>

              {/* 1.2 Número de Orden */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  1.2 Número de Solicitud / Orden (Ej: 344439933) *
                </label>
                <input
                  type="text"
                  value={formData.numSolicitud}
                  onChange={(e) => setFormData({ ...formData, numSolicitud: e.target.value })}
                  placeholder="344439933"
                  required
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white font-mono"
                />
              </div>

              {/* 1.3 Número de Serie con Escáner de Cámara */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  1.3 Número de Serie del Equipo *
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={formData.numeroSerie}
                    onChange={(e) => setFormData({ ...formData, numeroSerie: e.target.value })}
                    placeholder="ej: ZTEGC8492018"
                    required
                    className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white font-mono uppercase"
                  />
                  <button
                    type="button"
                    onClick={handleScanBarcode}
                    className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-orange-400 border border-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
                    title="Simular Escaneo con Cámara"
                  >
                    <Camera className="w-4 h-4" />
                    <span>Escanear</span>
                  </button>
                </div>
              </div>

              {/* 1.4 Fotos y Firma del Cliente */}
              <div>
                <label className="block text-slate-300 font-semibold mb-2">
                  1.4 Carga de Fotos del Equipo y Firma del Cliente
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center text-slate-400">
                      <Camera className="w-5 h-5 text-sky-400" />
                    </div>
                    <div>
                      <p className="font-semibold text-white text-xs">Foto Frontal</p>
                      <p className="text-[10px] text-slate-400">Equipo encendido en cliente</p>
                    </div>
                  </div>

                  <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center text-slate-400">
                      <QrCode className="w-5 h-5 text-orange-400" />
                    </div>
                    <div>
                      <p className="font-semibold text-white text-xs">Foto Posterior</p>
                      <p className="text-[10px] text-slate-400">Etiqueta con serial y MAC</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Lienzo Digital de Firma */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-slate-300 font-semibold flex items-center gap-1.5">
                    <PenTool className="w-3.5 h-3.5 text-orange-400" />
                    Firma de Conformidad del Cliente (Dibujar en pantalla)
                  </label>
                  <button
                    type="button"
                    onClick={clearCanvas}
                    className="text-[10px] text-slate-400 hover:text-red-400 underline"
                  >
                    Limpiar firma
                  </button>
                </div>
                <div className="border border-slate-700 rounded-xl bg-slate-950 p-1 overflow-hidden">
                  <canvas
                    ref={canvasRef}
                    width={450}
                    height={120}
                    onMouseDown={startDrawing}
                    onMouseMove={draw}
                    onMouseUp={stopDrawing}
                    onMouseLeave={stopDrawing}
                    onTouchStart={startDrawing}
                    onTouchMove={draw}
                    onTouchEnd={stopDrawing}
                    className="w-full h-[120px] bg-slate-950 rounded cursor-crosshair touch-none"
                  />
                </div>
                <p className="text-[10px] text-slate-500 mt-1">
                  El cliente firma con el dedo en celular o con el mouse en computadora.
                </p>
              </div>

              {/* 1.5 Botón de Activación */}
              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-[#f58a3a] to-[#ffb066] hover:from-[#ea7925] text-slate-950 font-extrabold text-sm rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 mt-4"
              >
                <CheckCircle className="w-4 h-4 text-slate-950" />
                <span>1.5 Proceder a Activar el Equipo en Sistema</span>
              </button>
            </form>
          </div>

          {/* Panel Lateral: Resumen de Stock Asignado */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider pb-2 border-b border-slate-800">
              Resumen de Equipos en Mano
            </h4>

            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Equipos Asignados</span>
                <span className="text-2xl font-black text-sky-400">{assignedCount}</span>
              </div>
              <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Equipos Instalados</span>
                <span className="text-2xl font-black text-emerald-400">{installedCount}</span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-xs space-y-2">
              <p className="font-bold text-slate-200">Guía Operativa Almacén OYM:</p>
              <ul className="list-disc list-inside text-slate-400 space-y-1 text-[11px]">
                <li>Los decodificadores Android TV solo deben activarse en presencia del cliente.</li>
                <li>Verifique que la foto posterior capture claramente el código de barras MAC.</li>
                <li>La firma confirma la entrega del control remoto y cable HDMI.</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* ================= PESTAÑA 2: EQUIPOS ASIGNADOS E HISTORIAL ================= */}
      {activeTab === 'assigned' && (
        <div className="glass-panel rounded-2xl overflow-hidden border border-slate-800">
          <div className="p-4 border-b border-slate-800 flex justify-between items-center">
            <div>
              <h3 className="text-sm font-bold text-white">Inventario de Equipos (Android TV / Routers)</h3>
              <p className="text-[11px] text-slate-400">Equipos asignados al técnico y registros instalados</p>
            </div>
            <button
              type="button"
              onClick={loadDevices}
              className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0b1320] text-slate-400 text-[11px] uppercase tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3 px-3">Tipo</th>
                  <th className="py-3 px-3">Marca / Modelo</th>
                  <th className="py-3 px-3">Número de Serie</th>
                  <th className="py-3 px-3">MAC / LOID</th>
                  <th className="py-3 px-3">Orden Vinculada</th>
                  <th className="py-3 px-3">Estado</th>
                  <th className="py-3 px-3">Técnico Asignado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {devices.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-500">
                      No hay equipos registrados en el inventario.
                    </td>
                  </tr>
                ) : (
                  devices.map((dev) => (
                    <tr key={dev.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            dev.tipoEquipo === 'STB_ANDROID_TV'
                              ? 'bg-orange-950 text-orange-400 border border-orange-800'
                              : 'bg-sky-950 text-sky-400 border border-sky-800'
                          }`}
                        >
                          {dev.tipoEquipo === 'STB_ANDROID_TV' ? 'STB Android' : 'Router ONT'}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-semibold text-white">
                        {dev.marca} {dev.modelo}
                      </td>
                      <td className="py-3 px-3 font-mono font-bold text-[#ffb066]">
                        {dev.numeroSerie}
                      </td>
                      <td className="py-3 px-3 font-mono text-[11px] text-cyan-300">
                        {dev.macAddress || dev.loid || 'S/N'}
                      </td>
                      <td className="py-3 px-3 font-mono text-slate-300">
                        {dev.numSolicitud || 'Sin asignar'}
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${
                            dev.estado === 'INSTALADO'
                              ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                              : 'bg-sky-950 text-sky-400 border border-sky-800'
                          }`}
                        >
                          {dev.estado}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-slate-300">
                        {dev.tecnico ? `${dev.tecnico.nombre} ${dev.tecnico.apellidoPaterno}` : 'Jorge Sillo Paye'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
