import React, { useState } from 'react';
import { Shield, Lock, AlertTriangle, CheckCircle2, UserCheck, Sparkles, LogIn } from 'lucide-react';
import { authService } from '../../services/authService';
import { isFirebaseConfigured } from '../../services/firebase';

interface LoginViewProps {
  onLoginSuccess: () => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onLoginSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const usuariosCadastrados = authService.getUsuarios();
  const isPrimeiroAcesso = !isFirebaseConfigured && usuariosCadastrados.length === 0;

  const handleGoogleLogin = async () => {
    try {
      setLoading(true);
      setErrorMsg(null);
      await authService.loginComGoogle();
      onLoginSuccess();
    } catch (err: any) {
      console.error('Falha no login:', err);
      setErrorMsg(err.message || 'Falha ao autenticar com a Conta Google.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center px-4 relative overflow-hidden selection:bg-amber-500 selection:text-slate-950">
      {/* Luzes de fundo / estética moderna */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-10 right-10 w-80 h-80 bg-blue-600/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="w-full max-w-md z-10">
        {/* Card Principal */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl shadow-2xl p-6 sm:p-8 backdrop-blur-xl">
          {/* Brasão / Ícone */}
          <div className="flex flex-col items-center text-center mb-6">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center shadow-lg shadow-amber-500/20 text-slate-950 font-black mb-3">
              <Shield className="w-9 h-9 text-slate-950" />
            </div>
            <h1 className="text-2xl font-black text-white tracking-wide flex items-center gap-2">
              SIGEC
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                Alta Cúpula
              </span>
            </h1>
            <p className="text-xs text-slate-400 mt-1 max-w-xs">
              Sistema Integrado de Gestão de Eventos, Logística Militar & Cerimonial em Tempo Real
            </p>
          </div>

          {/* Aviso de Primeiro Acesso (Bootstrap) */}
          {isPrimeiroAcesso && (
            <div className="mb-6 p-3.5 bg-amber-500/10 border border-amber-500/30 rounded-xl flex items-start gap-3 text-amber-300 text-xs leading-relaxed">
              <Sparkles className="w-5 h-5 flex-shrink-0 text-amber-400 mt-0.5" />
              <div>
                <strong className="block text-amber-200 font-semibold mb-0.5">
                  Primeiro Acesso Detectado
                </strong>
                O primeiro e-mail Google que realizar o login será configurado automaticamente como <strong>Administrador Geral</strong> do sistema.
              </div>
            </div>
          )}

          {/* Mensagem de Erro / Acesso Negado */}
          {errorMsg && (
            <div className="mb-6 p-4 bg-red-950/50 border border-red-500/40 rounded-xl flex items-start gap-3 text-red-200 text-xs leading-relaxed animate-shake">
              <AlertTriangle className="w-5 h-5 flex-shrink-0 text-red-400 mt-0.5" />
              <div>
                <strong className="block text-red-100 font-bold mb-1">
                  Acesso Restrito
                </strong>
                {errorMsg}
                <div className="mt-2 text-[11px] text-red-300/80 border-t border-red-900/50 pt-1.5">
                  Solicite ao <strong>Administrador do Evento</strong> a liberação do seu endereço de e-mail no painel de acessos.
                </div>
              </div>
            </div>
          )}

          {/* Botão de Logon com Google */}
          <button
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 py-3.5 px-4 bg-white hover:bg-slate-100 active:scale-[0.99] text-slate-900 font-bold rounded-xl shadow-lg transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed group cursor-pointer"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-slate-900 border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
            )}
            <span className="text-sm">
              {loading ? 'Autenticando...' : 'Acessar com Conta Google'}
            </span>
          </button>

          {/* Políticas e Segurança */}
          <div className="mt-6 pt-5 border-t border-slate-800 text-center">
            <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
              <Lock className="w-3.5 h-3.5 text-amber-500" />
              <span>Acesso restrito a e-mails autorizados pelo administrador</span>
            </div>
            <div className="text-[10px] text-slate-400 mt-2">
              Autenticação segura via Google Workspace & OAuth 2.0
            </div>
          </div>
        </div>

        {/* Rodapé institucional */}
        <div className="text-center mt-6 text-xs text-slate-400">
          SIGEC • Cerimonial e Logística de Alta Cúpula
        </div>
      </div>
    </div>
  );
};
