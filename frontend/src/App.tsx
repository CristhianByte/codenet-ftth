import { useState, useEffect } from 'react';
import { AuthScreen } from './components/AuthScreen';
import { Navbar } from './components/Navbar';
import { Sidebar, type NavigationTab } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { WorkOrdersView } from './components/WorkOrdersView';
import { AiScannerView } from './components/AiScannerView';
import { DevicesView } from './components/DevicesView';
import { MaterialsView } from './components/MaterialsView';
import { ReportsView } from './components/ReportsView';
import { StatsView } from './components/StatsView';
import { LogsView } from './components/LogsView';
import { UsersView } from './components/UsersView';
import { TelegramView } from './components/TelegramView';
import { api } from './services/api';

export default function App() {
  const [currentUser, setCurrentUser] = useState<any | null>(null);
  const [currentTab, setCurrentTab] = useState<NavigationTab>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);

  // Verificar si hay sesión activa previa
  useEffect(() => {
    const token = api.getToken();
    if (token) {
      api
        .getProfile()
        .then((profile) => {
          setCurrentUser(profile);
        })
        .catch(() => {
          api.setToken(null);
          setCurrentUser(null);
        })
        .finally(() => {
          setCheckingAuth(false);
        });
    } else {
      setCheckingAuth(false);
    }
  }, []);

  const handleLoginSuccess = (user: any) => {
    setCurrentUser(user);
    setCurrentTab('dashboard');
  };

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch {
      // Ignorar error al cerrar sesión
    } finally {
      api.setToken(null);
      setCurrentUser(null);
    }
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-[#090e17] text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-orange-400 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-xs font-semibold text-slate-400">Iniciando Sistema CodeNet FTTH...</p>
        </div>
      </div>
    );
  }

  // Si no está autenticado, mostrar pantalla de Login / Registro / CAPTCHA
  if (!currentUser) {
    return <AuthScreen onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen bg-[#090e17] text-slate-100 flex flex-col font-sans relative selection:bg-[#f58a3a] selection:text-slate-950">
      {/* Orbes de Fondo Paleta Marina */}
      <div className="orb-glow orb-blue"></div>
      <div className="orb-glow orb-orange"></div>

      {/* Barra de Navegación Superior */}
      <Navbar
        user={currentUser}
        onLogout={handleLogout}
        onToggleMobileMenu={() => setMobileMenuOpen(!mobileMenuOpen)}
      />

      <div className="flex-1 flex overflow-hidden">
        {/* Menú Lateral Responsive */}
        <Sidebar
          currentTab={currentTab}
          onSelectTab={setCurrentTab}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          userRole={currentUser.role}
        />

        {/* Contenido Principal */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full z-10">
          {currentTab === 'dashboard' && (
            <DashboardView onNavigate={setCurrentTab} user={currentUser} />
          )}
          {currentTab === 'work-orders' && <WorkOrdersView />}
          {currentTab === 'ai-scanner' && <AiScannerView />}
          {currentTab === 'devices' && <DevicesView />}
          {currentTab === 'materials' && <MaterialsView />}
          {currentTab === 'reports' && <ReportsView />}
          {currentTab === 'stats' && <StatsView />}
          {currentTab === 'logs' && <LogsView />}
          {currentTab === 'users' && <UsersView />}
          {currentTab === 'telegram' && <TelegramView />}
        </main>
      </div>
    </div>
  );
}
