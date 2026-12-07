import { create } from 'zustand';
import { db, Restaurant, seedDatabase } from '@/lib/storage/db';

interface RestaurantState {
  restaurants: Restaurant[];
  isLoading: boolean;
  fetchRestaurants: () => Promise<void>;
  addRestaurant: (data: Omit<Restaurant, 'id' | 'createdAt'>) => Promise<number>;
  deleteRestaurant: (id: number) => Promise<void>;
}

export const useRestaurantStore = create<RestaurantState>((set, get) => ({
  restaurants: [],
  isLoading: false,

  fetchRestaurants: async () => {
    set({ isLoading: true });
    try {
      await seedDatabase(); // Birinchi marta demo ma'lumot qo'shish
      const data = await db.restaurants.toArray();
      set({ restaurants: data, isLoading: false });
    } catch (error) {
      console.error("Ma'lumotlarni yuklashda xatolik:", error);
      set({ isLoading: false });
    }
  },

  addRestaurant: async (data) => {
    const id = await db.restaurants.add({
      ...data,
      createdAt: Date.now(),
    });
    await get().fetchRestaurants(); // Ro'yxatni yangilash
    return id;
  },

  deleteRestaurant: async (id) => {
    await db.restaurants.delete(id);
    await get().fetchRestaurants(); // Ro'yxatni yangilash
  },
}));
