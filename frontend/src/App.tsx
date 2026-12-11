import React, { useState } from 'react';
import { AuthScreen } from './components/AuthScreen';
import { Navbar } from './components/Navbar';
import { Sidebar, type NavigationTab } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { WorkOrdersView } from './components/WorkOrdersView';
import { MaterialsView } from './components/MaterialsView';
import { ReportsView } from './components/ReportsView';
import { StatsView } from './components/StatsView';
import { TariffsView } from './components/TariffsView';
import { AuditLogsView } from './components/AuditLogsView';
import { UsersView } from './components/UsersView';
import { AppProvider } from './context/AppProvider';
import { useApp } from './context/appContext';

const Aplicacion: React.FC = () => {
  const { currentUser, esAdmin } = useApp();
  const [currentTab, setCurrentTab] = useState<NavigationTab>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (!currentUser) return <AuthScreen />;

  // Un técnico nunca puede acceder a las vistas exclusivas del administrador.
  const tabSeguro: NavigationTab =
    !esAdmin && (currentTab === 'logs' || currentTab === 'users') ? 'dashboard' : currentTab;

  return (
    <div className="gd-app min-h-screen flex flex-col selection:bg-sky-400/30">
      <div className="orb-glow orb-blue" />
      <div className="orb-glow orb-sky" />

      <Navbar onToggleMobileMenu={() => setMobileMenuOpen((abierto) => !abierto)} />

      <div className="flex-1 flex overflow-hidden">
        <Sidebar
          currentTab={tabSeguro}
          onSelectTab={setCurrentTab}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full relative z-10">
          {tabSeguro === 'dashboard' && <DashboardView onNavigate={setCurrentTab} />}
          {tabSeguro === 'work-orders' && <WorkOrdersView />}
          {tabSeguro === 'materials' && <MaterialsView />}
          {tabSeguro === 'reports' && <ReportsView />}
          {tabSeguro === 'stats' && <StatsView />}
          {tabSeguro === 'tariffs' && <TariffsView />}
          {tabSeguro === 'logs' && esAdmin && <AuditLogsView />}
          {tabSeguro === 'users' && esAdmin && <UsersView />}
        </main>
      </div>
    </div>
  );
};

export default function App(): React.JSX.Element {
  return (
    <AppProvider>
      <Aplicacion />
    </AppProvider>
  );
}
