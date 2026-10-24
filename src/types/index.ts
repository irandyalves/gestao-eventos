export type FaseEvento = 'planejamento' | 'rec_tecnico' | 'visita_tecnica' | 'execucao';

export interface Evento {
  id: string;
  nome: string;
  cidade: string;
  estado: string;
  dataInicio: string;
  dataFim: string;
  faseAtual: FaseEvento;
  descricao?: string;
  hotelPrincipal?: string;
}

export type StatusVoo = 'agendado' | 'no_ar' | 'atrasado' | 'pousou' | 'cancelado';

export interface VooRastreio {
  id: string;
  autoridadeId?: string;
  autoridadeNome: string;
  cargo: string;
  ciaAerea: string;
  numeroVoo: string;
  origem: string;
  destino: string;
  data: string;
  horarioPrevisto: string;
  horarioEstimado: string;
  status: StatusVoo;
  terminal?: string;
  portao?: string;
  motoristaDesignado?: string;
  oficialLigacao?: string;
  veiculoPlaca?: string;
}

export type TipoPontoTatico = 'batedor' | 'viatura_vip' | 'hospital' | 'hotel' | 'plenaria' | 'bloqueio';

export interface PontoTatico {
  id: string;
  nome: string;
  tipo: TipoPontoTatico;
  lat: number;
  lng: number;
  detalhes?: string;
  responsavel?: string;
}

export interface RotaComboio {
  id: string;
  nome: string;
  tipo: 'principal' | 'escape';
  coordenadas: [number, number][];
  tempoEstimadoMinutos: number;
  distanciaKm: number;
  observacoes?: string;
}

export interface PalestraPedagogica {
  id: string;
  titulo: string;
  palestrante: string;
  cargo: string;
  horario: string;
  sala: string;
  tipoMidia: 'canva' | 'gamma' | 'ppt' | 'pdf' | 'drive';
  driveUrl: string;
  baixadoOffline: boolean;
  resumoBio?: string;
  fotoUrl?: string;
}

export type SetorMinuteria = 'Geral' | 'Segurança' | 'Cerimonial' | 'Audiovisual' | 'Logística' | 'Apoio';

export interface TarefaMinuteria {
  id: string;
  horario: string;
  setor: SetorMinuteria;
  atividade: string;
  responsavel: string;
  concluida: boolean;
  observacoes?: string;
}

export interface ItemMaterial {
  id: string;
  nome: string;
  categoria: 'Audiovisual' | 'Secretaria' | 'Brindes' | 'Comunicação';
  quantidade: number;
  tipoPropriedade: 'proprio' | 'alugado';
  conferidoSaida: boolean;
  conferidoRetorno: boolean;
  empresaLocadora?: string;
}

export interface ContatoInstitucional {
  id: string;
  nome: string;
  cargoPosto: string;
  instituicao: 'Marinha' | 'Exército' | 'FAB' | 'Polícia Militar' | 'Bombeiros' | 'Hotel' | 'Restaurante' | 'Autoridade Civil';
  celular: string;
  whatsappGrupo?: string;
  email?: string;
  notas?: string;
}
