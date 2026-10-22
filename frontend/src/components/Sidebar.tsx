import React from 'react';
import {
  LayoutDashboard,
  ClipboardList,
  Sparkles,
  Package,
  Wrench,
  FileText,
  BarChart3,
  ShieldCheck,
  Users,
  Send,
  X,
  ChevronRight,
} from 'lucide-react';

export type NavigationTab =
  | 'dashboard'
  | 'work-orders'
  | 'ai-scanner'
  | 'devices'
  | 'materials'
  | 'reports'
  | 'stats'
  | 'logs'
  | 'users'
  | 'telegram';

interface SidebarProps {
  currentTab: NavigationTab;
  onSelectTab: (tab: NavigationTab) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  userRole?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onSelectTab,
  mobileOpen,
  onCloseMobile,
  userRole,
}) => {
  const menuItems: { id: NavigationTab; label: string; icon: React.ReactNode; badge?: string }[] = [
    { id: 'dashboard', label: 'Dashboard Principal', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'work-orders', label: 'Órdenes de Trabajo (MOA)', icon: <ClipboardList className="w-4 h-4" />, badge: 'OT' },
    { id: 'ai-scanner', label: 'Escáner IA de PDF', icon: <Sparkles className="w-4 h-4 text-orange-400" />, badge: 'IA' },
    { id: 'devices', label: 'Almacén OYM (Equipos)', icon: <Package className="w-4 h-4" /> },
    { id: 'materials', label: 'Materiales y Planilla', icon: <Wrench className="w-4 h-4" /> },
    { id: 'reports', label: 'Reporte PDF y Liquidación', icon: <FileText className="w-4 h-4 text-sky-400" />, badge: 'PDF' },
    { id: 'stats', label: 'Gráficos Estadísticos', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'logs', label: 'Logs de Auditoría', icon: <ShieldCheck className="w-4 h-4" /> },
    ...(userRole === 'ADMIN' || userRole === 'SUPERVISOR'
      ? [{ id: 'users' as NavigationTab, label: 'Gestión de Usuarios', icon: <Users className="w-4 h-4" /> }]
      : []),
    { id: 'telegram', label: 'Telegram & Despliegue', icon: <Send className="w-4 h-4 text-cyan-400" /> },
  ];

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0d1626] border-r border-slate-800 w-64 p-3 select-none">
      {/* Cabecera Móvil */}
      <div className="flex items-center justify-between pb-3 mb-2 border-b border-slate-800 lg:hidden">
        <span className="text-xs font-bold text-white uppercase tracking-wider">Menú de Navegación</span>
        <button
          type="button"
          onClick={onCloseMobile}
          className="p-1.5 text-slate-400 hover:text-white rounded-lg"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Lista de Enlaces */}
      <nav className="flex-1 space-y-1 overflow-y-auto">
        <div className="text-[10px] uppercase font-bold text-slate-300 px-3 py-1.5 tracking-wider">
          Módulos del Sistema
        </div>

        {menuItems.map((item) => {
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectTab(item.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                isActive
                  ? 'bg-gradient-to-r from-[#326080] to-[#20435b] text-white shadow-md shadow-sky-950/50'
                  : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className={isActive ? 'text-[#ffb066]' : 'text-slate-400'}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </div>

              <div className="flex items-center gap-1.5">
                {item.badge && (
                  <span
                    className={`text-[9px] font-black px-1.5 py-0.5 rounded uppercase tracking-wider ${
                      item.badge === 'IA'
                        ? 'bg-orange-950 text-orange-400 border border-orange-700/50'
                        : item.badge === 'PDF'
                        ? 'bg-sky-950 text-sky-400 border border-sky-700/50'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
                {isActive && <ChevronRight className="w-3.5 h-3.5 text-sky-300" />}
              </div>
            </button>
          );
        })}
      </nav>

      {/* Tarjeta de Información de Tarifas Oficiales */}
      <div className="mt-auto p-3 rounded-xl bg-slate-900/90 border border-slate-800/80 text-[11px]">
        <p className="font-bold text-slate-200 mb-1 flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
          Tarifario Contratista (Bs)
        </p>
        <div className="space-y-0.5 text-slate-400 text-[10px]">
          <div className="flex justify-between">
            <span>Nueva Instalación:</span>
            <span className="font-bold text-white">160 Bs ($13.33)</span>
          </div>
          <div className="flex justify-between">
            <span>Instalación + STB:</span>
            <span className="font-bold text-white">180 Bs ($15.00)</span>
          </div>
          <div className="flex justify-between">
            <span>Solo Adición STB:</span>
            <span className="font-bold text-white">60 Bs ($5.00)</span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Sidebar Escritorio Fijo */}
      <aside className="hidden lg:block h-[calc(100vh-53px)] sticky top-[53px]">
        {sidebarContent}
      </aside>

      {/* Sidebar Móvil Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={onCloseMobile}
          ></div>
          <div className="relative z-10">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};
