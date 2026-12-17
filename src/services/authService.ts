import { 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged,
  User as FirebaseUser 
} from 'firebase/auth';
import { 
  collection, 
  doc, 
  setDoc, 
  deleteDoc, 
  onSnapshot, 
  getDoc,
  query,
  updateDoc
} from 'firebase/firestore';
import { auth, googleProvider, db, isFirebaseConfigured } from './firebase';
import { UsuarioAutorizado, UsuarioLogado, UserRole } from '../types/auth';

const STORAGE_KEY_USUARIOS = 'sigec_usuarios_autorizados_v1';
const STORAGE_KEY_AUTH_LOCAL = 'sigec_auth_mock_session_v1';
const ADMIN_PRINCIPAL = 'irandyalves@gmail.com';
const AUTH_BROADCAST_CHANNEL = 'sigec_auth_broadcast_sync';

// Usuários iniciais de exemplo/modelo para quando não houver nenhum no storage local
const USUARIOS_INICIAIS: UsuarioAutorizado[] = [
  {
    id: 'user-admin-default',
    email: 'admin@sigec.local',
    nome: 'Administrador Master',
    cargo: 'Coordenação Geral de Cerimonial',
    role: 'admin',
    ativo: true,
    cadastradoPor: 'Sistema (Inicial)',
    criadoEm: new Date().toISOString()
  }
];

class AuthService {
  private broadcastChannel: BroadcastChannel | null = null;
  private listeners: ((usuarios: UsuarioAutorizado[]) => void)[] = [];
  private usuariosCache: UsuarioAutorizado[] = [];

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        this.broadcastChannel = new BroadcastChannel(AUTH_BROADCAST_CHANNEL);
        this.broadcastChannel.onmessage = (event) => {
          if (event.data?.type === 'SYNC_USUARIOS') {
            this.usuariosCache = event.data.payload;
            this.notificarListeners();
          }
        };
      } catch (e) {
        console.warn('BroadcastChannel não suportado neste navegador.');
      }

      // Carregar cache local
      this.usuariosCache = this.carregarLocalStorage();
    }
  }

  private carregarLocalStorage(): UsuarioAutorizado[] {
    try {
      const data = localStorage.getItem(STORAGE_KEY_USUARIOS);
      if (data) {
        return JSON.parse(data);
      }
    } catch (e) {
      console.error('Erro ao ler usuários do localStorage:', e);
    }
    return [];
  }

  private salvarLocalStorage(usuarios: UsuarioAutorizado[]) {
    try {
      localStorage.setItem(STORAGE_KEY_USUARIOS, JSON.stringify(usuarios));
      this.broadcastChannel?.postMessage({
        type: 'SYNC_USUARIOS',
        payload: usuarios
      });
    } catch (e) {
      console.error('Erro ao salvar usuários no localStorage:', e);
    }
  }

  private notificarListeners() {
    this.listeners.forEach((callback) => callback(this.usuariosCache));
  }

  /**
   * Monitora em tempo real a lista de usuários autorizados
   */
  public subscribeUsuariosAutorizados(callback: (usuarios: UsuarioAutorizado[]) => void): () => void {
    this.listeners.push(callback);
    callback(this.usuariosCache);

    if (isFirebaseConfigured && db) {
      const q = query(collection(db, 'usuarios_autorizados'));
      const unsubscribeFirestore = onSnapshot(
        q,
        (snapshot) => {
          const lista: UsuarioAutorizado[] = [];
          snapshot.forEach((docSnap) => {
            lista.push({ ...(docSnap.data() as UsuarioAutorizado), id: docSnap.id });
          });
          this.usuariosCache = lista;
          this.salvarLocalStorage(lista);
          this.notificarListeners();
        },
        (error) => {
          console.warn('Firestore offline ou erro de permissão. Utilizando cache local.', error);
          callback(this.usuariosCache);
        }
      );

      return () => {
        this.listeners = this.listeners.filter((l) => l !== callback);
        unsubscribeFirestore();
      };
    }

    return () => {
      this.listeners = this.listeners.filter((l) => l !== callback);
    };
  }

  /**
   * Retorna os usuários autorizados do cache atual
   */
  public getUsuarios(): UsuarioAutorizado[] {
    return this.usuariosCache;
  }

  /**
   * Cadastra um novo usuário autorizado (função exclusiva de Admin)
   */
  public async cadastrarUsuario(dados: {
    email: string;
    nome: string;
    cargo: string;
    role: UserRole;
    cadastradoPor: string;
  }): Promise<UsuarioAutorizado> {
    const emailLimpo = dados.email.trim().toLowerCase();

    // Checar se já existe
    const existente = this.usuariosCache.find((u) => u.email.toLowerCase() === emailLimpo);
    if (existente) {
      throw new Error(`O e-mail ${emailLimpo} já está cadastrado no sistema.`);
    }

    // O ID é o próprio e-mail: é assim que as regras do Firestore conferem o acesso
    const id = emailLimpo;
    const novoUsuario: UsuarioAutorizado = {
      id,
      email: emailLimpo,
      nome: dados.nome.trim(),
      cargo: dados.cargo.trim(),
      role: dados.role,
      ativo: true,
      cadastradoPor: dados.cadastradoPor,
      criadoEm: new Date().toISOString()
    };

    if (isFirebaseConfigured && db) {
      await setDoc(doc(db, 'usuarios_autorizados', id), novoUsuario);
    }

    const novaLista = [...this.usuariosCache, novoUsuario];
    this.usuariosCache = novaLista;
    this.salvarLocalStorage(novaLista);
    this.notificarListeners();

    return novoUsuario;
  }

  /**
   * Atualiza um usuário autorizado existente
   */
  public async atualizarUsuario(id: string, updates: Partial<UsuarioAutorizado>): Promise<void> {
    const novaLista = this.usuariosCache.map((u) => {
      if (u.id === id) {
        return { ...u, ...updates };
      }
      return u;
    });

    if (isFirebaseConfigured && db) {
      await updateDoc(doc(db, 'usuarios_autorizados', id), updates as any);
    }

    this.usuariosCache = novaLista;
    this.salvarLocalStorage(novaLista);
    this.notificarListeners();
  }

  /**
   * Exclui um usuário autorizado
   */
  public async excluirUsuario(id: string): Promise<void> {
    const novaLista = this.usuariosCache.filter((u) => u.id !== id);

    if (isFirebaseConfigured && db) {
      await deleteDoc(doc(db, 'usuarios_autorizados', id));
    }

    this.usuariosCache = novaLista;
    this.salvarLocalStorage(novaLista);
    this.notificarListeners();
  }

  /**
   * Valida se um e-mail possui permissão de acesso ao SIGEC
   */
  public verificarPermissao(email: string): {
    autorizado: boolean;
    usuario?: UsuarioAutorizado;
    isAdmin: boolean;
    isBootstrap: boolean;
    motivo?: string;
  } {
    const emailLimpo = email.trim().toLowerCase();

    // Se a lista de usuários estiver totalmente vazia, estamos em modo Bootstrap:
    // A primeira conta Google que logar será alçada a Administrador!
    const listaAtivos = this.usuariosCache.filter((u) => u.ativo);
    if (!isFirebaseConfigured && this.usuariosCache.length === 0) {
      return {
        autorizado: true,
        isAdmin: true,
        isBootstrap: true
      };
    }

    const usuario = this.usuariosCache.find((u) => u.email.toLowerCase() === emailLimpo);

    if (!usuario) {
      return {
        autorizado: false,
        isAdmin: false,
        isBootstrap: false,
        motivo: 'E-mail não cadastrado na lista de acessos autorizados.'
      };
    }

    if (!usuario.ativo) {
      return {
        autorizado: false,
        isAdmin: false,
        isBootstrap: false,
        usuario,
        motivo: 'O acesso deste e-mail foi desativado temporariamente pela coordenação.'
      };
    }

    return {
      autorizado: true,
      usuario,
      isAdmin: usuario.role === 'admin',
      isBootstrap: false
    };
  }

  /**
   * Busca no banco o cadastro do e-mail logado (cada pessoa só consegue ler o próprio)
   */
  private async carregarCadastroProprio(email: string): Promise<void> {
    if (!isFirebaseConfigured || !db) return;
    const id = email.trim().toLowerCase();
    try {
      const snap = await getDoc(doc(db, 'usuarios_autorizados', id));
      this.usuariosCache = this.usuariosCache.filter((u) => u.email.toLowerCase() !== id);
      if (snap.exists()) {
        this.usuariosCache.push({ ...(snap.data() as UsuarioAutorizado), id: snap.id });
      } else if (id === ADMIN_PRINCIPAL) {
        const master: UsuarioAutorizado = {
          id,
          email: id,
          nome: 'Irandy Alves',
          cargo: 'Administrador Master do Sistema',
          role: 'admin',
          ativo: true,
          cadastradoPor: 'Sistema',
          criadoEm: new Date().toISOString()
        };
        await setDoc(doc(db, 'usuarios_autorizados', id), master);
        this.usuariosCache.push(master);
      }
      this.salvarLocalStorage(this.usuariosCache);
    } catch (error) {
      console.warn('Não foi possível ler o cadastro. Utilizando cache local.', error);
    }
  }

  /**
   * Realiza login com o Google
   */
  public async loginComGoogle(): Promise<UsuarioLogado> {
    let authEmail = '';
    let authNome = '';
    let authUid = '';
    let authPhoto = '';

    if (isFirebaseConfigured && auth) {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      authEmail = user.email || '';
      authNome = user.displayName || user.email || 'Usuário Google';
      authUid = user.uid;
      authPhoto = user.photoURL || '';
      await this.carregarCadastroProprio(authEmail);
    } else {
      // Simulação para quando rodar sem chaves do Firebase
      // Solicita ou usa conta padrão de desenvolvimento
      const promptEmail = window.prompt(
        'Ambiente Local / Modo Offline:\nDigite seu e-mail Google para entrar:',
        'admin@sigec.local'
      );
      if (!promptEmail) {
        throw new Error('Login cancelado.');
      }
      authEmail = promptEmail.trim();
      authNome = authEmail.split('@')[0];
      authUid = 'mock_uid_' + Math.abs(authEmail.split('').reduce((a, b) => a + b.charCodeAt(0), 0));
      authPhoto = 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=120&auto=format&fit=crop&q=80';
    }

    const checagem = this.verificarPermissao(authEmail);

    // Se for o primeiro usuário no modo bootstrap, cadastra-o como Admin Master automaticamente
    if (checagem.isBootstrap) {
      const adminInicial = await this.cadastrarUsuario({
        email: authEmail,
        nome: authNome,
        cargo: 'Administrador Master do Sistema',
        role: 'admin',
        cadastradoPor: 'Bootstrap Automático (Primeiro Logon)'
      });

      const usuarioLogado: UsuarioLogado = {
        uid: authUid,
        email: authEmail,
        displayName: authNome,
        photoURL: authPhoto,
        role: 'admin',
        isAdmin: true,
        isPulpito: false,
        isOperador: false
      };

      this.salvarSessaoLocal(usuarioLogado);
      return usuarioLogado;
    }

    if (!checagem.autorizado || !checagem.usuario) {
      // Faz logout imediato do Firebase para não manter sessão fantasma
      if (isFirebaseConfigured && auth) {
        await signOut(auth);
      }
      throw new Error(
        checagem.motivo || 'Acesso negado: Sua conta Google não foi autorizada pelo administrador.'
      );
    }

    // Registra último acesso
    this.atualizarUsuario(checagem.usuario.id, {
      ultimoAcesso: new Date().toISOString()
    }).catch(console.error);

    const usuarioLogado: UsuarioLogado = {
      uid: authUid,
      email: authEmail,
      displayName: checagem.usuario.nome || authNome,
      photoURL: authPhoto,
      role: checagem.usuario.role,
      isAdmin: checagem.usuario.role === 'admin',
      isPulpito: checagem.usuario.role === 'pulpito',
      isOperador: checagem.usuario.role === 'operador'
    };

    this.salvarSessaoLocal(usuarioLogado);
    return usuarioLogado;
  }

  private salvarSessaoLocal(usuario: UsuarioLogado | null) {
    if (typeof window !== 'undefined') {
      if (usuario) {
        localStorage.setItem(STORAGE_KEY_AUTH_LOCAL, JSON.stringify(usuario));
      } else {
        localStorage.removeItem(STORAGE_KEY_AUTH_LOCAL);
      }
    }
  }

  public carregarSessaoLocal(): UsuarioLogado | null {
    if (typeof window !== 'undefined') {
      try {
        const data = localStorage.getItem(STORAGE_KEY_AUTH_LOCAL);
        if (data) {
          const u: UsuarioLogado = JSON.parse(data);
          // Revalida se o usuário ainda está ativo no cache
          const check = this.verificarPermissao(u.email);
          if (check.autorizado) {
            return {
              ...u,
              role: check.usuario?.role || u.role,
              isAdmin: (check.usuario?.role || u.role) === 'admin'
            };
          } else {
            this.salvarSessaoLocal(null);
            return null;
          }
        }
      } catch (e) {
        return null;
      }
    }
    return null;
  }

  /**
   * Monitora estado de autenticação (Firebase ou Local)
   */
  public subscribeAuthState(callback: (usuario: UsuarioLogado | null) => void): () => void {
    if (isFirebaseConfigured && auth) {
      const unsubscribe = onAuthStateChanged(auth, async (fbUser: FirebaseUser | null) => {
        if (!fbUser || !fbUser.email) {
          this.salvarSessaoLocal(null);
          callback(null);
          return;
        }

        await this.carregarCadastroProprio(fbUser.email);
        const check = this.verificarPermissao(fbUser.email);
        if (!check.autorizado) {
          this.salvarSessaoLocal(null);
          callback(null);
          return;
        }

        const usuarioLogado: UsuarioLogado = {
          uid: fbUser.uid,
          email: fbUser.email,
          displayName: check.usuario?.nome || fbUser.displayName || fbUser.email,
          photoURL: fbUser.photoURL || undefined,
          role: check.usuario?.role || 'operador',
          isAdmin: (check.usuario?.role || 'operador') === 'admin',
          isPulpito: check.usuario?.role === 'pulpito',
          isOperador: check.usuario?.role === 'operador'
        };

        this.salvarSessaoLocal(usuarioLogado);
        callback(usuarioLogado);
      });

      return unsubscribe;
    }

    // Modo local: envia sessão salva
    const sessao = this.carregarSessaoLocal();
    callback(sessao);
    return () => {};
  }

  /**
   * Realiza logout
   */
  public async fazerLogout(): Promise<void> {
    if (isFirebaseConfigured && auth) {
      await signOut(auth);
    }
    this.salvarSessaoLocal(null);
  }
}

export const authService = new AuthService();
