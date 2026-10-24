import React, { useState } from 'react';
import { PackageCheck, CheckCircle2, Circle, AlertCircle, Plus, Camera, Printer, Gift, Radio } from 'lucide-react';
import { ItemMaterial } from '../types';
import { DADOS_INICIAIS_MATERIAIS } from '../services/contatosData';

export const ChecklistView: React.FC = () => {
  const [materiais, setMateriais] = useState<ItemMaterial[]>(DADOS_INICIAIS_MATERIAIS);
  const [categoriaAtiva, setCategoriaAtiva] = useState<string>('Todas');

  const categorias = ['Todas', 'Audiovisual', 'Secretaria', 'Brindes', 'Comunicação'];

  const alternarCheckSaida = (id: string) => {
    setMateriais(
      materiais.map((m) => (m.id === id ? { ...m, conferidoSaida: !m.conferidoSaida } : m))
    );
  };

  const alternarCheckRetorno = (id: string) => {
    setMateriais(
      materiais.map((m) => (m.id === id ? { ...m, conferidoRetorno: !m.conferidoRetorno } : m))
    );
  };

  const filtrados = materiais.filter((m) =>
    categoriaAtiva === 'Todas' ? true : m.categoria === categoriaAtiva
  );

  const totalSaidaConferida = materiais.filter((m) => m.conferidoSaida).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-amber-950/20 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider">
            <PackageCheck className="w-4 h-4" /> Almoxarifado & Logística Operacional
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white mt-1">
            Checklist de Materiais, Audiovisual & Gráfica
          </h2>
          <p className="text-sm text-slate-300 mt-1 max-w-2xl">
            Conferência dupla (embarque da escola e retorno pós-evento): câmeras, cabos, contratos de aluguel e brindes.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs">
            <span className="text-slate-400">Conferência de Saída:</span>{' '}
            <strong className="text-amber-400 font-mono">
              {totalSaidaConferida}/{materiais.length}
            </strong>
          </div>
        </div>
      </div>

      {/* Filtros */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {categorias.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategoriaAtiva(cat)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              categoriaAtiva === cat
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Tabela Interativa de Materiais */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-slate-400 uppercase tracking-wider text-[11px] border-b border-slate-800">
              <tr>
                <th className="py-3.5 px-4 font-bold">Item & Categoria</th>
                <th className="py-3.5 px-4 font-bold text-center">Quantidade</th>
                <th className="py-3.5 px-4 font-bold text-center">Origem</th>
                <th className="py-3.5 px-4 font-bold text-center">Check Saída (Embarque)</th>
                <th className="py-3.5 px-4 font-bold text-center">Check Retorno (Volta)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filtrados.map((item) => (
                <tr key={item.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-slate-200 text-sm">{item.nome}</div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                        {item.categoria}
                      </span>
                      {item.empresaLocadora && (
                        <span className="text-[10px] text-amber-400/90 font-medium">
                          Locador: {item.empresaLocadora}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-center font-mono font-bold text-slate-200">
                    {item.quantidade}x
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        item.tipoPropriedade === 'proprio'
                          ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                          : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                      }`}
                    >
                      {item.tipoPropriedade === 'proprio' ? 'Patrimônio Próprio' : 'Contrato Aluguel'}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <button
                      onClick={() => alternarCheckSaida(item.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold text-xs transition-all ${
                        item.conferidoSaida
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                          : 'bg-slate-800 text-slate-400 hover:text-white border border-slate-700'
                      }`}
                    >
                      {item.conferidoSaida ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Embarcado</span>
                        </>
                      ) : (
                        <>
                          <Circle className="w-3.5 h-3.5" />
                          <span>Pendente</span>
                        </>
                      )}
                    </button>
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <button
                      onClick={() => alternarCheckRetorno(item.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold text-xs transition-all ${
                        item.conferidoRetorno
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                          : 'bg-slate-800 text-slate-400 hover:text-white border border-slate-700'
                      }`}
                    >
                      {item.conferidoRetorno ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Devolvido</span>
                        </>
                      ) : (
                        <>
                          <Circle className="w-3.5 h-3.5" />
                          <span>Pendente</span>
                        </>
                      )}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
