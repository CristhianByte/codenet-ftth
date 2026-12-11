import React from 'react';
import {
  LayoutDashboard,
  ClipboardList,
  Wrench,
  FileText,
  BarChart3,
  DollarSign,
  ShieldCheck,
  Users,
  X,
  ChevronRight,
} from 'lucide-react';
import { useApp } from '../context/appContext';
import { Logo } from './Logo';

export type NavigationTab =
  | 'dashboard'
  | 'work-orders'
  | 'materials'
  | 'reports'
  | 'stats'
  | 'tariffs'
  | 'logs'
  | 'users';

interface SidebarProps {
  currentTab: NavigationTab;
  onSelectTab: (tab: NavigationTab) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onSelectTab,
  mobileOpen,
  onCloseMobile,
}) => {
  const { esAdmin, tarifas } = useApp();

  const menuItems: { id: NavigationTab; label: string; icon: React.ReactNode; badge?: string }[] = [
    { id: 'dashboard', label: 'Dashboard Principal', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'work-orders', label: 'Órdenes de Trabajo (OT)', icon: <ClipboardList className="w-4 h-4" />, badge: 'OT' },
    { id: 'materials', label: 'Materiales y Planilla', icon: <Wrench className="w-4 h-4" /> },
    { id: 'reports', label: 'Reporte PDF y Liquidación', icon: <FileText className="w-4 h-4" />, badge: 'PDF' },
    { id: 'stats', label: 'Gráficos Estadísticos', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'tariffs', label: 'Tarifario y Precios', icon: <DollarSign className="w-4 h-4" />, badge: 'Bs' },
    ...(esAdmin
      ? [
          { id: 'logs' as NavigationTab, label: 'Logs de Auditoría', icon: <ShieldCheck className="w-4 h-4" /> },
          { id: 'users' as NavigationTab, label: 'Gestión de Usuarios', icon: <Users className="w-4 h-4" /> },
        ]
      : []),
  ];

  const contenido = (
    <div className="flex flex-col h-full w-64 p-3 gd-app">
      <div className="flex items-center gap-2.5 px-1 pt-1 pb-3 mb-1 border-b border-white/10">
        <Logo variante="icon" />
        <div>
          <p className="gd-titulo text-sm leading-none">
            CODE<span className="gd-acento">NET</span>
          </p>
          <p className="gd-etiqueta text-[9px] mt-1">FTTH System</p>
        </div>
      </div>
      <div className="flex items-center justify-between pb-3 mb-2 border-b border-white/10 lg:hidden">
        <span className="gd-etiqueta">Menú de navegación</span>
        <button type="button" onClick={onCloseMobile} className="gd-btn gd-btn-icon" aria-label="Cerrar menú">
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto gd-scroll">
        <div className="gd-etiqueta px-3 py-2">Módulos del sistema</div>
        {menuItems.map((item) => {
          const activo = currentTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectTab(item.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all border ${
                activo
                  ? 'border-sky-400/30 bg-sky-400/15 gd-texto shadow-lg shadow-sky-950/20'
                  : 'border-transparent gd-suave hover:bg-white/5 hover:gd-texto'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <span className={activo ? 'gd-acento' : ''}>{item.icon}</span>
                {item.label}
              </span>
              <span className="flex items-center gap-1.5">
                {item.badge && <span className="gd-chip text-[9px]">{item.badge}</span>}
                {activo && <ChevronRight className="w-3.5 h-3.5 gd-acento" />}
              </span>
            </button>
          );
        })}
      </nav>

      <div className="mt-auto p-3 rounded-xl border border-white/10 bg-black/10 text-[11px]">
        <p className="gd-texto font-bold mb-1 flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-sky-400" /> Tarifario (Bs)
        </p>
        <div className="space-y-0.5 gd-suave">
          <div className="flex justify-between"><span>Instalación:</span><b className="gd-texto">{tarifas.instalacionNuevaBs} Bs</b></div>
          <div className="flex justify-between"><span>+ STB:</span><b className="gd-texto">+{tarifas.stbAdicionalBs} Bs</b></div>
          <div className="flex justify-between"><span>Solo STB:</span><b className="gd-texto">{tarifas.adicionStbBs} Bs</b></div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block h-[calc(100vh-64px)] sticky top-16 border-r border-white/10 bg-black/10 no-print">
        {contenido}
      </aside>
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex no-print">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={onCloseMobile} />
          <div className="relative z-10">{contenido}</div>
        </div>
      )}
    </>
  );
};
