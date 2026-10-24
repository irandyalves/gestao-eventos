import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import { getFirestore, enableIndexedDbPersistence } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyMockKeyForDevModeOnly1234567890",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "mock-sigec.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "mock-sigec",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "mock-sigec.appspot.com",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "123456789",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:123456789:web:abcdef"
};

// Verifica se as chaves reais foram fornecidas
export const isFirebaseConfigured = Boolean(
  import.meta.env.VITE_FIREBASE_API_KEY && 
  import.meta.env.VITE_FIREBASE_PROJECT_ID &&
  import.meta.env.VITE_FIREBASE_API_KEY !== "sua_api_key_aqui"
);

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const db = getFirestore(app);

// Ativação do modo OFFLINE no Firestore (IndexedDB no Celular/Browser)
if (typeof window !== 'undefined' && isFirebaseConfigured) {
  try {
    enableIndexedDbPersistence(db).catch((err) => {
      if (err.code === 'failed-precondition') {
        console.warn('Persistência offline falhou: Múltiplas abas abertas.');
      } else if (err.code === 'unimplemented') {
        console.warn('O navegador atual não suporta IndexedDB offline nativo.');
      }
    });
  } catch (e) {
    console.info('Modo Offline inicializado.');
  }
}

export const loginWithGoogle = async () => {
  if (!isFirebaseConfigured) {
    // Modo simulação para desenvolvimento local imediato
    return {
      uid: 'dev-user-001',
      displayName: 'Coordenador Geral (Modo Local)',
      email: 'coordenador@escola.gov.br',
      photoURL: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=120&auto=format&fit=crop&q=80'
    };
  }
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
};

export const logoutApp = async () => {
  if (isFirebaseConfigured) {
    await signOut(auth);
  }
};
