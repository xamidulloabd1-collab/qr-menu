import Dexie, { type Table } from 'dexie';

export interface Restaurant {
  id?: number;
  name: string;
  slug: string;
  type: string;
  phone: string;
  address: string;
  primaryColor: string;
  createdAt: number;
}

export interface Category {
  id?: number;
  restaurantId: number;
  name: string;
  description: string;
  displayOrder: number;
  createdAt: number;
}

export interface Dish {
  id?: number;
  restaurantId: number;
  categoryId: number;
  name: string;
  description: string;
  price: number;
  image?: string;
  isAvailable: boolean;
  createdAt: number;
}

export interface OrderItem {
  dishId: number;
  name: string;
  price: number;
  quantity: number;
}

export interface Order {
  id?: number;
  restaurantId: number;
  tableId?: string;
  orderNumber: string;
  items: OrderItem[];
  totalAmount: number;
  status: 'new' | 'preparing' | 'ready' | 'completed' | 'cancelled';
  createdAt: number;
}

export class QRMenuDB extends Dexie {
  restaurants!: Table<Restaurant, number>;
  categories!: Table<Category, number>;
  dishes!: Table<Dish, number>;
  orders!: Table<Order, number>;

  constructor() {
    super('QRMenuDatabase');
    this.version(3).stores({
      restaurants: '++id, name, slug, type, createdAt',
      categories: '++id, restaurantId, name, displayOrder',
      dishes: '++id, restaurantId, categoryId, name, price, isAvailable',
      orders: '++id, restaurantId, tableId, orderNumber, status, createdAt'
    });
  }
}

export const db = new QRMenuDB();

export async function seedDatabase() {
  const count = await db.restaurants.count();
  if (count === 0) {
    const restId = await db.restaurants.add({
      name: "Navro'z Restaurant",
      slug: "navroz-restaurant",
      type: "Milliy taomlar",
      phone: "+998 90 123 45 67",
      address: "Toshkent sh., Amir Temur ko'chasi, 1-uy",
      primaryColor: "#10B981",
      createdAt: Date.now(),
    });
    
    const catId = await db.categories.add({
      restaurantId: restId,
      name: "Milliy taomlar",
      description: "An'anaviy o'zbek taomlari",
      displayOrder: 1,
      createdAt: Date.now(),
    });

    await db.dishes.bulkAdd([
      {
        restaurantId: restId,
        categoryId: catId,
        name: "Osh",
        description: "To'y oshi, qazi va bedana tuxumi bilan",
        price: 35000,
        isAvailable: true,
        createdAt: Date.now(),
      },
      {
        restaurantId: restId,
        categoryId: catId,
        name: "Manti",
        description: "Qo'l xamiri, mol go'shti va piyoz",
        price: 28000,
        isAvailable: true,
        createdAt: Date.now(),
      }
    ]);
  }
}
