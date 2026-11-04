import React, { useState, useEffect } from 'react';
import {
  Lock,
  Unlock,
  Maximize2,
  Minimize2,
  RotateCcw,
  Volume2,
  Check,
  GripVertical,
  SlidersHorizontal,
  X,
  ArrowLeft,
  Music,
  Video,
  UserCheck,
  MapPin,
  FileText
} from 'lucide-react';
import { AutoridadeCerimonial, CerimonialState, EtapaFalaOrador } from '../../types/cerimonial';
import { cerimonialService } from '../../services/cerimonialService';

interface PulpitoViewProps {
  onSwitchToAssistentes?: () => void;
  isStandalonePopup?: boolean;
}

export const PulpitoView: React.FC<PulpitoViewProps> = ({ onSwitchToAssistentes }) => {
  const [state, setState] = useState<CerimonialState>(cerimonialService.getState());
  const [fontSizeLevel, setFontSizeLevel] = useState<'normal' | 'grande' | 'extragrande' | 'teleprompter'>('extragrande');
  const [isScrollLocked, setIsScrollLocked] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);
  const [isResumido, setIsResumido] = useState<boolean>(false);
  const [recentFlashIds, setRecentFlashIds] = useState<Record<string, boolean>>({});
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  // Estados de Edição Inline por Duplo Clique
  const [editingConfigField, setEditingConfigField] = useState<
    | 'roteiroAbertura'
    | 'roteiroMesaIntro'
    | 'roteiroPlateiaIntro'
    | 'roteiroPlateiaOutros'
    | 'roteiroHino'
    | 'roteiroVideo'
    | 'roteiroEncerramento'
    | 'tituloEtapa1'
    | 'tituloEtapa2'
    | 'tituloEtapa3'
    | 'tituloEtapa4'
    | 'tituloEtapa5'
    | 'tituloEtapa6'
    | 'tituloEtapa7'
    | null
  >(null);
  const [tempConfigValue, setTempConfigValue] = useState<string>('');

  const [editingItem, setEditingItem] = useState<{ id: string; field: 'nomeTratamento' | 'cargo' | 'instituicao' | 'assento' } | null>(null);
  const [tempItemValue, setTempItemValue] = useState<string>('');

  const [editingFala, setEditingFala] = useState<{ id: string; field: 'introducaoMestre' | 'oradorNome' | 'cargoEntidade' } | null>(null);
  const [tempFalaValue, setTempFalaValue] = useState<string>('');

  const handleSaveConfigField = () => {
    if (editingConfigField && tempConfigValue.trim()) {
      cerimonialService.updateConfig({ [editingConfigField]: tempConfigValue.trim() }, 'Púlpito (Edição Inline)');
    }
    setEditingConfigField(null);
  };

  const handleSaveItemField = () => {
    if (editingItem && tempItemValue.trim()) {
      cerimonialService.updateAutoridade(editingItem.id, { [editingItem.field]: tempItemValue.trim() }, 'Púlpito (Edição Inline)');
    }
    setEditingItem(null);
  };

  const handleSaveFalaField = () => {
    if (editingFala && tempFalaValue.trim()) {
      cerimonialService.updateFalaOrador(editingFala.id, { [editingFala.field]: tempFalaValue.trim() }, 'Púlpito (Edição Inline)');
    }
    setEditingFala(null);
  };

  useEffect(() => {
    const unsubscribe = cerimonialService.subscribe((newState) => {
      const now = Date.now();
      const flashes: Record<string, boolean> = {};

      newState.autoridades.forEach((a) => {
        if (a.timestampAlteracao && now - a.timestampAlteracao < 1000) {
          flashes[a.id] = true;
        }
      });

      setRecentFlashIds(flashes);
      setState(newState);
    });

    return () => unsubscribe();
  }, []);

  // Remove o flash exatamente após 1 segundo
  useEffect(() => {
    const timer = setInterval(() => {
      const now = Date.now();
      setRecentFlashIds((prev) => {
        const next: Record<string, boolean> = {};
        let changed = false;
        Object.keys(prev).forEach((id) => {
          const item = state.autoridades.find((a) => a.id === id);
          if (item?.timestampAlteracao && now - item.timestampAlteracao < 1000) {
            next[id] = true;
          } else {
            changed = true;
          }
        });
        return changed ? next : prev;
      });
    }, 100);

    return () => clearInterval(timer);
  }, [state.autoridades]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  const handleToggleAnunciado = (id: string) => {
    cerimonialService.toggleAnunciado(id, 'Púlpito (Mestre de Cerimônias)');
  };

  const handleDrop = (targetId: string, sectionPosicao: 'mesa_honra' | 'plateia_nobre') => {
    if (!draggedId || draggedId === targetId) {
      setDraggedId(null);
      setDragOverId(null);
      return;
    }

    const currentSectionItems = sectionPosicao === 'mesa_honra' ? mesaHonra : plateiaNobre;
    const draggedIndex = currentSectionItems.findIndex((a) => a.id === draggedId);
    const targetIndex = currentSectionItems.findIndex((a) => a.id === targetId);

    if (draggedIndex === -1 || targetIndex === -1) {
      setDraggedId(null);
      setDragOverId(null);
      return;
    }

    const reorderedSection = [...currentSectionItems];
    const [moved] = reorderedSection.splice(draggedIndex, 1);
    reorderedSection.splice(targetIndex, 0, moved);

    const otherItems = state.autoridades.filter((a) =>
      sectionPosicao === 'mesa_honra'
        ? a.posicao !== 'mesa_honra' && a.posicao !== 'extensao_mesa'
        : a.posicao !== 'plateia_nobre'
    );

    const fullReordered =
      sectionPosicao === 'mesa_honra'
        ? [...reorderedSection, ...otherItems]
        : [...otherItems, ...reorderedSection];

    cerimonialService.reorderAutoridades(fullReordered, 'Púlpito (Drag & Drop)', moved.id);
    setDraggedId(null);
    setDragOverId(null);
  };

  const mesaHonra = state.autoridades
    .filter((a) => a.posicao === 'mesa_honra' || a.posicao === 'extensao_mesa')
    .sort((a, b) => a.ordem - b.ordem);

  const plateiaNobre = state.autoridades
    .filter((a) => a.posicao === 'plateia_nobre')
    .sort((a, b) => a.ordem - b.ordem);

  // Escala de tipografia (Nomes das autoridades SEM bold, títulos e cargos destacados)
  const fontConfig = {
    normal: {
      title: 'text-lg md:text-xl font-bold',
      name: 'text-sm md:text-base font-normal tracking-wide',
      role: 'text-xs md:text-sm font-semibold',
      script: 'text-base md:text-lg font-medium leading-relaxed'
    },
    grande: {
      title: 'text-xl md:text-2xl font-bold',
      name: 'text-base md:text-lg font-normal tracking-wide',
      role: 'text-xs md:text-base font-semibold',
      script: 'text-lg md:text-xl font-medium leading-relaxed'
    },
    extragrande: {
      title: 'text-xl md:text-2xl font-bold',
      name: 'text-lg md:text-xl font-normal tracking-wide',
      role: 'text-sm md:text-base font-semibold',
      script: 'text-xl md:text-2xl font-medium leading-relaxed'
    },
    teleprompter: {
      title: 'text-2xl md:text-3xl font-bold',
      name: 'text-xl md:text-2xl font-normal tracking-wide',
      role: 'text-base md:text-lg font-semibold',
      script: 'text-2xl md:text-3xl font-medium leading-loose'
    }
  }[fontSizeLevel];

  return (
    <div
      className={`min-h-screen bg-black text-white font-sans select-none flex flex-col ${
        isScrollLocked ? 'overflow-hidden max-h-screen' : ''
      }`}
    >
      {/* ========================================================
          BOTÃO FLUTUANTE RÁPIDO: RESUMIR / EXPANDIR
         ======================================================== */}
      <div className="fixed top-3 right-3 z-40 flex items-center gap-2">
        <button
          onClick={() => setIsResumido(!isResumido)}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all shadow-2xl backdrop-blur-md active:scale-95 ${
            isResumido
              ? 'bg-amber-500 text-slate-950 shadow-amber-500/25 ring-2 ring-amber-400/40'
              : 'bg-zinc-900/90 text-zinc-200 hover:text-white hover:bg-zinc-800'
          }`}
          title={isResumido ? 'Expandir para 2 linhas completas' : 'Resumir cards para leitura rápida em 1 linha'}
        >
          {isResumido ? (
            <>
              <Maximize2 className="w-3.5 h-3.5 text-slate-950" />
              <span>Expandir</span>
            </>
          ) : (
            <>
              <FileText className="w-3.5 h-3.5 text-amber-400" />
              <span>Resumir</span>
            </>
          )}
        </button>
      </div>

      {/* ========================================================
          SLIDE BAR MONOCROMÁTICA NA ESQUERDA
         ======================================================== */}
      <button
        onClick={() => setIsSidebarOpen(true)}
        className="fixed left-0 top-1/2 -translate-y-1/2 z-40 p-2.5 md:p-3 rounded-r-xl bg-zinc-900/90 hover:bg-zinc-800 text-white shadow-2xl transition-all hover:pl-4 group active:scale-95"
        title="Abrir Opções do Púlpito (Cortina Lateral)"
      >
        <SlidersHorizontal className="w-5 h-5 group-hover:scale-110 transition-transform text-white" />
      </button>

      {/* Backdrop suave da Cortina */}
      {isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 transition-opacity duration-200"
        />
      )}

      {/* CORTINA LATERAL SUAVE (Slide-Over Drawer da Esquerda) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-80 max-w-[85vw] bg-black shadow-2xl p-6 flex flex-col justify-between transform transition-transform duration-300 ease-out ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="space-y-6">
          <div className="flex items-center justify-between pb-4">
            <div>
              <h3 className="font-black text-white text-base uppercase tracking-wider">Opções do Púlpito</h3>
              <p className="text-[11px] text-zinc-400 font-mono">Modo Monocromático Puro</p>
            </div>
            <button
              onClick={() => setIsSidebarOpen(false)}
              className="p-1.5 rounded-lg bg-zinc-900 text-zinc-400 hover:text-white"
              title="Fechar Cortina"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Status da Sala */}
          <div className="bg-zinc-950 rounded-xl p-3 space-y-1">
            <div className="text-[10px] uppercase font-black text-zinc-400 tracking-wider">
              {state.config.salaLocal}
            </div>
            <div className="text-sm font-black text-white uppercase tracking-wide">
              {state.config.statusSala}
            </div>
            <div className="text-[11px] text-zinc-400 font-mono pt-1">
              Última alteração: <strong>{state.config.ultimaAlteracao}</strong> • <strong>{mesaHonra.filter((a) => a.anunciado).length}/{mesaHonra.length}</strong> chamados
            </div>
          </div>

          {/* Seletor de Tamanho de Fonte */}
          <div className="space-y-2">
            <label className="text-xs font-black text-white uppercase tracking-wider block">
              Tamanho do Texto
            </label>
            <div className="grid grid-cols-4 gap-1 bg-zinc-950 p-1 rounded-xl">
              {(['normal', 'grande', 'extragrande', 'teleprompter'] as const).map((level) => (
                <button
                  key={level}
                  onClick={() => setFontSizeLevel(level)}
                  className={`py-2 text-xs font-black rounded-lg transition-all text-center ${
                    fontSizeLevel === level
                      ? 'bg-white text-black shadow'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {level === 'normal' ? '20pt' : level === 'grande' ? '24pt' : level === 'extragrande' ? '28pt' : '32pt+'}
                </button>
              ))}
            </div>
          </div>

          {/* Visualização: Resumir ou Expandir */}
          <div className="space-y-2">
            <label className="text-xs font-black text-white uppercase tracking-wider block">
              Formato dos Cards
            </label>
            <button
              onClick={() => setIsResumido(!isResumido)}
              className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl font-bold text-xs transition-all ${
                isResumido
                  ? 'bg-amber-500 text-slate-950 shadow-lg'
                  : 'bg-zinc-900 text-white hover:bg-zinc-800'
              }`}
            >
              <div className="flex items-center gap-2">
                <FileText className={`w-4 h-4 ${isResumido ? 'text-slate-950' : 'text-amber-400'}`} />
                <span>{isResumido ? 'MODO RESUMIDO (1 LINHA)' : 'MODO COMPLETO (2 LINHAS)'}</span>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded font-black uppercase ${
                isResumido ? 'bg-black text-amber-400' : 'bg-zinc-800 text-zinc-300'
              }`}>
                {isResumido ? 'Compacto' : 'Detalhado'}
              </span>
            </button>
          </div>

          {/* Trava de Rolagem / Toque Acidental */}
          <div className="space-y-2">
            <label className="text-xs font-black text-white uppercase tracking-wider block">
              Proteção contra Toque
            </label>
            <button
              onClick={() => setIsScrollLocked(!isScrollLocked)}
              className={`w-full flex items-center justify-center gap-2.5 py-3 rounded-xl font-black text-xs transition-all ${
                isScrollLocked
                  ? 'bg-white text-black shadow-lg'
                  : 'bg-zinc-900 text-white hover:bg-zinc-800'
              }`}
            >
              {isScrollLocked ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
              <span>{isScrollLocked ? 'ROLAGEM TRAVADA' : 'TRAVAR ROLAGEM'}</span>
            </button>
          </div>

          {/* Tela Cheia */}
          <button
            onClick={toggleFullscreen}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-black transition-all"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            <span className="uppercase">{isFullscreen ? 'Sair da Tela Cheia' : 'Modo Tela Cheia (Kiosk)'}</span>
          </button>
        </div>

        <div className="pt-6 space-y-3">
          {onSwitchToAssistentes && (
            <button
              onClick={() => {
                setIsSidebarOpen(false);
                onSwitchToAssistentes();
              }}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-zinc-900 text-white hover:bg-zinc-800 text-xs font-black uppercase transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Visão Assistentes</span>
            </button>
          )}

          <div className="flex items-center justify-between text-[10px] text-zinc-500 font-mono">
            <span className="font-bold text-zinc-400">REALTIME ATIVO</span>
            <span>SIGEC</span>
          </div>
        </div>
      </aside>

      {/* ========================================================
          CONTEÚDO PRINCIPAL MONOCROMÁTICO (PURAMENTE EM NEGRITO & CONTRASTE)
         ======================================================== */}
      <main className="w-full px-1 sm:px-2 md:px-3 py-3 md:py-4 flex-1 flex flex-col gap-6">

        {/* --------------------------------------------------------
            ETAPA 1: ABERTURA OFICIAL & SAUDAÇÃO INICIAL
           -------------------------------------------------------- */}
        <section className="w-full space-y-2">
          <div className="w-full pb-2 px-1 flex items-center justify-between">
            {editingConfigField === 'tituloEtapa1' ? (
              <textarea
                rows={1}
                value={tempConfigValue}
                onChange={(e) => setTempConfigValue(e.target.value)}
                onBlur={handleSaveConfigField}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSaveConfigField();
                  }
                  if (e.key === 'Escape') setEditingConfigField(null);
                }}
                autoFocus
                className="w-full bg-black text-zinc-200 rounded px-1.5 py-0.5 text-base md:text-lg font-normal outline-none resize-none leading-snug"
              />
            ) : (
              <h2
                onDoubleClick={() => {
                  setEditingConfigField('tituloEtapa1');
                  setTempConfigValue(state.config.tituloEtapa1 || 'Abertura oficial e saudação inicial');
                }}
                title="Duplo clique para editar o título"
                className="text-base md:text-lg font-normal text-zinc-200 cursor-pointer hover:underline"
              >
                {state.config.tituloEtapa1 || 'Abertura oficial e saudação inicial'}
              </h2>
            )}
            <div className="flex items-center gap-2 text-xs text-zinc-400">
              <span className="text-[10px] text-zinc-500 hidden sm:inline">(duplo clique para editar)</span>
              <Volume2 className="w-4 h-4 text-white" />
            </div>
          </div>

          <div className="w-full rounded-xl md:rounded-2xl p-4 md:p-6 bg-zinc-950 text-white shadow-2xl">
            {editingConfigField === 'roteiroAbertura' ? (
              <div className="space-y-2">
                <textarea
                  rows={4}
                  value={tempConfigValue}
                  onChange={(e) => setTempConfigValue(e.target.value)}
                  onBlur={handleSaveConfigField}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSaveConfigField();
                    }
                    if (e.key === 'Escape') setEditingConfigField(null);
                  }}
                  autoFocus
                  className="w-full bg-black text-white rounded-xl p-3 font-serif font-bold text-base md:text-xl outline-none"
                />
                <div className="flex justify-end gap-2 text-xs font-bold">
                  <button onClick={() => setEditingConfigField(null)} className="px-3 py-1 rounded bg-zinc-800 text-white">
                    Cancelar
                  </button>
                  <button onClick={handleSaveConfigField} className="px-3 py-1 rounded bg-white text-black font-black">
                    Salvar
                  </button>
                </div>
              </div>
            ) : (
              <p
                onDoubleClick={() => {
                  setEditingConfigField('roteiroAbertura');
                  setTempConfigValue(state.config.roteiroAbertura);
                }}
                title="Duplo clique para editar"
                className={`${fontConfig.script} font-serif italic text-center md:text-left cursor-pointer hover:underline whitespace-pre-line`}
              >
                &ldquo;{state.config.roteiroAbertura}&rdquo;
              </p>
            )}
          </div>
        </section>

        {/* --------------------------------------------------------
            ETAPA 2: COMPOSIÇÃO DA MESA
           -------------------------------------------------------- */}
        <section className="w-full space-y-2">
          <div className="w-full pb-2 px-1 flex items-center justify-between">
            <div className="flex-1 min-w-0 mr-3">
              {editingConfigField === 'tituloEtapa2' ? (
                <textarea
                  rows={1}
                  value={tempConfigValue}
                  onChange={(e) => setTempConfigValue(e.target.value)}
                  onBlur={handleSaveConfigField}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSaveConfigField();
                    }
                    if (e.key === 'Escape') setEditingConfigField(null);
                  }}
                  autoFocus
                  className="w-full bg-black text-zinc-200 rounded px-1.5 py-0.5 text-base md:text-lg font-normal outline-none resize-none leading-snug"
                />
              ) : (
                <h2
                  onDoubleClick={() => {
                    setEditingConfigField('tituloEtapa2');
                    setTempConfigValue(state.config.tituloEtapa2 || 'Composição da mesa');
                  }}
                  title="Duplo clique para editar o título"
                  className="text-base md:text-lg font-normal text-zinc-200 cursor-pointer hover:underline"
                >
                  {state.config.tituloEtapa2 || 'Composição da mesa'}
                </h2>
              )}
              {editingConfigField === 'roteiroMesaIntro' ? (
                <textarea
                  rows={2}
                  value={tempConfigValue}
                  onChange={(e) => setTempConfigValue(e.target.value)}
                  onBlur={handleSaveConfigField}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSaveConfigField();
                    }
                    if (e.key === 'Escape') setEditingConfigField(null);
                  }}
                  autoFocus
                  className="w-full bg-black text-zinc-300 rounded px-1.5 py-0.5 text-xs md:text-sm italic font-medium outline-none resize-none mt-0.5 leading-snug"
                />
              ) : (
                <p
                  onDoubleClick={() => {
                    setEditingConfigField('roteiroMesaIntro');
                    setTempConfigValue(state.config.roteiroMesaIntro || 'Saudamos as autoridades aqui presentes e convidamos para compor a mesa diretiva de honra (por ordem de precedência):');
                  }}
                  title="Duplo clique para editar introdução"
                  className="text-xs md:text-sm text-zinc-400 mt-0.5 italic font-medium cursor-pointer hover:underline whitespace-pre-line"
                >
                  &ldquo;{state.config.roteiroMesaIntro || 'Saudamos as autoridades aqui presentes e convidamos para compor a mesa diretiva de honra (por ordem de precedência):'}&rdquo;
                </p>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setIsResumido(!isResumido)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold uppercase tracking-wider transition-all shadow active:scale-95 ${
                  isResumido
                    ? 'bg-amber-500 text-slate-950 shadow-amber-500/20'
                    : 'bg-zinc-900 text-zinc-300 hover:text-white hover:bg-zinc-800'
                }`}
                title={isResumido ? 'Exibir formato detalhado (2 Linhas)' : 'Resumir cards em 1 linha (Nome - Cargo)'}
              >
                {isResumido ? (
                  <>
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>Expandir</span>
                  </>
                ) : (
                  <>
                    <FileText className="w-3.5 h-3.5 text-amber-400" />
                    <span>Resumir</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Cards da Mesa de Honra (Identados e com espaçamento reduzido em 50% ao resumir) */}
          <div className={`w-full transition-all duration-200 ${isResumido ? 'space-y-1 pl-4 md:pl-8' : 'space-y-2'}`}>
            {mesaHonra.map((autoridade, index) => {
              const isRecent = recentFlashIds[autoridade.id];
              const isDone = autoridade.anunciado;
              const isBeingDragged = draggedId === autoridade.id;
              const isDropTarget = dragOverId === autoridade.id;

              return (
                <div
                  key={autoridade.id}
                  draggable={!isScrollLocked}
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
                    handleDrop(autoridade.id, 'mesa_honra');
                  }}
                  onDragEnd={() => {
                    setDraggedId(null);
                    setDragOverId(null);
                  }}
                  className={`w-full relative rounded-xl transition-all duration-150 flex items-center justify-between gap-2 ${
                    isScrollLocked ? '' : 'cursor-grab active:cursor-grabbing'
                  } ${
                    isResumido ? 'py-1 px-2.5 md:px-3' : 'p-2 md:p-3'
                  } ${
                    isBeingDragged
                      ? 'opacity-30 scale-[0.98]'
                      : isDropTarget
                      ? 'ring-4 ring-amber-400/30 bg-slate-900'
                      : isRecent
                      ? 'bg-slate-900 shadow-2xl ring-2 ring-amber-400/60 animate-pulse'
                      : isDone
                      ? 'bg-black/60 opacity-35 hover:opacity-70'
                      : 'bg-slate-950/90'
                  }`}
                >
                  {/* Indicador de Ordem e Drag Handle (Cor 1: Âmbar) */}
                  <div className="flex items-center gap-1 shrink-0 text-zinc-500">
                    <GripVertical className="w-4 h-4 opacity-40 hover:text-amber-400" />
                    {isResumido ? (
                      <span className="w-5 text-center text-amber-400 font-black text-base select-none shrink-0">
                        -
                      </span>
                    ) : (
                      <span className="w-6 h-6 md:w-7 md:h-7 rounded-lg bg-amber-500/10 text-amber-400 font-mono font-bold text-xs md:text-sm flex items-center justify-center shrink-0">
                        {index + 1}º
                      </span>
                    )}
                  </div>

                  {isResumido ? (
                    /* MODO RESUMIDO: 1 Linha Direta (Dr. Jorge Augusto Mendes - Presidente da Associação Brasileira de Lider....) */
                    <div className="flex-1 min-w-0 flex items-center gap-2 truncate text-sm md:text-base leading-normal">
                      {editingItem?.id === autoridade.id && editingItem?.field === 'nomeTratamento' ? (
                        <input
                          type="text"
                          value={tempItemValue}
                          style={{ width: `${Math.max((tempItemValue || '').length + 2, 8)}ch` }}
                          onChange={(e) => setTempItemValue(e.target.value)}
                          onBlur={handleSaveItemField}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSaveItemField();
                            if (e.key === 'Escape') setEditingItem(null);
                          }}
                          autoFocus
                          className="bg-black text-white font-normal px-1.5 py-0.5 rounded outline-none text-sm md:text-base max-w-full"
                        />
                      ) : (
                        <span
                          onDoubleClick={() => {
                            setEditingItem({ id: autoridade.id, field: 'nomeTratamento' });
                            setTempItemValue(autoridade.nomeTratamento);
                          }}
                          title="Duplo clique para editar Nome"
                          className={`${fontConfig.name} text-white cursor-pointer hover:underline truncate shrink-0 ${
                            isDone ? 'line-through text-zinc-500' : ''
                          }`}
                        >
                          {autoridade.nomeTratamento}
                        </span>
                      )}

                      <span className="text-zinc-500 font-normal select-none shrink-0">-</span>

                      {editingItem?.id === autoridade.id && editingItem?.field === 'cargo' ? (
                        <input
                          type="text"
                          value={tempItemValue}
                          style={{ width: `${Math.max((tempItemValue || '').length + 2, 8)}ch` }}
                          onChange={(e) => setTempItemValue(e.target.value)}
                          onBlur={handleSaveItemField}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSaveItemField();
                            if (e.key === 'Escape') setEditingItem(null);
                          }}
                          autoFocus
                          className="bg-black text-sky-400 font-semibold px-1.5 py-0.5 rounded outline-none text-xs md:text-sm max-w-full"
                        />
                      ) : (
                        <span
                          onDoubleClick={() => {
                            setEditingItem({ id: autoridade.id, field: 'cargo' });
                            setTempItemValue(autoridade.cargo);
                          }}
                          title="Duplo clique para editar Cargo"
                          className={`${fontConfig.role} text-sky-400 cursor-pointer hover:underline truncate ${
                            isDone ? 'text-zinc-500' : ''
                          }`}
                        >
                          {autoridade.cargo}
                        </span>
                      )}

                      {autoridade.instituicao ? (
                        <span className="text-sky-200/80 font-medium text-xs md:text-sm truncate shrink-0">
                          — {autoridade.instituicao}
                        </span>
                      ) : null}
                    </div>
                  ) : (
                    /* MODO EXPANDIDO: 2 Linhas com as 3 Cores (Âmbar, Esmeralda, Ciano) */
                    <div className="flex-1 min-w-0 flex flex-col justify-center space-y-0.5">
                      {/* LINHA 1: NOME (sem bold) | CARGO (Ciano) - LOCAL */}
                      <div className="flex items-center gap-1.5 flex-wrap text-white leading-tight">
                        {editingItem?.id === autoridade.id && editingItem?.field === 'nomeTratamento' ? (
                          <input
                            type="text"
                            value={tempItemValue}
                            style={{ width: `${Math.max((tempItemValue || '').length + 2, 8)}ch` }}
                            onChange={(e) => setTempItemValue(e.target.value)}
                            onBlur={handleSaveItemField}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleSaveItemField();
                              if (e.key === 'Escape') setEditingItem(null);
                            }}
                            autoFocus
                            className="bg-black text-white font-normal px-1.5 py-0.5 rounded outline-none text-sm md:text-base max-w-full"
                          />
                        ) : (
                          <span
                            onDoubleClick={() => {
                              setEditingItem({ id: autoridade.id, field: 'nomeTratamento' });
                              setTempItemValue(autoridade.nomeTratamento);
                            }}
                            title="Duplo clique para editar Nome"
                            className={`${fontConfig.name} text-white cursor-pointer hover:underline ${
                              isDone ? 'line-through text-zinc-500' : ''
                            }`}
                          >
                            {autoridade.nomeTratamento}
                          </span>
                        )}

                        <span className="text-zinc-600 font-normal select-none">|</span>

                        {editingItem?.id === autoridade.id && editingItem?.field === 'cargo' ? (
                          <input
                            type="text"
                            value={tempItemValue}
                            style={{ width: `${Math.max((tempItemValue || '').length + 2, 8)}ch` }}
                            onChange={(e) => setTempItemValue(e.target.value)}
                            onBlur={handleSaveItemField}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleSaveItemField();
                              if (e.key === 'Escape') setEditingItem(null);
                            }}
                            autoFocus
                            className="bg-black text-sky-400 font-semibold px-1.5 py-0.5 rounded outline-none text-xs md:text-sm max-w-full"
                          />
                        ) : (
                          <span
                            onDoubleClick={() => {
                              setEditingItem({ id: autoridade.id, field: 'cargo' });
                              setTempItemValue(autoridade.cargo);
                            }}
                            title="Duplo clique para editar Cargo"
                            className={`${fontConfig.role} text-sky-400 cursor-pointer hover:underline ${
                              isDone ? 'text-zinc-500' : ''
                            }`}
                          >
                            {autoridade.cargo}
                          </span>
                        )}

                        {autoridade.instituicao ? (
                          <>
                            <span className="text-zinc-600 font-normal select-none">-</span>
                            {editingItem?.id === autoridade.id && editingItem?.field === 'instituicao' ? (
                              <input
                                type="text"
                                value={tempItemValue}
                                style={{ width: `${Math.max((tempItemValue || '').length + 2, 8)}ch` }}
                                onChange={(e) => setTempItemValue(e.target.value)}
                                onBlur={handleSaveItemField}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') handleSaveItemField();
                                  if (e.key === 'Escape') setEditingItem(null);
                                }}
                                autoFocus
                                className="bg-black text-sky-200 font-medium px-1.5 py-0.5 rounded outline-none text-xs md:text-sm max-w-full"
                              />
                            ) : (
                              <span
                                onDoubleClick={() => {
                                  setEditingItem({ id: autoridade.id, field: 'instituicao' });
                                  setTempItemValue(autoridade.instituicao || '');
                                }}
                                title="Duplo clique para editar Local / Instituição"
                                className={`font-medium text-xs md:text-sm text-sky-200/90 cursor-pointer hover:underline ${
                                  isDone ? 'text-zinc-500' : ''
                                }`}
                              >
                                {autoridade.instituicao}
                              </span>
                            )}
                          </>
                        ) : null}
                      </div>

                      {/* LINHA 2: Status (Esmeralda) • Assento (Âmbar) | última alteração OPERADOR HH:MM. */}
                      <div className="flex items-center gap-1.5 text-xs md:text-sm text-zinc-400 font-mono leading-tight">
                        <span
                          onClick={() => {
                            const nextStatus =
                              autoridade.statusChegada === 'sentado'
                                ? 'chegou_foyer'
                                : autoridade.statusChegada === 'chegou_foyer'
                                ? 'a_caminho'
                                : 'sentado';
                            cerimonialService.updateStatusChegada(autoridade.id, nextStatus, 'Púlpito');
                          }}
                          title="Clique para alternar status (Presente / No foyer / A caminho)"
                          className={`font-bold cursor-pointer hover:underline shrink-0 ${
                            autoridade.statusChegada === 'sentado'
                              ? 'text-emerald-400'
                              : autoridade.statusChegada === 'chegou_foyer'
                              ? 'text-sky-400'
                              : 'text-amber-400'
                          }`}
                        >
                          {autoridade.statusChegada === 'sentado'
                            ? 'Presente'
                            : autoridade.statusChegada === 'chegou_foyer'
                            ? 'No foyer'
                            : 'A caminho'}
                        </span>

                        <span className="text-zinc-600 select-none">•</span>

                        {editingItem?.id === autoridade.id && editingItem?.field === 'assento' ? (
                          <input
                            type="text"
                            value={tempItemValue}
                            style={{ width: `${Math.max((tempItemValue || '').length + 2, 10)}ch` }}
                            onChange={(e) => setTempItemValue(e.target.value)}
                            onBlur={handleSaveItemField}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleSaveItemField();
                              if (e.key === 'Escape') setEditingItem(null);
                            }}
                            autoFocus
                            className="bg-black text-amber-300 font-medium font-mono px-1.5 py-0.5 rounded outline-none text-xs max-w-full"
                          />
                        ) : (
                          <span
                            onDoubleClick={() => {
                              setEditingItem({ id: autoridade.id, field: 'assento' });
                              setTempItemValue(autoridade.assento || 'assenta-se à mesa');
                            }}
                            title="Duplo clique para editar assento"
                            className="font-medium text-amber-300/90 cursor-pointer hover:underline truncate"
                          >
                            {autoridade.assento || 'assenta-se ao centro'}
                          </span>
                        )}

                        <span className="text-zinc-600 select-none">|</span>

                        <span className="text-[11px] md:text-xs text-zinc-400 shrink-0">
                          última alteração{' '}
                          <strong className="font-bold text-white uppercase">
                            {autoridade.atualizadoPor || autoridade.criadoPor}
                          </strong>{' '}
                          {autoridade.atualizadoEm || autoridade.criadoEm}.
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Botão de Check (Cor 2: Esmeralda) */}
                  <div className="shrink-0 pl-1">
                    <button
                      onClick={() => handleToggleAnunciado(autoridade.id)}
                      className={`flex items-center justify-center transition-all shadow-md active:scale-90 ${
                        isResumido
                          ? 'w-6 h-6 md:w-7 md:h-7 rounded-md'
                          : 'w-10 h-10 md:w-12 md:h-12 rounded-xl'
                      } ${
                        isDone
                          ? 'bg-zinc-900 text-zinc-600 hover:text-white'
                          : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-md shadow-emerald-500/25'
                      }`}
                      title={isDone ? 'Desfazer chamada' : 'Marcar como Lido / Anunciado'}
                    >
                      {isDone ? (
                        <RotateCcw className={isResumido ? 'w-3 h-3' : 'w-5 h-5'} />
                      ) : (
                        <Check className={isResumido ? 'w-3.5 h-3.5 stroke-[3]' : 'w-6 h-6 stroke-[3.5]'} />
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* --------------------------------------------------------
            ETAPA 3: REGISTRO DE AUTORIDADES NA PLATEIA NOBRE & SAUDAÇÃO
           -------------------------------------------------------- */}
        <section className="w-full space-y-2">
          <div className="w-full pb-2 px-1 flex items-center justify-between">
            <div className="flex-1 min-w-0">
              {editingConfigField === 'tituloEtapa3' ? (
                <textarea
                  rows={1}
                  value={tempConfigValue}
                  onChange={(e) => setTempConfigValue(e.target.value)}
                  onBlur={handleSaveConfigField}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSaveConfigField();
                    }
                    if (e.key === 'Escape') setEditingConfigField(null);
                  }}
                  autoFocus
                  className="w-full bg-black text-zinc-200 rounded px-1.5 py-0.5 text-base md:text-lg font-normal outline-none resize-none leading-snug"
                />
              ) : (
                <h2
                  onDoubleClick={() => {
                    setEditingConfigField('tituloEtapa3');
                    setTempConfigValue(state.config.tituloEtapa3 || 'Registro de autoridades na plateia nobre');
                  }}
                  title="Duplo clique para editar o título"
                  className="text-base md:text-lg font-normal text-zinc-200 cursor-pointer hover:underline"
                >
                  {state.config.tituloEtapa3 || 'Registro de autoridades na plateia nobre'}
                </h2>
              )}
              {editingConfigField === 'roteiroPlateiaIntro' ? (
                <textarea
                  rows={2}
                  value={tempConfigValue}
                  onChange={(e) => setTempConfigValue(e.target.value)}
                  onBlur={handleSaveConfigField}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSaveConfigField();
                    }
                    if (e.key === 'Escape') setEditingConfigField(null);
                  }}
                  autoFocus
                  className="w-full bg-black text-zinc-300 rounded px-1.5 py-0.5 text-xs md:text-sm italic font-medium outline-none resize-none mt-0.5 leading-snug"
                />
              ) : (
                <p
                  onDoubleClick={() => {
                    setEditingConfigField('roteiroPlateiaIntro');
                    setTempConfigValue(state.config.roteiroPlateiaIntro || 'Registramos e agradecemos a presença das autoridades que ocupam a primeira fileira:');
                  }}
                  title="Duplo clique para editar"
                  className="text-xs md:text-sm text-zinc-400 mt-0.5 italic font-medium cursor-pointer hover:underline whitespace-pre-line"
                >
                  &ldquo;{state.config.roteiroPlateiaIntro || 'Registramos e agradecemos a presença das autoridades que ocupam a primeira fileira:'}&rdquo;
                </p>
              )}
            </div>
          </div>

          <div className={`w-full transition-all duration-200 ${isResumido ? 'space-y-1 pl-4 md:pl-8' : 'space-y-2'}`}>
            {plateiaNobre.map((autoridade) => {
              const isRecent = recentFlashIds[autoridade.id];
              const isDone = autoridade.anunciado;
              const isBeingDragged = draggedId === autoridade.id;
              const isDropTarget = dragOverId === autoridade.id;

              return (
                <div
                  key={autoridade.id}
                  draggable={!isScrollLocked}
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
                    handleDrop(autoridade.id, 'plateia_nobre');
                  }}
                  onDragEnd={() => {
                    setDraggedId(null);
                    setDragOverId(null);
                  }}
                  className={`w-full relative rounded-xl transition-all duration-150 flex items-center justify-between gap-2 ${
                    isScrollLocked ? '' : 'cursor-grab active:cursor-grabbing'
                  } ${
                    isResumido ? 'py-1 px-2.5 md:px-3' : 'p-2 md:p-3'
                  } ${
                    isBeingDragged
                      ? 'opacity-30 scale-[0.98]'
                      : isDropTarget
                      ? 'ring-4 ring-sky-400/30 bg-slate-900'
                      : isRecent
                      ? 'bg-slate-900 shadow-2xl ring-2 ring-sky-400/60 animate-pulse'
                      : isDone
                      ? 'bg-black/60 opacity-35'
                      : 'bg-slate-950/90'
                  }`}
                >
                  <div className="shrink-0 text-zinc-500 flex items-center gap-1">
                    <GripVertical className="w-4 h-4 opacity-40 hover:text-sky-400" />
                    {isResumido && (
                      <span className="w-5 text-center text-sky-400 font-black text-base select-none shrink-0">
                        -
                      </span>
                    )}
                  </div>

                  {isResumido ? (
                    /* MODO RESUMIDO: 1 Linha Direta */
                    <div className="flex-1 min-w-0 flex items-center gap-2 truncate text-sm md:text-base leading-normal">
                      {editingItem?.id === autoridade.id && editingItem?.field === 'nomeTratamento' ? (
                        <input
                          type="text"
                          value={tempItemValue}
                          style={{ width: `${Math.max((tempItemValue || '').length + 2, 8)}ch` }}
                          onChange={(e) => setTempItemValue(e.target.value)}
                          onBlur={handleSaveItemField}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSaveItemField();
                            if (e.key === 'Escape') setEditingItem(null);
                          }}
                          autoFocus
                          className="bg-black text-white font-normal px-1.5 py-0.5 rounded outline-none text-sm md:text-base max-w-full"
                        />
                      ) : (
                        <span
                          onDoubleClick={() => {
                            setEditingItem({ id: autoridade.id, field: 'nomeTratamento' });
                            setTempItemValue(autoridade.nomeTratamento);
                          }}
                          title="Duplo clique para editar o nome"
                          className={`${fontConfig.name} text-white cursor-pointer hover:underline truncate shrink-0 ${
                            isDone ? 'line-through text-zinc-500' : ''
                          }`}
                        >
                          {autoridade.nomeTratamento}
                        </span>
                      )}

                      <span className="text-zinc-500 font-normal select-none shrink-0">-</span>

                      {editingItem?.id === autoridade.id && editingItem?.field === 'cargo' ? (
                        <input
                          type="text"
                          value={tempItemValue}
                          style={{ width: `${Math.max((tempItemValue || '').length + 2, 8)}ch` }}
                          onChange={(e) => setTempItemValue(e.target.value)}
                          onBlur={handleSaveItemField}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSaveItemField();
                            if (e.key === 'Escape') setEditingItem(null);
                          }}
                          autoFocus
                          className="bg-black text-sky-400 font-semibold px-1.5 py-0.5 rounded outline-none text-xs md:text-sm max-w-full"
                        />
                      ) : (
                        <span
                          onDoubleClick={() => {
                            setEditingItem({ id: autoridade.id, field: 'cargo' });
                            setTempItemValue(autoridade.cargo);
                          }}
                          title="Duplo clique para editar cargo"
                          className={`${fontConfig.role} text-sky-400 cursor-pointer hover:underline truncate ${
                            isDone ? 'text-zinc-500' : ''
                          }`}
                        >
                          {autoridade.cargo}
                        </span>
                      )}

                      {(autoridade.instituicao || autoridade.observacoes) ? (
                        <span className="text-sky-200/80 font-medium text-xs md:text-sm truncate shrink-0">
                          — {autoridade.instituicao || autoridade.observacoes}
                        </span>
                      ) : null}
                    </div>
                  ) : (
                    /* MODO EXPANDIDO: 2 Linhas com as 3 Cores */
                    <div className="flex-1 min-w-0 flex flex-col justify-center space-y-0.5">
                      {/* LINHA 1: NOME (sem bold) | CARGO (Ciano) - LOCAL */}
                      <div className="flex items-center gap-1.5 flex-wrap text-white leading-tight">
                        {editingItem?.id === autoridade.id && editingItem?.field === 'nomeTratamento' ? (
                          <input
                            type="text"
                            value={tempItemValue}
                            style={{ width: `${Math.max((tempItemValue || '').length + 2, 8)}ch` }}
                            onChange={(e) => setTempItemValue(e.target.value)}
                            onBlur={handleSaveItemField}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleSaveItemField();
                              if (e.key === 'Escape') setEditingItem(null);
                            }}
                            autoFocus
                            className="bg-black text-white font-normal px-1.5 py-0.5 rounded outline-none text-sm md:text-base max-w-full"
                          />
                        ) : (
                          <span
                            onDoubleClick={() => {
                              setEditingItem({ id: autoridade.id, field: 'nomeTratamento' });
                              setTempItemValue(autoridade.nomeTratamento);
                            }}
                            title="Duplo clique para editar o nome"
                            className={`${fontConfig.name} text-white cursor-pointer hover:underline ${
                              isDone ? 'line-through text-zinc-500' : ''
                            }`}
                          >
                            {autoridade.nomeTratamento}
                          </span>
                        )}

                        <span className="text-zinc-600 font-normal select-none">|</span>

                        {editingItem?.id === autoridade.id && editingItem?.field === 'cargo' ? (
                          <input
                            type="text"
                            value={tempItemValue}
                            style={{ width: `${Math.max((tempItemValue || '').length + 2, 8)}ch` }}
                            onChange={(e) => setTempItemValue(e.target.value)}
                            onBlur={handleSaveItemField}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleSaveItemField();
                              if (e.key === 'Escape') setEditingItem(null);
                            }}
                            autoFocus
                            className="bg-black text-sky-400 font-semibold px-1.5 py-0.5 rounded outline-none text-xs md:text-sm max-w-full"
                          />
                        ) : (
                          <span
                            onDoubleClick={() => {
                              setEditingItem({ id: autoridade.id, field: 'cargo' });
                              setTempItemValue(autoridade.cargo);
                            }}
                            title="Duplo clique para editar cargo"
                            className={`${fontConfig.role} text-sky-400 cursor-pointer hover:underline ${
                              isDone ? 'text-zinc-500' : ''
                            }`}
                          >
                            {autoridade.cargo}
                          </span>
                        )}

                        {(autoridade.instituicao || autoridade.observacoes) ? (
                          <>
                            <span className="text-zinc-600 font-normal select-none">-</span>
                            {editingItem?.id === autoridade.id && editingItem?.field === 'instituicao' ? (
                              <input
                                type="text"
                                value={tempItemValue}
                                style={{ width: `${Math.max((tempItemValue || '').length + 2, 8)}ch` }}
                                onChange={(e) => setTempItemValue(e.target.value)}
                                onBlur={handleSaveItemField}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') handleSaveItemField();
                                  if (e.key === 'Escape') setEditingItem(null);
                                }}
                                autoFocus
                                className="bg-black text-sky-200 font-medium px-1.5 py-0.5 rounded outline-none text-xs md:text-sm max-w-full"
                              />
                            ) : (
                              <span
                                onDoubleClick={() => {
                                  setEditingItem({ id: autoridade.id, field: 'instituicao' });
                                  setTempItemValue(autoridade.instituicao || autoridade.observacoes || '');
                                }}
                                title="Duplo clique para editar Local / Instituição"
                                className={`font-medium text-xs md:text-sm text-sky-200/90 cursor-pointer hover:underline ${
                                  isDone ? 'text-zinc-500' : ''
                                }`}
                              >
                                {autoridade.instituicao || autoridade.observacoes}
                              </span>
                            )}
                          </>
                        ) : null}
                      </div>

                      {/* LINHA 2: Presente (Esmeralda) • Plateia Nobre (Âmbar) | última alteração OPERADOR HH:MM. */}
                      <div className="flex items-center gap-1.5 text-xs md:text-sm text-zinc-400 font-mono leading-tight">
                        <span
                          onClick={() => {
                            const nextStatus =
                              autoridade.statusChegada === 'sentado'
                                ? 'chegou_foyer'
                                : autoridade.statusChegada === 'chegou_foyer'
                                ? 'a_caminho'
                                : 'sentado';
                            cerimonialService.updateStatusChegada(autoridade.id, nextStatus, 'Púlpito');
                          }}
                          title="Clique para alternar status (Presente / No foyer / A caminho)"
                          className={`font-bold cursor-pointer hover:underline shrink-0 ${
                            autoridade.statusChegada === 'sentado'
                              ? 'text-emerald-400'
                              : autoridade.statusChegada === 'chegou_foyer'
                              ? 'text-sky-400'
                              : 'text-amber-400'
                          }`}
                        >
                          {autoridade.statusChegada === 'sentado'
                            ? 'Presente'
                            : autoridade.statusChegada === 'chegou_foyer'
                            ? 'No foyer'
                            : 'A caminho'}
                        </span>

                        <span className="text-zinc-600 select-none">•</span>

                        {editingItem?.id === autoridade.id && editingItem?.field === 'assento' ? (
                          <input
                            type="text"
                            value={tempItemValue}
                            style={{ width: `${Math.max((tempItemValue || '').length + 2, 10)}ch` }}
                            onChange={(e) => setTempItemValue(e.target.value)}
                            onBlur={handleSaveItemField}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleSaveItemField();
                              if (e.key === 'Escape') setEditingItem(null);
                            }}
                            autoFocus
                            className="bg-black text-amber-300 font-medium font-mono px-1.5 py-0.5 rounded outline-none text-xs max-w-full"
                          />
                        ) : (
                          <span
                            onDoubleClick={() => {
                              setEditingItem({ id: autoridade.id, field: 'assento' });
                              setTempItemValue(autoridade.assento || 'assenta-se na 1ª fileira');
                            }}
                            title="Duplo clique para editar assento"
                            className="font-medium text-amber-300/90 cursor-pointer hover:underline truncate"
                          >
                            {autoridade.assento || 'assenta-se na 1ª fileira'}
                          </span>
                        )}

                        <span className="text-zinc-600 select-none">|</span>

                        <span className="text-[11px] md:text-xs text-zinc-400 shrink-0">
                          última alteração{' '}
                          <strong className="font-bold text-white uppercase">
                            {autoridade.atualizadoPor || autoridade.criadoPor}
                          </strong>{' '}
                          {autoridade.atualizadoEm || autoridade.criadoEm}.
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="shrink-0 pl-1">
                    <button
                      onClick={() => handleToggleAnunciado(autoridade.id)}
                      className={`flex items-center justify-center transition-all shadow-md active:scale-90 ${
                        isResumido
                          ? 'w-6 h-6 md:w-7 md:h-7 rounded-md'
                          : 'w-10 h-10 md:w-12 md:h-12 rounded-xl'
                      } ${
                        isDone
                          ? 'bg-zinc-900 text-zinc-600 hover:text-white'
                          : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-md shadow-emerald-500/25'
                      }`}
                      title={isDone ? 'Desfazer citação' : 'Marcar como Citado'}
                    >
                      {isDone ? (
                        <RotateCcw className={isResumido ? 'w-3 h-3' : 'w-5 h-5'} />
                      ) : (
                        <Check className={isResumido ? 'w-3.5 h-3.5 stroke-[3]' : 'w-6 h-6 stroke-[3.5]'} />
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Saudação da Comunidade */}
          <div className="w-full rounded-xl md:rounded-2xl p-3 md:p-4 bg-zinc-950 text-zinc-300">
            {editingConfigField === 'roteiroPlateiaOutros' ? (
              <textarea
                rows={2}
                value={tempConfigValue}
                onChange={(e) => setTempConfigValue(e.target.value)}
                onBlur={handleSaveConfigField}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSaveConfigField();
                  }
                  if (e.key === 'Escape') setEditingConfigField(null);
                }}
                autoFocus
                className="w-full bg-black text-white rounded-xl p-2 text-xs md:text-sm font-serif font-bold italic outline-none"
              />
            ) : (
              <p
                onDoubleClick={() => {
                  setEditingConfigField('roteiroPlateiaOutros');
                  setTempConfigValue(state.config.roteiroPlateiaOutros);
                }}
                title="Duplo clique para editar saudação da comunidade"
                className="text-xs md:text-sm font-serif font-bold italic cursor-pointer hover:underline text-zinc-300"
              >
                &ldquo;{state.config.roteiroPlateiaOutros}&rdquo;
              </p>
            )}
          </div>
        </section>

        {/* --------------------------------------------------------
            ETAPA 4: HINO NACIONAL BRASILEIRO
           -------------------------------------------------------- */}
        <section className="w-full space-y-2">
          <div className="w-full pb-2 px-1 flex items-center justify-between">
            {editingConfigField === 'tituloEtapa4' ? (
              <textarea
                rows={1}
                value={tempConfigValue}
                onChange={(e) => setTempConfigValue(e.target.value)}
                onBlur={handleSaveConfigField}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSaveConfigField();
                  }
                  if (e.key === 'Escape') setEditingConfigField(null);
                }}
                autoFocus
                className="w-full bg-black text-zinc-200 rounded px-1.5 py-0.5 text-base md:text-lg font-normal outline-none resize-none leading-snug"
              />
            ) : (
              <h2
                onDoubleClick={() => {
                  setEditingConfigField('tituloEtapa4');
                  setTempConfigValue(state.config.tituloEtapa4 || 'Hino Nacional Brasileiro');
                }}
                title="Duplo clique para editar o título"
                className="text-base md:text-lg font-normal text-zinc-200 cursor-pointer hover:underline"
              >
                {state.config.tituloEtapa4 || 'Hino Nacional Brasileiro'}
              </h2>
            )}
            <Music className="w-4 h-4 text-white" />
          </div>

          <div
            className={`w-full rounded-xl md:rounded-2xl p-3 md:p-4 transition-all flex items-center justify-between gap-3 ${
              state.config.hinoConcluido
                ? 'bg-black opacity-35'
                : 'bg-zinc-950 text-white shadow-xl'
            }`}
          >
            <div className="flex-1 min-w-0">
              {editingConfigField === 'roteiroHino' ? (
                <textarea
                  rows={2}
                  value={tempConfigValue}
                  onChange={(e) => setTempConfigValue(e.target.value)}
                  onBlur={handleSaveConfigField}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSaveConfigField();
                    }
                    if (e.key === 'Escape') setEditingConfigField(null);
                  }}
                  autoFocus
                  className="w-full bg-black text-white rounded-xl p-2 font-serif font-bold italic text-sm md:text-base outline-none"
                />
              ) : (
                <p
                  onDoubleClick={() => {
                    setEditingConfigField('roteiroHino');
                    setTempConfigValue(state.config.roteiroHino);
                  }}
                  title="Duplo clique para editar"
                  className={`${fontConfig.script} font-serif italic cursor-pointer hover:underline ${
                    state.config.hinoConcluido ? 'line-through text-zinc-500' : 'text-white'
                  }`}
                >
                  &ldquo;{state.config.roteiroHino}&rdquo;
                </p>
              )}
            </div>

            <button
              onClick={() => cerimonialService.toggleHino('Púlpito (Mestre de Cerimônias)')}
              className={`w-11 h-11 md:w-13 md:h-13 rounded-2xl flex items-center justify-center transition-all shadow-xl active:scale-90 shrink-0 ${
                state.config.hinoConcluido
                  ? 'bg-zinc-900 text-zinc-500 hover:text-white'
                  : 'bg-white text-black hover:bg-zinc-200'
              }`}
              title={state.config.hinoConcluido ? 'Desmarcar Hino' : 'Marcar Hino como Executado'}
            >
              {state.config.hinoConcluido ? <RotateCcw className="w-5 h-5" /> : <Check className="w-6 h-6 stroke-[3.5]" />}
            </button>
          </div>
        </section>

        {/* --------------------------------------------------------
            ETAPA 5: VÍDEO INSTITUCIONAL / APRESENTAÇÃO
           -------------------------------------------------------- */}
        <section className="w-full space-y-2">
          <div className="w-full pb-2 px-1 flex items-center justify-between">
            {editingConfigField === 'tituloEtapa5' ? (
              <textarea
                rows={1}
                value={tempConfigValue}
                onChange={(e) => setTempConfigValue(e.target.value)}
                onBlur={handleSaveConfigField}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSaveConfigField();
                  }
                  if (e.key === 'Escape') setEditingConfigField(null);
                }}
                autoFocus
                className="w-full bg-black text-zinc-200 rounded px-1.5 py-0.5 text-base md:text-lg font-normal outline-none resize-none leading-snug"
              />
            ) : (
              <h2
                onDoubleClick={() => {
                  setEditingConfigField('tituloEtapa5');
                  setTempConfigValue(state.config.tituloEtapa5 || 'Vídeo institucional / Apresentação');
                }}
                title="Duplo clique para editar o título"
                className="text-base md:text-lg font-normal text-zinc-200 cursor-pointer hover:underline"
              >
                {state.config.tituloEtapa5 || 'Vídeo institucional / Apresentação'}
              </h2>
            )}
            <Video className="w-4 h-4 text-white" />
          </div>

          <div
            className={`w-full rounded-xl md:rounded-2xl p-3 md:p-4 transition-all flex items-center justify-between gap-3 ${
              state.config.videoConcluido
                ? 'bg-black opacity-35'
                : 'bg-zinc-950 text-white shadow-xl'
            }`}
          >
            <div className="flex-1 min-w-0">
              {editingConfigField === 'roteiroVideo' ? (
                <textarea
                  rows={2}
                  value={tempConfigValue}
                  onChange={(e) => setTempConfigValue(e.target.value)}
                  onBlur={handleSaveConfigField}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSaveConfigField();
                    }
                    if (e.key === 'Escape') setEditingConfigField(null);
                  }}
                  autoFocus
                  className="w-full bg-black text-white rounded-xl p-2 font-serif font-bold italic text-sm md:text-base outline-none"
                />
              ) : (
                <p
                  onDoubleClick={() => {
                    setEditingConfigField('roteiroVideo');
                    setTempConfigValue(state.config.roteiroVideo);
                  }}
                  title="Duplo clique para editar"
                  className={`${fontConfig.script} font-serif italic cursor-pointer hover:underline ${
                    state.config.videoConcluido ? 'line-through text-zinc-500' : 'text-white'
                  }`}
                >
                  &ldquo;{state.config.roteiroVideo}&rdquo;
                </p>
              )}
            </div>

            <button
              onClick={() => cerimonialService.toggleVideo('Púlpito (Mestre de Cerimônias)')}
              className={`w-11 h-11 md:w-13 md:h-13 rounded-2xl flex items-center justify-center transition-all shadow-xl active:scale-90 shrink-0 ${
                state.config.videoConcluido
                  ? 'bg-zinc-900 text-zinc-500 hover:text-white'
                  : 'bg-white text-black hover:bg-zinc-200'
              }`}
              title={state.config.videoConcluido ? 'Desmarcar Vídeo' : 'Marcar Vídeo como Apresentado'}
            >
              {state.config.videoConcluido ? <RotateCcw className="w-5 h-5" /> : <Check className="w-6 h-6 stroke-[3.5]" />}
            </button>
          </div>
        </section>

        {/* --------------------------------------------------------
            ETAPA 6: PALAVRA DAS AUTORIDADES & ORDEM DE FALA
           -------------------------------------------------------- */}
        <section className="w-full space-y-2">
          <div className="w-full pb-2 px-1 flex items-center justify-between">
            {editingConfigField === 'tituloEtapa6' ? (
              <textarea
                rows={1}
                value={tempConfigValue}
                onChange={(e) => setTempConfigValue(e.target.value)}
                onBlur={handleSaveConfigField}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSaveConfigField();
                  }
                  if (e.key === 'Escape') setEditingConfigField(null);
                }}
                autoFocus
                className="w-full bg-black text-zinc-200 rounded px-1.5 py-0.5 text-base md:text-lg font-normal outline-none resize-none leading-snug"
              />
            ) : (
              <h2
                onDoubleClick={() => {
                  setEditingConfigField('tituloEtapa6');
                  setTempConfigValue(state.config.tituloEtapa6 || 'Palavra das autoridades e ordem de fala');
                }}
                title="Duplo clique para editar o título"
                className="text-base md:text-lg font-normal text-zinc-200 cursor-pointer hover:underline"
              >
                {state.config.tituloEtapa6 || 'Palavra das autoridades e ordem de fala'}
              </h2>
            )}
            <UserCheck className="w-4 h-4 text-white" />
          </div>

          <div className="w-full space-y-2">
            {(state.config.ordemFalas || []).map((fala, fIndex) => {
              return (
                <div
                  key={fala.id}
                  className={`w-full rounded-xl md:rounded-2xl p-2.5 md:p-3 transition-all flex items-center justify-between gap-3 ${
                    fala.concluido
                      ? 'bg-black opacity-35 hover:opacity-70'
                      : 'bg-zinc-950 shadow-xl'
                  }`}
                >
                  <div className="flex-1 min-w-0 space-y-0.5">
                    <div className="text-xs md:text-sm text-zinc-400 italic font-bold">
                      {editingFala?.id === fala.id && editingFala?.field === 'introducaoMestre' ? (
                        <textarea
                          rows={2}
                          value={tempFalaValue}
                          onChange={(e) => setTempFalaValue(e.target.value)}
                          onBlur={handleSaveFalaField}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                              e.preventDefault();
                              handleSaveFalaField();
                            }
                            if (e.key === 'Escape') setEditingFala(null);
                          }}
                          autoFocus
                          className="w-full bg-black text-zinc-300 rounded px-1.5 py-0.5 text-xs md:text-sm italic font-bold outline-none resize-none leading-snug"
                        />
                      ) : (
                        <span
                          onDoubleClick={() => {
                            setEditingFala({ id: fala.id, field: 'introducaoMestre' });
                            setTempFalaValue(fala.introducaoMestre);
                          }}
                          title="Duplo clique para editar introdução"
                          className="cursor-pointer hover:underline whitespace-pre-line"
                        >
                          &ldquo;{fala.introducaoMestre}&rdquo;
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="w-6 h-6 rounded-lg bg-zinc-900 text-white font-mono font-black text-xs flex items-center justify-center shrink-0">
                        {fIndex + 1}º
                      </span>

                      {editingFala?.id === fala.id && editingFala?.field === 'oradorNome' ? (
                        <input
                          type="text"
                          value={tempFalaValue}
                          style={{ width: `${Math.max((tempFalaValue || '').length + 2, 8)}ch` }}
                          onChange={(e) => setTempFalaValue(e.target.value)}
                          onBlur={handleSaveFalaField}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSaveFalaField();
                            if (e.key === 'Escape') setEditingFala(null);
                          }}
                          autoFocus
                          className="bg-black text-white font-black rounded px-2 py-0.5 text-sm outline-none max-w-full"
                        />
                      ) : (
                        <h4
                          onDoubleClick={() => {
                            setEditingFala({ id: fala.id, field: 'oradorNome' });
                            setTempFalaValue(fala.oradorNome);
                          }}
                          title="Duplo clique para editar orador"
                          className={`${fontConfig.name} cursor-pointer hover:underline ${
                            fala.concluido ? 'line-through text-zinc-500' : 'text-white'
                          }`}
                        >
                          {fala.oradorNome}
                        </h4>
                      )}

                      {editingFala?.id === fala.id && editingFala?.field === 'cargoEntidade' ? (
                        <input
                          type="text"
                          value={tempFalaValue}
                          style={{ width: `${Math.max((tempFalaValue || '').length + 2, 8)}ch` }}
                          onChange={(e) => setTempFalaValue(e.target.value)}
                          onBlur={handleSaveFalaField}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSaveFalaField();
                            if (e.key === 'Escape') setEditingFala(null);
                          }}
                          autoFocus
                          className="bg-black text-zinc-300 font-bold rounded px-2 py-0.5 text-xs md:text-sm outline-none max-w-full"
                        />
                      ) : (
                        <span
                          onDoubleClick={() => {
                            setEditingFala({ id: fala.id, field: 'cargoEntidade' });
                            setTempFalaValue(fala.cargoEntidade);
                          }}
                          title="Duplo clique para editar cargo"
                          className="text-xs md:text-sm text-zinc-400 font-bold cursor-pointer hover:underline"
                        >
                          — {fala.cargoEntidade}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="shrink-0 pl-1">
                    <button
                      onClick={() => cerimonialService.toggleFalaOrador(fala.id, 'Púlpito (Mestre de Cerimônias)')}
                      className={`w-11 h-11 md:w-13 md:h-13 rounded-2xl flex items-center justify-center transition-all shadow-xl active:scale-90 ${
                        fala.concluido
                          ? 'bg-zinc-900 text-zinc-500 hover:text-white'
                          : 'bg-white text-black hover:bg-zinc-200'
                      }`}
                      title={fala.concluido ? 'Desmarcar orador' : 'Marcar fala como proferida'}
                    >
                      {fala.concluido ? <RotateCcw className="w-5 h-5" /> : <Check className="w-6 h-6 stroke-[3.5]" />}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* --------------------------------------------------------
            ETAPA 7: ENCERRAMENTO DA SOLENIDADE
           -------------------------------------------------------- */}
        <section className="w-full space-y-2 pb-12">
          <div className="w-full pb-2 px-1 flex items-center justify-between">
            {editingConfigField === 'tituloEtapa7' ? (
              <textarea
                rows={1}
                value={tempConfigValue}
                onChange={(e) => setTempConfigValue(e.target.value)}
                onBlur={handleSaveConfigField}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSaveConfigField();
                  }
                  if (e.key === 'Escape') setEditingConfigField(null);
                }}
                autoFocus
                className="w-full bg-black text-zinc-200 rounded px-1.5 py-0.5 text-base md:text-lg font-normal outline-none resize-none leading-snug"
              />
            ) : (
              <h2
                onDoubleClick={() => {
                  setEditingConfigField('tituloEtapa7');
                  setTempConfigValue(state.config.tituloEtapa7 || 'Encerramento da solenidade');
                }}
                title="Duplo clique para editar o título"
                className="text-base md:text-lg font-normal text-zinc-200 cursor-pointer hover:underline"
              >
                {state.config.tituloEtapa7 || 'Encerramento da solenidade'}
              </h2>
            )}
            <Volume2 className="w-4 h-4 text-white" />
          </div>

          <div className="w-full rounded-xl md:rounded-2xl p-4 md:p-6 bg-zinc-950 text-white shadow-2xl">
            {editingConfigField === 'roteiroEncerramento' ? (
              <div className="space-y-2">
                <textarea
                  rows={3}
                  value={tempConfigValue}
                  onChange={(e) => setTempConfigValue(e.target.value)}
                  onBlur={handleSaveConfigField}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSaveConfigField();
                    }
                    if (e.key === 'Escape') setEditingConfigField(null);
                  }}
                  autoFocus
                  className="w-full bg-black text-white rounded-xl p-3 font-serif font-bold italic text-base md:text-xl outline-none"
                />
                <div className="flex justify-end gap-2 text-xs font-bold">
                  <button onClick={() => setEditingConfigField(null)} className="px-3 py-1 rounded bg-zinc-800 text-white">
                    Cancelar
                  </button>
                  <button onClick={handleSaveConfigField} className="px-3 py-1 rounded bg-white text-black font-black">
                    Salvar
                  </button>
                </div>
              </div>
            ) : (
              <p
                onDoubleClick={() => {
                  setEditingConfigField('roteiroEncerramento');
                  setTempConfigValue(state.config.roteiroEncerramento || '');
                }}
                title="Duplo clique para editar encerramento"
                className={`${fontConfig.script} font-serif italic text-center md:text-left cursor-pointer hover:underline whitespace-pre-line`}
              >
                &ldquo;{state.config.roteiroEncerramento}&rdquo;
              </p>
            )}
          </div>
        </section>
      </main>
    </div>
  );
};
