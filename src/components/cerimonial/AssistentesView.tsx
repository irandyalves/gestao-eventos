import React, { useState, useEffect } from 'react';
import {
  Users,
  UserPlus,
  ArrowUp,
  ArrowDown,
  Trash2,
  Edit2,
  CheckCircle2,
  Clock,
  MapPin,
  ExternalLink,
  RotateCcw,
  Sparkles,
  Shield,
  Layers,
  Save,
  X,
  Volume2,
  Settings,
  GripVertical
} from 'lucide-react';
import {
  AutoridadeCerimonial,
  CerimonialConfig,
  CerimonialState,
  PosicaoProtocolo,
  StatusChegada
} from '../../types/cerimonial';
import { cerimonialService } from '../../services/cerimonialService';

interface AssistentesViewProps {
  onOpenPulpitoView?: () => void;
}

const TRATAMENTOS_RAPIDOS = [
  'Prof. Dr.',
  'Dra.',
  'Dr.',
  'Profa. Dra.',
  'Deputado Federal',
  'Senador',
  'Ministro',
  'Governador',
  'Reitor',
  'Tenente-Coronel',
  'General',
  'Almirante',
  'Prefeito'
];

const ASSENTOS_RAPIDOS = [
  'Assenta-se ao centro',
  'Assenta-se à direita da presidência',
  'Assenta-se à esquerda da presidência',
  'Assenta-se à extrema direita',
  'Assenta-se à extrema esquerda'
];

const OPERADORES_SUGERIDOS = [
  'Talita (Recepção VIP)',
  'Marcos (Foyer & Credenciamento)',
  'Lucas (Apoio Sala)',
  'Paula (Púlpito Palco)'
];

export const AssistentesView: React.FC<AssistentesViewProps> = ({ onOpenPulpitoView }) => {
  const [state, setState] = useState<CerimonialState>(cerimonialService.getState());
  const [operadorAtual, setOperadorAtual] = useState<string>(
    state.assistenteAtivo || 'Talita (Recepção VIP)'
  );
  const [filtroPosicao, setFiltroPosicao] = useState<PosicaoProtocolo | 'todas'>('todas');

  // Estado do formulário de novo / edição
  const [isEditingId, setIsEditingId] = useState<string | null>(null);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const [nomeTratamento, setNomeTratamento] = useState<string>('');
  const [cargo, setCargo] = useState<string>('');
  const [instituicao, setInstituicao] = useState<string>('');
  const [posicao, setPosicao] = useState<PosicaoProtocolo>('mesa_honra');
  const [assento, setAssento] = useState<string>('Assenta-se ao centro');
  const [statusChegada, setStatusChegada] = useState<StatusChegada>('chegou_foyer');
  const [observacoes, setObservacoes] = useState<string>('');

  // Edição de status da sala / roteiro
  const [showConfigModal, setShowConfigModal] = useState<boolean>(false);
  const [statusSalaEdit, setStatusSalaEdit] = useState<string>(state.config.statusSala);
  const [roteiroEdit, setRoteiroEdit] = useState<string>(state.config.roteiroAbertura || state.config.roteiroImediato || '');

  useEffect(() => {
    const unsubscribe = cerimonialService.subscribe((newState) => {
      setState(newState);
      setStatusSalaEdit(newState.config.statusSala);
      setRoteiroEdit(newState.config.roteiroAbertura || newState.config.roteiroImediato || '');
    });
    return () => unsubscribe();
  }, []);

  const handleSalvarOperador = (novo: string) => {
    setOperadorAtual(novo);
    cerimonialService.setAssistenteAtivo(novo);
  };

  const handleApplyTratamento = (tratamento: string) => {
    setNomeTratamento((prev) => {
      // Se já começar com algum tratamento, substitui ou prefixa
      const trimmed = prev.trim();
      if (!trimmed) return `${tratamento} `;
      return `${tratamento} ${trimmed}`;
    });
  };

  const resetForm = () => {
    setIsEditingId(null);
    setNomeTratamento('');
    setCargo('');
    setInstituicao('');
    setPosicao('mesa_honra');
    setAssento('');
    setStatusChegada('chegou_foyer');
    setObservacoes('');
  };

  const handleEditClick = (aut: AutoridadeCerimonial) => {
    setIsEditingId(aut.id);
    setNomeTratamento(aut.nomeTratamento);
    setCargo(aut.cargo);
    setInstituicao(aut.instituicao || '');
    setPosicao(aut.posicao);
    setAssento(aut.assento || '');
    setStatusChegada(aut.statusChegada);
    setObservacoes(aut.observacoes || '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nomeTratamento.trim() || !cargo.trim()) {
      alert('Por favor informe o Nome Completo com Tratamento e o Cargo da autoridade.');
      return;
    }

    if (isEditingId) {
      cerimonialService.updateAutoridade(
        isEditingId,
        {
          nomeTratamento: nomeTratamento.trim(),
          cargo: cargo.trim(),
          instituicao: instituicao.trim() || undefined,
          posicao,
          assento: posicao === 'plateia_nobre' ? undefined : assento.trim(),
          statusChegada,
          observacoes: observacoes.trim() || undefined
        },
        operadorAtual
      );
    } else {
      cerimonialService.addAutoridade(
        {
          nomeTratamento: nomeTratamento.trim(),
          cargo: cargo.trim(),
          instituicao: instituicao.trim() || undefined,
          posicao,
          assento: posicao === 'plateia_nobre' ? undefined : assento.trim(),
          statusChegada,
          observacoes: observacoes.trim() || undefined,
          criadoPor: operadorAtual
        },
        operadorAtual
      );
    }

    resetForm();
  };

  const handleQuickStatusChange = (id: string, novoStatus: StatusChegada) => {
    cerimonialService.updateAutoridade(id, { statusChegada: novoStatus }, operadorAtual);
  };

  const handleMove = (id: string, dir: 'up' | 'down') => {
    cerimonialService.moveAutoridadeOrder(id, dir, operadorAtual);
  };

  const handleDropList = (targetId: string) => {
    if (!draggedId || draggedId === targetId) {
      setDraggedId(null);
      setDragOverId(null);
      return;
    }

    const currentList = [...autoridadesFiltradas];
    const draggedIndex = currentList.findIndex((a) => a.id === draggedId);
    const targetIndex = currentList.findIndex((a) => a.id === targetId);

    if (draggedIndex === -1 || targetIndex === -1) {
      setDraggedId(null);
      setDragOverId(null);
      return;
    }

    const [movedItem] = currentList.splice(draggedIndex, 1);
    currentList.splice(targetIndex, 0, movedItem);

    // Se estiver filtrado, mescla com os que não estão no filtro
    const filteredIds = new Set(autoridadesFiltradas.map((a) => a.id));
    const nonFilteredItems = state.autoridades.filter((a) => !filteredIds.has(a.id));
    const fullList = [...currentList, ...nonFilteredItems];

    // Destaca exclusivamente o item movido por 1 segundo
    cerimonialService.reorderAutoridades(fullList, operadorAtual, movedItem.id);
    setDraggedId(null);
    setDragOverId(null);
  };

  const handleDelete = (id: string, nome: string) => {
    if (confirm(`Remover "${nome}" da nominata oficial?`)) {
      cerimonialService.deleteAutoridade(id);
    }
  };

  const handleSaveConfig = () => {
    cerimonialService.updateConfig(
      {
        statusSala: statusSalaEdit.trim(),
        roteiroImediato: roteiroEdit.trim()
      },
      operadorAtual
    );
    setShowConfigModal(false);
  };

  const openPulpitoInPopup = () => {
    // Abre a visualização em nova aba/janela para segundo monitor ou tablet
    const popup = window.open(
      window.location.href,
      'PulpitoPalcoWindow',
      'width=1200,height=800,menubar=no,toolbar=no,location=no,status=no'
    );
    if (popup) {
      popup.focus();
    }
  };

  // Filtragem e contagens
  const autoridadesFiltradas = state.autoridades
    .filter((a) => (filtroPosicao === 'todas' ? true : a.posicao === filtroPosicao))
    .sort((a, b) => a.ordem - b.ordem);

  const totalChegaram = state.autoridades.filter((a) => a.statusChegada === 'sentado').length;
  const totalFoyer = state.autoridades.filter((a) => a.statusChegada === 'chegou_foyer').length;
  const totalCaminho = state.autoridades.filter((a) => a.statusChegada === 'a_caminho').length;

  return (
    <div className="space-y-6">
      {/* Top Header do Painel dos Assistentes */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 md:p-6 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
              <Users className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-lg md:text-xl font-bold text-white flex items-center gap-2">
                Painel dos 4 Assistentes (Apoio & Credenciamento)
              </h2>
              <p className="text-xs text-slate-400">
                Sincronização em tempo real com o Tablet do Púlpito do Mestre de Cerimônias
              </p>
            </div>
          </div>
        </div>

        {/* Seletor de Operador / Identificação Rápida */}
        <div className="flex flex-wrap items-center gap-2 md:gap-3">
          <div className="flex items-center gap-2 bg-slate-950 p-1.5 rounded-xl border border-slate-800">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider pl-2">
              Seu Perfil:
            </span>
            <select
              value={operadorAtual}
              onChange={(e) => handleSalvarOperador(e.target.value)}
              className="bg-slate-900 text-amber-400 font-bold text-xs rounded-lg px-2.5 py-1.5 border border-slate-700 focus:outline-none focus:ring-1 focus:ring-amber-500"
            >
              {OPERADORES_SUGERIDOS.map((op) => (
                <option key={op} value={op}>
                  {op}
                </option>
              ))}
            </select>
          </div>

          {/* Botões de Ação Global */}
          <button
            onClick={() => setShowConfigModal(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all"
            title="Configurar Status da Sala e Roteiro de Falas"
          >
            <Settings className="w-4 h-4 text-amber-400" />
            <span>Status da Sala</span>
          </button>

          <button
            onClick={onOpenPulpitoView}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 hover:from-amber-400 hover:to-amber-500 transition-all shadow-lg shadow-amber-500/20"
            title="Ir para o visual de palco do Mestre de Cerimônias"
          >
            <Sparkles className="w-4 h-4" />
            <span>Ver Modo Púlpito</span>
          </button>

          <button
            onClick={openPulpitoInPopup}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-all"
            title="Abrir em Nova Janela para colocar no 2º monitor ou tablet"
          >
            <ExternalLink className="w-4 h-4 text-blue-400" />
            <span className="hidden sm:inline">Nova Janela</span>
          </button>
        </div>
      </div>

      {/* Cards de Métricas Rápidas */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3 flex items-center justify-between">
          <div>
            <div className="text-[11px] text-slate-400 font-medium">Total Nominata</div>
            <div className="text-xl font-black text-white">{state.autoridades.length}</div>
          </div>
          <span className="p-2 rounded-lg bg-slate-800 text-amber-400 font-mono text-xs">VIP</span>
        </div>

        <div className="bg-slate-900/80 border border-emerald-500/20 rounded-xl p-3 flex items-center justify-between">
          <div>
            <div className="text-[11px] text-emerald-400 font-medium">Sentados / No Local</div>
            <div className="text-xl font-black text-emerald-400">{totalChegaram}</div>
          </div>
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
        </div>

        <div className="bg-slate-900/80 border border-blue-500/20 rounded-xl p-3 flex items-center justify-between">
          <div>
            <div className="text-[11px] text-blue-400 font-medium">No Foyer</div>
            <div className="text-xl font-black text-blue-400">{totalFoyer}</div>
          </div>
          <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
        </div>

        <div className="bg-slate-900/80 border border-amber-500/20 rounded-xl p-3 flex items-center justify-between">
          <div>
            <div className="text-[11px] text-amber-400 font-medium">A Caminho</div>
            <div className="text-xl font-black text-amber-400">{totalCaminho}</div>
          </div>
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
        </div>
      </div>

      {/* FORMULÁRIO DE INSERÇÃO / EDIÇÃO ÁGIL */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 md:p-6 shadow-xl relative">
        <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-amber-500" />
            <h3 className="text-base font-bold text-white">
              {isEditingId ? 'Editar Autoridade Protocolar' : 'Entrada Ágil de Autoridade na Nominata'}
            </h3>
          </div>
          {isEditingId && (
            <button
              onClick={resetForm}
              className="flex items-center gap-1 text-xs text-slate-400 hover:text-white px-2 py-1 rounded bg-slate-800"
            >
              <X className="w-3.5 h-3.5" /> Cancelar Edição
            </button>
          )}
        </div>

        <form onSubmit={handleFormSubmit} className="space-y-4">
          {/* Tratamentos Rápidos com 1 Toque */}
          <div>
            <div className="text-[11px] text-slate-400 mb-1 font-semibold flex items-center justify-between">
              <span>Tratamentos Oficiais Rápidos (Toque para preencher):</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {TRATAMENTOS_RAPIDOS.map((trat) => (
                <button
                  type="button"
                  key={trat}
                  onClick={() => handleApplyTratamento(trat)}
                  className="px-2 py-1 rounded-md text-[11px] font-semibold bg-slate-800 text-slate-300 hover:bg-amber-500/20 hover:text-amber-400 border border-slate-700/80 transition-all"
                >
                  +{trat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Nome Completo com Tratamento */}
            <div className="lg:col-span-2">
              <label className="block text-xs font-bold text-slate-300 mb-1">
                Nome Completo com Tratamento *
              </label>
              <input
                type="text"
                placeholder="Ex: Prof. Dr. Marcos Vinícius Peixoto ou Deputado Federal Renato Castelo"
                value={nomeTratamento}
                onChange={(e) => setNomeTratamento(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
                required
              />
            </div>

            {/* Posição no Protocolo */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                Posição no Protocolo *
              </label>
              <select
                value={posicao}
                onChange={(e) => setPosicao(e.target.value as PosicaoProtocolo)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                <option value="mesa_honra">1. Mesa Diretiva de Honra (Palco)</option>
                <option value="extensao_mesa">1.1 Extensão de Mesa (Palco Lateral)</option>
                <option value="plateia_nobre">2. Plateia Nobre (Citação Nominal)</option>
              </select>
            </div>

            {/* Cargo / Função */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Cargo Oficial *</label>
              <input
                type="text"
                placeholder="Ex: Presidente da ABLC, Reitor, Secretária de Estado"
                value={cargo}
                onChange={(e) => setCargo(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
                required
              />
            </div>

            {/* Instituição Representada */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                Instituição Representada
              </label>
              <input
                type="text"
                placeholder="Ex: Governo do Estado, Universidade Central, Comando Militar"
                value={instituicao}
                onChange={(e) => setInstituicao(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            {/* Status de Chegada */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Status de Chegada</label>
              <div className="grid grid-cols-3 gap-1">
                <button
                  type="button"
                  onClick={() => setStatusChegada('a_caminho')}
                  className={`py-2 px-1 text-center rounded-lg text-xs font-bold border transition-all ${
                    statusChegada === 'a_caminho'
                      ? 'bg-amber-500 text-slate-950 border-amber-400'
                      : 'bg-slate-950 text-slate-400 border-slate-800'
                  }`}
                >
                  A caminho
                </button>
                <button
                  type="button"
                  onClick={() => setStatusChegada('chegou_foyer')}
                  className={`py-2 px-1 text-center rounded-lg text-xs font-bold border transition-all ${
                    statusChegada === 'chegou_foyer'
                      ? 'bg-blue-500 text-white border-blue-400'
                      : 'bg-slate-950 text-slate-400 border-slate-800'
                  }`}
                >
                  No foyer
                </button>
                <button
                  type="button"
                  onClick={() => setStatusChegada('sentado')}
                  className={`py-2 px-1 text-center rounded-lg text-xs font-bold border transition-all ${
                    statusChegada === 'sentado'
                      ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                      : 'bg-slate-950 text-slate-400 border-slate-800'
                  }`}
                >
                  Sentado
                </button>
              </div>
            </div>

            {/* Assento no Dispositivo de Honra (se for mesa) */}
            {posicao !== 'plateia_nobre' && (
              <div className="lg:col-span-2">
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Posição / Assento no Palco
                </label>
                <div className="flex flex-wrap gap-1.5 mb-1.5">
                  {ASSENTOS_RAPIDOS.map((ass) => (
                    <button
                      type="button"
                      key={ass}
                      onClick={() => setAssento(ass)}
                      className={`text-[10px] px-2 py-0.5 rounded font-semibold transition-all border ${
                        assento === ass
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                          : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
                      }`}
                    >
                      {ass}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  placeholder="Ex: Assenta-se ao centro, Assenta-se à extrema direita"
                  value={assento}
                  onChange={(e) => setAssento(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            )}

            {/* Observações Protocolares */}
            <div className={posicao === 'plateia_nobre' ? 'lg:col-span-3' : 'lg:col-span-1'}>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                Observações Protocolares (Exibido sutilmente)
              </label>
              <input
                type="text"
                placeholder="Ex: Ausente na mesa a pedido do cerimonial parlamentar."
                value={observacoes}
                onChange={(e) => setObservacoes(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            {isEditingId && (
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-400 hover:text-white bg-slate-800"
              >
                Cancelar
              </button>
            )}
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl text-sm font-bold bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 hover:from-amber-400 hover:to-amber-500 transition-all shadow-lg shadow-amber-500/20 flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              <span>{isEditingId ? 'Atualizar Autoridade' : 'Inserir Autoridade na Nominata'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Barra de Filtro e Precedência */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900/60 p-3 rounded-xl border border-slate-800">
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
          <span className="text-xs font-bold text-slate-400 mr-2 flex items-center gap-1">
            <Layers className="w-3.5 h-3.5" /> Filtrar:
          </span>
          <button
            onClick={() => setFiltroPosicao('todas')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              filtroPosicao === 'todas'
                ? 'bg-amber-500 text-slate-950'
                : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            Todas ({state.autoridades.length})
          </button>
          <button
            onClick={() => setFiltroPosicao('mesa_honra')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              filtroPosicao === 'mesa_honra'
                ? 'bg-amber-500 text-slate-950'
                : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            Mesa de Honra ({state.autoridades.filter((a) => a.posicao === 'mesa_honra').length})
          </button>
          <button
            onClick={() => setFiltroPosicao('plateia_nobre')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              filtroPosicao === 'plateia_nobre'
                ? 'bg-amber-500 text-slate-950'
                : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            Plateia Nobre ({state.autoridades.filter((a) => a.posicao === 'plateia_nobre').length})
          </button>
        </div>

        <button
          onClick={() => {
            if (confirm('Restaurar a nominata oficial padrão do I Congresso Nacional de Gestão e Inovação?')) {
              cerimonialService.resetToDefaultExample();
            }
          }}
          className="text-xs text-slate-400 hover:text-amber-400 flex items-center gap-1.5 whitespace-nowrap self-end sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Restaurar Exemplo Congresso
        </button>
      </div>

      {/* LISTAGEM DAS AUTORIDADES COM DRAG & DROP E MÁXIMO 2 LINHAS */}
      <div className="w-full space-y-2.5">
        {autoridadesFiltradas.length === 0 ? (
          <div className="p-8 text-center bg-slate-900/40 rounded-2xl border border-slate-800 text-slate-400">
            Nenhuma autoridade nesta seção. Use o formulário acima para cadastrar.
          </div>
        ) : (
          autoridadesFiltradas.map((autoridade, index) => {
            const isBeingDragged = draggedId === autoridade.id;
            const isDropTarget = dragOverId === autoridade.id;

            return (
              <div
                key={autoridade.id}
                draggable={true}
                onDragStart={(e) => {
                  e.dataTransfer.setData('text/plain', autoridade.id);
                  setDraggedId(autoridade.id);
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = 'move';
                  if (dragOverId !== autoridade.id) setDragOverId(autoridade.id);
                }}
                onDragLeave={() => {
                  if (dragOverId === autoridade.id) setDragOverId(null);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  handleDropList(autoridade.id);
                }}
                onDragEnd={() => {
                  setDraggedId(null);
                  setDragOverId(null);
                }}
                className={`w-full bg-slate-900 border rounded-xl md:rounded-2xl p-3 md:p-3.5 transition-all flex flex-col md:flex-row md:items-center justify-between gap-3 cursor-grab active:cursor-grabbing ${
                  isBeingDragged
                    ? 'opacity-30 scale-[0.98]'
                    : isDropTarget
                    ? 'border-amber-400 ring-4 ring-amber-400/40 bg-amber-500/15'
                    : autoridade.anunciado
                    ? 'border-slate-800/60 opacity-60 bg-slate-950/40'
                    : 'border-slate-800 hover:border-slate-700'
                }`}
              >
                {/* Lado Esquerdo: Grip + Controles de Ordem + Dados */}
                <div className="flex items-center gap-2.5 flex-1 min-w-0">
                  {/* Alça de Arraste (Grip) + Ordem */}
                  <div className="flex items-center gap-1 shrink-0 text-slate-500 hover:text-amber-400">
                    <GripVertical className="w-4 h-4 opacity-50" />
                    <span className="w-6 h-6 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-400 font-mono font-bold text-xs flex items-center justify-center shrink-0">
                      {autoridade.ordem}º
                    </span>
                  </div>

                  {/* Informações da Autoridade (Máximo 2 Linhas Compactas, Nome -35%) */}
                  <div className="space-y-0.5 flex-1 min-w-0">
                    {/* LINHA 1: Nome com Tratamento (-35%) + Badge Posição + Assento */}
                    <div className="flex items-center gap-2 flex-wrap leading-snug">
                      <h4
                        className={`text-xs md:text-sm font-bold ${
                          autoridade.anunciado ? 'line-through text-slate-500' : 'text-white'
                        }`}
                      >
                        {autoridade.nomeTratamento}
                      </h4>

                      <span
                        className={`text-[9px] md:text-[10px] font-bold px-2 py-0.2 rounded-full uppercase tracking-wider shrink-0 ${
                          autoridade.posicao === 'mesa_honra'
                            ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                            : autoridade.posicao === 'extensao_mesa'
                            ? 'bg-purple-500/10 text-purple-400 border border-purple-500/30'
                            : 'bg-blue-500/10 text-blue-400 border border-blue-500/30'
                        }`}
                      >
                        {autoridade.posicao === 'mesa_honra'
                          ? 'Mesa Honra'
                          : autoridade.posicao === 'extensao_mesa'
                          ? 'Extensão Mesa'
                          : 'Plateia Nobre'}
                      </span>

                      {autoridade.assento && (
                        <span className="text-[11px] text-amber-400 flex items-center gap-1 font-mono shrink-0">
                          <MapPin className="w-3 h-3 text-amber-400" />
                          <span>({autoridade.assento})</span>
                        </span>
                      )}

                      {autoridade.anunciado && (
                        <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-950 text-emerald-400 border border-emerald-800 flex items-center gap-1 font-bold shrink-0">
                          <CheckCircle2 className="w-3 h-3" /> Já Anunciado
                        </span>
                      )}
                    </div>

                    {/* LINHA 2: Cargo + Instituição + Obs + Auditoria em Linha Única */}
                    <div className="text-[11px] md:text-xs text-slate-300 flex items-center gap-1.5 flex-wrap leading-tight">
                      <span className="font-semibold text-slate-200">{autoridade.cargo}</span>
                      {autoridade.instituicao && <span className="text-slate-400">— {autoridade.instituicao}</span>}
                      {autoridade.observacoes && (
                        <span className="text-amber-400/90 italic font-medium">({autoridade.observacoes})</span>
                      )}
                      <span className="text-slate-600">•</span>
                      <span className="text-[10px] text-slate-500 font-mono">
                        Inserido por: <strong className="text-slate-400 font-normal">{autoridade.criadoPor}</strong> às {autoridade.criadoEm}
                        {autoridade.atualizadoPor && (
                          <span className="ml-1">• Atualizado: <strong className="text-slate-400 font-normal">{autoridade.atualizadoPor}</strong> às {autoridade.atualizadoEm}</span>
                        )}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Lado Direito: Alteração Rápida de Status (1 Toque) + Ações */}
                <div className="flex items-center gap-2 shrink-0 border-t md:border-t-0 pt-2 md:pt-0 border-slate-800 self-end md:self-center">
                  {/* Status de Chegada com 1 Toque */}
                  <div className="flex items-center gap-0.5 bg-slate-950 p-1 rounded-lg border border-slate-800 text-[10px] md:text-[11px]">
                    <button
                      onClick={() => handleQuickStatusChange(autoridade.id, 'a_caminho')}
                      className={`px-2 py-0.5 rounded transition-all font-bold ${
                        autoridade.statusChegada === 'a_caminho'
                          ? 'bg-amber-500 text-slate-950 shadow'
                          : 'text-slate-400 hover:text-white'
                      }`}
                      title="Marcar: A caminho"
                    >
                      A caminho
                    </button>
                    <button
                      onClick={() => handleQuickStatusChange(autoridade.id, 'chegou_foyer')}
                      className={`px-2 py-0.5 rounded transition-all font-bold ${
                        autoridade.statusChegada === 'chegou_foyer'
                          ? 'bg-blue-500 text-white shadow'
                          : 'text-slate-400 hover:text-white'
                      }`}
                      title="Marcar: Chegou no foyer"
                    >
                      No foyer
                    </button>
                    <button
                      onClick={() => handleQuickStatusChange(autoridade.id, 'sentado')}
                      className={`px-2 py-0.5 rounded transition-all font-bold ${
                        autoridade.statusChegada === 'sentado'
                          ? 'bg-emerald-500 text-slate-950 shadow'
                          : 'text-slate-400 hover:text-white'
                      }`}
                      title="Marcar: Sentado à mesa / No local"
                    >
                      Sentado
                    </button>
                  </div>

                  {/* Ações de Edição e Exclusão */}
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleEditClick(autoridade)}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                      title="Editar"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(autoridade.id, autoridade.nomeTratamento)}
                      className="p-1.5 rounded-lg bg-red-950/40 hover:bg-red-900/60 text-red-400 border border-red-500/20 transition-colors"
                      title="Excluir"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Modal de Configuração de Status da Sala e Roteiro */}
      {showConfigModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Settings className="w-5 h-5 text-amber-500" />
                Configurar Status da Sala & Roteiro
              </h3>
              <button
                onClick={() => setShowConfigModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Status da Sala (Exibido no Topo do Púlpito)
                </label>
                <input
                  type="text"
                  value={statusSalaEdit}
                  onChange={(e) => setStatusSalaEdit(e.target.value)}
                  placeholder="Ex: Portas Fechadas | Início Autorizado"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white"
                />
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {[
                    'Portas Fechadas | Início Autorizado',
                    'Aguardando Autoridades',
                    'Liberando Entrada da Plenária',
                    'Sessão Solene em Andamento'
                  ].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setStatusSalaEdit(s)}
                      className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 hover:text-amber-400"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Roteiro Imediato (Fala do Cerimonialista após a Mesa)
                </label>
                <textarea
                  rows={4}
                  value={roteiroEdit}
                  onChange={(e) => setRoteiroEdit(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-sm text-white font-serif"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                onClick={() => setShowConfigModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-400 hover:text-white"
              >
                Cancelar
              </button>
              <button
                onClick={handleSaveConfig}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-amber-500 text-slate-950 hover:bg-amber-400"
              >
                Salvar e Sincronizar com Púlpito
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
