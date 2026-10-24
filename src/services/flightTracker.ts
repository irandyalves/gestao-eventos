import { VooRastreio } from '../types';

export const COMPANHIAS_AEREAS: Record<string, string> = {
  G3: 'GOL Linhas Aéreas',
  LA: 'LATAM Airlines',
  AD: 'Azul Linhas Aéreas',
  '2Z': 'Voepass',
  FAB: 'Força Aérea Brasileira (Voo Especial)'
};

// Base inicial de dados para operação de eventos reais
export const DADOS_INICIAIS_VOOS: VooRastreio[] = [
  {
    id: 'voo-1',
    autoridadeNome: 'Min. Luís Roberto Barros',
    cargo: 'Ministro de Estado / Keynote',
    ciaAerea: 'G3',
    numeroVoo: 'G3 1542',
    origem: 'BSB (Brasília)',
    destino: 'CWB (Curitiba)',
    data: '2026-11-12',
    horarioPrevisto: '14:20',
    horarioEstimado: '14:15',
    status: 'no_ar',
    terminal: 'T1',
    portao: 'Portão 04',
    motoristaDesignado: 'Sgt. Carvalho (Viatura VIP 01)',
    oficialLigacao: 'Cap. Alencar (Cerimonial)',
    veiculoPlaca: 'BRA-2026 (Sedan Blindado)'
  },
  {
    id: 'voo-2',
    autoridadeNome: 'Alm. Marcos Silva Rodrigues',
    cargo: 'Comandante da Força / Palestrante de Honra',
    ciaAerea: 'FAB',
    numeroVoo: 'FAB 2590 (Embraer 190)',
    origem: 'GIG (Rio de Janeiro)',
    destino: 'CWB (Base Aérea)',
    data: '2026-11-12',
    horarioPrevisto: '15:45',
    horarioEstimado: '16:10',
    status: 'atrasado',
    terminal: 'Base Aérea / Ala 4',
    portao: 'Pátio Militar',
    motoristaDesignado: 'Cb. Fontes',
    oficialLigacao: 'Ten. Cel. Vasconcelos',
    veiculoPlaca: 'MAR-001'
  },
  {
    id: 'voo-3',
    autoridadeNome: 'Dra. Carmen Lúcia Antunes',
    cargo: 'Desembargadora Federal',
    ciaAerea: 'LA',
    numeroVoo: 'LA 3210',
    origem: 'CGH (São Paulo)',
    destino: 'CWB (Curitiba)',
    data: '2026-11-12',
    horarioPrevisto: '11:30',
    horarioEstimado: '11:28',
    status: 'pousou',
    terminal: 'T1',
    portao: 'Portão 08',
    motoristaDesignado: 'Sd. Lima',
    oficialLigacao: 'Dra. Fabiana (Recepção)',
    veiculoPlaca: 'VIP-003'
  }
];

export const consultarStatusVoo = async (numeroVoo: string): Promise<Partial<VooRastreio> | null> => {
  // Simulação inteligente de radar: em produção, consome FlightAware, AviationStack ou FlightRadar API
  await new Promise((resolve) => setTimeout(resolve, 600));
  
  const numUpper = numeroVoo.trim().toUpperCase();
  const cia = numUpper.substring(0, 2);
  
  return {
    ciaAerea: COMPANHIAS_AEREAS[cia] || 'Linha Aérea Regular',
    numeroVoo: numUpper,
    status: 'no_ar',
    horarioEstimado: '15:10',
    terminal: 'T1',
    portao: 'Aguardando Desembarque'
  };
};
