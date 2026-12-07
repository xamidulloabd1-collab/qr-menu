import { create } from 'zustand';
import { db, Order } from '@/lib/storage/db';

interface OrderState {
  orders: Order[];
  isLoading: boolean;
  fetchOrders: (restaurantId: number) => Promise<void>;
  createOrder: (orderData: Omit<Order, 'id' | 'createdAt' | 'orderNumber'>) => Promise<string>;
  updateOrderStatus: (id: number, status: Order['status']) => Promise<void>;
}

export const useOrderStore = create<OrderState>((set, get) => ({
  orders: [],
  isLoading: false,

  fetchOrders: async (restaurantId: number) => {
    set({ isLoading: true });
    try {
      const orders = await db.orders.where('restaurantId').equals(restaurantId).reverse().sortBy('createdAt');
      set({ orders, isLoading: false });
    } catch (error) {
      console.error("Buyurtmalarni yuklashda xatolik:", error);
      set({ isLoading: false });
    }
  },

  createOrder: async (orderData) => {
    const count = await db.orders.count();
    const orderNumber = `#${(1000 + count + 1).toString()}`;
    
    await db.orders.add({
      ...orderData,
      orderNumber,
      createdAt: Date.now(),
    });
    
    await get().fetchOrders(orderData.restaurantId);
    return orderNumber;
  },

  updateOrderStatus: async (id, status) => {
    await db.orders.update(id, { status });
    const order = await db.orders.get(id);
    if (order) await get().fetchOrders(order.restaurantId);
  },
}));
