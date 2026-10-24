import React, { useState } from 'react';
import { Clock, CheckSquare, Square, Filter, Plus, Calendar, AlertCircle, User, Tag } from 'lucide-react';
import { TarefaMinuteria, SetorMinuteria } from '../types';
import { DADOS_INICIAIS_MINUTERIA } from '../services/minuteriaData';

export const MinuteriaView: React.FC = () => {
  const [tarefas, setTarefas] = useState<TarefaMinuteria[]>(DADOS_INICIAIS_MINUTERIA);
  const [setorFiltro, setSetorFiltro] = useState<string>('Todos');
  const [apenasPendentes, setApenasPendentes] = useState<boolean>(false);
  const [novaModal, setNovaModal] = useState<boolean>(false);
  const [novoHorario, setNovoHorario] = useState<string>('08:00');
  const [novoSetor, setNovoSetor] = useState<SetorMinuteria>('Geral');
  const [novaAtividade, setNovaAtividade] = useState<string>('');
  const [novoResponsavel, setNovoResponsavel] = useState<string>('');

  const setores: string[] = ['Todos', 'Geral', 'Segurança', 'Cerimonial', 'Audiovisual', 'Logística', 'Apoio'];

  const alternarConcluida = (id: string) => {
    setTarefas(
      tarefas.map((t) => (t.id === id ? { ...t, concluida: !t.concluida } : t))
    );
  };

  const adicionarTarefa = (e: React.FormEvent) => {
    e.preventDefault();
    if (!novaAtividade || !novoResponsavel) return;

    const nova: TarefaMinuteria = {
      id: `min-${Date.now()}`,
      horario: novoHorario,
      setor: novoSetor,
      atividade: novaAtividade,
      responsavel: novoResponsavel,
      concluida: false
    };

    setTarefas([...tarefas, nova].sort((a, b) => a.horario.localeCompare(b.horario)));
    setNovaModal(false);
    setNovaAtividade('');
    setNovoResponsavel('');
  };

  const tarefasFiltradas = tarefas.filter((t) => {
    const matchSetor = setorFiltro === 'Todos' || t.setor === setorFiltro;
    const matchStatus = apenasPendentes ? !t.concluida : true;
    return matchSetor && matchStatus;
  });

  const getSetorBadge = (setor: SetorMinuteria) => {
    switch (setor) {
      case 'Segurança':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/30';
      case 'Audiovisual':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/30';
      case 'Cerimonial':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
      case 'Logística':
        return 'bg-sky-500/10 text-sky-400 border-sky-500/30';
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  const totalConcluidas = tarefas.filter((t) => t.concluida).length;
  const percentual = Math.round((totalConcluidas / tarefas.length) * 100) || 0;

  return (
    <div className="space-y-6">
      {/* Header do Roteiro */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-amber-950/20 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider">
            <Clock className="w-4 h-4" /> Run of Show & Ordem do Dia
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white mt-1">
            Roteiro Operacional Minuto a Minuto
          </h2>
          <p className="text-sm text-slate-300 mt-1 max-w-2xl">
            Sincronização minuto a minuto de toda a equipe: acordar, comboios, som, credenciamento e solenidade.
          </p>
        </div>

        <button
          onClick={() => setNovaModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 rounded-xl text-xs font-bold text-slate-950 transition-all shadow-lg shadow-amber-500/20 active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Nova Atividade</span>
        </button>
      </div>

      {/* Barra de Progresso do Dia */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center font-black text-amber-400 text-lg">
            {percentual}%
          </div>
          <div>
            <h4 className="text-sm font-bold text-white">Progresso da Operação</h4>
            <p className="text-xs text-slate-400">
              {totalConcluidas} de {tarefas.length} tarefas cumpridas
            </p>
          </div>
        </div>

        <div className="w-full sm:w-64 bg-slate-950 rounded-full h-3 border border-slate-800 overflow-hidden">
          <div
            className="bg-gradient-to-r from-amber-500 to-amber-600 h-full transition-all duration-500"
            style={{ width: `${percentual}%` }}
          ></div>
        </div>
      </div>

      {/* Filtros por Setor */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/60 p-2.5 rounded-xl border border-slate-800/80">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-semibold text-slate-400 px-2 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Filtrar Setor:
          </span>
          {setores.map((setor) => (
            <button
              key={setor}
              onClick={() => setSetorFiltro(setor)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                setorFiltro === setor
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20 font-bold'
                  : 'bg-slate-800 text-slate-400 hover:text-white border border-slate-700/60'
              }`}
            >
              {setor}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-300 px-2">
          <input
            type="checkbox"
            checked={apenasPendentes}
            onChange={(e) => setApenasPendentes(e.target.checked)}
            className="rounded border-slate-700 text-amber-500 focus:ring-0 bg-slate-950"
          />
          <span>Mostrar apenas pendentes</span>
        </label>
      </div>

      {/* Linha do Tempo de Tarefas */}
      <div className="space-y-3">
        {tarefasFiltradas.map((t) => (
          <div
            key={t.id}
            onClick={() => alternarConcluida(t.id)}
            className={`p-4 rounded-xl border transition-all cursor-pointer flex items-start gap-4 select-none ${
              t.concluida
                ? 'bg-slate-950/40 border-slate-800/50 opacity-60'
                : 'bg-slate-900 border-slate-800 hover:border-slate-700 shadow-lg'
            }`}
          >
            <button
              type="button"
              className="mt-0.5 text-slate-400 hover:text-amber-400 transition-colors shrink-0"
            >
              {t.concluida ? (
                <CheckSquare className="w-5 h-5 text-emerald-400" />
              ) : (
                <Square className="w-5 h-5 text-slate-500" />
              )}
            </button>

            <div className="w-16 shrink-0 font-mono text-sm font-bold text-amber-400">
              {t.horario}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${getSetorBadge(t.setor)}`}>
                  {t.setor}
                </span>
                <span className="text-xs text-slate-400 flex items-center gap-1">
                  <User className="w-3 h-3 text-slate-500" />
                  <strong>Responsável:</strong> {t.responsavel}
                </span>
              </div>
              <p className={`text-sm ${t.concluida ? 'line-through text-slate-500' : 'text-slate-100 font-medium'}`}>
                {t.atividade}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Modal Nova Tarefa */}
      {novaModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-white">Adicionar à Ordem do Dia</h3>
            <p className="text-xs text-slate-400 mt-1">
              Cadastre um horário, responsável e a ação a ser executada no evento.
            </p>

            <form onSubmit={adicionarTarefa} className="mt-4 space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Horário</label>
                  <input
                    type="time"
                    required
                    value={novoHorario}
                    onChange={(e) => setNovoHorario(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-100 font-mono focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Setor</label>
                  <select
                    value={novoSetor}
                    onChange={(e) => setNovoSetor(e.target.value as SetorMinuteria)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-500"
                  >
                    <option value="Geral">Geral</option>
                    <option value="Segurança">Segurança</option>
                    <option value="Cerimonial">Cerimonial</option>
                    <option value="Audiovisual">Audiovisual</option>
                    <option value="Logística">Logística</option>
                    <option value="Apoio">Apoio</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Responsável Nominal</label>
                <input
                  type="text"
                  required
                  value={novoResponsavel}
                  onChange={(e) => setNovoResponsavel(e.target.value)}
                  placeholder="Ex: Cel. Silva ou Carlos (AV)"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Descrição da Ação</label>
                <textarea
                  rows={3}
                  required
                  value={novaAtividade}
                  onChange={(e) => setNovaAtividade(e.target.value)}
                  placeholder="Descreva o que deve ser feito exatamente nesse horário..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 mt-6 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setNovaModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-600 rounded-xl text-xs font-bold text-slate-950"
                >
                  Salvar na Minuteria
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
