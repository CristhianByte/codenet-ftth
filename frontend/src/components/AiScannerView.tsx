import React, { useState } from 'react';
import {
  Sparkles,
  Upload,
  FileText,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  ArrowRight,
  Database,
  Cpu,
  Layers,
  MapPin,
  Radio,
  FileCheck,
} from 'lucide-react';
import { api } from '../services/api';

export const AiScannerView: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [extractedData, setExtractedData] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Cargar Orden de Ejemplo (del documento de la contratista)
  const handleLoadSample = (sampleIndex: number) => {
    setErrorMsg(null);
    setSaveSuccess(false);
    setLoading(true);

    setTimeout(async () => {
      try {
        const samples = await api.getSampleOrders();
        setExtractedData(samples[sampleIndex] || samples[0]);
      } catch (err: any) {
        setErrorMsg('Error al cargar muestra de OT');
      } finally {
        setLoading(false);
      }
    }, 600);
  };

  // Subir y Procesar Archivo PDF Real
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    if (!selectedFile.name.toLowerCase().endsWith('.pdf')) {
      setErrorMsg('Por favor seleccione un archivo en formato PDF.');
      return;
    }

    setFile(selectedFile);
    setErrorMsg(null);
    setSaveSuccess(false);
    setLoading(true);

    try {
      const res = await api.extractPdf(selectedFile);
      setExtractedData(res);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error al procesar el archivo PDF de la OT.');
    } finally {
      setLoading(false);
    }
  };

  // Guardar datos extraídos como nueva Orden de Trabajo
  const handleSaveToDatabase = async () => {
    if (!extractedData) return;
    setSaving(true);
    setErrorMsg(null);

    try {
      await api.createWorkOrder({
        numSolicitud: extractedData.numSolicitud,
        idOt: extractedData.idOt,
        idFtth: extractedData.idFtth,
        loid: extractedData.loid,
        nombreCliente: extractedData.nombreCliente,
        telefonoCliente: extractedData.telefonoCliente,
        tipoEvento: extractedData.tipoEvento,
        fechaRecepcion: extractedData.fechaRecepcion,
        departamento: extractedData.departamento,
        provincia: extractedData.provincia,
        ciudadLocalidad: extractedData.ciudadLocalidad,
        direccion: extractedData.direccion,
        referencia: extractedData.referencia,
        nodoOlt: extractedData.nodoOlt,
        tarjetaOlt: extractedData.tarjetaOlt,
        puertoGpon: extractedData.puertoGpon,
        cajaNap: extractedData.cajaNap,
        puertoNap: extractedData.puertoNap,
        marcaOnt: extractedData.marcaOnt,
        modeloOnt: extractedData.modeloOnt,
        cantidadStb: extractedData.cantidadStb,
        estadoOt: 'HOY',
        observaciones: `Extraído automáticamente por Agente IA a partir de OT Entel.`,
      });

      setSaveSuccess(true);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error al registrar la orden extraída en la base de datos.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Cabecera del Módulo IA */}
      <div className="bg-gradient-to-r from-slate-900 via-[#1b2b42] to-slate-900 p-5 rounded-2xl border border-slate-800 shadow-xl">
        <div className="flex items-center gap-2 mb-1">
          <span className="px-2.5 py-0.5 rounded-full bg-orange-950 text-orange-400 border border-orange-700/60 text-[10px] font-black uppercase tracking-wider flex items-center gap-1">
            <Cpu className="w-3.5 h-3.5" />
            Agente Inteligente de Reconocimiento
          </span>
        </div>
        <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-[#f58a3a]" />
          Escáner y Extractor IA de Órdenes de Trabajo (PDF Entel)
        </h2>
        <p className="text-xs text-slate-300 mt-1 max-w-2xl">
          Automatiza la lectura de la orden de trabajo eliminando la transcripción manual. Nuestro agente extrae
          inmediatamente el cliente, solicitud, caja NAP, OLT, tipo de evento y precarga los materiales requeridos.
        </p>
      </div>

      {/* Zona de Carga de PDF y Muestras Rápidas */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Subida de Archivo */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl border-2 border-dashed border-slate-700 hover:border-[#f58a3a] transition-all flex flex-col items-center justify-center text-center relative group">
          <input
            type="file"
            accept=".pdf"
            onChange={handleFileUpload}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
          />
          <div className="w-14 h-14 rounded-2xl bg-slate-800/80 group-hover:bg-[#326080]/40 flex items-center justify-center mb-3 transition-colors">
            <Upload className="w-7 h-7 text-[#f58a3a] group-hover:scale-110 transition-transform" />
          </div>
          <h3 className="text-sm font-bold text-white mb-1">
            {file ? file.name : 'Arrastre aquí el PDF de la Orden Entel o haga clic para examinar'}
          </h3>
          <p className="text-xs text-slate-400 max-w-md">
            Soporta archivos generados por el portal Entel (Orden de Trabajo FTTH con croquis y datos técnicos).
          </p>
          <div className="mt-3 px-3 py-1 bg-slate-800/80 rounded-full border border-slate-700 text-[11px] text-sky-400 font-medium">
            Formato .PDF aceptado • Procesamiento en tiempo real
          </div>
        </div>

        {/* Cargar Muestras Precargadas de la Contratista */}
        <div className="glass-panel p-5 rounded-2xl flex flex-col justify-between">
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <FileCheck className="w-4 h-4 text-emerald-400" />
              Probar con Órdenes del Documento
            </h4>
            <p className="text-[11px] text-slate-400 mb-3">
              Pruebe el agente con los casos reales detallados en las especificaciones del proyecto:
            </p>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => handleLoadSample(0)}
                className="w-full text-left p-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-xs transition-colors"
              >
                <div className="font-bold text-[#ffb066]">OT 345625067 (Nueva Conexión)</div>
                <div className="text-[10px] text-slate-400">Cliente: CRISPIN MAMANI • El Alto, Pasankeri</div>
              </button>

              <button
                type="button"
                onClick={() => handleLoadSample(1)}
                className="w-full text-left p-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-xs transition-colors"
              >
                <div className="font-bold text-orange-400">OT 345157951 (Instalación + STB)</div>
                <div className="text-[10px] text-slate-400">Cliente: RODNY TAPIA • Chasquipampa</div>
              </button>

              <button
                type="button"
                onClick={() => handleLoadSample(2)}
                className="w-full text-left p-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-xs transition-colors"
              >
                <div className="font-bold text-sky-400">OT 344730320 (Pase Aéreo Extenso)</div>
                <div className="text-[10px] text-slate-400">Cliente: ALEX CANELAS • 16 de Julio</div>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Estado de Carga */}
      {loading && (
        <div className="glass-panel p-8 rounded-2xl text-center space-y-3">
          <RefreshCw className="w-8 h-8 text-[#f58a3a] animate-spin mx-auto" />
          <p className="text-sm font-bold text-white">Analizando estructura de la Orden Entel con IA...</p>
          <p className="text-xs text-slate-400">Extrayendo números de solicitud, coordenadas de caja NAP y materiales recomendados</p>
        </div>
      )}

      {/* Alerta de Error */}
      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-950/70 border border-red-500/40 text-red-200 text-xs flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Alerta de Éxito al Guardar */}
      {saveSuccess && (
        <div className="p-4 rounded-xl bg-emerald-950/80 border border-emerald-500 text-emerald-200 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <span className="font-bold">
              ¡Orden de Trabajo guardada exitosamente en la base de datos!
            </span>
          </div>
          <span className="text-[11px] text-slate-300">
            Ya está disponible en la lista de Órdenes MOA.
          </span>
        </div>
      )}

      {/* Vista de Datos Extraídos */}
      {extractedData && !loading && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              Campos Extraídos por el Agente IA
            </h3>
            <button
              type="button"
              onClick={handleSaveToDatabase}
              disabled={saving || saveSuccess}
              className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 text-white font-extrabold text-xs rounded-xl shadow-lg transition-all disabled:opacity-50"
            >
              {saving ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <Database className="w-4 h-4" />
                  <span>{saveSuccess ? 'Guardado en Base de Datos' : 'Guardar en Sistema CodeNet'}</span>
                </>
              )}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Tarjeta 1: Información de Orden & Cliente */}
            <div className="glass-panel p-4 rounded-2xl space-y-2.5">
              <div className="text-xs font-bold text-[#ffb066] uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-slate-800">
                <FileText className="w-4 h-4 text-orange-400" />
                Información de la OT
              </div>
              <div className="space-y-1.5 text-xs">
                <div>
                  <span className="text-slate-400 text-[11px] block">N° Solicitud:</span>
                  <span className="font-mono font-bold text-white text-sm">{extractedData.numSolicitud}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[11px] block">Cliente:</span>
                  <span className="font-bold text-white">{extractedData.nombreCliente}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[11px] block">Móvil / Contacto:</span>
                  <span className="text-slate-200">{extractedData.telefonoCliente || 'No especificado'}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[11px] block">ID FTTH / LOID:</span>
                  <span className="font-mono text-cyan-300">{extractedData.idFtth || 'S/N'} / {extractedData.loid || 'S/N'}</span>
                </div>
              </div>
            </div>

            {/* Tarjeta 2: Ubicación y Dirección */}
            <div className="glass-panel p-4 rounded-2xl space-y-2.5">
              <div className="text-xs font-bold text-sky-400 uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-slate-800">
                <MapPin className="w-4 h-4 text-sky-400" />
                Dirección de Instalación
              </div>
              <div className="space-y-1.5 text-xs">
                <div>
                  <span className="text-slate-400 text-[11px] block">Ciudad / Municipio:</span>
                  <span className="font-bold text-white">{extractedData.ciudadLocalidad} ({extractedData.departamento})</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[11px] block">Dirección:</span>
                  <span className="text-slate-200">{extractedData.direccion}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[11px] block">Referencia:</span>
                  <span className="text-slate-400 text-[11px]">{extractedData.referencia}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[11px] block">Fecha Emisión:</span>
                  <span className="text-slate-200">{extractedData.fechaRecepcion}</span>
                </div>
              </div>
            </div>

            {/* Tarjeta 3: Datos Técnicos FTTH y Liquidación */}
            <div className="glass-panel p-4 rounded-2xl space-y-2.5">
              <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-slate-800">
                <Radio className="w-4 h-4 text-emerald-400" />
                Configuración Técnica & Tarifa
              </div>
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-slate-400 text-[11px]">Tipo Evento:</span>
                  <span className="px-2 py-0.5 rounded bg-sky-950 text-sky-300 font-bold text-[10px]">
                    {extractedData.tipoEvento}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 text-[11px]">Caja NAP / Puerto:</span>
                  <span className="font-mono text-cyan-300 font-bold">{extractedData.cajaNap} {extractedData.puertoNap}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 text-[11px]">Router ONT / Modelo:</span>
                  <span className="text-white font-semibold">{extractedData.marcaOnt} {extractedData.modeloOnt}</span>
                </div>
                <div className="pt-2 border-t border-slate-800 flex justify-between items-center">
                  <span className="text-slate-300 font-semibold">Tarifa a Pagar:</span>
                  <span className="text-base font-black text-emerald-400">
                    {extractedData.precioSugeridoBs} Bs <span className="text-xs font-normal text-slate-400">(${extractedData.precioSugeridoUsd} USD)</span>
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Precarga de Materiales Recomendados */}
          <div className="glass-panel p-4 rounded-2xl">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-orange-400" />
              Materiales Estimados por la IA para esta Orden
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-2 text-center text-xs">
              <div className="p-2 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Tensores</span>
                <span className="font-bold text-white">{extractedData.materialesRecomendados?.tensorDrop || 4}</span>
              </div>
              <div className="p-2 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Cable Drop</span>
                <span className="font-bold text-orange-400">{extractedData.materialesRecomendados?.cableDrop || 90}m</span>
              </div>
              <div className="p-2 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Cable Canal</span>
                <span className="font-bold text-white">{extractedData.materialesRecomendados?.cableCanal || 3.5}m</span>
              </div>
              <div className="p-2 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Grampas</span>
                <span className="font-bold text-white">{extractedData.materialesRecomendados?.grampas8mm || 10}</span>
              </div>
              <div className="p-2 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Precintos</span>
                <span className="font-bold text-white">{extractedData.materialesRecomendados?.precintos || 4}</span>
              </div>
              <div className="p-2 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Anillas</span>
                <span className="font-bold text-white">{extractedData.materialesRecomendados?.anillasGuia || 0}</span>
              </div>
              <div className="p-2 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Routers</span>
                <span className="font-bold text-cyan-400">{extractedData.materialesRecomendados?.equiposRouter || 1}</span>
              </div>
              <div className="p-2 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Decos STB</span>
                <span className="font-bold text-purple-400">{extractedData.materialesRecomendados?.stbDecodificadores || 0}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
