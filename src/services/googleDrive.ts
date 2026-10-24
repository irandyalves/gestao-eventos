import { PalestraPedagogica } from '../types';

export const DADOS_INICIAIS_PALESTRAS: PalestraPedagogica[] = [
  {
    id: 'pal-1',
    titulo: 'Estratégia Nacional e Soberania Institucional',
    palestrante: 'Alm. Marcos Silva Rodrigues',
    cargo: 'Comandante da Força Naval',
    horario: '09:00 - 10:15',
    sala: 'Plenária Principal (Auditório Ouro)',
    tipoMidia: 'ppt',
    driveUrl: 'https://drive.google.com/drive/folders/exemplo-escola-2026',
    baixadoOffline: true,
    resumoBio: 'Doutor em Ciências Navais, ex-Comandante da Escola de Guerra Naval.'
  },
  {
    id: 'pal-2',
    titulo: 'Segurança Jurídica e Inovação Pública',
    palestrante: 'Min. Luís Roberto Barros',
    cargo: 'Ministro de Estado',
    horario: '10:30 - 11:45',
    sala: 'Plenária Principal (Auditório Ouro)',
    tipoMidia: 'canva',
    driveUrl: 'https://www.canva.com/design/exemplo-apresentacao-ministro',
    baixadoOffline: true,
    resumoBio: 'Jurista, Professor Titular de Direito Constitucional.'
  },
  {
    id: 'pal-3',
    titulo: 'Gestão de Crises e Defesa Civil Integrada',
    palestrante: 'Cel. BM Eduardo Fontoura',
    cargo: 'Comandante Geral do CBM',
    horario: '14:00 - 15:30',
    sala: 'Sala Técnica Esmeralda',
    tipoMidia: 'gamma',
    driveUrl: 'https://gamma.app/docs/exemplo-defesa-civil',
    baixadoOffline: false,
    resumoBio: 'Especialista em Logística Humanitária e Gestão de Desastres.'
  }
];

export const formatarTipoMidia = (tipo: PalestraPedagogica['tipoMidia']) => {
  switch (tipo) {
    case 'canva':
      return { label: 'Canva Pro', color: 'bg-sky-500/20 text-sky-400 border-sky-500/30' };
    case 'gamma':
      return { label: 'Gamma App', color: 'bg-purple-500/20 text-purple-400 border-purple-500/30' };
    case 'ppt':
      return { label: 'PowerPoint (PPTX)', color: 'bg-orange-500/20 text-orange-400 border-orange-500/30' };
    case 'pdf':
      return { label: 'PDF Documento', color: 'bg-rose-500/20 text-rose-400 border-rose-500/30' };
    default:
      return { label: 'Google Drive', color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' };
  }
};
