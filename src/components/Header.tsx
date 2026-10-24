import React from 'react';
import { Shield, Plane, Radio, Wifi, WifiOff, Bell, User } from 'lucide-react';

interface HeaderProps {
  onlineStatus: boolean;
  onSimulateToggleOffline: () => void;
  activeTab: string;
}

export const Header: React.FC<HeaderProps> = ({ onlineStatus, onSimulateToggleOffline }) => {
  return (
    <header className="bg-slate-900/90 backdrop-blur-md border-b border-slate-800 sticky top-0 z-40 px-4 py-3 flex items-center justify-between shadow-lg">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center shadow-lg shadow-amber-500/20 text-slate-950 font-black text-xl">
          <Shield className="w-6 h-6 text-slate-950" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-bold text-white tracking-wide">SIGEC</h1>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30">
              Alta Cúpula
            </span>
          </div>
          <p className="text-xs text-slate-400 hidden sm:block">
            Gestão de Eventos, Logística Militar & Cerimonial
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        {/* Indicador de Status Offline/Online (Resiliência 3G) */}
        <button
          onClick={onSimulateToggleOffline}
          title="Clique para testar a tolerância a sinal fraco / offline"
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
            onlineStatus
              ? 'bg-emerald-950/40 text-emerald-400 border-emerald-500/30 hover:bg-emerald-900/40'
              : 'bg-amber-950/40 text-amber-400 border-amber-500/30 animate-pulse'
          }`}
        >
          {onlineStatus ? (
            <>
              <Wifi className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden md:inline">Online (Nuvem Ativa)</span>
            </>
          ) : (
            <>
              <WifiOff className="w-3.5 h-3.5 text-amber-400" />
              <span>Modo 3G / Offline Ativo</span>
            </>
          )}
        </button>

        {/* Notificação de Chegada de Voos */}
        <div className="relative p-2 rounded-lg bg-slate-800 text-slate-300 hover:text-white transition-colors cursor-pointer border border-slate-700/60">
          <Bell className="w-4 h-4" />
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-amber-500 rounded-full animate-ping"></span>
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-amber-500 rounded-full"></span>
        </div>

        {/* Perfil Google */}
        <div className="flex items-center gap-2.5 pl-2 border-l border-slate-800">
          <div className="w-8 h-8 rounded-full bg-blue-600/30 border border-blue-500/40 flex items-center justify-center text-blue-300 font-semibold text-xs">
            <User className="w-4 h-4" />
          </div>
          <div className="hidden lg:block text-left">
            <div className="text-xs font-semibold text-slate-200">Coord. Institucional</div>
            <div className="text-[10px] text-slate-400">Google Workspace</div>
          </div>
        </div>
      </div>
    </header>
  );
};
