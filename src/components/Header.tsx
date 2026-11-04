import React from 'react';
import { 
  Shield, 
  Wifi, 
  WifiOff, 
  Bell, 
  User, 
  Users, 
  LogOut, 
  ShieldAlert, 
  Tablet 
} from 'lucide-react';
import { UsuarioLogado } from '../types/auth';

interface HeaderProps {
  onlineStatus: boolean;
  onSimulateToggleOffline: () => void;
  activeTab: string;
  usuario: UsuarioLogado;
  onOpenGerenciadorUsuarios: () => void;
  onLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({ 
  onlineStatus, 
  onSimulateToggleOffline,
  usuario,
  onOpenGerenciadorUsuarios,
  onLogout
}) => {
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

      <div className="flex items-center gap-2 sm:gap-3">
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
              <span>Modo 3G / Offline</span>
            </>
          )}
        </button>

        {/* Botão de Gestão de Usuários (Apenas Administrador) */}
        {usuario.isAdmin && (
          <button
            onClick={onOpenGerenciadorUsuarios}
            title="Gerenciar e-mails autorizados da equipe"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30 hover:bg-amber-500/25 transition-all cursor-pointer"
          >
            <Users className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">Acessos & Usuários</span>
          </button>
        )}

        {/* Perfil da Conta Google Conectada */}
        <div className="flex items-center gap-2.5 pl-2 border-l border-slate-800">
          {usuario.photoURL ? (
            <img
              src={usuario.photoURL}
              alt={usuario.displayName}
              className="w-8 h-8 rounded-full border border-amber-500/40 object-cover"
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-blue-600/30 border border-blue-500/40 flex items-center justify-center text-blue-300 font-semibold text-xs">
              <User className="w-4 h-4" />
            </div>
          )}
          <div className="hidden lg:block text-left">
            <div className="text-xs font-semibold text-slate-200 flex items-center gap-1">
              <span>{usuario.displayName}</span>
              {usuario.isAdmin && (
                <span className="text-[10px] bg-amber-500/20 text-amber-400 border border-amber-500/30 px-1.5 rounded font-bold">
                  Admin
                </span>
              )}
            </div>
            <div className="text-[10px] text-slate-400 font-mono truncate max-w-[140px]">
              {usuario.email}
            </div>
          </div>

          {/* Botão Sair / Logout */}
          <button
            onClick={onLogout}
            title="Sair da Conta Google"
            className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
