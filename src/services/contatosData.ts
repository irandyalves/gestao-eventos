import { ContatoInstitucional, ItemMaterial } from '../types';

export const DADOS_INICIAIS_CONTATOS: ContatoInstitucional[] = [
  {
    id: 'ct-1',
    nome: 'Capitão de Mar e Guerra Duarte',
    cargoPosto: 'Capitão dos Portos',
    instituicao: 'Marinha',
    celular: '(41) 99123-4567',
    whatsappGrupo: 'Comissão Segurança Integrada',
    email: 'duarte@marinha.mil.br',
    notas: 'Apoio na segurança fluvial e autoridade convidada para mesa de honra.'
  },
  {
    id: 'ct-2',
    nome: 'General de Brigada Vasconcelos',
    cargoPosto: 'Comandante da Guarnição Militar',
    instituicao: 'Exército',
    celular: '(41) 98834-1122',
    whatsappGrupo: 'Comissão Segurança Integrada',
    notas: 'Disponibilizou 2 ambulâncias operacionais do Hospital Militar.'
  },
  {
    id: 'ct-3',
    nome: 'Coronel Aviador Prado',
    cargoPosto: 'Comandante da Base Aérea',
    instituicao: 'FAB',
    celular: '(41) 99765-8899',
    notas: 'Recepção no Pátio Militar para voos de ministros e autoridades.'
  },
  {
    id: 'ct-4',
    nome: 'Tenente-Coronel PM Santos',
    cargoPosto: 'Comandante do Batalhão de Trânsito',
    instituicao: 'Polícia Militar',
    celular: '(41) 99988-7766',
    whatsappGrupo: 'Operação Batedores e Vias',
    notas: '8 batedores motociclistas designados para escolta do comboio.'
  },
  {
    id: 'ct-5',
    nome: 'Rogério Albuquerque',
    cargoPosto: 'Gerente Geral de Eventos',
    instituicao: 'Hotel',
    celular: '(41) 99222-3344',
    email: 'rogerio@grandhotelpalace.com.br',
    notas: 'Ponto focal para geradores, rooming list de autoridades e foyer vip.'
  },
  {
    id: 'ct-6',
    nome: 'Chef Marcelo Rossi',
    cargoPosto: 'Proprietário e Sommelier',
    instituicao: 'Restaurante',
    celular: '(41) 99654-3210',
    notas: 'Jantar protocolar das autoridades e programação social dos cônjuges.'
  }
];

export const DADOS_INICIAIS_MATERIAIS: ItemMaterial[] = [
  {
    id: 'mat-1',
    nome: 'Câmera Sony 4K PTZ + Tripé Hidráulico',
    categoria: 'Audiovisual',
    quantidade: 3,
    tipoPropriedade: 'proprio',
    conferidoSaida: true,
    conferidoRetorno: false
  },
  {
    id: 'mat-2',
    nome: 'Switcher de Vídeo Blackmagic Atem Mini Pro',
    categoria: 'Audiovisual',
    quantidade: 1,
    tipoPropriedade: 'proprio',
    conferidoSaida: true,
    conferidoRetorno: false
  },
  {
    id: 'mat-3',
    nome: 'Projetor Laser 10.000 ANSI Lumens + Tela 200"',
    categoria: 'Audiovisual',
    quantidade: 2,
    tipoPropriedade: 'alugado',
    conferidoSaida: true,
    conferidoRetorno: false,
    empresaLocadora: 'LocAudio Som & Imagem Curitiba'
  },
  {
    id: 'mat-4',
    nome: 'Impressora Laser Duplex Colorida (Crachás e Certificados)',
    categoria: 'Secretaria',
    quantidade: 2,
    tipoPropriedade: 'alugado',
    conferidoSaida: true,
    conferidoRetorno: false,
    empresaLocadora: 'PrintTech Locações'
  },
  {
    id: 'mat-5',
    nome: 'Kits Boas-Vindas Autoridades (Pastas em Couro + Canetas Gravadas)',
    categoria: 'Brindes',
    quantidade: 60,
    tipoPropriedade: 'proprio',
    conferidoSaida: true,
    conferidoRetorno: true
  },
  {
    id: 'mat-6',
    nome: 'Rádios Comunicadores Digitais UHF (Comunicação de Comboio)',
    categoria: 'Comunicação',
    quantidade: 12,
    tipoPropriedade: 'proprio',
    conferidoSaida: true,
    conferidoRetorno: false
  }
];
