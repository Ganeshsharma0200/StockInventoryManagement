import { create } from 'zustand';
import { getFirestore, collection, addDoc, updateDoc, deleteDoc, doc, query, where, getDocs, orderBy, limit, startAfter, getDoc } from 'firebase/firestore';
import { useAuthStore } from './authStore';

export interface Product {
  id: string;
  name: string;
  barcode: string;
  category: string;
  supplierName: string;
  purchasePrice: number;
  sellingPrice: number;
  quantityAvailable: number;
  reorderLevel: number;
  companyId: string;
  createdAt: string;
  updatedAt: string;
}

export interface StockMovement {
  id: string;
  productId: string;
  type: 'IN' | 'OUT';
  quantity: number;
  userId: string;
  userName: string;
  date: string;
  notes?: string;
  companyId: string;
  timestamp: number;
}

interface ProductStore {
  products: Product[];
  stockMovements: StockMovement[];
  loading: boolean;
  error: string | null;

  addProduct: (productData: Omit<Product, 'id' | 'companyId' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateProduct: (id: string, productData: Partial<Product>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  fetchProducts: () => Promise<void>;
  
  stockIn: (productId: string, quantity: number, notes?: string) => Promise<void>;
  stockOut: (productId: string, quantity: number, notes?: string) => Promise<void>;
  fetchStockMovements: (productId?: string) => Promise<void>;
  
  searchProducts: (query: string) => Promise<Product[]>;
  filterProductsByCategory: (category: string) => Promise<Product[]>;
  getLowStockProducts: () => Promise<Product[]>;
  
  clearError: () => void;
}

export const useProductStore = create<ProductStore>((set, get) => {
  const firestore = getFirestore();

  const getCompanyId = () => {
    const { user } = useAuthStore.getState();
    return user?.companyId || user?.uid;
  };

  return {
    products: [],
    stockMovements: [],
    loading: false,
    error: null,

    addProduct: async (productData: Omit<Product, 'id' | 'companyId' | 'createdAt' | 'updatedAt'>) => {
      try {
        set({ loading: true, error: null });
        const companyId = getCompanyId();
        
        const docRef = await addDoc(collection(firestore, 'products'), {
          ...productData,
          companyId,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });

        const newProduct: Product = {
          ...productData,
          id: docRef.id,
          companyId,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        set((state) => ({
          products: [...state.products, newProduct],
          loading: false,
        }));
      } catch (error: any) {
        set({
          error: error.message || 'Failed to add product',
          loading: false,
        });
        throw error;
      }
    },

    updateProduct: async (id: string, productData: Partial<Product>) => {
      try {
        set({ loading: true, error: null });
        
        await updateDoc(doc(firestore, 'products', id), {
          ...productData,
          updatedAt: new Date().toISOString(),
        });

        set((state) => ({
          products: state.products.map((p) =>
            p.id === id
              ? {
                  ...p,
                  ...productData,
                  updatedAt: new Date().toISOString(),
                }
              : p
          ),
          loading: false,
        }));
      } catch (error: any) {
        set({
          error: error.message || 'Failed to update product',
          loading: false,
        });
        throw error;
      }
    },

    deleteProduct: async (id: string) => {
      try {
        set({ loading: true, error: null });
        
        await deleteDoc(doc(firestore, 'products', id));

        set((state) => ({
          products: state.products.filter((p) => p.id !== id),
          loading: false,
        }));
      } catch (error: any) {
        set({
          error: error.message || 'Failed to delete product',
          loading: false,
        });
        throw error;
      }
    },

    fetchProducts: async () => {
      try {
        set({ loading: true, error: null });
        const companyId = getCompanyId();
        
        const q = query(
          collection(firestore, 'products'),
          where('companyId', '==', companyId),
          orderBy('updatedAt', 'desc')
        );

        const querySnapshot = await getDocs(q);
        const products = querySnapshot.docs.map((doc) => ({
          ...doc.data(),
          id: doc.id,
        } as Product));

        set({ products, loading: false });
      } catch (error: any) {
        set({
          error: error.message || 'Failed to fetch products',
          loading: false,
        });
        throw error;
      }
    },

    stockIn: async (productId: string, quantity: number, notes?: string) => {
      try {
        set({ loading: true, error: null });
        const { user } = useAuthStore.getState();
        const companyId = getCompanyId();

        // Add stock movement
        await addDoc(collection(firestore, 'stockMovements'), {
          productId,
          type: 'IN',
          quantity,
          userId: user?.uid,
          userName: user?.displayName,
          date: new Date().toISOString(),
          notes,
          companyId,
          timestamp: Date.now(),
        } as StockMovement);

        // Update product quantity
        const productDoc = await getDoc(doc(firestore, 'products', productId));
        if (productDoc.exists()) {
          const product = productDoc.data() as Product;
          await updateDoc(doc(firestore, 'products', productId), {
            quantityAvailable: product.quantityAvailable + quantity,
            updatedAt: new Date().toISOString(),
          });

          set((state) => ({
            products: state.products.map((p) =>
              p.id === productId
                ? {
                    ...p,
                    quantityAvailable: p.quantityAvailable + quantity,
                    updatedAt: new Date().toISOString(),
                  }
                : p
            ),
            loading: false,
          }));
        }

        await get().fetchStockMovements();
      } catch (error: any) {
        set({
          error: error.message || 'Failed to add stock',
          loading: false,
        });
        throw error;
      }
    },

    stockOut: async (productId: string, quantity: number, notes?: string) => {
      try {
        set({ loading: true, error: null });
        const { user } = useAuthStore.getState();
        const companyId = getCompanyId();

        const productDoc = await getDoc(doc(firestore, 'products', productId));
        if (productDoc.exists()) {
          const product = productDoc.data() as Product;
          if (product.quantityAvailable < quantity) {
            throw new Error('Insufficient stock available');
          }

          // Add stock movement
          await addDoc(collection(firestore, 'stockMovements'), {
            productId,
            type: 'OUT',
            quantity,
            userId: user?.uid,
            userName: user?.displayName,
            date: new Date().toISOString(),
            notes,
            companyId,
            timestamp: Date.now(),
          } as StockMovement);

          // Update product quantity
          await updateDoc(doc(firestore, 'products', productId), {
            quantityAvailable: product.quantityAvailable - quantity,
            updatedAt: new Date().toISOString(),
          });

          set((state) => ({
            products: state.products.map((p) =>
              p.id === productId
                ? {
                    ...p,
                    quantityAvailable: p.quantityAvailable - quantity,
                    updatedAt: new Date().toISOString(),
                  }
                : p
            ),
            loading: false,
          }));
        }

        await get().fetchStockMovements();
      } catch (error: any) {
        set({
          error: error.message || 'Failed to remove stock',
          loading: false,
        });
        throw error;
      }
    },

    fetchStockMovements: async (productId?: string) => {
      try {
        set({ loading: true, error: null });
        const companyId = getCompanyId();

        let q;
        if (productId) {
          q = query(
            collection(firestore, 'stockMovements'),
            where('companyId', '==', companyId),
            where('productId', '==', productId),
            orderBy('timestamp', 'desc'),
            limit(100)
          );
        } else {
          q = query(
            collection(firestore, 'stockMovements'),
            where('companyId', '==', companyId),
            orderBy('timestamp', 'desc'),
            limit(100)
          );
        }

        const querySnapshot = await getDocs(q);
        const movements = querySnapshot.docs.map((doc) => ({
          ...doc.data(),
          id: doc.id,
        } as StockMovement));

        set({ stockMovements: movements, loading: false });
      } catch (error: any) {
        set({
          error: error.message || 'Failed to fetch stock movements',
          loading: false,
        });
        throw error;
      }
    },

    searchProducts: async (searchQuery: string) => {
      try {
        const { products } = get();
        return products.filter(
          (p) =>
            p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.barcode.toLowerCase().includes(searchQuery.toLowerCase())
        );
      } catch (error: any) {
        set({ error: error.message || 'Search failed' });
        throw error;
      }
    },

    filterProductsByCategory: async (category: string) => {
      try {
        const { products } = get();
        return products.filter((p) => p.category === category);
      } catch (error: any) {
        set({ error: error.message || 'Filter failed' });
        throw error;
      }
    },

    getLowStockProducts: async () => {
      try {
        const { products } = get();
        return products.filter((p) => p.quantityAvailable < p.reorderLevel);
      } catch (error: any) {
        set({ error: error.message || 'Failed to fetch low stock products' });
        throw error;
      }
    },

    clearError: () => set({ error: null }),
  };
});
