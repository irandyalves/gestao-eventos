import React, { useState } from 'react';
import { Header } from './components/Header';
import { FlightTrackerView } from './components/FlightTrackerView';
import { ConvoyMapView } from './components/ConvoyMapView';
import { MinuteriaView } from './components/MinuteriaView';
import { PedagogicoView } from './components/PedagogicoView';
import { ContatosView } from './components/ContatosView';
import { ChecklistView } from './components/ChecklistView';
import { Plane, Compass, Clock, Presentation, Shield, PackageCheck, MapPin, Calendar, CheckCircle } from 'lucide-react';
import { FaseEvento } from './types';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'radar' | 'comboio' | 'minuteria' | 'pedagogico' | 'contatos' | 'checklist'>('radar');
  const [onlineStatus, setOnlineStatus] = useState<boolean>(true);
  const [faseAtual, setFaseAtual] = useState<FaseEvento>('rec_tecnico');

  const navItems = [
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
      {/* Header com Status 3G / Offline */}
      <Header
        onlineStatus={onlineStatus}
        onSimulateToggleOffline={() => setOnlineStatus(!onlineStatus)}
        activeTab={activeTab}
      />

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
                  XV Seminário Internacional de Altos Estudos & Defesa
                </h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
                  Curitiba - PR
                </span>
              </div>
              <p className="text-xs text-slate-400">
                12 a 15 de Novembro de 2026 • Hotel Grand Palace & Plenária Principal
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
        <div className="hidden md:flex items-center gap-2 bg-slate-900/90 p-1.5 rounded-2xl border border-slate-800 mb-6 shadow-xl">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold transition-all ${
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
          {activeTab === 'radar' && <FlightTrackerView />}
          {activeTab === 'comboio' && <ConvoyMapView />}
          {activeTab === 'minuteria' && <MinuteriaView />}
          {activeTab === 'pedagogico' && <PedagogicoView />}
          {activeTab === 'contatos' && <ContatosView />}
          {activeTab === 'checklist' && <ChecklistView />}
        </div>
      </div>

      {/* Barra de Navegação Inferior para Dispositivos Mobile (PWA Mobile First) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur-lg border-t border-slate-800 z-50 px-2 py-2 flex items-center justify-around shadow-2xl">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-1 p-1.5 rounded-lg transition-all ${
                isActive ? 'text-amber-400 scale-105' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-semibold tracking-tight">{item.label.split(' ')[0]}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
