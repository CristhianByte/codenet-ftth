import React, { useState, useEffect } from 'react';
import { Users, Lock, Unlock, ShieldAlert, CheckCircle, RefreshCw, UserX, UserCheck } from 'lucide-react';
import { api } from '../services/api';

export const UsersView: React.FC = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const data = await api.getUsers();
      setUsers(data || []);
    } catch (err) {
      console.error('Error al cargar usuarios:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleUnlock = async (id: number, username: string) => {
    try {
      await api.unlockUser(id);
      setActionMsg(`Cuenta ${username} desbloqueada exitosamente.`);
      loadUsers();
      setTimeout(() => setActionMsg(null), 3000);
    } catch (err: any) {
      alert(err.message || 'Error al desbloquear usuario');
    }
  };

  const handleToggleActive = async (id: number) => {
    try {
      const res = await api.toggleUserActive(id);
      setActionMsg(res.message);
      loadUsers();
      setTimeout(() => setActionMsg(null), 3000);
    } catch (err: any) {
      alert(err.message || 'Error al cambiar estado');
    }
  };

  return (
    <div className="space-y-6">
      {/* Cabecera */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
            <Users className="w-6 h-6 text-[#f58a3a]" />
            Gestión de Técnicos y Seguridad de Cuentas
          </h2>
          <p className="text-xs text-slate-400">
            Administración de accesos, desbloqueo de usuarios con 3 intentos fallidos y control lógico
          </p>
        </div>
        <button
          type="button"
          onClick={loadUsers}
          className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {actionMsg && (
        <div className="p-3 bg-emerald-950/80 border border-emerald-500 rounded-xl text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-400" />
          <span>{actionMsg}</span>
        </div>
      )}

      {/* Tabla de Usuarios */}
      <div className="glass-panel rounded-2xl overflow-hidden border border-slate-800">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0b1320] text-slate-400 text-[11px] uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-3">Técnico / Usuario</th>
                <th className="py-3 px-3">Nombre Completo</th>
                <th className="py-3 px-3">Rol</th>
                <th className="py-3 px-3">Intentos Fallidos</th>
                <th className="py-3 px-3">Estado de Bloqueo</th>
                <th className="py-3 px-3">Estado Cuenta</th>
                <th className="py-3 px-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {users.map((u) => {
                const isLocked = u.lockUntil && new Date(u.lockUntil) > new Date();

                return (
                  <tr key={u.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-3 font-mono font-bold text-[#ffb066]">
                      {u.username}
                      {u.correo && <div className="text-[10px] text-slate-400">{u.correo}</div>}
                    </td>
                    <td className="py-3 px-3 font-semibold text-white">
                      {u.nombre} {u.apellidoPaterno} {u.apellidoMaterno || ''}
                    </td>
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-300">
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-bold">
                      <span className={u.failedAttempts >= 3 ? 'text-red-400 font-black' : 'text-slate-300'}>
                        {u.failedAttempts} / 3
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      {isLocked ? (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-950 text-red-300 border border-red-700 animate-pulse flex items-center gap-1 w-fit">
                          <Lock className="w-3 h-3" />
                          Bloqueado (3 Fallos)
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950 text-emerald-400 border border-emerald-800 flex items-center gap-1 w-fit">
                          <CheckCircle className="w-3 h-3" />
                          Desbloqueado
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          u.isActive
                            ? 'bg-sky-950 text-sky-400 border border-sky-800'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {u.isActive ? 'Activo' : 'Inactivo (Lógico)'}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* Botón Desbloquear */}
                        {isLocked && (
                          <button
                            type="button"
                            onClick={() => handleUnlock(u.id, u.username)}
                            className="px-2.5 py-1 bg-amber-950/80 hover:bg-amber-900 text-amber-300 text-[11px] font-bold rounded-lg border border-amber-700 flex items-center gap-1"
                            title="Desbloquear inmediatamente"
                          >
                            <Unlock className="w-3 h-3" />
                            <span>Desbloquear</span>
                          </button>
                        )}

                        {/* Botón Activar / Desactivar Lógico */}
                        <button
                          type="button"
                          onClick={() => handleToggleActive(u.id)}
                          className={`p-1.5 rounded-lg text-xs ${
                            u.isActive
                              ? 'bg-red-950/60 hover:bg-red-900 text-red-400'
                              : 'bg-emerald-950/60 hover:bg-emerald-900 text-emerald-400'
                          }`}
                          title={u.isActive ? 'Desactivar lógicamente' : 'Activar cuenta'}
                        >
                          {u.isActive ? <UserX className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
