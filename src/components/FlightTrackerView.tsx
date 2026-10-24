import React, { useState } from 'react';
import { Plane, AlertTriangle, CheckCircle2, Clock, Car, UserCheck, RefreshCw, Plus, Search, Navigation } from 'lucide-react';
import { VooRastreio, StatusVoo } from '../types';
import { DADOS_INICIAIS_VOOS, consultarStatusVoo } from '../services/flightTracker';

export const FlightTrackerView: React.FC = () => {
  const [voos, setVoos] = useState<VooRastreio[]>(DADOS_INICIAIS_VOOS);
  const [busca, setBusca] = useState('');
  const [atualizando, setAtualizando] = useState(false);
  const [novoVooModal, setNovoVooModal] = useState(false);
  const [novoVooNum, setNovoVooNum] = useState('');
  const [novoAutoridade, setNovoAutoridade] = useState('');
  const [novoCargo, setNovoCargo] = useState('');

  const atualizarRadar = async () => {
    setAtualizando(true);
    await new Promise((r) => setTimeout(r, 800));
    setAtualizando(false);
  };

  const adicionarVoo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!novoVooNum || !novoAutoridade) return;

    const info = await consultarStatusVoo(novoVooNum);
    const novo: VooRastreio = {
      id: `voo-${Date.now()}`,
      autoridadeNome: novoAutoridade,
      cargo: novoCargo || 'Autoridade Convidada',
      ciaAerea: info?.ciaAerea || 'Linha Regular',
      numeroVoo: novoVooNum.toUpperCase(),
      origem: 'BSB (Brasília)',
      destino: 'CWB (Curitiba)',
      data: '2026-11-12',
      horarioPrevisto: '17:30',
      horarioEstimado: '17:30',
      status: 'no_ar',
      terminal: 'T1',
      portao: 'A Confirmar',
      motoristaDesignado: 'Sgt. Silva (Viatura VIP)',
      oficialLigacao: 'Oficial de Recepção'
    };

    setVoos([novo, ...voos]);
    setNovoVooModal(false);
    setNovoVooNum('');
    setNovoAutoridade('');
    setNovoCargo('');
  };

  const getStatusBadge = (status: StatusVoo) => {
    switch (status) {
      case 'no_ar':
        return (
          <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-sky-500/10 text-sky-400 border border-sky-500/30">
            <Plane className="w-3.5 h-3.5 animate-pulse" /> Em Voo / No Ar
          </span>
        );
      case 'atrasado':
        return (
          <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/30">
            <AlertTriangle className="w-3.5 h-3.5" /> Atrasado (Novo ETA)
          </span>
        );
      case 'pousou':
        return (
          <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
            <CheckCircle2 className="w-3.5 h-3.5" /> Pousou / Em Desembarque
          </span>
        );
      case 'cancelado':
        return (
          <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/30">
            Cancelado
          </span>
        );
      default:
        return (
          <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-800 text-slate-400 border border-slate-700">
            <Clock className="w-3.5 h-3.5" /> Programado
          </span>
        );
    }
  };

  const voosFiltrados = voos.filter(
    (v) =>
      v.autoridadeNome.toLowerCase().includes(busca.toLowerCase()) ||
      v.numeroVoo.toLowerCase().includes(busca.toLowerCase()) ||
      v.cargo.toLowerCase().includes(busca.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Top Banner de Acompanhamento em Tempo Real */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-indigo-500/20 rounded-2xl p-5 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-indigo-400 text-xs font-bold uppercase tracking-wider">
              <Navigation className="w-4 h-4" /> Radar Integrado de Malha Aérea
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white mt-1">
              Receptivo de Autoridades & Monitoramento de Voos
            </h2>
            <p className="text-sm text-slate-300 mt-1 max-w-2xl">
              Acompanhamento de pousos em tempo real para sincronização com motoristas da escolta e oficiais de ligação no aeroporto.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={atualizarRadar}
              disabled={atualizando}
              className="flex items-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-xs font-semibold text-slate-200 transition-all shadow-md active:scale-95"
            >
              <RefreshCw className={`w-4 h-4 ${atualizando ? 'animate-spin text-amber-400' : ''}`} />
              <span>{atualizando ? 'Sincronizando Radar...' : 'Atualizar Radar'}</span>
            </button>
            <button
              onClick={() => setNovoVooModal(true)}
              className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 rounded-xl text-xs font-bold text-slate-950 transition-all shadow-lg shadow-amber-500/20 active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>Cadastrar Voo</span>
            </button>
          </div>
        </div>

        {/* Indicadores rápidos */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-5 border-t border-slate-800/80">
          <div className="bg-slate-950/50 rounded-xl p-3 border border-slate-800/80">
            <div className="text-[11px] font-medium text-slate-400">Total Monitorado</div>
            <div className="text-2xl font-black text-white mt-0.5">{voos.length}</div>
          </div>
          <div className="bg-slate-950/50 rounded-xl p-3 border border-slate-800/80">
            <div className="text-[11px] font-medium text-sky-400">Em Voo (No Ar)</div>
            <div className="text-2xl font-black text-sky-400 mt-0.5">
              {voos.filter((v) => v.status === 'no_ar').length}
            </div>
          </div>
          <div className="bg-slate-950/50 rounded-xl p-3 border border-slate-800/80">
            <div className="text-[11px] font-medium text-amber-400">Atrasos Detectados</div>
            <div className="text-2xl font-black text-amber-400 mt-0.5">
              {voos.filter((v) => v.status === 'atrasado').length}
            </div>
          </div>
          <div className="bg-slate-950/50 rounded-xl p-3 border border-slate-800/80">
            <div className="text-[11px] font-medium text-emerald-400">Já Desembarcados</div>
            <div className="text-2xl font-black text-emerald-400 mt-0.5">
              {voos.filter((v) => v.status === 'pousou').length}
            </div>
          </div>
        </div>
      </div>

      {/* Barra de Filtro */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por nome da autoridade, cargo ou número de voo (ex: G3 1542)..."
            className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500/50 transition-colors"
          />
        </div>
      </div>

      {/* Grid de Voos */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {voosFiltrados.map((voo) => (
          <div
            key={voo.id}
            className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 shadow-lg flex flex-col justify-between transition-all hover:shadow-indigo-500/5"
          >
            <div>
              {/* Topo do Card com Status */}
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-800 text-amber-400 border border-slate-700">
                    {voo.numeroVoo}
                  </span>
                  <span className="text-xs text-slate-400">{voo.ciaAerea}</span>
                </div>
                {getStatusBadge(voo.status)}
              </div>

              {/* Autoridade */}
              <div className="mt-3.5">
                <h3 className="font-bold text-white text-base leading-snug">{voo.autoridadeNome}</h3>
                <p className="text-xs text-amber-400/90 font-medium mt-0.5">{voo.cargo}</p>
              </div>

              {/* Rota e Horários */}
              <div className="mt-4 p-3 bg-slate-950/60 rounded-xl border border-slate-800/80">
                <div className="flex items-center justify-between text-xs">
                  <div>
                    <span className="text-slate-400 text-[10px] block">ORIGEM</span>
                    <span className="font-semibold text-slate-200">{voo.origem}</span>
                  </div>
                  <Plane className="w-4 h-4 text-slate-500 transform rotate-90" />
                  <div className="text-right">
                    <span className="text-slate-400 text-[10px] block">DESTINO</span>
                    <span className="font-semibold text-slate-200">{voo.destino}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs mt-3 pt-2 border-t border-slate-800/60">
                  <div>
                    <span className="text-slate-400 text-[10px] block">PREVISTO</span>
                    <span className="font-mono text-slate-300">{voo.horarioPrevisto}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-400 text-[10px] block">ESTIMATIVA / ETA</span>
                    <span className={`font-mono font-bold ${voo.status === 'atrasado' ? 'text-amber-400' : 'text-emerald-400'}`}>
                      {voo.horarioEstimado}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Apoio de Solo: Motorista & Oficial de Ligação */}
            <div className="mt-4 pt-3 border-t border-slate-800/80 space-y-1.5 text-xs">
              <div className="flex items-center gap-2 text-slate-300">
                <Car className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="truncate">
                  <strong className="text-slate-400 font-normal">Viatura:</strong> {voo.motoristaDesignado} ({voo.veiculoPlaca})
                </span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <UserCheck className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                <span className="truncate">
                  <strong className="text-slate-400 font-normal">Anfitrião:</strong> {voo.oficialLigacao}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal de Cadastro de Novo Voo */}
      {novoVooModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-white">Cadastrar Voo de Autoridade</h3>
            <p className="text-xs text-slate-400 mt-1">
              O sistema irá monitorar o status do voo e atualizar a equipe de solo automaticamente.
            </p>

            <form onSubmit={adicionarVoo} className="mt-4 space-y-3.5">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  Nome da Autoridade / Convidado
                </label>
                <input
                  type="text"
                  required
                  value={novoAutoridade}
                  onChange={(e) => setNovoAutoridade(e.target.value)}
                  placeholder="Ex: Min. Alexandre de Moraes"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  Cargo / Instituição
                </label>
                <input
                  type="text"
                  value={novoCargo}
                  onChange={(e) => setNovoCargo(e.target.value)}
                  placeholder="Ex: Ministro do STF / STJ / CNJ"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  Número do Voo (Cia + Número)
                </label>
                <input
                  type="text"
                  required
                  value={novoVooNum}
                  onChange={(e) => setNovoVooNum(e.target.value)}
                  placeholder="Ex: G3 1542, LA 3210, AD 4022 ou FAB 2590"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-100 uppercase focus:outline-none focus:border-amber-500 font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-3 mt-6 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setNovoVooModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-600 rounded-xl text-xs font-bold text-slate-950"
                >
                  Salvar e Iniciar Rastreio
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
