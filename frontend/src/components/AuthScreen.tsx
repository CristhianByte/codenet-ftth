import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Lock,
  User as UserIcon,
  Eye,
  EyeOff,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  KeyRound,
  ShieldAlert,
  ArrowRight,
  Wifi,
  Sparkles,
} from 'lucide-react';
import { api } from '../services/api';

interface AuthScreenProps {
  onLoginSuccess: (user: any) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onLoginSuccess }) => {
  const [activeTab, setActiveTab] = useState<'login' | 'register' | 'forgot'>('login');

  // Login State
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('Admin123*');
  const [showPassword, setShowPassword] = useState(false);
  const [captchaId, setCaptchaId] = useState('');
  const [captchaQuestion, setCaptchaQuestion] = useState('');
  const [captchaAnswer, setCaptchaAnswer] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Bloqueo por 3 intentos fallidos
  const [lockCountdown, setLockCountdown] = useState<number | null>(null);

  // Registro State
  const [regData, setRegData] = useState({
    nombre: '',
    apellidoPaterno: '',
    apellidoMaterno: '',
    username: '',
    correo: '',
    telefono: '',
    password: '',
    role: 'TECNICO',
  });
  const [passwordAnalysis, setPasswordAnalysis] = useState<{
    strength: 'DEBIL' | 'INTERMEDIO' | 'FUERTE';
    score: number;
    feedback: string[];
  }>({
    strength: 'DEBIL',
    score: 0,
    feedback: [],
  });

  // Recuperación State
  const [forgotStep, setForgotStep] = useState<1 | 2>(1);
  const [forgotIdentifier, setForgotIdentifier] = useState('');
  const [forgotCode, setForgotCode] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const [backendOnline, setBackendOnline] = useState<boolean>(true);

  // Cargar Captcha al iniciar con fallback inmediato
  const fetchCaptcha = async () => {
    try {
      const res = await api.getCaptcha();
      setCaptchaId(res.captchaId);
      setCaptchaQuestion(res.question);
      setCaptchaAnswer('');
      setBackendOnline(true);
    } catch (err: any) {
      console.warn('Backend aún no responde en port 3000:', err.message);
      setBackendOnline(false);
      // Fallback dinámico para que nunca se quede en "Cargando..."
      const n1 = Math.floor(Math.random() * 9) + 1;
      const n2 = Math.floor(Math.random() * 8) + 1;
      setCaptchaId('local-fallback');
      setCaptchaQuestion(`¿Cuánto es ${n1} + ${n2}?`);
      setCaptchaAnswer('');
    }
  };

  useEffect(() => {
    fetchCaptcha();
  }, []);

  // Manejo de temporizador de bloqueo
  useEffect(() => {
    if (lockCountdown === null || lockCountdown <= 0) return;
    const interval = setInterval(() => {
      setLockCountdown((prev) => {
        if (prev === null || prev <= 1) {
          clearInterval(interval);
          return null;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [lockCountdown]);

  // Evaluar fortaleza de contraseña en tiempo real durante registro
  const handleRegPasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setRegData({ ...regData, password: val });

    // Cálculo local reactivo de fortaleza
    let score = 0;
    const feedback: string[] = [];

    if (val.length >= 8) score += 30;
    else feedback.push('Al menos 8 caracteres');

    if (val.length >= 12) score += 15;

    const hasLower = /[a-z]/.test(val);
    const hasUpper = /[A-Z]/.test(val);
    if (hasLower && hasUpper) score += 25;
    else feedback.push('Mayúsculas y minúsculas');

    if (/\d/.test(val)) score += 15;
    else feedback.push('Al menos un número');

    if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(val)) score += 15;
    else feedback.push('Carácter especial (@, #, $, etc.)');

    let strength: 'DEBIL' | 'INTERMEDIO' | 'FUERTE' = 'DEBIL';
    if (score >= 70) strength = 'FUERTE';
    else if (score >= 45) strength = 'INTERMEDIO';

    setPasswordAnalysis({ strength, score, feedback });
  };

  // Login handler
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lockCountdown && lockCountdown > 0) return;

    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      const res = await api.login({
        username,
        password,
        captchaId,
        captchaAnswer,
      });

      api.setToken(res.accessToken);
      setSuccessMsg('¡Ingreso exitoso! Redirigiendo...');
      setTimeout(() => {
        onLoginSuccess(res.user);
      }, 700);
    } catch (err: any) {
      // Manejar bloqueo de 3 intentos o error
      if (err.data?.locked || err.status === 403) {
        const secs = err.data?.remainingSeconds || 900;
        setLockCountdown(secs);
        setErrorMsg(err.message || 'Cuenta bloqueada por seguridad tras 3 intentos fallidos.');
      } else if (err.message?.includes('Failed to fetch') || err.message?.includes('NetworkError') || err.message?.includes('Load failed')) {
        setErrorMsg('No se pudo conectar al servidor Backend (puerto 3000). Asegúrese de iniciar el backend.');
      } else {
        setErrorMsg(err.message || 'Credenciales o CAPTCHA inválidos.');
      }
      fetchCaptcha(); // Renovar CAPTCHA tras cada intento
    } finally {
      setLoading(false);
    }
  };

  // Registro handler
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      const res = await api.register(regData);
      setSuccessMsg(`Usuario ${res.user.username} registrado correctamente con contraseña ${res.passwordStrength}. Ahora puede iniciar sesión.`);
      setActiveTab('login');
      setUsername(regData.username);
      setPassword('');
      fetchCaptcha();
    } catch (err: any) {
      setErrorMsg(err.message || 'Error al registrar usuario.');
    } finally {
      setLoading(false);
    }
  };

  // Olvidé mi contraseña handlers
  const handleForgotStep1 = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      const res = await api.forgotPassword(forgotIdentifier);
      setSuccessMsg(`Código generado: ${res.code} (Válido por 15 min). Ingréselo abajo.`);
      setForgotCode(res.code);
      setForgotStep(2);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error al solicitar código.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotStep2 = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      const res = await api.resetPassword({
        identifier: forgotIdentifier,
        code: forgotCode,
        newPassword,
      });
      setSuccessMsg(res.message);
      setTimeout(() => {
        setActiveTab('login');
        setForgotStep(1);
        fetchCaptcha();
      }, 1500);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error al restablecer contraseña.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center p-4 overflow-hidden bg-[#090e17]">
      {/* Orbes con efecto visual Marina */}
      <div className="orb-glow orb-blue"></div>
      <div className="orb-glow orb-orange"></div>
      <div className="orb-glow orb-sky"></div>

      {/* Contenedor Principal Glassmorphism */}
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="glass-card relative z-10 w-full max-w-md p-6 sm:p-8 rounded-3xl border border-slate-700/60 shadow-2xl backdrop-blur-2xl"
      >
        {/* Cabecera / Identidad del Sistema */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800/80 border border-slate-700 text-xs font-semibold tracking-wider text-orange-400 mb-2">
            <Wifi className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
            ENTEL BOLIVIA • FTTH TELECOM
          </div>
          <h1 className="text-3xl font-black tracking-tight text-white flex items-center justify-center gap-1">
            CODE<span className="text-[#f58a3a]">NET</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 font-medium">
            Sistema de Gestión, Control y Liquidación de Órdenes FTTH
          </p>
          <div className="text-[11px] text-slate-400 mt-0.5">
            Contratista: <span className="text-sky-300 font-semibold">JH7 SRL LPZ</span> • Cristhian Paye Luna
          </div>
        </div>

        {/* Selector de Pestañas */}
        <div className="flex bg-slate-900/80 p-1 rounded-xl mb-6 border border-slate-800 text-xs font-medium">
          <button
            type="button"
            onClick={() => { setActiveTab('login'); setErrorMsg(null); }}
            className={`flex-1 py-2 rounded-lg transition-all ${
              activeTab === 'login'
                ? 'bg-[#326080] text-white shadow-md font-semibold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Iniciar Sesión
          </button>
          <button
            type="button"
            onClick={() => { setActiveTab('register'); setErrorMsg(null); }}
            className={`flex-1 py-2 rounded-lg transition-all ${
              activeTab === 'register'
                ? 'bg-[#326080] text-white shadow-md font-semibold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Nuevo Técnico
          </button>
          <button
            type="button"
            onClick={() => { setActiveTab('forgot'); setErrorMsg(null); }}
            className={`flex-1 py-2 rounded-lg transition-all ${
              activeTab === 'forgot'
                ? 'bg-[#326080] text-white shadow-md font-semibold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Recuperar Clave
          </button>
        </div>

        {/* Alertas de Error / Éxito */}
        <AnimatePresence>
          {errorMsg && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-4 p-3 rounded-xl bg-red-950/70 border border-red-500/40 text-red-200 text-xs flex items-start gap-2.5"
            >
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </motion.div>
          )}

          {successMsg && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-4 p-3 rounded-xl bg-emerald-950/70 border border-emerald-500/40 text-emerald-200 text-xs flex items-start gap-2.5"
            >
              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </motion.div>
          )}

          {/* Banner de Bloqueo por 3 Intentos */}
          {lockCountdown !== null && lockCountdown > 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mb-4 p-3.5 rounded-xl bg-amber-950/80 border border-amber-500/60 text-amber-200 text-xs flex items-center gap-3 shadow-lg"
            >
              <ShieldAlert className="w-6 h-6 text-amber-400 shrink-0 animate-bounce" />
              <div>
                <p className="font-bold text-amber-300">CUENTA BLOQUEADA TEMPORALMENTE</p>
                <p className="text-[11px] text-amber-200/90 mt-0.5">
                  Ha alcanzado 3 intentos fallidos. Podrá intentar nuevamente en:
                </p>
                <p className="text-base font-black text-amber-400 mt-1 font-mono">
                  {Math.floor(lockCountdown / 60).toString().padStart(2, '0')}:
                  {(lockCountdown % 60).toString().padStart(2, '0')} min
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ================= PESTAÑA 1: LOGIN ================= */}
        {activeTab === 'login' && (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                Usuario / Correo Técnico
              </label>
              <div className="relative">
                <UserIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="ej: jorge.paye o admin"
                  required
                  disabled={lockCountdown !== null && lockCountdown > 0}
                  className="w-full bg-slate-900/80 border border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#f58a3a] focus:ring-1 focus:ring-[#f58a3a] transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                Contraseña
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  disabled={lockCountdown !== null && lockCountdown > 0}
                  className="w-full bg-slate-900/80 border border-slate-700 rounded-xl pl-10 pr-10 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#f58a3a] focus:ring-1 focus:ring-[#f58a3a] transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-slate-400 hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Desafío CAPTCHA (Punto 10 de la rúbrica) */}
            <div className="bg-slate-900/90 p-3.5 rounded-xl border border-slate-800">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-sky-300 flex items-center gap-1.5 uppercase tracking-wider">
                  <ShieldAlert className="w-3.5 h-3.5 text-orange-400" />
                  Verificación de Seguridad CAPTCHA
                </span>
                <button
                  type="button"
                  onClick={fetchCaptcha}
                  className="text-slate-400 hover:text-orange-300 transition-colors"
                  title="Recargar CAPTCHA"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-3">
                <div className="bg-gradient-to-r from-slate-950 to-slate-900 px-3.5 py-2 rounded-lg border border-slate-700 text-sm font-mono font-bold tracking-widest text-[#ffb066] select-none shadow-inner">
                  {captchaQuestion || 'Cargando...'}
                </div>
                <input
                  type="text"
                  value={captchaAnswer}
                  onChange={(e) => setCaptchaAnswer(e.target.value)}
                  placeholder="Respuesta"
                  required
                  disabled={lockCountdown !== null && lockCountdown > 0}
                  className="flex-1 bg-slate-800/90 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white text-center font-bold focus:outline-none focus:border-[#f58a3a]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || (lockCountdown !== null && lockCountdown > 0)}
              className="w-full bg-gradient-to-r from-[#f58a3a] to-[#ffb066] hover:from-[#ea7925] hover:to-[#ffa24d] text-slate-950 font-extrabold py-3 px-4 rounded-xl shadow-lg shadow-orange-950/40 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed text-sm mt-2"
            >
              {loading ? (
                <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
              ) : (
                <>
                  <span>Ingresar al Sistema CodeNet</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            {/* Cuentas de Acceso Rápido para Demostración */}
            <div className="mt-4 pt-3 border-t border-slate-800/80">
              <p className="text-[11px] font-semibold text-slate-400 text-center mb-2">
                Accesos de Prueba (Clic para autocompletar):
              </p>
              <div className="grid grid-cols-3 gap-1.5 text-[10px]">
                <button
                  type="button"
                  onClick={() => { setUsername('admin'); setPassword('Admin123*'); }}
                  className="py-1 px-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded border border-slate-700 text-center truncate"
                >
                  Admin
                </button>
                <button
                  type="button"
                  onClick={() => { setUsername('jorge.paye'); setPassword('Jorge123*'); }}
                  className="py-1 px-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded border border-slate-700 text-center truncate"
                >
                  Técnico Jorge
                </button>
                <button
                  type="button"
                  onClick={() => { setUsername('supervisor'); setPassword('Super123*'); }}
                  className="py-1 px-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded border border-slate-700 text-center truncate"
                >
                  Supervisor
                </button>
              </div>
            </div>
          </form>
        )}

        {/* ================= PESTAÑA 2: REGISTRO CON FORTALEZA DE CONTRASEÑA ================= */}
        {activeTab === 'register' && (
          <form onSubmit={handleRegister} className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Nombre</label>
                <input
                  type="text"
                  value={regData.nombre}
                  onChange={(e) => setRegData({ ...regData, nombre: e.target.value })}
                  placeholder="Cristhian"
                  required
                  className="w-full bg-slate-900/80 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#f58a3a]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Ap. Paterno</label>
                <input
                  type="text"
                  value={regData.apellidoPaterno}
                  onChange={(e) => setRegData({ ...regData, apellidoPaterno: e.target.value })}
                  placeholder="Paye"
                  required
                  className="w-full bg-slate-900/80 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#f58a3a]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Usuario</label>
                <input
                  type="text"
                  value={regData.username}
                  onChange={(e) => setRegData({ ...regData, username: e.target.value })}
                  placeholder="cristhian.paye"
                  required
                  className="w-full bg-slate-900/80 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#f58a3a]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Rol</label>
                <select
                  value={regData.role}
                  onChange={(e) => setRegData({ ...regData, role: e.target.value })}
                  className="w-full bg-slate-900/80 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none focus:border-[#f58a3a]"
                >
                  <option value="TECNICO">Técnico Instalador</option>
                  <option value="SUPERVISOR">Supervisor</option>
                  <option value="ADMIN">Administrador</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">Correo Electrónico</label>
              <input
                type="email"
                value={regData.correo}
                onChange={(e) => setRegData({ ...regData, correo: e.target.value })}
                placeholder="tecnico@jh7.bo"
                className="w-full bg-slate-900/80 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#f58a3a]"
              />
            </div>

            {/* Medidor de Contraseña Débil, Intermedio, Fuerte (Punto 9 de la rúbrica) */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-[11px] font-semibold text-slate-300">Contraseña Segura</label>
                <span
                  className={`text-[10px] font-extrabold px-2 py-0.5 rounded ${
                    passwordAnalysis.strength === 'FUERTE'
                      ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/50'
                      : passwordAnalysis.strength === 'INTERMEDIO'
                      ? 'bg-amber-950 text-amber-400 border border-amber-500/50'
                      : 'bg-red-950 text-red-400 border border-red-500/50'
                  }`}
                >
                  {passwordAnalysis.strength} ({passwordAnalysis.score}%)
                </span>
              </div>
              <input
                type="password"
                value={regData.password}
                onChange={handleRegPasswordChange}
                placeholder="Mínimo 8 caracteres combinados"
                required
                className="w-full bg-slate-900/80 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#f58a3a]"
              />

              {/* Barra de progreso de fortaleza */}
              <div className="w-full bg-slate-800 rounded-full h-1.5 mt-1.5 overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    passwordAnalysis.strength === 'FUERTE'
                      ? 'bg-emerald-500'
                      : passwordAnalysis.strength === 'INTERMEDIO'
                      ? 'bg-amber-500'
                      : 'bg-red-500'
                  }`}
                  style={{ width: `${passwordAnalysis.score}%` }}
                />
              </div>

              {passwordAnalysis.feedback.length > 0 && (
                <p className="text-[10px] text-slate-400 mt-1">
                  Sugerencia: {passwordAnalysis.feedback.join(' • ')}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading || passwordAnalysis.strength === 'DEBIL'}
              className="w-full bg-gradient-to-r from-[#326080] to-[#25465e] hover:from-[#3a6e92] hover:to-[#2e5572] text-white font-bold py-2.5 px-4 rounded-xl shadow-lg transition-all text-xs flex items-center justify-center gap-2 disabled:opacity-50 mt-2"
            >
              {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : 'Registrar Cuenta'}
            </button>
          </form>
        )}

        {/* ================= PESTAÑA 3: RECUPERACIÓN DE CONTRASEÑA ================= */}
        {activeTab === 'forgot' && (
          <div className="space-y-4">
            <div className="p-3 bg-slate-900/70 border border-slate-800 rounded-xl text-xs text-slate-300">
              <KeyRound className="w-4 h-4 text-orange-400 mb-1" />
              <p className="font-semibold text-white">Recuperación de Contraseña</p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {forgotStep === 1
                  ? 'Ingrese su usuario o correo para generar un código PIN de recuperación temporal.'
                  : 'Ingrese el código PIN generado y su nueva contraseña.'}
              </p>
            </div>

            {forgotStep === 1 ? (
              <form onSubmit={handleForgotStep1} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Usuario o Correo</label>
                  <input
                    type="text"
                    value={forgotIdentifier}
                    onChange={(e) => setForgotIdentifier(e.target.value)}
                    placeholder="ej: admin o jorge.paye"
                    required
                    className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#f58a3a]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#f58a3a] hover:bg-[#ea7925] text-slate-950 font-bold py-2.5 rounded-xl text-xs transition-all flex items-center justify-center gap-2"
                >
                  {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : 'Generar Código PIN'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleForgotStep2} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Código PIN (6 dígitos)</label>
                  <input
                    type="text"
                    value={forgotCode}
                    onChange={(e) => setForgotCode(e.target.value)}
                    placeholder="123456"
                    required
                    className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white font-mono text-center tracking-widest focus:outline-none focus:border-[#f58a3a]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Nueva Contraseña</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="NuevaClaveSegura2026*"
                    required
                    className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#f58a3a]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 rounded-xl text-xs transition-all flex items-center justify-center gap-2"
                >
                  {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : 'Restablecer y Guardar'}
                </button>
              </form>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
};
