import React, { useCallback, useEffect, useState } from 'react';
import {
  LockKeyhole,
  UserRound,
  ArrowRight,
  Eye,
  EyeOff,
  RefreshCw,
  UserPlus,
  KeyRound,
} from 'lucide-react';
import { useApp } from '../context/appContext';
import { apiAuth, mensajeError, segundosBloqueo, type CaptchaRespuesta } from '../services/api';
import { etiquetaFuerza, fuerzaContrasena } from '../utils/seguridad';
import { Logo } from './Logo';

type Vista = 'login' | 'registro' | 'recuperar';

const IndicadorFuerza: React.FC<{ clave: string }> = ({ clave }) => {
  const fuerza = fuerzaContrasena(clave);
  const clases = { debil: 'bg-red-500', intermedio: 'bg-amber-400', fuerte: 'bg-sky-400' } as const;
  const niveles = fuerza === 'fuerte' ? 3 : fuerza === 'intermedio' ? 2 : 1;
  return (
    <div className="space-y-1">
      <div className="flex gap-1">
        {[1, 2, 3].map((nivel) => (
          <div key={nivel} className={`h-1.5 flex-1 rounded-full ${nivel <= niveles ? clases[fuerza] : 'bg-white/10'}`} />
        ))}
      </div>
      <p className={`text-[10px] ${fuerza === 'fuerte' ? 'gd-acento' : 'gd-suave'}`}>
        Contraseña {etiquetaFuerza(fuerza)}
      </p>
    </div>
  );
};

interface CampoPasswordProps {
  valor: string;
  onChange: (valor: string) => void;
  placeholder: string;
  ver: boolean;
  onAlternarVer: () => void;
  className?: string;
  disabled?: boolean;
}

/** Campo de contraseña con ojo mostrar/ocultar, con el mismo estilo que el login. */
const CampoPassword: React.FC<CampoPasswordProps> = ({
  valor,
  onChange,
  placeholder,
  ver,
  onAlternarVer,
  className = '',
  disabled = false,
}) => (
  <div className={`relative ${className}`}>
    <LockKeyhole className="gd-icono-input w-4 h-4" />
    <input
      type={ver ? 'text' : 'password'}
      className="gd-input gd-input-con-icono gd-input-con-ojo"
      placeholder={placeholder}
      disabled={disabled}
      value={valor}
      onChange={(e) => onChange(e.target.value)}
    />
    <button type="button" className="gd-boton-ojo p-1 gd-suave" onClick={onAlternarVer}
      aria-label={ver ? 'Ocultar contraseña' : 'Mostrar contraseña'}>
      {ver ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
    </button>
  </div>
);

export const AuthScreen: React.FC = () => {
  const { login } = useApp();
  const [vista, setVista] = useState<Vista>('login');
  const [usuario, setUsuario] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [error, setError] = useState('');
  const [exitoLogin, setExitoLogin] = useState('');
  const [verClave, setVerClave] = useState(false);
  const [verClaveRegistro, setVerClaveRegistro] = useState(false);
  const [verConfirmacionRegistro, setVerConfirmacionRegistro] = useState(false);
  const [verClaveRecuperacion, setVerClaveRecuperacion] = useState(false);
  const [verConfirmacionRecuperacion, setVerConfirmacionRecuperacion] = useState(false);
  const [captcha, setCaptcha] = useState<CaptchaRespuesta>({
    captchaId: '',
    question: '',
    visualText: '',
    expiresIn: 0,
  });
  const [cargandoCaptcha, setCargandoCaptcha] = useState(true);
  const [mostrarReintento, setMostrarReintento] = useState(false);
  const [captchaEnfocado, setCaptchaEnfocado] = useState(false);
  const [captchaTexto, setCaptchaTexto] = useState('');
  const [intentos, setIntentos] = useState(0);
  const [segundos, setSegundos] = useState(0);

  const [registro, setRegistro] = useState({
    nombre: '', apellidoPaterno: '', username: '', correo: '', telefono: '', password: '',
  });
  const [confirmacionRegistro, setConfirmacionRegistro] = useState('');
  const [mensajeRegistro, setMensajeRegistro] = useState('');

  const [pasoRecuperacion, setPasoRecuperacion] = useState(1);
  const [correoRecuperacion, setCorreoRecuperacion] = useState('');
  const [codigoIngresado, setCodigoIngresado] = useState('');
  const [nuevaClave, setNuevaClave] = useState('');
  const [confirmacionRecuperacion, setConfirmacionRecuperacion] = useState('');
  const [mensajeRecuperacion, setMensajeRecuperacion] = useState('');

  const bloqueado = segundos > 0;
  const coincideRegistro =
    registro.password.length > 0 && registro.password === confirmacionRegistro;
  const coincideRecuperacion =
    nuevaClave.length > 0 && nuevaClave === confirmacionRecuperacion;

  const cargarCaptcha = useCallback(async () => {
    setCargandoCaptcha(true);
    setMostrarReintento(false);
    setCaptchaTexto('');
    const temporizadorReintento = window.setTimeout(() => setMostrarReintento(true), 3000);
    try {
      const nuevo = await apiAuth.captcha();
      setCaptcha(nuevo);
    } catch {
      setError('No se pudo cargar el CAPTCHA. Verifique su conexión.');
      setMostrarReintento(true);
    } finally {
      window.clearTimeout(temporizadorReintento);
      setCargandoCaptcha(false);
    }
  }, []);

  useEffect(() => {
    const temporizador = window.setTimeout(() => {
      void cargarCaptcha();
    }, 0);
    return () => window.clearTimeout(temporizador);
  }, [cargarCaptcha]);

  /** Renueva silenciosamente antes de los 10 min de validez cuando nadie está escribiendo. */
  useEffect(() => {
    if (vista !== 'login' || !captcha.expiresIn) return;
    const esperaSegundos = Math.min(4 * 60, Math.max(30, captcha.expiresIn - 60));
    const temporizador = window.setTimeout(() => {
      if (!captchaTexto.trim() && !captchaEnfocado) void cargarCaptcha();
    }, esperaSegundos * 1000);
    return () => window.clearTimeout(temporizador);
  }, [
    vista,
    captcha.captchaId,
    captcha.expiresIn,
    captchaTexto,
    captchaEnfocado,
    cargarCaptcha,
  ]);

  useEffect(() => {
    if (!bloqueado) return;
    const temporizador = window.setInterval(() => {
      setSegundos((restante) => Math.max(0, restante - 1));
    }, 1000);
    return () => window.clearInterval(temporizador);
  }, [bloqueado]);

  const cambiarVista = (nueva: Vista) => {
    setVista(nueva);
    setError('');
    setExitoLogin('');
    setMensajeRegistro('');
    setMensajeRecuperacion('');
  };

  const entrar = async (evento: React.FormEvent) => {
    evento.preventDefault();
    if (bloqueado || cargandoCaptcha) return;
    if (!captchaTexto.trim()) {
      setError('Respuesta del CAPTCHA incorrecta');
      await cargarCaptcha();
      return;
    }
    try {
      await login(usuario, contrasena, captcha.captchaId, captchaTexto.trim());
      setIntentos(0);
    } catch (error) {
      const mensaje = mensajeError(error);
      setError(mensaje);
      // Ante cualquier fallo se descarta la respuesta y se emite un CAPTCHA nuevo.
      await cargarCaptcha();
      const restantes = segundosBloqueo(error);
      if (restantes > 0) {
        setSegundos(restantes);
        setIntentos(3);
      } else {
        const base = intentos >= 3 ? 0 : intentos;
        const nuevos = base + 1;
        setIntentos(nuevos);
        if (nuevos >= 3) setSegundos(30);
      }
    }
  };

  const registrar = async (evento: React.FormEvent) => {
    evento.preventDefault();
    const username = registro.username.trim();
    const correo = registro.correo.trim();
    if (!registro.nombre.trim() || !username || !correo) {
      setMensajeRegistro('Complete nombre, usuario y correo electrónico.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
      setMensajeRegistro('Ingrese un correo electrónico válido.');
      return;
    }
    if (fuerzaContrasena(registro.password) === 'debil') {
      setMensajeRegistro('La contraseña es Débil. Use 8+ caracteres con mayúsculas, minúsculas, números y símbolos.');
      return;
    }
    if (!coincideRegistro) {
      setMensajeRegistro('Las contraseñas no coinciden');
      return;
    }
    const passwordCreada = registro.password;
    try {
      await apiAuth.register({
        nombre: registro.nombre.trim(),
        apellidoPaterno: registro.apellidoPaterno.trim(),
        username,
        email: correo,
        telefono: registro.telefono.trim(),
        password: passwordCreada,
      });
      setUsuario(username);
      setContrasena(passwordCreada);
      setVista('login');
      setError('');
      setExitoLogin('¡Cuenta creada con éxito! Ya puedes ingresar con tus datos.');
      setMensajeRegistro('');
      setRegistro({ nombre: '', apellidoPaterno: '', username: '', correo: '', telefono: '', password: '' });
      setConfirmacionRegistro('');
      await cargarCaptcha();
    } catch (error) {
      setMensajeRegistro(mensajeError(error));
    }
  };

  const enviarCodigo = async (evento: React.FormEvent) => {
    evento.preventDefault();
    const correo = correoRecuperacion.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
      setMensajeRecuperacion('Ingrese un correo electrónico válido.');
      return;
    }
    try {
      const respuesta = await apiAuth.forgot(correo);
      setPasoRecuperacion(2);
      setMensajeRecuperacion(
        `${respuesta.message} Revisa tu bandeja de entrada (también la carpeta de spam).`,
      );
    } catch (error) {
      setMensajeRecuperacion(mensajeError(error));
    }
  };

  const restablecer = async (evento: React.FormEvent) => {
    evento.preventDefault();
    if (!/^\d{6}$/.test(codigoIngresado.trim())) {
      setMensajeRecuperacion('Ingrese el PIN de 6 dígitos recibido en su correo.');
      return;
    }
    if (fuerzaContrasena(nuevaClave) === 'debil') {
      setMensajeRecuperacion('La nueva contraseña es Débil. No se guardó.');
      return;
    }
    if (!coincideRecuperacion) {
      setMensajeRecuperacion('Las contraseñas no coinciden');
      return;
    }
    try {
      await apiAuth.reset(correoRecuperacion.trim(), codigoIngresado.trim(), nuevaClave);
      setMensajeRecuperacion('Contraseña actualizada con éxito. Ingrese con la nueva clave.');
      setPasoRecuperacion(1);
      setCorreoRecuperacion('');
      setCodigoIngresado('');
      setNuevaClave('');
      setConfirmacionRecuperacion('');
    } catch (error) {
      setMensajeRecuperacion(mensajeError(error));
    }
  };

  return (
    <div className="gd-app min-h-screen flex items-center justify-center px-4 py-10">
      <div className="orb-glow orb-blue" />
      <div className="orb-glow orb-sky" />
      <div className="w-full max-w-md glass-card p-7 relative z-10">
        <div className="flex flex-col items-center text-center mb-6">
          <Logo variante="full" className="mb-3" />
          <h1 className="gd-titulo text-2xl">
            CODE<span className="gd-acento">NET</span> FTTH
          </h1>
          <p className="gd-suave text-xs mt-1">Gestión y liquidación de órdenes • Bolivia</p>
        </div>

        <div className="flex gap-1.5 mb-5">
          {([
            ['login', 'Ingresar'],
            ['registro', 'Crear cuenta'],
            ['recuperar', 'Recuperar'],
          ] as [Vista, string][]).map(([id, texto]) => (
            <button key={id} type="button" onClick={() => cambiarVista(id)}
              className={`gd-btn flex-1 text-[11px] ${vista === id ? 'gd-btn-primary' : ''}`}>
              {texto}
            </button>
          ))}
        </div>

        {vista === 'login' && (
          <>
            {exitoLogin && (
              <div className="mb-3 rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-3 py-2 text-[11px] gd-texto">
                {exitoLogin}
              </div>
            )}
            <form onSubmit={entrar} className="space-y-3">
              <label className="flex flex-col gap-1.5">
                <span className="gd-etiqueta">Usuario o correo</span>
                <div className="relative">
                  <UserRound className="gd-icono-input w-4 h-4" />
                  <input className="gd-input gd-input-con-icono" autoComplete="username"
                    placeholder="admin" disabled={bloqueado} value={usuario}
                    onChange={(e) => { setUsuario(e.target.value); setError(''); }} />
                </div>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="gd-etiqueta">Contraseña</span>
                <div className="relative">
                  <LockKeyhole className="gd-icono-input w-4 h-4" />
                  <input type={verClave ? 'text' : 'password'}
                    className="gd-input gd-input-con-icono gd-input-con-ojo"
                    autoComplete="current-password" placeholder="••••••••" disabled={bloqueado}
                    value={contrasena}
                    onChange={(e) => { setContrasena(e.target.value); setError(''); }} />
                  <button type="button" className="gd-boton-ojo p-1 gd-suave"
                    onClick={() => setVerClave((v) => !v)} aria-label="Mostrar u ocultar contraseña">
                    {verClave ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </label>

              <div className="gd-seccion flex flex-wrap items-end gap-2">
                <div className="flex-1 min-w-[140px]">
                  <div className="flex h-5 items-center" aria-live="polite">
                    {cargandoCaptcha ? (
                      <span className="gd-skeleton inline-block h-3 w-40 rounded" />
                    ) : (
                      <span className="gd-etiqueta transition-opacity duration-300">
                        CAPTCHA: {captcha.visualText}
                      </span>
                    )}
                  </div>
                  <input type="number" className="gd-input mt-1.5" inputMode="numeric"
                    placeholder="Resultado" disabled={bloqueado || cargandoCaptcha} value={captchaTexto}
                    onFocus={() => setCaptchaEnfocado(true)}
                    onBlur={() => setCaptchaEnfocado(false)}
                    onChange={(e) => { setCaptchaTexto(e.target.value); setError(''); }} />
                </div>
                <div className="flex items-center gap-1">
                  <button type="button" className="gd-btn gd-btn-icon" disabled={cargandoCaptcha}
                    onClick={() => void cargarCaptcha()}
                    title="Regenerar operación" aria-label="Regenerar CAPTCHA">
                    <RefreshCw className={`w-4 h-4 ${cargandoCaptcha ? 'animate-spin' : ''}`} />
                  </button>
                  {mostrarReintento && !cargandoCaptcha && (
                    <button type="button" className="gd-btn text-[11px]" onClick={() => void cargarCaptcha()}>
                      Reintentar
                    </button>
                  )}
                </div>
              </div>

              {error && <p className="text-xs text-red-400">{error}</p>}
              {bloqueado && (
                <p className="text-xs text-red-400 font-semibold">
                  Sistema bloqueado por seguridad. Intente nuevamente en {segundos}s
                </p>
              )}

              <button type="submit" className="gd-btn gd-btn-primary w-full py-2.5"
                disabled={bloqueado || cargandoCaptcha}>
                Ingresar al sistema <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <button type="button" className="gd-suave text-[11px] underline mt-3"
              onClick={() => cambiarVista('recuperar')}>
              ¿Olvidaste tu contraseña?
            </button>
          </>
        )}

        {vista === 'registro' && (
          <form onSubmit={registrar} className="space-y-3">
            <p className="gd-suave text-[11px] flex items-center gap-1.5">
              <UserPlus className="w-4 h-4 gd-acento" /> Completa tus datos para crear tu cuenta.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <input className="gd-input" placeholder="Nombre" value={registro.nombre}
                onChange={(e) => setRegistro({ ...registro, nombre: e.target.value })} />
              <input className="gd-input" placeholder="Apellido" value={registro.apellidoPaterno}
                onChange={(e) => setRegistro({ ...registro, apellidoPaterno: e.target.value })} />
              <div className="relative">
                <UserRound className="gd-icono-input w-4 h-4" />
                <input className="gd-input gd-input-con-icono" placeholder="Usuario" value={registro.username}
                  onChange={(e) => setRegistro({ ...registro, username: e.target.value })} />
              </div>
              <input type="email" className="gd-input" placeholder="Correo electrónico" required
                value={registro.correo}
                onChange={(e) => setRegistro({ ...registro, correo: e.target.value })} />
              <input className="gd-input col-span-2" placeholder="Teléfono" value={registro.telefono}
                onChange={(e) => setRegistro({ ...registro, telefono: e.target.value })} />
              <CampoPassword className="col-span-2" placeholder="Contraseña"
                valor={registro.password} ver={verClaveRegistro}
                onAlternarVer={() => setVerClaveRegistro((v) => !v)}
                onChange={(valor) => setRegistro({ ...registro, password: valor })} />
              <CampoPassword className="col-span-2" placeholder="Confirmar contraseña"
                valor={confirmacionRegistro} ver={verConfirmacionRegistro}
                onAlternarVer={() => setVerConfirmacionRegistro((v) => !v)}
                onChange={setConfirmacionRegistro} />
            </div>
            <IndicadorFuerza clave={registro.password} />
            {confirmacionRegistro.length > 0 && (
              <p className={`text-[11px] ${coincideRegistro ? 'text-emerald-400' : 'text-red-400'}`}>
                {coincideRegistro ? 'Las contraseñas coinciden' : 'Las contraseñas no coinciden'}
              </p>
            )}
            {mensajeRegistro && <p className="text-[11px] gd-acento">{mensajeRegistro}</p>}
            <button type="submit" className="gd-btn gd-btn-primary w-full py-2.5"
              disabled={!coincideRegistro}>
              Crear cuenta <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        {vista === 'recuperar' && (
          <form onSubmit={pasoRecuperacion === 1 ? enviarCodigo : restablecer} className="space-y-3">
            <p className="gd-suave text-[11px] flex items-center gap-1.5">
              <KeyRound className="w-4 h-4 gd-dorado" /> Recuperación en 2 pasos: enviamos un PIN de 6 dígitos a su correo.
            </p>
            <div className="relative">
              <UserRound className="gd-icono-input w-4 h-4" />
              <input type="email" className="gd-input gd-input-con-icono" required
                placeholder="Correo electrónico registrado"
                disabled={pasoRecuperacion === 2} value={correoRecuperacion}
                onChange={(e) => setCorreoRecuperacion(e.target.value)} />
            </div>
            {pasoRecuperacion === 2 && (
              <>
                <div className="relative">
                  <KeyRound className="gd-icono-input w-4 h-4" />
                  <input className="gd-input gd-input-con-icono" placeholder="PIN de 6 dígitos"
                    inputMode="numeric" value={codigoIngresado}
                    onChange={(e) => setCodigoIngresado(e.target.value)} />
                </div>
                <CampoPassword placeholder="Nueva contraseña" valor={nuevaClave}
                  ver={verClaveRecuperacion}
                  onAlternarVer={() => setVerClaveRecuperacion((v) => !v)}
                  onChange={setNuevaClave} />
                <CampoPassword placeholder="Confirmar contraseña" valor={confirmacionRecuperacion}
                  ver={verConfirmacionRecuperacion}
                  onAlternarVer={() => setVerConfirmacionRecuperacion((v) => !v)}
                  onChange={setConfirmacionRecuperacion} />
                <IndicadorFuerza clave={nuevaClave} />
                {confirmacionRecuperacion.length > 0 && (
                  <p className={`text-[11px] ${coincideRecuperacion ? 'text-emerald-400' : 'text-red-400'}`}>
                    {coincideRecuperacion ? 'Las contraseñas coinciden' : 'Las contraseñas no coinciden'}
                  </p>
                )}
              </>
            )}
            {mensajeRecuperacion && <p className="text-[11px] gd-acento break-all">{mensajeRecuperacion}</p>}
            <button type="submit" className="gd-btn gd-btn-primary w-full py-2.5"
              disabled={pasoRecuperacion === 2 && !coincideRecuperacion}>
              {pasoRecuperacion === 1 ? 'Enviar PIN por correo' : 'Guardar nueva contraseña'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
