import React, { useState } from 'react';
import { Users, UserPlus, ToggleLeft, ToggleRight } from 'lucide-react';
import { useApp } from '../context/appContext';
import type { Role, UserProfile } from '../types';
import { Avatar, Campo } from './ui';

export const UsersView: React.FC = () => {
  const { perfiles, tecnicos, crearUsuario, alternarUsuario } = useApp();
  const [nuevo, setNuevo] = useState({
    nombre: '',
    apellidoPaterno: '',
    username: '',
    correo: '',
    telefono: '',
    password: '',
    role: 'tecnico' as Role,
  });
  const [mensaje, setMensaje] = useState('');

  const crear = (evento: React.FormEvent) => {
    evento.preventDefault();
    if (!nuevo.nombre.trim() || !nuevo.username.trim() || !nuevo.password.trim()) {
      setMensaje('Complete nombre, usuario y contraseña.');
      return;
    }
    if (perfiles.some((p) => p.username.toLowerCase() === nuevo.username.toLowerCase())) {
      setMensaje('Ese usuario ya existe.');
      return;
    }
    const perfil: UserProfile = {
      id: `u-${Date.now()}`,
      nombre: nuevo.nombre.trim(),
      apellidoPaterno: nuevo.apellidoPaterno.trim(),
      username: nuevo.username.trim(),
      password: nuevo.password,
      correo: nuevo.correo,
      telefono: nuevo.telefono,
      ubicacion: 'La Paz, Bolivia',
      role: nuevo.role,
      exchangeRate: 6.96,
      activo: true,
    };
    crearUsuario(perfil);
    setMensaje(`Usuario ${perfil.username} creado correctamente.`);
    setNuevo({ nombre: '', apellidoPaterno: '', username: '', correo: '', telefono: '', password: '', role: 'tecnico' });
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="gd-titulo text-2xl flex items-center gap-2">
          <Users className="w-6 h-6 gd-dorado" /> Gestión de Usuarios
        </h2>
        <p className="gd-suave text-xs mt-1">Administración de cuentas y roles (exclusivo del Administrador)</p>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="p-4 border-b border-white/10 gd-titulo text-sm">Usuarios registrados ({perfiles.length})</div>
        <div className="overflow-x-auto gd-scroll">
          <table className="gd-tabla">
            <thead>
              <tr>
                <th>Usuario</th><th>Nombre</th><th>Correo</th><th>Teléfono</th>
                <th>Rol</th><th className="text-right">Cambio Bs/USD</th><th className="text-right no-print">Estado</th>
              </tr>
            </thead>
            <tbody>
              {perfiles.map((perfil) => (
                <tr key={perfil.id}>
                  <td className="flex items-center gap-2 font-semibold">
                    <Avatar perfil={perfil} className="w-7 h-7" /> {perfil.username}
                  </td>
                  <td>{perfil.nombre} {perfil.apellidoPaterno}</td>
                  <td className="gd-suave">{perfil.correo || '—'}</td>
                  <td className="gd-suave">{perfil.telefono || '—'}</td>
                  <td>
                    <span className={`gd-chip ${perfil.role === 'admin' ? 'gd-chip-dorado' : 'gd-chip-azul'}`}>
                      {perfil.role === 'admin' ? 'Administrador' : 'Técnico'}
                    </span>
                  </td>
                  <td className="text-right">{perfil.role === 'tecnico' ? perfil.exchangeRate.toFixed(2) : '—'}</td>
                  <td className="text-right no-print">
                    <button
                      type="button"
                      onClick={() => alternarUsuario(perfil.id)}
                      className={`gd-btn text-[11px] ${perfil.activo ? 'gd-chip-azul' : 'gd-chip-rojo'}`}
                      title={perfil.activo ? 'Desactivar usuario' : 'Activar usuario'}
                    >
                      {perfil.activo ? <ToggleRight className="w-4 h-4" /> : <ToggleLeft className="w-4 h-4" />}
                      {perfil.activo ? 'Activo' : 'Inactivo'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <form onSubmit={crear} className="glass-card p-5 space-y-3">
        <h3 className="gd-titulo text-sm flex items-center gap-2">
          <UserPlus className="w-4 h-4 gd-acento" /> Crear usuario
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Campo etiqueta="Nombre" obligatorio>
            <input className="gd-input" value={nuevo.nombre} onChange={(e) => setNuevo({ ...nuevo, nombre: e.target.value })} />
          </Campo>
          <Campo etiqueta="Apellido">
            <input className="gd-input" value={nuevo.apellidoPaterno} onChange={(e) => setNuevo({ ...nuevo, apellidoPaterno: e.target.value })} />
          </Campo>
          <Campo etiqueta="Usuario" obligatorio>
            <input className="gd-input" value={nuevo.username} onChange={(e) => setNuevo({ ...nuevo, username: e.target.value })} />
          </Campo>
          <Campo etiqueta="Correo">
            <input type="email" className="gd-input" value={nuevo.correo} onChange={(e) => setNuevo({ ...nuevo, correo: e.target.value })} />
          </Campo>
          <Campo etiqueta="Teléfono">
            <input className="gd-input" value={nuevo.telefono} onChange={(e) => setNuevo({ ...nuevo, telefono: e.target.value })} />
          </Campo>
          <Campo etiqueta="Contraseña" obligatorio>
            <input type="text" className="gd-input" value={nuevo.password} onChange={(e) => setNuevo({ ...nuevo, password: e.target.value })} />
          </Campo>
          <Campo etiqueta="Rol">
            <select className="gd-select" value={nuevo.role} onChange={(e) => setNuevo({ ...nuevo, role: e.target.value as Role })}>
              <option value="tecnico">Técnico</option>
              <option value="admin">Administrador</option>
            </select>
          </Campo>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="gd-suave text-[11px]">Técnicos registrados: {tecnicos.length} • cambio inicial 6.96 Bs/USD</span>
          <button type="submit" className="gd-btn gd-btn-primary">Crear usuario</button>
        </div>
        {mensaje && <p className="gd-acento text-xs">{mensaje}</p>}
      </form>
    </div>
  );
};
