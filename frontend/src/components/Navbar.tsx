import React from 'react';
import { Menu, LogOut, Shield, Wifi, DollarSign, UserCheck } from 'lucide-react';

interface NavbarProps {
  user: any;
  onLogout: () => void;
  onToggleMobileMenu: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  onLogout,
  onToggleMobileMenu,
}) => {
  return (
    <header className="sticky top-0 z-30 w-full bg-[#0b1320]/90 backdrop-blur-md border-b border-slate-800 px-4 sm:px-6 py-2.5 flex items-center justify-between">
      {/* Lado Izquierdo: Menú Móvil y Logo */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleMobileMenu}
          className="lg:hidden p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg"
          aria-label="Abrir Menú"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-[#326080] to-[#f58a3a] flex items-center justify-center shadow-md">
            <Wifi className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-black text-lg tracking-tight text-white">
                CODE<span className="text-[#f58a3a]">NET</span>
              </span>
              <span className="hidden sm:inline-block text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-sky-950/80 text-sky-400 border border-sky-800/60">
                FTTH Entel
              </span>
            </div>
            <p className="text-[10px] text-slate-400 hidden sm:block">
              JH7 SRL LPZ • Contratista de Telecomunicaciones
            </p>
          </div>
        </div>
      </div>

      {/* Lado Derecho: Tasa de Cambio, Perfil y Logout */}
      <div className="flex items-center gap-2 sm:gap-4">
        {/* Píldora de Cotización Oficial (según documento: 1$ = 12 Bs) */}
        <div className="hidden md:flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs">
          <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
          <span className="text-slate-400 text-[11px]">Tipo de cambio:</span>
          <span className="font-bold text-emerald-400 text-[11px]">1 USD = 12 Bs</span>
        </div>

        {/* Perfil del Usuario Autenticado */}
        <div className="flex items-center gap-2.5 bg-slate-900/80 border border-slate-800 py-1 px-2.5 rounded-full">
          <div className="w-7 h-7 rounded-full bg-[#326080] flex items-center justify-center text-white text-xs font-bold shadow-inner">
            {user?.nombre?.charAt(0) || 'U'}
          </div>
          <div className="hidden sm:block text-left pr-1">
            <p className="text-xs font-semibold text-white leading-tight">
              {user?.nombre} {user?.apellidoPaterno}
            </p>
            <p className="text-[10px] text-orange-400 font-medium leading-none mt-0.5">
              {user?.role === 'ADMIN'
                ? 'Administrador'
                : user?.role === 'SUPERVISOR'
                ? 'Supervisor Entel'
                : 'Técnico Instalador'}
            </p>
          </div>
        </div>

        {/* Botón Salir */}
        <button
          type="button"
          onClick={onLogout}
          className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-950/30 rounded-lg transition-colors"
          title="Cerrar Sesión"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
