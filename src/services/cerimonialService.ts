import { AutoridadeCerimonial, CerimonialConfig, CerimonialState, EtapaFalaOrador, StatusChegada } from '../types/cerimonial';
import { auth, db, isFirebaseConfigured } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';

const STORAGE_KEY = 'sigec_cerimonial_state_v1';
const BROADCAST_CHANNEL_NAME = 'sigec_cerimonial_sync_channel';

// Dados Iniciais Oficiais (Modelo Completo de Roteiro de Cerimonial)
export const DADOS_INICIAIS_CONGRESSO: CerimonialState = {
  config: {
    eventoNome: 'Congresso Jurídico - A JUSTIÇA MILITAR DA UNIÃO E O USO DA INTELIGÊNCIA ARTIFICIAL',
    salaLocal: 'Abertura Oficial | Plenária Principal',
    statusSala: 'Portas Fechadas | Início Autorizado',
    roteiroAbertura:
      'Boa noite, senhoras e senhores. Em nome da JMU e da Comissão Organizadora, iniciamos neste momento a cerimônia de abertura do Congresso Jurídico A JUSTIÇA MILITAR DA UNIÃO E O USO DA INTELIGÊNCIA ARTIFICIAL, com o objetivo de debater os impactos da transformação tecnológica no Judiciário Castrense.',
    roteiroMesaIntro:
      'Saudamos as autoridades aqui presentes e convidamos para compor a mesa diretiva de honra (por ordem de precedência):',
    roteiroPlateiaIntro:
      'Registramos e agradecemos a presença das autoridades que ocupam a primeira fileira e a plateia nobre:',
    roteiroPlateiaOutros:
      'Saudamos ainda as demais autoridades, de forma especial aos coordenadores, vice-diretores, alunos, professores, servidores, imprensa e a comunidade aqui presente.',
    roteiroHino:
      'Convidamos a todos para, em posição de respeito, ouvirmos a execução do Hino Nacional Brasileiro.',
    roteiroImediato:
      'Convidamos a todos para, em posição de respeito, ouvirmos a execução do Hino Nacional Brasileiro.',
    hinoConcluido: false,
    roteiroVideo:
      '(Apresentação Institucional) O vídeo que iremos assistir neste momento ilustra a trajetória da inovação e inteligência artificial aplicada à Justiça Militar da União.',
    videoConcluido: false,
    ordemFalas: [
      {
        id: 'fala-01',
        introducaoMestre: 'Para dar as boas-vindas, convidamos o Senhor:',
        oradorNome: 'Prof. Dr. Marcos Vinícius Peixoto',
        cargoEntidade: 'Presidente do Congresso Nacional de Gestão e Inovação',
        concluido: false
      },
      {
        id: 'fala-02',
        introducaoMestre: 'Para falar em nome da Entidade, convidamos a Senhora:',
        oradorNome: 'Dra. Safira Maria Alencar',
        cargoEntidade: 'Secretária de Estado',
        concluido: false
      },
      {
        id: 'fala-03',
        introducaoMestre: 'Neste momento, passamos a palavra para a conferência magna com o Senhor:',
        oradorNome: 'Dr. José Vidigal',
        cargoEntidade: 'Reitor e Jurista Convidado',
        concluido: false
      }
    ],
    roteiroEncerramento:
      'Agradecemos a presença de todas as autoridades, convidados e declaramos aberta a sessão solene do Congresso.',
    ultimaAlteracao: '09:02'
  },
  assistenteAtivo: 'Talita (Recepção)',
  autoridades: [
    {
      id: 'aut-01',
      nomeTratamento: 'Prof. Dr. Marcos Vinícius Peixoto',
      cargo: 'Presidente do Congresso Nacional de Gestão e Inovação',
      instituicao: 'Comissão Organizadora',
      posicao: 'mesa_honra',
      assento: 'Assenta-se ao centro',
      statusChegada: 'sentado',
      ordem: 1,
      anunciado: false,
      criadoPor: 'Coordenação',
      criadoEm: '08:30'
    },
    {
      id: 'aut-02',
      nomeTratamento: 'Dra. Safira Maria Alencar',
      cargo: 'Secretária de Desenvolvimento e Competitividade',
      instituicao: 'Superior Tribunal Militar',
      posicao: 'mesa_honra',
      assento: 'assenta-se à direita da presidência',
      statusChegada: 'sentado',
      ordem: 2,
      anunciado: false,
      criadoPor: 'Talita',
      criadoEm: '08:45',
      atualizadoPor: 'MARCOS',
      atualizadoEm: '08:50'
    },
    {
      id: 'aut-03',
      nomeTratamento: 'Dr. José Vidigal',
      cargo: 'Reitor da Universidade Central',
      instituicao: 'Universidade Central',
      posicao: 'mesa_honra',
      assento: 'Assenta-se à esquerda da presidência',
      statusChegada: 'sentado',
      ordem: 3,
      anunciado: false,
      criadoPor: 'Marcos',
      criadoEm: '08:50'
    },
    {
      id: 'aut-04',
      nomeTratamento: 'Dr. Jorge Augusto Mendes',
      cargo: 'Presidente da Associação Brasileira de Líderes Corporativos (ABLC)',
      instituicao: 'ABLC Nacional',
      posicao: 'mesa_honra',
      assento: 'Assenta-se à extrema direita',
      statusChegada: 'chegou_foyer',
      ordem: 4,
      anunciado: false,
      criadoPor: 'Talita',
      criadoEm: '08:58',
      timestampAlteracao: Date.now()
    },
    {
      id: 'aut-05',
      nomeTratamento: 'Deputado Federal Renato Castelo',
      cargo: 'Câmara dos Deputados',
      instituicao: 'Congresso Nacional',
      posicao: 'plateia_nobre',
      statusChegada: 'sentado',
      ordem: 5,
      anunciado: false,
      observacoes: 'Ausente na mesa a pedido do cerimonial parlamentar.',
      criadoPor: 'Marcos',
      criadoEm: '09:02',
      timestampAlteracao: Date.now()
    },
    {
      id: 'aut-06',
      nomeTratamento: 'Profa. Dra. Helena Duarte',
      cargo: 'Diretora Executiva do Instituto Futuro',
      instituicao: 'Instituto Futuro de Inovação',
      posicao: 'plateia_nobre',
      statusChegada: 'sentado',
      ordem: 6,
      anunciado: false,
      criadoPor: 'Talita',
      criadoEm: '08:40'
    },
    {
      id: 'aut-07',
      nomeTratamento: 'Tenente-Coronel Valter Silveira',
      cargo: 'Comandante Adjunto Regional',
      instituicao: 'Comando Militar Regional',
      posicao: 'plateia_nobre',
      statusChegada: 'sentado',
      ordem: 7,
      anunciado: false,
      observacoes: 'Representando o Comando Militar Regional.',
      criadoPor: 'Paula',
      criadoEm: '08:52'
    }
  ]
};

class CerimonialService {
  private channel: BroadcastChannel | null = null;
  private listeners: ((state: CerimonialState) => void)[] = [];
  private currentState: CerimonialState;

  constructor() {
    this.currentState = this.loadInitialState();

    if (typeof window !== 'undefined') {
      try {
        if ('BroadcastChannel' in window) {
          this.channel = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
          this.channel.onmessage = (event) => {
            if (event.data && event.data.type === 'STATE_UPDATE') {
              this.currentState = event.data.payload;
              this.notifyListeners();
            }
          };
        }
      } catch (err) {
        console.warn('BroadcastChannel não suportado neste ambiente', err);
      }

      window.addEventListener('storage', (event) => {
        if (event.key === STORAGE_KEY && event.newValue) {
          try {
            this.currentState = JSON.parse(event.newValue);
            this.notifyListeners();
          } catch (e) {
            console.error('Falha ao decodificar storage sync:', e);
          }
        }
      });

      // Se Firebase configurado com chaves reais, conectar listener Firestore
      // (só depois do login: as regras do Firestore negam leitura anônima)
      if (isFirebaseConfigured) {
        try {
          const docRef = doc(db, 'cerimonial_salas', 'congresso_principal');
          let pararEscuta: (() => void) | null = null;
          onAuthStateChanged(auth, (usuario) => {
            pararEscuta?.();
            pararEscuta = null;
            if (!usuario) return;
            pararEscuta = onSnapshot(docRef, (snapshot) => {
            if (snapshot.exists()) {
              const remoteData = snapshot.data() as CerimonialState;
              if (remoteData) {
                this.currentState = remoteData;
                this.persistLocal(remoteData);
                this.notifyListeners();
              }
            }
            }, (erro) => console.warn('Sem acesso ao cerimonial na nuvem:', erro));
          });
        } catch (fbErr) {
          console.warn('Conexão realtime Firebase Firestore indisponível, usando fallback local/broadcast:', fbErr);
        }
      }
    }
  }

  private loadInitialState(): CerimonialState {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          parsed.config = {
            ...DADOS_INICIAIS_CONGRESSO.config,
            ...parsed.config
          };
          return parsed;
        } catch (e) {
          console.error('Erro ao ler localStorage do Cerimonial:', e);
        }
      }
    }
    return DADOS_INICIAIS_CONGRESSO;
  }

  private persistLocal(state: CerimonialState) {
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  }

  private broadcast(state: CerimonialState) {
    this.persistLocal(state);
    if (this.channel) {
      this.channel.postMessage({ type: 'STATE_UPDATE', payload: state });
    }

    // Se Firebase estiver ativo, replica no Firestore também
    if (isFirebaseConfigured) {
      try {
        const docRef = doc(db, 'cerimonial_salas', 'congresso_principal');
        setDoc(docRef, state, { merge: true }).catch((err) => {
          console.warn('Erro ao replicar no Firestore:', err);
        });
      } catch (err) {
        console.warn('Falha Firestore:', err);
      }
    }

    this.notifyListeners();
  }

  private notifyListeners() {
    this.listeners.forEach((listener) => listener(this.currentState));
  }

  public getState(): CerimonialState {
    return this.currentState;
  }

  public subscribe(listener: (state: CerimonialState) => void): () => void {
    this.listeners.push(listener);
    listener(this.currentState);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  public setAssistenteAtivo(nome: string) {
    this.currentState = {
      ...this.currentState,
      assistenteAtivo: nome
    };
    this.broadcast(this.currentState);
  }

  public addAutoridade(
    dados: Omit<AutoridadeCerimonial, 'id' | 'criadoEm' | 'ordem' | 'anunciado' | 'timestampAlteracao'>,
    operador: string
  ): AutoridadeCerimonial {
    const agoraHora = new Intl.DateTimeFormat('pt-BR', {
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date());

    const maxOrdem = this.currentState.autoridades.reduce((max, a) => Math.max(max, a.ordem || 0), 0);

    const nova: AutoridadeCerimonial = {
      ...dados,
      id: `aut-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      ordem: maxOrdem + 1,
      anunciado: false,
      criadoPor: operador,
      criadoEm: agoraHora,
      timestampAlteracao: Date.now()
    };

    const novoEstado: CerimonialState = {
      ...this.currentState,
      config: {
        ...this.currentState.config,
        ultimaAlteracao: agoraHora
      },
      autoridades: [...this.currentState.autoridades, nova]
    };

    this.currentState = novoEstado;
    this.broadcast(novoEstado);
    return nova;
  }

  public updateAutoridade(id: string, partial: Partial<AutoridadeCerimonial>, operador: string) {
    const agoraHora = new Intl.DateTimeFormat('pt-BR', {
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date());

    const autoridadeIndex = this.currentState.autoridades.findIndex((a) => a.id === id);
    if (autoridadeIndex === -1) return;

    const autoridadeAntiga = this.currentState.autoridades[autoridadeIndex];
    const autoridadeAtualizada: AutoridadeCerimonial = {
      ...autoridadeAntiga,
      ...partial,
      atualizadoPor: operador,
      atualizadoEm: agoraHora,
      timestampAlteracao: Date.now()
    };

    const novasAutoridades = [...this.currentState.autoridades];
    novasAutoridades[autoridadeIndex] = autoridadeAtualizada;

    const novoEstado: CerimonialState = {
      ...this.currentState,
      config: {
        ...this.currentState.config,
        ultimaAlteracao: agoraHora
      },
      autoridades: novasAutoridades
    };

    this.currentState = novoEstado;
    this.broadcast(novoEstado);
  }

  public toggleAnunciado(id: string, operador: string) {
    const autoridade = this.currentState.autoridades.find((a) => a.id === id);
    if (!autoridade) return;

    this.updateAutoridade(id, { anunciado: !autoridade.anunciado }, operador);
  }

  public updateStatusChegada(id: string, statusChegada: StatusChegada, operador: string) {
    this.updateAutoridade(id, { statusChegada }, operador);
  }

  public deleteAutoridade(id: string) {
    const novasAutoridades = this.currentState.autoridades.filter((a) => a.id !== id);
    const novoEstado: CerimonialState = {
      ...this.currentState,
      autoridades: novasAutoridades
    };
    this.currentState = novoEstado;
    this.broadcast(novoEstado);
  }

  public reorderAutoridades(
    reorderedList: AutoridadeCerimonial[],
    operador: string,
    movedItemId?: string
  ) {
    const agoraHora = new Intl.DateTimeFormat('pt-BR', {
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date());

    const listWithUpdatedOrders = reorderedList.map((item, index) => {
      const isMoved = movedItemId ? item.id === movedItemId : false;
      return {
        ...item,
        ordem: index + 1,
        ...(isMoved
          ? {
              atualizadoPor: operador,
              atualizadoEm: agoraHora,
              timestampAlteracao: Date.now()
            }
          : {
              timestampAlteracao: undefined
            })
      };
    });

    const novoEstado: CerimonialState = {
      ...this.currentState,
      config: {
        ...this.currentState.config,
        ultimaAlteracao: agoraHora
      },
      autoridades: listWithUpdatedOrders
    };

    this.currentState = novoEstado;
    this.broadcast(novoEstado);
  }

  public moveAutoridadeOrder(id: string, direcao: 'up' | 'down', operador: string) {
    const itemIndex = this.currentState.autoridades.findIndex((a) => a.id === id);
    if (itemIndex === -1) return;

    const targetPosicao = this.currentState.autoridades[itemIndex].posicao;
    const sameSectionItems = this.currentState.autoridades
      .filter((a) => a.posicao === targetPosicao)
      .sort((a, b) => a.ordem - b.ordem);

    const relativeIndex = sameSectionItems.findIndex((a) => a.id === id);
    if (direcao === 'up' && relativeIndex === 0) return;
    if (direcao === 'down' && relativeIndex === sameSectionItems.length - 1) return;

    const targetSwapIndex = direcao === 'up' ? relativeIndex - 1 : relativeIndex + 1;
    const itemA = sameSectionItems[relativeIndex];
    const itemB = sameSectionItems[targetSwapIndex];

    const tempOrdem = itemA.ordem;
    itemA.ordem = itemB.ordem;
    itemB.ordem = tempOrdem;

    const agoraHora = new Intl.DateTimeFormat('pt-BR', {
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date());

    // Apenas o item A (que foi movido pelo operador) recebe o destaque de alteração
    itemA.atualizadoPor = operador;
    itemA.atualizadoEm = agoraHora;
    itemA.timestampAlteracao = Date.now();
    itemB.timestampAlteracao = undefined;

    itemB.atualizadoPor = operador;
    itemB.atualizadoEm = agoraHora;
    itemB.timestampAlteracao = Date.now();

    const novas = [...this.currentState.autoridades];
    this.currentState = {
      ...this.currentState,
      config: {
        ...this.currentState.config,
        ultimaAlteracao: agoraHora
      },
      autoridades: novas
    };
    this.broadcast(this.currentState);
  }

  public toggleHino(operador: string) {
    this.updateConfig(
      { hinoConcluido: !this.currentState.config.hinoConcluido },
      operador
    );
  }

  public toggleVideo(operador: string) {
    this.updateConfig(
      { videoConcluido: !this.currentState.config.videoConcluido },
      operador
    );
  }

  public toggleFalaOrador(id: string, operador: string) {
    const falas = this.currentState.config.ordemFalas || [];
    const updated = falas.map((f) => (f.id === id ? { ...f, concluido: !f.concluido } : f));
    this.updateConfig({ ordemFalas: updated }, operador);
  }

  public updateFalaOrador(id: string, partial: Partial<EtapaFalaOrador>, operador: string) {
    const falas = this.currentState.config.ordemFalas || [];
    const updated = falas.map((f) => (f.id === id ? { ...f, ...partial } : f));
    this.updateConfig({ ordemFalas: updated }, operador);
  }

  public updateConfig(configPartial: Partial<CerimonialConfig>, operador: string) {
    const agoraHora = new Intl.DateTimeFormat('pt-BR', {
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date());

    const novoEstado: CerimonialState = {
      ...this.currentState,
      config: {
        ...this.currentState.config,
        ...configPartial,
        ultimaAlteracao: agoraHora
      }
    };
    this.currentState = novoEstado;
    this.broadcast(novoEstado);
  }

  public resetToDefaultExample() {
    this.currentState = JSON.parse(JSON.stringify(DADOS_INICIAIS_CONGRESSO));
    this.broadcast(this.currentState);
  }
}

export const cerimonialService = new CerimonialService();
