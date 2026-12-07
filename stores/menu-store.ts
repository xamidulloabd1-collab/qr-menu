import { create } from 'zustand';
import { db, Category, Dish } from '@/lib/storage/db';

interface MenuState {
  categories: Category[];
  dishes: Dish[];
  isLoading: boolean;
  
  fetchMenu: (restaurantId: number) => Promise<void>;
  
  addCategory: (data: Omit<Category, 'id' | 'createdAt'>) => Promise<number>;
  updateCategory: (id: number, data: Partial<Category>) => Promise<void>;
  deleteCategory: (id: number) => Promise<void>;
  
  addDish: (data: Omit<Dish, 'id' | 'createdAt'>) => Promise<number>;
  updateDish: (id: number, data: Partial<Dish>) => Promise<void>;
  deleteDish: (id: number) => Promise<void>;
}

export const useMenuStore = create<MenuState>((set, get) => ({
  categories: [],
  dishes: [],
  isLoading: false,

  fetchMenu: async (restaurantId: number) => {
    set({ isLoading: true });
    try {
      const categories = await db.categories.where('restaurantId').equals(restaurantId).sortBy('displayOrder');
      const dishes = await db.dishes.where('restaurantId').equals(restaurantId).toArray();
      set({ categories, dishes, isLoading: false });
    } catch (error) {
      console.error("Menyuni yuklashda xatolik:", error);
      set({ isLoading: false });
    }
  },

  addCategory: async (data) => {
    const id = await db.categories.add({ ...data, createdAt: Date.now() });
    await get().fetchMenu(data.restaurantId);
    return id;
  },

  updateCategory: async (id, data) => {
    await db.categories.update(id, data);
    // RestaurantId ni topish
    const cat = await db.categories.get(id);
    if (cat) await get().fetchMenu(cat.restaurantId);
  },

  deleteCategory: async (id) => {
    const cat = await db.categories.get(id);
    if (cat) {
      // Avval kategoriyaga tegishli taomlarni o'chirish
      const dishes = await db.dishes.where('categoryId').equals(id).toArray();
      await db.dishes.bulkDelete(dishes.map(d => d.id!));
      await db.categories.delete(id);
      await get().fetchMenu(cat.restaurantId);
    }
  },

  addDish: async (data) => {
    const id = await db.dishes.add({ ...data, createdAt: Date.now() });
    await get().fetchMenu(data.restaurantId);
    return id;
  },

  updateDish: async (id, data) => {
    await db.dishes.update(id, data);
    const dish = await db.dishes.get(id);
    if (dish) await get().fetchMenu(dish.restaurantId);
  },

  deleteDish: async (id) => {
    const dish = await db.dishes.get(id);
    if (dish) {
      await db.dishes.delete(id);
      await get().fetchMenu(dish.restaurantId);
    }
  },
}));
