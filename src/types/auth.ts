export type UserRole = 'admin' | 'operador' | 'pulpito';

export interface UsuarioAutorizado {
  id: string;
  email: string; // normalizado em minúsculas
  nome: string;
  cargo: string;
  role: UserRole;
  ativo: boolean;
  cadastradoPor: string;
  criadoEm: string;
  ultimoAcesso?: string;
}

export interface UsuarioLogado {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: UserRole;
  isAdmin: boolean;
  isPulpito: boolean;
  isOperador: boolean;
}
