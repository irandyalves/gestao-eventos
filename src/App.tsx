import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { FlightTrackerView } from './components/FlightTrackerView';
import { ConvoyMapView } from './components/ConvoyMapView';
import { MinuteriaView } from './components/MinuteriaView';
import { PedagogicoView } from './components/PedagogicoView';
import { ContatosView } from './components/ContatosView';
import { ChecklistView } from './components/ChecklistView';
import { CerimonialView } from './components/CerimonialView';
import { PulpitoView } from './components/cerimonial/PulpitoView';
import { LoginView } from './components/auth/LoginView';
import { GerenciadorUsuariosModal } from './components/auth/GerenciadorUsuariosModal';
import { authService } from './services/authService';
import { UsuarioLogado } from './types/auth';
import {
  Plane,
  Compass,
  Clock,
  Presentation,
  Shield,
  PackageCheck,
  Calendar,
  CheckCircle,
  Mic,
  LogOut
} from 'lucide-react';
import { FaseEvento } from './types';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<
    'cerimonial' | 'radar' | 'comboio' | 'minuteria' | 'pedagogico' | 'contatos' | 'checklist'
  >('cerimonial');
  const [onlineStatus, setOnlineStatus] = useState<boolean>(true);
  const [faseAtual, setFaseAtual] = useState<FaseEvento>('execucao');
  const [isStandalonePulpito, setIsStandalonePulpito] = useState<boolean>(false);
  
  // Estado de Autenticação e Gestão de Usuários
  const [usuarioLogado, setUsuarioLogado] = useState<UsuarioLogado | null>(null);
  const [authCarregando, setAuthCarregando] = useState<boolean>(true);
  const [modalUsuariosAberto, setModalUsuariosAberto] = useState<boolean>(false);

  useEffect(() => {
    // Monitora autenticação
    const unsubscribeAuth = authService.subscribeAuthState((user) => {
      setUsuarioLogado(user);
      setAuthCarregando(false);
    });

    // Checa se foi aberto em modo Púlpito Direto via Query Param (?view=pulpito) ou Hash (#pulpito)
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.get('view') === 'pulpito' || window.location.hash === '#pulpito') {
        setIsStandalonePulpito(true);
      }
    }

    return () => unsubscribeAuth();
  }, []);

  const handleLogout = async () => {
    if (confirm('Deseja realmente sair da sua conta Google?')) {
      await authService.fazerLogout();
      setUsuarioLogado(null);
    }
  };

  // Se estiver carregando verificação de sessão
  if (authCarregando) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-slate-400">
        <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-xs">Validando credenciais do SIGEC...</p>
      </div>
    );
  }

  // Se não estiver logado com Google autorizado, exibe Tela de Login
  if (!usuarioLogado) {
    return (
      <LoginView
        onLoginSuccess={() => {
          const user = authService.carregarSessaoLocal();
          if (user) setUsuarioLogado(user);
        }}
      />
    );
  }

  // Se o usuário logado tiver perfil exclusivo de 'pulpito', direciona para a tela do púlpito
  if (usuarioLogado.role === 'pulpito' || isStandalonePulpito) {
    return (
      <div className="relative">
        {/* Barra superior discreta para o púlpito com opção de sair */}
        <div className="bg-slate-950/90 border-b border-slate-900 px-4 py-1.5 flex items-center justify-between text-xs text-slate-400 z-50">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Tablet Púlpito • Conectado como <strong>{usuarioLogado.displayName}</strong></span>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1 text-[11px] hover:text-red-400 transition-colors"
          >
            <LogOut className="w-3 h-3" /> Sair
          </button>
        </div>
        <PulpitoView
          isStandalonePopup={true}
          onSwitchToAssistentes={() => {
            if (usuarioLogado.role === 'pulpito') {
              alert('Seu perfil de acesso está restrito exclusivamente ao Modo Púlpito.');
              return;
            }
            setIsStandalonePulpito(false);
            const url = new URL(window.location.href);
            url.searchParams.delete('view');
            window.history.replaceState({}, '', url.pathname);
          }}
        />
      </div>
    );
  }

  const navItems = [
    { id: 'cerimonial', label: 'Cerimonial & Púlpito', icon: Mic, count: 'LIVE' },
    { id: 'radar', label: 'Radar de Voos VIP', icon: Plane, count: '3' },
    { id: 'comboio', label: 'Traçador de Comboios', icon: Compass, count: '7 VTR' },
    { id: 'minuteria', label: 'Ordem do Dia / Minuteria', icon: Clock, count: '7' },
    { id: 'pedagogico', label: 'Palestrantes & Mídias', icon: Presentation, count: '3' },
    { id: 'contatos', label: 'Dossiê Militar & Hotéis', icon: Shield, count: '6' },
    { id: 'checklist', label: 'Checklist Almoxarifado', icon: PackageCheck, count: '6' }
  ] as const;

  const fasesInfo = [
    { id: 'planejamento', label: '1. Planejamento' },
    { id: 'rec_tecnico', label: '2. Reconhecimento Técnico' },
    { id: 'visita_tecnica', label: '3. Visita de Validação' },
    { id: 'execucao', label: '4. Execução do Evento' }
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans pb-16 md:pb-0">
      {/* Header com Status 3G, Perfil Google e Gerenciador de Usuários */}
      <Header
        onlineStatus={onlineStatus}
        onSimulateToggleOffline={() => setOnlineStatus(!onlineStatus)}
        activeTab={activeTab}
        usuario={usuarioLogado}
        onOpenGerenciadorUsuarios={() => setModalUsuariosAberto(true)}
        onLogout={handleLogout}
      />

      {/* Modal de Gestão de Usuários (Apenas Administrador) */}
      {usuarioLogado.isAdmin && (
        <GerenciadorUsuariosModal
          isOpen={modalUsuariosAberto}
          onClose={() => setModalUsuariosAberto(false)}
          usuarioAtual={usuarioLogado}
        />
      )}

      {/* Faixa Institucional do Evento Ativo */}
      <div className="bg-slate-900/60 border-b border-slate-800/80 px-4 py-3">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-bold text-white">
                  I Congresso Nacional de Gestão e Inovação
                </h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  Ao Vivo • Auditório Principal
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Abertura Oficial • Púlpito & 4 Tablets de Apoio em Sincronização Realtime (&lt; 1s)
              </p>
            </div>
          </div>

          {/* Stepper das Fases do Evento */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            {fasesInfo.map((fase) => (
              <button
                key={fase.id}
                onClick={() => setFaseAtual(fase.id as FaseEvento)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                  faseAtual === fase.id
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/20'
                    : 'bg-slate-950/80 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                {faseAtual === fase.id && <CheckCircle className="w-3.5 h-3.5 text-slate-950" />}
                <span>{fase.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Conteúdo Principal com Barra de Abas */}
      <div className="max-w-7xl mx-auto w-full px-4 py-6 flex-1 flex flex-col">
        {/* Navegação Desktop por Abas */}
        <div className="hidden md:flex items-center gap-2 bg-slate-900/90 p-1.5 rounded-2xl border border-slate-800 mb-6 shadow-xl overflow-x-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 shadow-lg shadow-amber-500/20 scale-[1.02]'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-slate-950' : 'text-slate-400'}`} />
                <span>{item.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                    isActive ? 'bg-slate-950/20 text-slate-950' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {item.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* View Ativa */}
        <div className="flex-1">
          {activeTab === 'cerimonial' && <CerimonialView />}
          {activeTab === 'radar' && <FlightTrackerView />}
          {activeTab === 'comboio' && <ConvoyMapView />}
          {activeTab === 'minuteria' && <MinuteriaView />}
          {activeTab === 'pedagogico' && <PedagogicoView />}
          {activeTab === 'contatos' && <ContatosView />}
          {activeTab === 'checklist' && <ChecklistView />}
        </div>
      </div>

      {/* Barra de Navegação Inferior para Dispositivos Mobile (PWA Mobile First) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur-lg border-t border-slate-800 z-50 px-2 py-2 flex items-center justify-around shadow-2xl overflow-x-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-1 p-1.5 rounded-lg transition-all min-w-[50px] ${
                isActive ? 'text-amber-400 scale-105' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-semibold tracking-tight">
                {item.id === 'cerimonial' ? 'Cerimonial' : item.label.split(' ')[0]}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
