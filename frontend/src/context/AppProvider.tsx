import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type {
  AuditLog,
  EstadoOrden,
  FiltrosGlobales,
  Orden,
  Tarifas,
  UserProfile,
} from '../types';
import { AppContext, type AppContextValue } from './appContext';
import {
  aPayloadOrden,
  apiAuth,
  apiLogs,
  apiOrdenes,
  apiTarifas,
  apiUsuarios,
} from '../services/api';

const TARIFAS_INICIALES: Tarifas = {
  instalacionNuevaBs: 160,
  stbAdicionalBs: 20,
  adicionStbBs: 60,
  fallaReclamoBs: 0,
};

/** Estado global alimentado 100% por PostgreSQL mediante Axios. */
export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [perfiles, setPerfiles] = useState<UserProfile[]>([]);
  const [ordenes, setOrdenes] = useState<Orden[]>([]);
  const [tarifas, setTarifas] = useState<Tarifas>(TARIFAS_INICIALES);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [aniosDisponibles, setAniosDisponibles] = useState<number[]>([]);
  const [tema, setTema] = useState<'dark' | 'light'>(() =>
    localStorage.getItem('codenet_theme') === 'light' ? 'light' : 'dark',
  );
  const [filtros, setFiltros] = useState<FiltrosGlobales>({
    tecnicoId: 'todos',
    anio: 'todos',
    mes: 'todos',
  });

  const esAdmin = currentUser?.role === 'admin';
  const tecnicos = useMemo(() => perfiles.filter((p) => p.role === 'tecnico'), [perfiles]);

  useEffect(() => {
    document.documentElement.dataset.theme = tema;
    document.body.dataset.theme = tema;
    localStorage.setItem('codenet_theme', tema);
  }, [tema]);

  /** Restaura la sesión JWT solo desde sessionStorage (F5 la conserva, cerrar pestaña la pierde). */
  useEffect(() => {
    let activo = true;
    const restaurar = async () => {
      if (!sessionStorage.getItem('codenet_token')) return;
      try {
        const usuario = await apiAuth.perfil();
        if (!activo) return;
        setCurrentUser(usuario);
        const [tecnicosRemotos, tarifasRemotas, aniosRemotos] = await Promise.all([
          apiUsuarios.tecnicos(),
          apiTarifas.obtener(),
          apiOrdenes.anios(),
        ]);
        if (!activo) return;
        setAniosDisponibles(aniosRemotos);
        setPerfiles((previos) => {
          const porId = new Map(previos.map((p) => [p.id, p]));
          for (const tecnico of tecnicosRemotos) porId.set(tecnico.id, tecnico);
          return Array.from(porId.values());
        });
        setTarifas(tarifasRemotas);
        if (usuario.role === 'admin') {
          const logsRemotos = await apiLogs.listar();
          if (activo) setLogs(logsRemotos);
        }
      } catch {
        sessionStorage.removeItem('codenet_token');
        sessionStorage.removeItem('codenet_session');
        if (activo) setCurrentUser(null);
      }
    };
    void restaurar();
    return () => {
      activo = false;
    };
  }, []);

  /** Las órdenes se consultan siempre al backend con los filtros vigentes. */
  useEffect(() => {
    let activo = true;
    if (!currentUser) return;
    const cargar = async () => {
      try {
        const ordenesRemotas = await apiOrdenes.listar(filtros);
        if (activo) setOrdenes(ordenesRemotas);
      } catch {
        if (activo) setOrdenes([]);
      }
    };
    void cargar();
    return () => {
      activo = false;
    };
  }, [currentUser, filtros]);

  const recargarUsuarios = useCallback(async () => {
    const [todos, tecnicosRemotos] = await Promise.all([
      apiUsuarios.listar(),
      apiUsuarios.tecnicos(),
    ]);
    const porId = new Map<string, UserProfile>();
    for (const perfil of [...todos, ...tecnicosRemotos]) porId.set(perfil.id, perfil);
    setPerfiles(Array.from(porId.values()));
  }, []);

  /** Recarga los logs reales desde GET /logs (o su alias) cada vez que se abre la vista. */
  const recargarLogs = useCallback(async () => {
    if (currentUser?.role !== 'admin') return;
    setLogs(await apiLogs.listar());
  }, [currentUser]);

  const login = useCallback(
    async (usuario: string, contrasena: string, captchaId: string, captchaAnswer: string) => {
      const perfil = await apiAuth.login(usuario, contrasena, captchaId, captchaAnswer);
      sessionStorage.setItem('codenet_session', perfil.id);
      setCurrentUser(perfil);
      await recargarUsuarios();
      const [tarifasRemotas, aniosRemotos] = await Promise.all([
        apiTarifas.obtener(),
        apiOrdenes.anios(),
      ]);
      setTarifas(tarifasRemotas);
      setAniosDisponibles(aniosRemotos);
      if (perfil.role === 'admin') setLogs(await apiLogs.listar());
      return true;
    },
    [recargarUsuarios],
  );

  const logout = useCallback(async () => {
    // Se espera al backend para garantizar que el evento SALIDA quede en PostgreSQL.
    await apiAuth.logout().catch(() => {});
    sessionStorage.removeItem('codenet_token');
    sessionStorage.removeItem('codenet_session');
    setCurrentUser(null);
    setPerfiles([]);
    setOrdenes([]);
    setLogs([]);
  }, []);

  const registrarLog = useCallback(() => {
    // La auditoría la escribe el backend en PostgreSQL (AccessLog).
  }, []);

  const guardarOrden = useCallback(
    async (orden: Orden) => {
      const tecnicoId = Number(orden.tecnicoId);
      const payload = aPayloadOrden(orden, tecnicoId);
      const existe = ordenes.some((item) => item.id === orden.id);
      const guardada = existe
        ? await apiOrdenes.actualizar(orden.id, payload)
        : await apiOrdenes.crear(payload);
      setOrdenes((previos) => {
        const otros = previos.filter((item) => item.id !== guardada.id);
        return [guardada, ...otros];
      });
    },
    [ordenes],
  );

  const eliminarOrden = useCallback(async (id: string) => {
    await apiOrdenes.eliminar(id);
    setOrdenes((previos) => previos.filter((item) => item.id !== id));
  }, []);

  const cambiarEstadoOrden = useCallback(async (id: string, estado: EstadoOrden) => {
    const actualizada = await apiOrdenes.cambiarEstado(id, estado);
    setOrdenes((previos) => previos.map((item) => (item.id === id ? actualizada : item)));
  }, []);

  const guardarTarifas = useCallback(async (nuevas: Tarifas) => {
    setTarifas(await apiTarifas.guardar(nuevas));
  }, []);

  const guardarPerfil = useCallback(
    async (id: string, cambios: Partial<UserProfile>) => {
      const actualizado = await apiUsuarios.actualizarPerfil(id, cambios);
      setCurrentUser((previo) => (previo?.id === actualizado.id ? actualizado : previo));
      setPerfiles((previos) => previos.map((p) => (p.id === actualizado.id ? actualizado : p)));
    },
    [],
  );

  const crearUsuario = useCallback(async (perfil: UserProfile) => {
    const creado = await apiUsuarios.crear(perfil, perfil.password || 'codenet123');
    setPerfiles((previos) => [...previos, creado]);
  }, []);

  const alternarUsuario = useCallback(async (id: string) => {
    await apiUsuarios.alternar(id);
    setPerfiles((previos) =>
      previos.map((p) => (p.id === id ? { ...p, activo: !p.activo } : p)),
    );
  }, []);

  const buscarUsuario = useCallback(
    (identificador: string): UserProfile | undefined =>
      perfiles.find((p) => p.username === identificador || p.correo === identificador),
    [perfiles],
  );

  const registrarCuenta = useCallback(() => undefined, []);
  const cambiarPassword = useCallback((): string | null => null, []);

  const alternarTema = useCallback(() => {
    setTema((previo) => (previo === 'dark' ? 'light' : 'dark'));
  }, []);

  const valor: AppContextValue = {
    currentUser,
    perfiles,
    tecnicos,
    ordenes,
    aniosDisponibles,
    ordenesVisibles: [...ordenes].sort((a, b) =>
      b.fechaRecepcion.localeCompare(a.fechaRecepcion) || b.id.localeCompare(a.id),
    ),
    tarifas,
    logs,
    recargarLogs,
    tema,
    filtros,
    esAdmin,
    setFiltros,
    alternarTema,
    login,
    logout,
    guardarOrden,
    eliminarOrden,
    cambiarEstadoOrden,
    guardarTarifas,
    guardarPerfil,
    crearUsuario,
    alternarUsuario,
    registrarCuenta,
    cambiarPassword,
    buscarUsuario,
    registrarLog,
  };

  return <AppContext.Provider value={valor}>{children}</AppContext.Provider>;
};
