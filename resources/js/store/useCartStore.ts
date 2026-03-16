import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export interface Product {
  id: number;
  title: string;
  sku?: string;
  author?: string | null;
  image_url?: string | null;
  category?: string | null;
  price: number;
  stock: number;
  is_active: boolean;
}

export interface CartItem extends Product {
  quantity: number;
}

interface CartStore {
  items: CartItem[];
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
  cartTotal: () => number;
  itemCount: () => number;
}

const clampQuantity = (quantity: number, stock: number): number => {
  if (stock <= 0) {
    return 0;
  }

  if (quantity < 1) {
    return 1;
  }

  if (quantity > stock) {
    return stock;
  }

  return quantity;
};

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      addToCart: (product, quantity = 1) => {
        if (!product.is_active || product.stock <= 0) {
          return;
        }

        set((state) => {
          const existing = state.items.find((item) => item.id === product.id);

          if (!existing) {
            const nextQuantity = clampQuantity(quantity, product.stock);

            if (nextQuantity === 0) {
              return state;
            }

            return {
              items: [...state.items, { ...product, quantity: nextQuantity }],
            };
          }

          const nextQuantity = clampQuantity(existing.quantity + quantity, product.stock);

          if (nextQuantity === 0) {
            return {
              items: state.items.filter((item) => item.id !== product.id),
            };
          }

          return {
            items: state.items.map((item) =>
              item.id === product.id ? { ...item, quantity: nextQuantity } : item
            ),
          };
        });
      },
      removeFromCart: (productId) => {
        set((state) => ({
          items: state.items.filter((item) => item.id !== productId),
        }));
      },
      updateQuantity: (productId, quantity) => {
        set((state) => ({
          items: state.items
            .map((item) => {
              if (item.id !== productId) {
                return item;
              }

              const nextQuantity = clampQuantity(quantity, item.stock);

              if (nextQuantity === 0) {
                return null;
              }

              return {
                ...item,
                quantity: nextQuantity,
              };
            })
            .filter((item): item is CartItem => item !== null),
        }));
      },
      clearCart: () => set({ items: [] }),
      cartTotal: () =>
        get().items.reduce((sum, item) => sum + item.price * item.quantity, 0),
      itemCount: () =>
        get().items.reduce((sum, item) => sum + item.quantity, 0),
    }),
    {
      name: 'bookstore-cart',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        items: state.items,
      }),
    }
  )
);
