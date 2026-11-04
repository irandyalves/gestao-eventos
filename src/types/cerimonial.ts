export type PosicaoProtocolo = 'mesa_honra' | 'extensao_mesa' | 'plateia_nobre';

export type StatusChegada = 'a_caminho' | 'chegou_foyer' | 'sentado';

export interface AutoridadeCerimonial {
  id: string;
  nomeTratamento: string; // Ex: Prof. Dr. Marcos Vinícius Peixoto
  cargo: string;          // Ex: Presidente do Congresso
  instituicao?: string;   // Ex: Universidade Central, Governo do Estado
  posicao: PosicaoProtocolo;
  assento?: string;       // Ex: Assenta-se ao centro, Assenta-se à direita
  statusChegada: StatusChegada;
  ordem: number;          // Ordem de chamada/precedência
  anunciado: boolean;     // Marcado como Lido / Anunciado pelo orador
  observacoes?: string;   // Ex: Ausente na mesa a pedido do cerimonial
  criadoPor: string;      // Ex: Talita
  criadoEm: string;       // Ex: 08:58
  atualizadoPor?: string; // Ex: Marcos
  atualizadoEm?: string;  // Ex: 09:02
  timestampAlteracao?: number; // Para controle de animação (flash 5s)
}

export interface EtapaFalaOrador {
  id: string;
  introducaoMestre: string; // Ex: "Para dar as boas-vindas, convidamos o Senhor..."
  oradorNome: string;       // Ex: "Dr. Fulano de Tal"
  cargoEntidade: string;    // Ex: "Presidente da Entidade"
  concluido: boolean;
}

export interface CerimonialConfig {
  eventoNome: string;
  salaLocal: string;
  statusSala: string;
  // Bloco 1: Abertura Inicial
  tituloEtapa1?: string;
  roteiroAbertura: string;
  // Bloco 2: Intro Mesa
  tituloEtapa2?: string;
  roteiroMesaIntro: string;
  // Bloco 3: Intro Plateia e Saudação da Comunidade
  tituloEtapa3?: string;
  roteiroPlateiaIntro: string;
  roteiroPlateiaOutros: string;
  // Bloco 4: Hino Nacional
  tituloEtapa4?: string;
  roteiroHino: string;
  roteiroImediato?: string; // Compatibilidade retroativa
  hinoConcluido?: boolean;
  // Bloco 5: Vídeo / Apresentação Institucional
  tituloEtapa5?: string;
  roteiroVideo: string;
  videoConcluido?: boolean;
  // Bloco 6: Ordem de Fala dos Oradores
  tituloEtapa6?: string;
  ordemFalas: EtapaFalaOrador[];
  // Bloco 7: Encerramento
  tituloEtapa7?: string;
  roteiroEncerramento?: string;
  ultimaAlteracao: string;
}

export interface CerimonialState {
  config: CerimonialConfig;
  autoridades: AutoridadeCerimonial[];
  assistenteAtivo: string;
}
