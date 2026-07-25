import { create } from 'zustand';
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, doc, getDoc, setDoc } from 'firebase/firestore';

export type UserRole = 'admin' | 'staff';

export interface User {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  companyName: string;
  createdAt: string;
}

interface AuthStore {
  user: User | null;
  loading: boolean;
  error: string | null;
  
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, displayName: string, companyName: string, role: UserRole) => Promise<void>;
  logout: () => Promise<void>;
  initializeAuth: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthStore>((set) => {
  const auth = getAuth();
  const firestore = getFirestore();

  return {
    user: null,
    loading: true,
    error: null,

    login: async (email: string, password: string) => {
      try {
        set({ loading: true, error: null });
        const { user } = await signInWithEmailAndPassword(auth, email, password);
        
        const userDoc = await getDoc(doc(firestore, 'users', user.uid));
        if (userDoc.exists()) {
          const userData = userDoc.data() as User;
          set({ user: userData, loading: false });
        } else {
          throw new Error('User profile not found');
        }
      } catch (error: any) {
        set({ 
          error: error.message || 'Login failed', 
          loading: false 
        });
        throw error;
      }
    },

    register: async (email: string, password: string, displayName: string, companyName: string, role: UserRole) => {
      try {
        set({ loading: true, error: null });
        const { user } = await createUserWithEmailAndPassword(auth, email, password);
        
        const userData: User = {
          uid: user.uid,
          email,
          displayName,
          role,
          companyName,
          createdAt: new Date().toISOString(),
        };

        await setDoc(doc(firestore, 'users', user.uid), userData);
        set({ user: userData, loading: false });
      } catch (error: any) {
        set({ 
          error: error.message || 'Registration failed', 
          loading: false 
        });
        throw error;
      }
    },

    logout: async () => {
      try {
        set({ loading: true });
        await signOut(auth);
        set({ user: null, loading: false });
      } catch (error: any) {
        set({ 
          error: error.message || 'Logout failed', 
          loading: false 
        });
        throw error;
      }
    },

    initializeAuth: async () => {
      return new Promise((resolve) => {
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
          if (firebaseUser) {
            try {
              const userDoc = await getDoc(doc(firestore, 'users', firebaseUser.uid));
              if (userDoc.exists()) {
                const userData = userDoc.data() as User;
                set({ user: userData, loading: false });
              } else {
                set({ loading: false });
              }
            } catch (error) {
              console.error('Error fetching user data:', error);
              set({ loading: false });
            }
          } else {
            set({ user: null, loading: false });
          }
          resolve(undefined);
        });

        return () => unsubscribe();
      });
    },

    clearError: () => set({ error: null }),
  };
});
