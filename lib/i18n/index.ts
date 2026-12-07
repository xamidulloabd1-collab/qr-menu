import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Locale = 'uz' | 'ru' | 'en';

export const translations = {
  uz: {
    dashboard: "Bosh sahifa",
    restaurants: "Restoranlar",
    menu: "Raqamli menyu",
    dishes: "Taomlar",
    categories: "Kategoriyalar",
    tables: "Stollar",
    qrStudio: "QR Studio",
    orders: "Buyurtmalar",
    kitchen: "Oshxona",
    waiter: "Ofitsiantlar",
    analytics: "Statistika",
    settings: "Sozlamalar",
    save: "Saqlash",
    cancel: "Bekor qilish",
    delete: "O'chirish",
    newOrder: "Yangi buyurtma",
    total: "Jami",
    status: "Holat",
    actions: "Amallar",
    backup: "Zaxira nusxa",
    restore: "Tiklash",
  },
  ru: {
    dashboard: "Главная",
    restaurants: "Рестораны",
    menu: "Цифровое меню",
    dishes: "Блюда",
    categories: "Категории",
    tables: "Столы",
    qrStudio: "QR Studio",
    orders: "Заказы",
    kitchen: "Кухня",
    waiter: "Официанты",
    analytics: "Статистика",
    settings: "Настройки",
    save: "Сохранить",
    cancel: "Отмена",
    delete: "Удалить",
    newOrder: "Новый заказ",
    total: "Итого",
    status: "Статус",
    actions: "Действия",
    backup: "Резервная копия",
    restore: "Восстановить",
  },
  en: {
    dashboard: "Dashboard",
    restaurants: "Restaurants",
    menu: "Digital Menu",
    dishes: "Dishes",
    categories: "Categories",
    tables: "Tables",
    qrStudio: "QR Studio",
    orders: "Orders",
    kitchen: "Kitchen",
    waiter: "Waiters",
    analytics: "Analytics",
    settings: "Settings",
    save: "Save",
    cancel: "Cancel",
    delete: "Delete",
    newOrder: "New Order",
    total: "Total",
    status: "Status",
    actions: "Actions",
    backup: "Backup",
    restore: "Restore",
  }
};

interface I18nState {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: keyof typeof translations['uz']) => string;
}

export const useI18n = create<I18nState>()(
  persist(
    (set, get) => ({
      locale: 'uz',
      setLocale: (locale) => set({ locale }),
      t: (key) => {
        const { locale } = get();
        return translations[locale][key] || key;
      },
    }),
    { name: 'qr-menu-locale' }
  )
);
