import { TarefaMinuteria } from '../types';

export const DADOS_INICIAIS_MINUTERIA: TarefaMinuteria[] = [
  {
    id: 'min-1',
    horario: '06:00',
    setor: 'Logística',
    atividade: 'Alinhamento com motoristas, vistoria de combustível e ar-condicionado das viaturas VIP e vans.',
    responsavel: 'Ten. Menezes',
    concluida: true
  },
  {
    id: 'min-2',
    horario: '06:30',
    setor: 'Audiovisual',
    atividade: 'Abertura da Plenária, ligação de mesa de som, microfones sem fio e testes do switcher de vídeo.',
    responsavel: 'Carlos (Técnico AV)',
    concluida: true
  },
  {
    id: 'min-3',
    horario: '07:00',
    setor: 'Cerimonial',
    atividade: 'Posicionamento do balcão de credenciamento, entrega de pastas, crachás e teste da impressora de certificados.',
    responsavel: 'Fabiana (Coord. Cerimonial)',
    concluida: false
  },
  {
    id: 'min-4',
    horario: '07:30',
    setor: 'Segurança',
    atividade: 'Posicionamento dos batedores da PM no cruzamento da Av. Principal com Hotel.',
    responsavel: 'Cap. Silva (Batalhão Trânsito)',
    concluida: false
  },
  {
    id: 'min-5',
    horario: '08:15',
    setor: 'Geral',
    atividade: 'Saída do Comboio 01 do Hotel rumo ao Centro de Convenções.',
    responsavel: 'Maj. Rocha (Chefe da Escolta)',
    concluida: false
  },
  {
    id: 'min-6',
    horario: '08:45',
    setor: 'Cerimonial',
    atividade: 'Acolhimento de Ministros e Comandantes no Foyer VIP com café institucional.',
    responsavel: 'Oficiais de Ligação',
    concluida: false
  },
  {
    id: 'min-7',
    horario: '09:00',
    setor: 'Geral',
    atividade: 'Abertura Solene, execução do Hino Nacional e leitura das autoridades presentes.',
    responsavel: 'Mestre de Cerimônias',
    concluida: false
  }
];
