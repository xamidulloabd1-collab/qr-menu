import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
  dishId: number;
  name: string;
  price: number;
  quantity: number;
  image?: string;
}

interface CartState {
  items: CartItem[];
  restaurantId: number | null;
  tableId: string | null;
  addItem: (item: Omit<CartItem, 'quantity'>, restaurantId: number, tableId?: string) => void;
  removeItem: (dishId: number) => void;
  updateQuantity: (dishId: number, quantity: number) => void;
  clearCart: () => void;
  getTotal: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      restaurantId: null,
      tableId: null,

      addItem: (newItem, restaurantId, tableId) => {
        const { items, restaurantId: currentRestId } = get();
        
        // Agar boshqa restorandan taom qo'shilsa, savatchani tozalash
        if (currentRestId && currentRestId !== restaurantId) {
          set({ items: [], restaurantId });
        }

        const existingItem = items.find(i => i.dishId === newItem.dishId);
        
        if (existingItem) {
          set({
            items: items.map(i => 
              i.dishId === newItem.dishId 
                ? { ...i, quantity: i.quantity + 1 } 
                : i
            )
          });
        } else {
          set({ 
            items: [...items, { ...newItem, quantity: 1 }],
            restaurantId,
            tableId: tableId || null
          });
        }
      },

      removeItem: (dishId) => {
        set({ items: get().items.filter(i => i.dishId !== dishId) });
      },

      updateQuantity: (dishId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(dishId);
          return;
        }
        set({
          items: get().items.map(i => 
            i.dishId === dishId ? { ...i, quantity } : i
          )
        });
      },

      clearCart: () => set({ items: [], restaurantId: null, tableId: null }),

      getTotal: () => {
        return get().items.reduce((total, item) => total + (item.price * item.quantity), 0);
      },
    }),
    {
      name: 'qr-menu-cart', // localStorage kaliti
    }
  )
);
