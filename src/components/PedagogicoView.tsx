import React, { useState } from 'react';
import { Presentation, ExternalLink, HardDrive, Download, UserCheck, Plus, CheckCircle, Search, MonitorPlay } from 'lucide-react';
import { PalestraPedagogica } from '../types';
import { DADOS_INICIAIS_PALESTRAS, formatarTipoMidia } from '../services/googleDrive';

export const PedagogicoView: React.FC = () => {
  const [palestras, setPalestras] = useState<PalestraPedagogica[]>(DADOS_INICIAIS_PALESTRAS);
  const [busca, setBusca] = useState('');
  const [novaModal, setNovaModal] = useState(false);
  const [novoTitulo, setNovoTitulo] = useState('');
  const [novoPalestrante, setNovoPalestrante] = useState('');
  const [novoCargo, setNovoCargo] = useState('');
  const [novoHorario, setNovoHorario] = useState('10:00 - 11:00');
  const [novaSala, setNovaSala] = useState('Plenária Principal');
  const [novoTipo, setNovoTipo] = useState<PalestraPedagogica['tipoMidia']>('canva');
  const [novoLink, setNovoLink] = useState('');

  const alternarDownloadOffline = (id: string) => {
    setPalestras(
      palestras.map((p) => (p.id === id ? { ...p, baixadoOffline: !p.baixadoOffline } : p))
    );
  };

  const adicionarPalestra = (e: React.FormEvent) => {
    e.preventDefault();
    if (!novoTitulo || !novoPalestrante) return;

    const nova: PalestraPedagogica = {
      id: `pal-${Date.now()}`,
      titulo: novoTitulo,
      palestrante: novoPalestrante,
      cargo: novoCargo || 'Palestrante Convidado',
      horario: novoHorario,
      sala: novaSala,
      tipoMidia: novoTipo,
      driveUrl: novoLink || 'https://drive.google.com',
      baixadoOffline: false
    };

    setPalestras([...palestras, nova]);
    setNovaModal(false);
    setNovoTitulo('');
    setNovoPalestrante('');
    setNovoCargo('');
    setNovoLink('');
  };

  const filtradas = palestras.filter(
    (p) =>
      p.titulo.toLowerCase().includes(busca.toLowerCase()) ||
      p.palestrante.toLowerCase().includes(busca.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header Pedagógico */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950/30 to-slate-900 border border-indigo-500/20 rounded-2xl p-5 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-indigo-400 text-xs font-bold uppercase tracking-wider">
            <Presentation className="w-4 h-4" /> Módulo Pedagógico & Central de Projeção
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white mt-1">
            Palestrantes, Currículos & Apresentações
          </h2>
          <p className="text-sm text-slate-300 mt-1 max-w-2xl">
            Repositório oficial sincronizado com o Google Drive institucional, Canva, Gamma e arquivos PowerPoint para exibição sem falhas.
          </p>
        </div>

        <button
          onClick={() => setNovaModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 rounded-xl text-xs font-bold text-slate-950 transition-all shadow-lg shadow-amber-500/20 active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Cadastrar Palestra</span>
        </button>
      </div>

      {/* Caixa de Busca */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar palestra por título, tema ou nome do palestrante..."
          className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500/50"
        />
      </div>

      {/* Cards de Palestras */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtradas.map((palestra) => {
          const midia = formatarTipoMidia(palestra.tipoMidia);
          return (
            <div
              key={palestra.id}
              className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 shadow-lg flex flex-col justify-between transition-all"
            >
              <div>
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${midia.color}`}>
                    {midia.label}
                  </span>
                  <span className="text-xs font-mono text-amber-400 font-semibold">
                    {palestra.horario}
                  </span>
                </div>

                <div className="mt-4">
                  <h3 className="font-bold text-white text-base leading-snug">{palestra.titulo}</h3>
                  <div className="mt-2.5 flex items-center gap-2 text-xs">
                    <UserCheck className="w-4 h-4 text-indigo-400 shrink-0" />
                    <div>
                      <strong className="text-slate-200">{palestra.palestrante}</strong>
                      <div className="text-[11px] text-slate-400">{palestra.cargo}</div>
                    </div>
                  </div>
                </div>

                <div className="mt-3.5 text-xs text-slate-400 bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/80">
                  <div className="font-semibold text-slate-300">Local de Projeção:</div>
                  <div>{palestra.sala}</div>
                </div>

                {palestra.resumoBio && (
                  <p className="text-[11px] text-slate-400 mt-2.5 line-clamp-2 italic">
                    "{palestra.resumoBio}"
                  </p>
                )}
              </div>

              {/* Botões de Ação Audiovisual */}
              <div className="mt-5 pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
                <a
                  href={palestra.driveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold border border-slate-700 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
                  <span>Abrir Slides</span>
                </a>

                <button
                  onClick={() => alternarDownloadOffline(palestra.id)}
                  title="Marcar se o arquivo já está na máquina do switcher para contingência"
                  className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                    palestra.baixadoOffline
                      ? 'bg-emerald-950/40 text-emerald-400 border-emerald-500/30'
                      : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                  }`}
                >
                  {palestra.baixadoOffline ? (
                    <>
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                      <span>No Switcher</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-3.5 h-3.5" />
                      <span>Baixar Local</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Nova Palestra */}
      {novaModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-white">Cadastrar Palestra & Apresentação</h3>
            <p className="text-xs text-slate-400 mt-1">
              Vincule o link do Google Drive, Canva ou Gamma para o operador de audiovisual.
            </p>

            <form onSubmit={adicionarPalestra} className="mt-4 space-y-3.5">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Título da Palestra</label>
                <input
                  type="text"
                  required
                  value={novoTitulo}
                  onChange={(e) => setNovoTitulo(e.target.value)}
                  placeholder="Ex: Soberania, Defesa e Geopolítica"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Nome do Palestrante</label>
                <input
                  type="text"
                  required
                  value={novoPalestrante}
                  onChange={(e) => setNovoPalestrante(e.target.value)}
                  placeholder="Ex: Alm. Marcos Silva"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Tipo de Mídia</label>
                  <select
                    value={novoTipo}
                    onChange={(e) => setNovoTipo(e.target.value as PalestraPedagogica['tipoMidia'])}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-500"
                  >
                    <option value="canva">Canva Pro</option>
                    <option value="gamma">Gamma App</option>
                    <option value="ppt">PowerPoint (PPTX)</option>
                    <option value="pdf">Documento PDF</option>
                    <option value="drive">Pasta Google Drive</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Horário</label>
                  <input
                    type="text"
                    value={novoHorario}
                    onChange={(e) => setNovoHorario(e.target.value)}
                    placeholder="Ex: 09:00 - 10:15"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Link de Acesso (Drive / Canva / Gamma)</label>
                <input
                  type="url"
                  value={novoLink}
                  onChange={(e) => setNovoLink(e.target.value)}
                  placeholder="https://drive.google.com/... ou https://canva.com/..."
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
                  Salvar Palestra
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
