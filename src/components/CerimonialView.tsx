import React, { useState } from 'react';
import { Mic, Users, ExternalLink, Sparkles, Shield, Monitor } from 'lucide-react';
import { PulpitoView } from './cerimonial/PulpitoView';
import { AssistentesView } from './cerimonial/AssistentesView';

export const CerimonialView: React.FC = () => {
  const [subView, setSubView] = useState<'assistentes' | 'pulpito'>('assistentes');

  return (
    <div className="space-y-6">
      {/* Barra de Sub-Navegação do Cerimonial */}
      <div className="bg-slate-900/90 border border-slate-800 p-2 rounded-2xl flex flex-wrap items-center justify-between gap-3 shadow-lg">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSubView('assistentes')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              subView === 'assistentes'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Painel dos 4 Assistentes (Apoio)</span>
          </button>

          <button
            onClick={() => setSubView('pulpito')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              subView === 'pulpito'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Mic className="w-4 h-4" />
            <span>Tablet do Púlpito (Modo Palco)</span>
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400">
          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 font-mono text-[11px]">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
            Sync Realtime Ativo (&lt; 1s)
          </span>
        </div>
      </div>

      {/* Conteúdo da Sub-visão */}
      <div>
        {subView === 'assistentes' ? (
          <AssistentesView onOpenPulpitoView={() => setSubView('pulpito')} />
        ) : (
          <div className="rounded-3xl overflow-hidden border border-slate-800 shadow-2xl">
            <PulpitoView onSwitchToAssistentes={() => setSubView('assistentes')} />
          </div>
        )}
      </div>
    </div>
  );
};
