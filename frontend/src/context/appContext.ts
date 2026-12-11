import { createContext, useContext } from 'react';
import type React from 'react';
import type {
  AuditLog,
  EstadoOrden,
  FiltrosGlobales,
  Orden,
  Tarifas,
  UserProfile,
} from '../types';

export interface AppContextValue {
  currentUser: UserProfile | null;
  perfiles: UserProfile[];
  tecnicos: UserProfile[];
  ordenes: Orden[];
  ordenesVisibles: Orden[];
  aniosDisponibles: number[];
  tarifas: Tarifas;
  logs: AuditLog[];
  recargarLogs: () => Promise<void>;
  tema: 'dark' | 'light';
  filtros: FiltrosGlobales;
  esAdmin: boolean;
  setFiltros: React.Dispatch<React.SetStateAction<FiltrosGlobales>>;
  alternarTema: () => void;
  login: (usuario: string, contrasena: string, captchaId: string, captchaAnswer: string) => Promise<boolean>;
  logout: () => Promise<void>;
  guardarOrden: (orden: Orden) => void;
  eliminarOrden: (id: string) => void;
  cambiarEstadoOrden: (id: string, estado: EstadoOrden) => void;
  guardarTarifas: (tarifas: Tarifas) => void;
  guardarPerfil: (id: string, cambios: Partial<UserProfile>) => void;
  crearUsuario: (perfil: UserProfile) => void;
  alternarUsuario: (id: string) => void;
  registrarCuenta: (perfil: UserProfile) => void;
  cambiarPassword: (identificador: string, nuevoHash: string) => string | null;
  buscarUsuario: (identificador: string) => UserProfile | undefined;
  registrarLog: (evento: string, detalle: string, usuario?: string) => void;
}

export const AppContext = createContext<AppContextValue | null>(null);

export const useApp = (): AppContextValue => {
  const contexto = useContext(AppContext);
  if (!contexto) throw new Error('useApp debe usarse dentro de AppProvider');
  return contexto;
};
