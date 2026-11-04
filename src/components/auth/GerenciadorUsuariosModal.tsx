import React, { useState, useEffect } from 'react';
import { 
  X, 
  UserPlus, 
  ShieldCheck, 
  Trash2, 
  UserX, 
  CheckCircle, 
  AlertCircle, 
  Search, 
  Mail, 
  User, 
  Briefcase, 
  ShieldAlert, 
  Tablet, 
  Laptop 
} from 'lucide-react';
import { authService } from '../../services/authService';
import { UsuarioAutorizado, UserRole, UsuarioLogado } from '../../types/auth';

interface GerenciadorUsuariosModalProps {
  isOpen: boolean;
  onClose: () => void;
  usuarioAtual: UsuarioLogado;
}

export const GerenciadorUsuariosModal: React.FC<GerenciadorUsuariosModalProps> = ({
  isOpen,
  onClose,
  usuarioAtual
}) => {
  const [usuarios, setUsuarios] = useState<UsuarioAutorizado[]>([]);
  const [termoBusca, setTermoBusca] = useState('');
  const [mostrarFormNovo, setMostrarFormNovo] = useState(false);
  const [novoEmail, setNovoEmail] = useState('');
  const [novoNome, setNovoNome] = useState('');
  const [novoCargo, setNovoCargo] = useState('');
  const [novoRole, setNovoRole] = useState<UserRole>('operador');
  const [erroForm, setErroForm] = useState<string | null>(null);
  const [sucessoForm, setSucessoForm] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const unsub = authService.subscribeUsuariosAutorizados((lista) => {
        setUsuarios(lista);
      });
      return () => unsub();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCadastrar = async (e: React.FormEvent) => {
    e.preventDefault();
    setErroForm(null);
    setSucessoForm(null);

    if (!novoEmail.trim()) {
      setErroForm('Informe o e-mail da conta Google.');
      return;
    }
    if (!novoNome.trim()) {
      setErroForm('Informe o nome da pessoa ou identificação do tablet.');
      return;
    }

    try {
      setSalvando(true);
      await authService.cadastrarUsuario({
        email: novoEmail.trim(),
        nome: novoNome.trim(),
        cargo: novoCargo.trim() || 'Equipe do Evento',
        role: novoRole,
        cadastradoPor: usuarioAtual.email
      });

      setSucessoForm(`Usuário ${novoEmail.trim()} autorizado com sucesso!`);
      setNovoEmail('');
      setNovoNome('');
      setNovoCargo('');
      setNovoRole('operador');
      setMostrarFormNovo(false);
      setTimeout(() => setSucessoForm(null), 4000);
    } catch (err: any) {
      setErroForm(err.message || 'Erro ao cadastrar usuário.');
    } finally {
      setSalvando(false);
    }
  };

  const handleToggleAtivo = async (u: UsuarioAutorizado) => {
    if (u.email === usuarioAtual.email) {
      alert('Você não pode desativar seu próprio acesso de administrador.');
      return;
    }
    try {
      await authService.atualizarUsuario(u.id, { ativo: !u.ativo });
    } catch (err) {
      alert('Erro ao atualizar status do usuário.');
    }
  };

  const handleExcluir = async (u: UsuarioAutorizado) => {
    if (u.email === usuarioAtual.email) {
      alert('Você não pode excluir sua própria conta de administrador.');
      return;
    }
    if (confirm(`Tem certeza que deseja revogar o acesso de "${u.nome}" (${u.email})?`)) {
      try {
        await authService.excluirUsuario(u.id);
      } catch (err) {
        alert('Erro ao excluir usuário.');
      }
    }
  };

  const usuariosFiltrados = usuarios.filter((u) => {
    const termo = termoBusca.toLowerCase();
    return (
      u.nome.toLowerCase().includes(termo) ||
      u.email.toLowerCase().includes(termo) ||
      u.cargo.toLowerCase().includes(termo)
    );
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Topo do Modal */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/90">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                Controle de Acessos & Usuários Autorizados
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                  {usuarios.length} cadastrados
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Apenas e-mails Google cadastrados nesta lista têm permissão de acesso ao SIGEC.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mensagens de Sucesso / Erro */}
        {sucessoForm && (
          <div className="mx-6 mt-4 p-3 bg-emerald-950/50 border border-emerald-500/40 rounded-xl flex items-center gap-2 text-emerald-300 text-xs">
            <CheckCircle className="w-4 h-4 flex-shrink-0" />
            <span>{sucessoForm}</span>
          </div>
        )}

        {/* Barra de Ações: Busca e Botão Novo */}
        <div className="p-6 pb-2 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar por nome, e-mail ou cargo..."
              value={termoBusca}
              onChange={(e) => setTermoBusca(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
          </div>

          <button
            onClick={() => setMostrarFormNovo(!mostrarFormNovo)}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 bg-amber-500 hover:bg-amber-600 active:scale-95 text-slate-950 font-bold rounded-xl text-xs shadow-md transition-all cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>{mostrarFormNovo ? 'Fechar Formulário' : 'Autorizar Novo E-mail Google'}</span>
          </button>
        </div>

        {/* Formulário Retrátil de Novo Usuário */}
        {mostrarFormNovo && (
          <form
            onSubmit={handleCadastrar}
            className="mx-6 my-2 p-4 bg-slate-950/70 border border-amber-500/30 rounded-xl space-y-4 animate-scale-up"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                <UserPlus className="w-4 h-4" /> Cadastrar Autorização de Acesso
              </span>
              <span className="text-[11px] text-slate-400">
                O usuário deve fazer login com este mesmo e-mail Google
              </span>
            </div>

            {erroForm && (
              <div className="p-2.5 bg-red-950/60 border border-red-500/40 rounded-lg text-red-200 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{erroForm}</span>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  E-mail da Conta Google *
                </label>
                <div className="relative">
                  <Mail className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    placeholder="ex: talita.cerimonial@gmail.com"
                    value={novoEmail}
                    onChange={(e) => setNovoEmail(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Nome Completo / Operador *
                </label>
                <div className="relative">
                  <User className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    placeholder="ex: Talita Rezende"
                    value={novoNome}
                    onChange={(e) => setNovoNome(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Função / Posto de Apoio
                </label>
                <div className="relative">
                  <Briefcase className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="ex: Assistente Recepção / Tablet 1"
                    value={novoCargo}
                    onChange={(e) => setNovoCargo(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Nível de Acesso (Perfil)
                </label>
                <select
                  value={novoRole}
                  onChange={(e) => setNovoRole(e.target.value as UserRole)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                >
                  <option value="operador">Operador Geral (Acesso a todos os módulos)</option>
                  <option value="admin">Administrador (Controle total + Gerenciar Usuários)</option>
                  <option value="pulpito">Somente Púlpito (Exclusivo Tablet do Orador)</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setMostrarFormNovo(false)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={salvando}
                className="px-4 py-1.5 rounded-lg bg-amber-500 text-slate-950 font-bold hover:bg-amber-400 text-xs disabled:opacity-50"
              >
                {salvando ? 'Salvando...' : 'Confirmar e Liberar Acesso'}
              </button>
            </div>
          </form>
        )}

        {/* Tabela de Usuários */}
        <div className="p-6 pt-2 flex-1 overflow-y-auto">
          {usuariosFiltrados.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-xs">
              Nenhum usuário encontrado com os filtros atuais.
            </div>
          ) : (
            <div className="border border-slate-800 rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950 text-slate-400 uppercase font-semibold text-[10px] tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="px-4 py-3">Usuário / Identificação</th>
                    <th className="px-4 py-3">E-mail Google</th>
                    <th className="px-4 py-3">Perfil / Cargo</th>
                    <th className="px-4 py-3 text-center">Status</th>
                    <th className="px-4 py-3 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 bg-slate-900/50">
                  {usuariosFiltrados.map((u) => {
                    const isSelf = u.email === usuarioAtual.email;
                    return (
                      <tr key={u.id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="px-4 py-3">
                          <div className="font-semibold text-white flex items-center gap-1.5">
                            {u.role === 'admin' ? (
                              <ShieldAlert className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                            ) : u.role === 'pulpito' ? (
                              <Tablet className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
                            ) : (
                              <Laptop className="w-3.5 h-3.5 text-blue-400 flex-shrink-0" />
                            )}
                            {u.nome}
                            {isSelf && (
                              <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 font-normal">
                                Você
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-400">{u.cargo}</div>
                        </td>

                        <td className="px-4 py-3 font-mono text-[11px] text-slate-300">
                          {u.email}
                        </td>

                        <td className="px-4 py-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                              u.role === 'admin'
                                ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                                : u.role === 'pulpito'
                                ? 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30'
                                : 'bg-blue-500/10 text-blue-300 border-blue-500/30'
                            }`}
                          >
                            {u.role === 'admin'
                              ? 'Administrador'
                              : u.role === 'pulpito'
                              ? 'Modo Púlpito'
                              : 'Operador Geral'}
                          </span>
                        </td>

                        <td className="px-4 py-3 text-center">
                          <button
                            onClick={() => handleToggleAtivo(u)}
                            disabled={isSelf}
                            title={isSelf ? 'Você não pode desativar seu próprio login' : 'Clique para alterar status'}
                            className={`px-2.5 py-1 rounded-full text-[10px] font-semibold transition-all ${
                              u.ativo
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
                                : 'bg-red-500/20 text-red-300 border border-red-500/40 hover:bg-red-500/30'
                            } ${isSelf ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
                          >
                            {u.ativo ? '● Ativo' : '○ Bloqueado'}
                          </button>
                        </td>

                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() => handleExcluir(u)}
                            disabled={isSelf}
                            title={isSelf ? 'Você não pode excluir sua própria conta' : 'Revogar acesso'}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-950/40 transition-colors disabled:opacity-20 disabled:hover:text-slate-400 disabled:hover:bg-transparent"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Rodapé Informativo */}
        <div className="px-6 py-3 border-t border-slate-800 bg-slate-950/60 flex items-center justify-between text-[11px] text-slate-400">
          <span>Cadastros sincronizados em tempo real com Firebase e tablets.</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-medium text-xs transition-colors"
          >
            Concluir
          </button>
        </div>
      </div>
    </div>
  );
};
