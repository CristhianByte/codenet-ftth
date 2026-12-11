import React, { useState } from 'react';
import { Menu, LogOut, Sun, Moon, UserRound } from 'lucide-react';
import { useApp } from '../context/appContext';
import { ProfileModal } from './ProfileModal';
import { Avatar } from './ui';
import { Logo } from './Logo';

interface NavbarProps {
  onToggleMobileMenu: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleMobileMenu }) => {
  const { currentUser, tema, alternarTema, logout } = useApp();
  const [perfilAbierto, setPerfilAbierto] = useState(false);

  return (
    <>
      <header className="glass-header sticky top-0 z-30 w-full px-4 sm:px-6 py-2.5 flex items-center justify-between no-print">
        <div className="flex items-center gap-3">
          <button type="button" onClick={onToggleMobileMenu} className="gd-btn gd-btn-icon lg:hidden" aria-label="Abrir menú">
            <Menu className="w-4 h-4" />
          </button>
          <Logo variante="icon" />
          <div>
            <div className="flex items-center gap-1.5">
              <span className="gd-titulo text-lg leading-none">
                CODE<span className="gd-acento">NET</span>
              </span>
              <span className="gd-chip hidden sm:inline-flex text-[9px]">FTTH System</span>
            </div>
            <p className="gd-suave text-[10px] hidden sm:block">Gestión de redes y liquidaciones</p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={alternarTema}
            className="gd-btn gd-btn-icon"
            title={tema === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            aria-label="Cambiar tema"
          >
            {tema === 'dark' ? <Sun className="w-4 h-4 gd-dorado" /> : <Moon className="w-4 h-4 gd-acento" />}
          </button>

          <button
            type="button"
            onClick={() => setPerfilAbierto(true)}
            className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 py-1 px-2.5 hover:border-sky-400/40 transition"
            title="Mi perfil"
          >
            {currentUser && <Avatar perfil={currentUser} className="w-7 h-7" />}
            <div className="hidden sm:block text-left">
              <p className="gd-texto text-xs font-bold leading-tight">
                {currentUser?.nombre} {currentUser?.apellidoPaterno}
              </p>
              <p className="gd-acento text-[10px] font-semibold leading-none mt-0.5">
                {currentUser?.role === 'admin' ? 'Administrador' : 'Técnico'}
              </p>
            </div>
            <UserRound className="w-3.5 h-3.5 gd-suave sm:hidden" />
          </button>

          <button type="button" onClick={() => void logout()} className="gd-btn gd-btn-icon gd-btn-danger" title="Cerrar sesión" aria-label="Cerrar sesión">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {perfilAbierto && <ProfileModal onClose={() => setPerfilAbierto(false)} />}
    </>
  );
};
