import React, { useState } from 'react';
import {
  Send,
  Code2,
  Globe,
  CheckCircle,
  ExternalLink,
  Copy,
  Terminal,
  Boxes,
} from 'lucide-react';
import { api } from '../services/api';

export const TelegramView: React.FC = () => {
  const [githubUrl, setGithubUrl] = useState('https://github.com/CristhianPaye/sistema_Code_Net');
  const [demoUrl, setDemoUrl] = useState('https://codenet-ftth-bolivia.vercel.app');
  const [nombreEstudiante, setNombreEstudiante] = useState('Cristhian Ernesto Paye Luna');
  const [comentarios, setComentarios] = useState(
    'Proyecto Final Individual de 60 puntos: Sistema CodeNet FTTH para contratistas Entel.',
  );
  const [botToken, setBotToken] = useState('');
  const [chatId, setChatId] = useState('');

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSendTelegram = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      const res = await api.sendTelegramNotification({
        githubUrl,
        demoUrl,
        nombreEstudiante,
        comentarios,
        botToken: botToken || undefined,
        chatId: chatId || undefined,
      });
      setResult(res);
    } catch (err: any) {
      setResult({ success: false, message: err.message || 'Error al conectar con Telegram.' });
    } finally {
      setLoading(false);
    }
  };

  const handleCopyMessage = () => {
    if (!result?.messageFormatted) return;
    navigator.clipboard.writeText(result.messageFormatted);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Cabecera */}
      <div className="bg-gradient-to-r from-slate-900 via-[#132c45] to-slate-900 p-5 rounded-2xl border border-slate-800 shadow-xl">
        <div className="flex items-center gap-2 mb-1">
          <span className="px-2.5 py-0.5 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-700/60 text-[10px] font-black uppercase tracking-wider flex items-center gap-1">
            <Send className="w-3.5 h-3.5" />
            Entrega & Despliegue de Proyecto
          </span>
        </div>
        <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
          Envío a Telegram Inbox & Configuración de Despliegue
        </h2>
        <p className="text-xs text-slate-300 mt-1 max-w-2xl">
          Cumplimiento de los puntos 16 y 17 de la rúbrica: envío automático de la URL del repositorio GitHub
          y la dirección de la aplicación en el sitio gratuito al Inbox de Telegram.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Formulario de Notificación a Telegram */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2 pb-3 border-b border-slate-800">
            <Send className="w-4 h-4 text-cyan-400" />
            Parámetros de Entrega al Inbox de Telegram
          </h3>

          <form onSubmit={handleSendTelegram} className="space-y-3.5 text-xs">
            <div>
              <label className="block text-slate-300 font-semibold mb-1 flex items-center gap-1.5">
                <Code2 className="w-4 h-4 text-white" />
                URL del Repositorio de GitHub *
              </label>
              <input
                type="url"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                placeholder="https://github.com/tu-usuario/sistema_Code_Net"
                required
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1 flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-emerald-400" />
                URL del Despliegue Gratuito (Demo En Vivo) *
              </label>
              <input
                type="url"
                value={demoUrl}
                onChange={(e) => setDemoUrl(e.target.value)}
                placeholder="https://tu-proyecto.vercel.app o render.com"
                required
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Nombre del Estudiante</label>
              <input
                type="text"
                value={nombreEstudiante}
                onChange={(e) => setNombreEstudiante(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
            </div>

            {/* Token de Telegram Bot opcional */}
            <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-xl space-y-2">
              <span className="text-[11px] font-bold text-cyan-300 block">
                Envío Directo mediante Bot de Telegram (Opcional):
              </span>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] text-slate-400 mb-0.5">Bot Token</label>
                  <input
                    type="text"
                    value={botToken}
                    onChange={(e) => setBotToken(e.target.value)}
                    placeholder="123456:ABC-DEF..."
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-white text-[11px] font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 mb-0.5">Chat ID / Inbox</label>
                  <input
                    type="text"
                    value={chatId}
                    onChange={(e) => setChatId(e.target.value)}
                    placeholder="987654321"
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-white text-[11px] font-mono"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-black text-sm rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>{loading ? 'Procesando Envío...' : 'Enviar Notificación a Telegram'}</span>
            </button>
          </form>

          {/* Resultado del Envío */}
          {result && (
            <div className="mt-4 p-4 rounded-xl bg-slate-900/90 border border-slate-700 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
                <CheckCircle className="w-4 h-4" />
                <span>{result.message}</span>
              </div>

              {result.directTelegramShareUrl && (
                <div className="space-y-2 pt-2 border-t border-slate-800">
                  <a
                    href={result.directTelegramShareUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-[#229ED9] hover:bg-[#1d8bc0] text-white font-bold text-xs shadow-md"
                  >
                    <Send className="w-4 h-4" />
                    <span>Abrir y Enviar Directamente en Telegram (1-Clic)</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyMessage}
                    className="w-full py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs flex items-center justify-center gap-1.5"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{copied ? '¡Mensaje Copiado!' : 'Copiar Texto del Mensaje'}</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Guía de Docker y Kubernetes (Puntos 18 y 19) */}
        <div className="space-y-4">
          {/* Tarjeta Docker */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Boxes className="w-4 h-4 text-sky-400" />
              Implementación en Docker (Punto 18)
            </h4>
            <p className="text-[11px] text-slate-300">
              El proyecto incluye orquestación multinivel con Docker Compose: Base de datos PostgreSQL en puerto 5433, Backend NestJS en 3000 y Frontend React en 5173.
            </p>
            <div className="p-3 bg-slate-950 rounded-xl font-mono text-[11px] text-emerald-400 space-y-1">
              <div># Iniciar todos los contenedores:</div>
              <div className="text-white font-bold">docker compose up -d</div>
              <div className="text-slate-500 mt-1"># Ver estado de los contenedores:</div>
              <div className="text-white font-bold">docker ps</div>
            </div>
          </div>

          {/* Tarjeta Kubernetes */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Terminal className="w-4 h-4 text-orange-400" />
              Implementación en Kubernetes (Punto 19)
            </h4>
            <p className="text-[11px] text-slate-300">
              Manifiestos completos listos en la carpeta <code className="text-sky-300 font-bold">k8s/</code> con
              Deployments, Services, ConfigMaps, Secrets, Ingress y PersistentVolumeClaims.
            </p>
            <div className="p-3 bg-slate-950 rounded-xl font-mono text-[11px] text-orange-300 space-y-1">
              <div># Aplicar manifiestos K8s en el cluster:</div>
              <div className="text-white font-bold">kubectl apply -f k8s/</div>
              <div className="text-slate-500 mt-1"># Verificar pods y servicios:</div>
              <div className="text-white font-bold">kubectl get pods,svc -n codenet</div>
            </div>
          </div>

          {/* Sitios Gratuitos Recomendados */}
          <div className="glass-panel p-4 rounded-2xl border border-slate-800">
            <h4 className="text-xs font-bold text-white mb-2 flex items-center gap-1.5">
              <Globe className="w-4 h-4 text-emerald-400" />
              Guía de Despliegue Gratuito (Punto 17):
            </h4>
            <ul className="text-[11px] text-slate-400 space-y-1 list-disc list-inside">
              <li><strong className="text-slate-200">Frontend:</strong> Desplegar en Vercel, Netlify o GitHub Pages con <code className="text-sky-300">npm run build</code>.</li>
              <li><strong className="text-slate-200">Backend:</strong> Desplegar en Render.com o Railway.app configurando la variable <code className="text-sky-300">PORT=3000</code>.</li>
              <li><strong className="text-slate-200">Base de Datos:</strong> Crear base PostgreSQL gratuita en Neon.tech o Supabase.com y pegar las credenciales en <code className="text-sky-300">.env</code>.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
