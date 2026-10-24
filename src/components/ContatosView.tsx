import React, { useState } from 'react';
import { Phone, MessageSquare, Building2, Shield, Plus, Search, Mail, ExternalLink } from 'lucide-react';
import { ContatoInstitucional } from '../types';
import { DADOS_INICIAIS_CONTATOS } from '../services/contatosData';

export const ContatosView: React.FC = () => {
  const [contatos, setContatos] = useState<ContatoInstitucional[]>(DADOS_INICIAIS_CONTATOS);
  const [filtroInstituicao, setFiltroInstituicao] = useState('Todas');
  const [busca, setBusca] = useState('');
  const [novaModal, setNovaModal] = useState(false);
  const [novoNome, setNovoNome] = useState('');
  const [novoCargo, setNovoCargo] = useState('');
  const [novaInst, setNovaInst] = useState<ContatoInstitucional['instituicao']>('Marinha');
  const [novoCelular, setNovoCelular] = useState('');
  const [novoGrupo, setNovoGrupo] = useState('');
  const [novasNotas, setNovasNotas] = useState('');

  const instituicoes = ['Todas', 'Marinha', 'Exército', 'FAB', 'Polícia Militar', 'Bombeiros', 'Hotel', 'Restaurante', 'Autoridade Civil'];

  const getInstBadge = (inst: ContatoInstitucional['instituicao']) => {
    switch (inst) {
      case 'Marinha':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/30';
      case 'Exército':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
      case 'FAB':
        return 'bg-sky-500/10 text-sky-400 border-sky-500/30';
      case 'Polícia Militar':
        return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30';
      case 'Bombeiros':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/30';
      case 'Hotel':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
      case 'Restaurante':
        return 'bg-orange-500/10 text-orange-400 border-orange-500/30';
      default:
        return 'bg-purple-500/10 text-purple-400 border-purple-500/30';
    }
  };

  const abrirWhatsApp = (numero: string) => {
    const limpo = numero.replace(/\D/g, '');
    const url = `https://wa.me/55${limpo}`;
    window.open(url, '_blank');
  };

  const adicionarContato = (e: React.FormEvent) => {
    e.preventDefault();
    if (!novoNome || !novoCelular) return;

    const novo: ContatoInstitucional = {
      id: `ct-${Date.now()}`,
      nome: novoNome,
      cargoPosto: novoCargo,
      instituicao: novaInst,
      celular: novoCelular,
      whatsappGrupo: novoGrupo,
      notas: novasNotas
    };

    setContatos([...contatos, novo]);
    setNovaModal(false);
    setNovoNome('');
    setNovoCargo('');
    setNovoCelular('');
    setNovoGrupo('');
    setNovasNotas('');
  };

  const filtrados = contatos.filter((c) => {
    const matchInst = filtroInstituicao === 'Todas' || c.instituicao === filtroInstituicao;
    const matchTexto =
      c.nome.toLowerCase().includes(busca.toLowerCase()) ||
      c.cargoPosto.toLowerCase().includes(busca.toLowerCase()) ||
      (c.notas && c.notas.toLowerCase().includes(busca.toLowerCase()));
    return matchInst && matchTexto;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-amber-950/20 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider">
            <Shield className="w-4 h-4" /> Dossiê de Contatos & Reconhecimento Técnico
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white mt-1">
            Comandantes Militares, Hotéis & Autoridades Locais
          </h2>
          <p className="text-sm text-slate-300 mt-1 max-w-2xl">
            Rede de contatos montada desde a pré-visita: Marinha, Exército, FAB, PM, gerentes de hotel e restaurantes.
          </p>
        </div>

        <button
          onClick={() => setNovaModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 rounded-xl text-xs font-bold text-slate-950 transition-all shadow-lg shadow-amber-500/20 active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Novo Contato</span>
        </button>
      </div>

      {/* Filtros e Busca */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por nome, posto, comando militar ou notas..."
            className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500/50"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {instituicoes.slice(0, 5).map((inst) => (
            <button
              key={inst}
              onClick={() => setFiltroInstituicao(inst)}
              className={`px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                filtroInstituicao === inst
                  ? 'bg-amber-500 text-slate-950 font-bold'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {inst}
            </button>
          ))}
        </div>
      </div>

      {/* Grid de Contatos */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtrados.map((contato) => (
          <div
            key={contato.id}
            className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 shadow-lg flex flex-col justify-between transition-all"
          >
            <div>
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getInstBadge(contato.instituicao)}`}>
                  {contato.instituicao}
                </span>
                {contato.whatsappGrupo && (
                  <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 truncate max-w-[140px]">
                    {contato.whatsappGrupo}
                  </span>
                )}
              </div>

              <div className="mt-3.5">
                <h3 className="font-bold text-white text-base leading-snug">{contato.nome}</h3>
                <p className="text-xs text-amber-400 font-medium mt-0.5">{contato.cargoPosto}</p>
              </div>

              {contato.notas && (
                <div className="mt-3 p-3 bg-slate-950/60 rounded-xl border border-slate-800/80 text-xs text-slate-300">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Acordo / Ponto Focal:
                  </span>
                  {contato.notas}
                </div>
              )}
            </div>

            {/* Ações Rápidas: Chamar no WhatsApp ou Ligar */}
            <div className="mt-4 pt-3 border-t border-slate-800 flex items-center gap-2">
              <button
                onClick={() => abrirWhatsApp(contato.celular)}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-emerald-600/20"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </button>

              <a
                href={`tel:${contato.celular}`}
                className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold border border-slate-700 transition-colors flex items-center gap-1.5"
              >
                <Phone className="w-3.5 h-3.5 text-amber-400" />
                <span>Ligar</span>
              </a>
            </div>
          </div>
        ))}
      </div>

      {/* Modal Novo Contato */}
      {novaModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-white">Cadastrar Autoridade / Ponto Focal</h3>
            <p className="text-xs text-slate-400 mt-1">
              Guarde os dados obtidos nas reuniões prévias para contato rápido durante a operação.
            </p>

            <form onSubmit={adicionarContato} className="mt-4 space-y-3.5">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Nome Completo</label>
                <input
                  type="text"
                  required
                  value={novoNome}
                  onChange={(e) => setNovoNome(e.target.value)}
                  placeholder="Ex: Capitão de Mar e Guerra Duarte"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Instituição</label>
                  <select
                    value={novaInst}
                    onChange={(e) => setNovaInst(e.target.value as ContatoInstitucional['instituicao'])}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-500"
                  >
                    <option value="Marinha">Marinha do Brasil</option>
                    <option value="Exército">Exército Brasileiro</option>
                    <option value="FAB">Força Aérea Brasileira</option>
                    <option value="Polícia Militar">Polícia Militar</option>
                    <option value="Bombeiros">Corpo de Bombeiros</option>
                    <option value="Hotel">Hotel / Centro de Eventos</option>
                    <option value="Restaurante">Restaurante / Buffet</option>
                    <option value="Autoridade Civil">Autoridade Civil / Prefeitura</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Posto / Cargo</label>
                  <input
                    type="text"
                    required
                    value={novoCargo}
                    onChange={(e) => setNovoCargo(e.target.value)}
                    placeholder="Ex: Comandante da Guarnição"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Celular / WhatsApp</label>
                  <input
                    type="text"
                    required
                    value={novoCelular}
                    onChange={(e) => setNovoCelular(e.target.value)}
                    placeholder="(41) 99999-9999"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Grupo WhatsApp</label>
                  <input
                    type="text"
                    value={novoGrupo}
                    onChange={(e) => setNovoGrupo(e.target.value)}
                    placeholder="Ex: Alinhamento Batedores"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Notas / Acordos Pré-Evento</label>
                <textarea
                  rows={2}
                  value={novasNotas}
                  onChange={(e) => setNovasNotas(e.target.value)}
                  placeholder="Ex: Acertado apoio com viaturas ou gerador de emergência..."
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
                  Salvar Contato
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
