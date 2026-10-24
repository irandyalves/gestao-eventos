import React, { useState } from 'react';
import { MapPin, Navigation, Shield, Printer, Plus, AlertOctagon, Car, Activity, Compass, Layers, Check } from 'lucide-react';
import { PontoTatico, RotaComboio, TipoPontoTatico } from '../types';

export const ConvoyMapView: React.FC = () => {
  const [pontos, setPontos] = useState<PontoTatico[]>([
    {
      id: 'p-1',
      nome: 'Hotel Palace Curitiba (Ponto de Partida)',
      tipo: 'hotel',
      lat: -25.4284,
      lng: -49.2733,
      detalhes: 'Ponto de concentração de ministros e saída das viaturas.'
    },
    {
      id: 'p-2',
      nome: 'Batedores PM - Cruzamento Av. Cândido de Abreu',
      tipo: 'batedor',
      lat: -25.4190,
      lng: -49.2680,
      detalhes: '4 motocicletas PM - Interdição de sinal por 90 segundos.'
    },
    {
      id: 'p-3',
      nome: 'Hospital Cruz Vermelha (Referência Médica)',
      tipo: 'hospital',
      lat: -25.4350,
      lng: -49.2800,
      detalhes: 'UTI móvel de retaguarda acionada com leito reservado.'
    },
    {
      id: 'p-4',
      nome: 'Centro de Convenções / Plenária Principal',
      tipo: 'plenaria',
      lat: -25.4120,
      lng: -49.2620,
      detalhes: 'Doca de desembarque coberta com segurança aproximada.'
    }
  ]);

  const [modoDesenho, setModoDesenho] = useState<'nenhum' | 'adicionar_ponto' | 'tracar_rota'>('nenhum');
  const [tipoPontoSelecionado, setTipoPontoSelecionado] = useState<TipoPontoTatico>('batedor');
  const [rotaAtiva, setRotaAtiva] = useState<'principal' | 'escape'>('principal');

  const viaturasComboio = [
    { posicao: 'Vanguarda 01', tipo: 'Batedor Motocicleta PM', placa: 'PM-8012', motorista: 'Cb. Rocha' },
    { posicao: 'Vanguarda 02', tipo: 'Viatura Ostensiva PM', placa: 'PM-4520', motorista: 'Sgt. Farias' },
    { posicao: 'VIP 01 (Líder)', tipo: 'Sedan Blindado Preto', placa: 'BRA-2026', passageiro: 'Min. Luís Roberto Barros' },
    { posicao: 'VIP 02', tipo: 'Sedan Blindado Preto', placa: 'MAR-001', passageiro: 'Alm. Marcos Silva' },
    { posicao: 'Comitiva', tipo: 'Van Executiva Master', placa: 'EXC-9988', passageiro: 'Assessores & Oficiais de Apoio' },
    { posicao: 'Resgate', tipo: 'UTI Móvel / Bombeiros', placa: 'CBM-193', medico: 'Dr. Thiago / Sgt. Lima' },
    { posicao: 'Retaguarda', tipo: 'Viatura Tática Fechamento', placa: 'PM-4521', motorista: 'Sd. Mendes' }
  ];

  const handlePrint = () => {
    window.print();
  };

  const getPontoIcon = (tipo: TipoPontoTatico) => {
    switch (tipo) {
      case 'batedor':
        return <Navigation className="w-4 h-4 text-sky-400" />;
      case 'hospital':
        return <Activity className="w-4 h-4 text-rose-400" />;
      case 'hotel':
        return <MapPin className="w-4 h-4 text-amber-400" />;
      case 'plenaria':
        return <Shield className="w-4 h-4 text-emerald-400" />;
      default:
        return <AlertOctagon className="w-4 h-4 text-orange-400" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Cabeçalho do Módulo de Comboios */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-amber-950/20 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider">
            <Compass className="w-4 h-4" /> Inteligência de Segurança & Escolta
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white mt-1">
            Traçador Tático de Comboios & Pontos de Bloqueio
          </h2>
          <p className="text-sm text-slate-300 mt-1 max-w-2xl">
            Planejamento de rotas com batedores da Polícia Militar, pontos de escape e itinerário seguro para autoridades.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-xs font-semibold text-slate-200 transition-all shadow-md active:scale-95"
            title="Imprimir Ficha de Comboio para motoristas e batedores"
          >
            <Printer className="w-4 h-4 text-amber-400" />
            <span>Imprimir Ficha Tática</span>
          </button>
        </div>
      </div>

      {/* Barra de Ferramentas do Mapa ("Mão Braba" Digital) */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider pl-1">Camada de Traçado:</span>
          <button
            onClick={() => setRotaAtiva('principal')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
              rotaAtiva === 'principal'
                ? 'bg-blue-600 text-white border-blue-400 shadow-md shadow-blue-500/20'
                : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'
            }`}
          >
            <div className="w-2.5 h-2.5 rounded-full bg-blue-300"></div>
            Rota Principal (Oficial)
          </button>
          <button
            onClick={() => setRotaAtiva('escape')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
              rotaAtiva === 'escape'
                ? 'bg-rose-600 text-white border-rose-400 shadow-md shadow-rose-500/20'
                : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'
            }`}
          >
            <div className="w-2.5 h-2.5 rounded-full bg-rose-300"></div>
            Rota de Fuga / Hospital
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setModoDesenho(modoDesenho === 'adicionar_ponto' ? 'nenhum' : 'adicionar_ponto')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
              modoDesenho === 'adicionar_ponto'
                ? 'bg-amber-500 text-slate-950 border-amber-400'
                : 'bg-slate-800 text-amber-400 border-amber-500/30 hover:bg-slate-700'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            {modoDesenho === 'adicionar_ponto' ? 'Clique no Mapa para Fixar' : 'Inserir Marcador Tático'}
          </button>
        </div>
      </div>

      {/* Grid Principal: Mapa Visual + Painel de Composição do Comboio */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Painel do Mapa Interativo */}
        <div className="lg:col-span-2 space-y-4">
          <div className="relative bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl h-[460px] flex flex-col justify-between p-4 group">
            {/* Visualização de Mapa Estilizado com Camada Tática */}
            <div className="absolute inset-0 bg-slate-950 opacity-90">
              {/* Grid tático simulado */}
              <div className="w-full h-full bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:24px_24px] opacity-40"></div>
              
              {/* Traçado Vetorial da Rota Principal */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none">
                {/* Linha da Rota Principal com Efeito Neon */}
                <path
                  d="M 100 350 Q 220 280 340 240 T 520 180 T 680 120"
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="6"
                  strokeLinecap="round"
                  className="filter drop-shadow-[0_0_8px_rgba(56,189,248,0.8)]"
                />
                <path
                  d="M 100 350 Q 220 280 340 240 T 520 180 T 680 120"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="2"
                  strokeDasharray="8 8"
                  strokeLinecap="round"
                />

                {/* Rota de Fuga Alternativa */}
                <path
                  d="M 340 240 Q 380 320 480 360 T 620 380"
                  fill="none"
                  stroke="#f43f5e"
                  strokeWidth="4"
                  strokeDasharray="6 6"
                  strokeLinecap="round"
                  className="filter drop-shadow-[0_0_6px_rgba(244,63,94,0.6)]"
                />
              </svg>
            </div>

            {/* Marcadores sobre o mapa */}
            <div className="relative z-10 flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase bg-slate-900/90 text-amber-400 px-3 py-1 rounded-full border border-slate-700 shadow-md">
                MODO TÁTICO: CURITIBA / CENTRO CÍVICO
              </span>
              <div className="flex items-center gap-2 bg-slate-900/90 px-3 py-1 rounded-full border border-slate-700 text-xs text-slate-300">
                <Layers className="w-3.5 h-3.5 text-blue-400" />
                <span>Extensão: 8.4 km | Tempo: 14 min</span>
              </div>
            </div>

            {/* Marcadores Interativos Dispersos */}
            <div className="relative z-10 flex-1 my-auto flex items-center justify-around px-8">
              {/* Hotel */}
              <div className="flex flex-col items-center group cursor-pointer">
                <div className="w-10 h-10 rounded-full bg-amber-500/20 border-2 border-amber-400 flex items-center justify-center text-amber-400 shadow-lg shadow-amber-500/30 group-hover:scale-110 transition-transform">
                  <MapPin className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-bold bg-slate-900/90 text-white px-2 py-0.5 rounded mt-1 border border-slate-700 shadow">
                  Hotel Palace (Saída)
                </span>
              </div>

              {/* Batedor */}
              <div className="flex flex-col items-center group cursor-pointer">
                <div className="w-9 h-9 rounded-full bg-sky-500/20 border-2 border-sky-400 flex items-center justify-center text-sky-400 shadow-lg shadow-sky-500/30 group-hover:scale-110 transition-transform animate-pulse">
                  <Navigation className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-bold bg-slate-900/90 text-sky-300 px-2 py-0.5 rounded mt-1 border border-slate-700 shadow">
                  Batedor PM 01
                </span>
              </div>

              {/* Hospital de Fuga */}
              <div className="flex flex-col items-center group cursor-pointer -mb-20">
                <div className="w-9 h-9 rounded-full bg-rose-500/20 border-2 border-rose-400 flex items-center justify-center text-rose-400 shadow-lg shadow-rose-500/30 group-hover:scale-110 transition-transform">
                  <Activity className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-bold bg-slate-900/90 text-rose-300 px-2 py-0.5 rounded mt-1 border border-slate-700 shadow">
                  Hospital Cruz Vermelha
                </span>
              </div>

              {/* Destino Plenária */}
              <div className="flex flex-col items-center group cursor-pointer -mt-24">
                <div className="w-10 h-10 rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center text-emerald-400 shadow-lg shadow-emerald-500/30 group-hover:scale-110 transition-transform">
                  <Shield className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-bold bg-slate-900/90 text-emerald-300 px-2 py-0.5 rounded mt-1 border border-slate-700 shadow">
                  Centro de Convenções
                </span>
              </div>
            </div>

            {/* Rodapé do Mapa */}
            <div className="relative z-10 bg-slate-900/80 backdrop-blur-md rounded-xl p-2.5 flex items-center justify-between text-xs text-slate-400 border border-slate-800">
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                Sinal de GPS do Comboio Ativo & Monitorado
              </span>
              <span className="font-mono text-slate-300">Google Maps Enterprise Ready</span>
            </div>
          </div>

          {/* Lista de Pontos Táticos Cadastrados */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
            <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-amber-400" /> Pontos Críticos do Trajeto
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {pontos.map((p) => (
                <div key={p.id} className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-slate-900 shrink-0 mt-0.5">{getPontoIcon(p.tipo)}</div>
                  <div className="min-w-0 flex-1">
                    <h4 className="text-xs font-bold text-slate-200 truncate">{p.nome}</h4>
                    <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-2">{p.detalhes}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Painel Lateral: Formação e Ordem das Viaturas do Comboio */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2 text-white font-bold text-sm">
                <Car className="w-4 h-4 text-amber-400" /> Ordem do Comboio
              </div>
              <span className="text-[11px] font-mono bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded border border-amber-500/20">
                7 Viaturas
              </span>
            </div>

            <p className="text-xs text-slate-400 mt-2 mb-4">
              Disposição obrigatória dos veículos conforme protocolo de segurança militar e de autoridades.
            </p>

            <div className="space-y-2.5">
              {viaturasComboio.map((v, i) => (
                <div
                  key={i}
                  className={`p-3 rounded-xl border text-xs flex items-center justify-between transition-all ${
                    v.posicao.includes('VIP')
                      ? 'bg-amber-950/20 border-amber-500/40 text-amber-200'
                      : 'bg-slate-950/70 border-slate-800/80 text-slate-300'
                  }`}
                >
                  <div>
                    <div className="font-bold flex items-center gap-1.5">
                      <span className="text-[10px] font-mono text-slate-400">#{i + 1}</span>
                      <span>{v.posicao}</span>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{v.tipo}</div>
                    {v.passageiro && (
                      <div className="text-[11px] text-amber-400 font-semibold mt-1">
                        Autoridade: {v.passageiro}
                      </div>
                    )}
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-mono text-[11px] bg-slate-900 px-2 py-0.5 rounded border border-slate-700 block">
                      {v.placa}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-800 text-center">
            <button
              onClick={handlePrint}
              className="w-full py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-2"
            >
              <Printer className="w-4 h-4" />
              <span>Gerar Ordem de Marcha para Escolta</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
