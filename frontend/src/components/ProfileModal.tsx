import React, { useState } from 'react';
import { Camera, Trash2, Save, UserRound, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/appContext';
import type { UserProfile } from '../types';
import { Avatar, Campo, Modal } from './ui';
import { nombreTecnico } from '../utils/nombres';

/** Redimensiona la foto a 200x200 px en Base64 (JPEG comprimido) para no exceder la cuota de localStorage. */
const redimensionarFoto = (archivo: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const lector = new FileReader();
    lector.onerror = () => reject(new Error('No se pudo leer la imagen'));
    lector.onload = () => {
      const imagen = new Image();
      imagen.onerror = () => reject(new Error('No se pudo cargar la imagen'));
      imagen.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 200;
        canvas.height = 200;
        const contexto = canvas.getContext('2d');
        if (!contexto) {
          reject(new Error('Canvas no disponible'));
          return;
        }
        const lado = Math.min(imagen.width, imagen.height);
        contexto.drawImage(
          imagen,
          (imagen.width - lado) / 2,
          (imagen.height - lado) / 2,
          lado,
          lado,
          0,
          0,
          200,
          200,
        );
        resolve(canvas.toDataURL('image/jpeg', 0.75));
      };
      imagen.src = String(lector.result || '');
    };
    lector.readAsDataURL(archivo);
  });

export const ProfileModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { currentUser, guardarPerfil } = useApp();
  const [form, setForm] = useState<Partial<UserProfile>>(() => ({ ...(currentUser || {}) }));
  const [foto, setFoto] = useState<string>(currentUser?.photo || '');
  const [mensaje, setMensaje] = useState('');

  if (!currentUser) return null;

  const cambiar = <K extends keyof UserProfile>(clave: K, valor: UserProfile[K]) =>
    setForm((previo) => ({ ...previo, [clave]: valor }));

  const subirFoto = async (evento: React.ChangeEvent<HTMLInputElement>) => {
    const archivo = evento.target.files?.[0];
    if (!archivo) return;
    try {
      const base64 = await redimensionarFoto(archivo);
      setFoto(base64);
      guardarPerfil(currentUser.id, { photo: base64 });
      setMensaje('Foto actualizada (200x200 px) y guardada en tu perfil.');
    } catch {
      setMensaje('No se pudo procesar la imagen. Intente con otro archivo.');
    }
  };

  const quitarFoto = () => {
    setFoto('');
    guardarPerfil(currentUser.id, { photo: '' });
    setMensaje('Foto de perfil eliminada.');
  };

  const guardar = (evento: React.FormEvent) => {
    evento.preventDefault();
    guardarPerfil(currentUser.id, {
      nombre: form.nombre || currentUser.nombre,
      apellidoPaterno: form.apellidoPaterno || '',
      correo: form.correo || '',
      telefono: form.telefono || '',
      ubicacion: form.ubicacion || '',
      exchangeRate:
        currentUser.role === 'tecnico' ? Number(form.exchangeRate) || 6.96 : currentUser.exchangeRate,
    });
    onClose();
  };

  const perfilVista: UserProfile = { ...currentUser, photo: foto };

  return (
    <Modal
      titulo="Mi Perfil"
      subtitulo="Datos personales, cotización del dólar y foto de perfil"
      onClose={onClose}
      ancho="max-w-2xl"
      pie={
        <div className="flex items-center justify-between gap-3">
          <span className="gd-suave text-[11px]">La foto se guarda en 200x200 px para ahorrar espacio.</span>
          <button type="submit" form="formulario-perfil" className="gd-btn gd-btn-primary">
            <Save className="w-4 h-4" /> Guardar cambios
          </button>
        </div>
      }
    >
      <form id="formulario-perfil" onSubmit={guardar} className="space-y-4">
        <div className="flex flex-col sm:flex-row items-center gap-4 gd-seccion">
          <Avatar perfil={perfilVista} className="w-24 h-24" />
          <div className="flex-1 text-center sm:text-left">
            <p className="gd-titulo text-base">{nombreTecnico([perfilVista], perfilVista.id)}</p>
            <p className="gd-suave text-xs capitalize">{perfilVista.role === 'admin' ? 'Administrador' : 'Técnico'}</p>
            <div className="flex flex-wrap gap-2 justify-center sm:justify-start mt-3">
              <label className="gd-btn gd-btn-primary cursor-pointer">
                <Camera className="w-4 h-4" /> Subir foto
                <input type="file" accept="image/*" className="hidden" onChange={subirFoto} />
              </label>
              {foto && (
                <button type="button" className="gd-btn gd-btn-danger" onClick={quitarFoto}>
                  <Trash2 className="w-4 h-4" /> Quitar foto
                </button>
              )}
            </div>
          </div>
        </div>

        {mensaje && (
          <div className="flex items-center gap-2 rounded-xl border border-sky-400/30 bg-sky-500/10 px-3 py-2 text-xs gd-texto">
            <CheckCircle2 className="w-4 h-4 gd-acento" /> {mensaje}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Campo etiqueta="Nombre" obligatorio>
            <input className="gd-input" value={form.nombre || ''} onChange={(e) => cambiar('nombre', e.target.value)} />
          </Campo>
          <Campo etiqueta="Apellido">
            <input className="gd-input" value={form.apellidoPaterno || ''} onChange={(e) => cambiar('apellidoPaterno', e.target.value)} />
          </Campo>
          <Campo etiqueta="Correo">
            <input type="email" className="gd-input" value={form.correo || ''} onChange={(e) => cambiar('correo', e.target.value)} />
          </Campo>
          <Campo etiqueta="Teléfono">
            <input className="gd-input" value={form.telefono || ''} onChange={(e) => cambiar('telefono', e.target.value)} />
          </Campo>
          <Campo etiqueta="Ubicación" className="sm:col-span-2">
            <input className="gd-input" value={form.ubicacion || ''} onChange={(e) => cambiar('ubicacion', e.target.value)} />
          </Campo>
          {currentUser.role === 'tecnico' && (
            <Campo etiqueta="Mi Tipo de Cambio (Bs / USD)" className="sm:col-span-2">
              <input
                type="number"
                min="0.01"
                step="0.01"
                className="gd-input"
                value={form.exchangeRate ?? 6.96}
                onChange={(e) => cambiar('exchangeRate', Number(e.target.value))}
              />
            </Campo>
          )}
        </div>
        <p className="gd-suave text-[11px] flex items-center gap-1.5">
          <UserRound className="w-3.5 h-3.5" /> Usuario: <b className="gd-texto">{currentUser.username}</b>
        </p>
      </form>
    </Modal>
  );
};
