import { Order, Dish, Category } from '@/lib/storage/db';
import { startOfDay, endOfDay, subDays, format } from 'date-fns';

export interface AnalyticsSummary {
  totalRevenue: number;
  totalOrders: number;
  completedOrders: number;
  averageOrderValue: number;
  revenueByDay: { date: string; revenue: number }[];
  topDishes: { name: string; quantity: number; revenue: number }[];
  categoryRevenue: { name: string; value: number }[];
  orderStatusDistribution: { name: string; value: number }[];
}

export function calculateAnalytics(
  orders: Order[],
  dishes: Dish[],
  categories: Category[]
): AnalyticsSummary {
  // 1. Faqat yakunlangan buyurtmalarni olamiz (Daromad uchun)
  const completedOrders = orders.filter(o => o.status === 'completed');
  
  // 2. Umumiy daromad
  const totalRevenue = completedOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  
  // 3. O'rtacha buyurtma qiymati
  const averageOrderValue = completedOrders.length > 0 
    ? Math.round(totalRevenue / completedOrders.length) 
    : 0;

  // 4. Kunlik daromad dinamikasi (oxirgi 7 kun)
  const last7Days = Array.from({ length: 7 }).map((_, i) => {
    const date = subDays(new Date(), 6 - i);
    const dayStart = startOfDay(date).getTime();
    const dayEnd = endOfDay(date).getTime();
    
    const dayOrders = completedOrders.filter(o => o.createdAt >= dayStart && o.createdAt <= dayEnd);
    const dayRevenue = dayOrders.reduce((sum, o) => sum + o.totalAmount, 0);
    
    return {
      date: format(date, 'dd MMM'),
      revenue: dayRevenue
    };
  });

  // 5. Eng ko'p sotilgan taomlar
  const dishSales: Record<string, { name: string; quantity: number; revenue: number }> = {};
  completedOrders.forEach(order => {
    order.items.forEach(item => {
      if (!dishSales[item.dishId]) {
        dishSales[item.dishId] = { name: item.name, quantity: 0, revenue: 0 };
      }
      dishSales[item.dishId].quantity += item.quantity;
      dishSales[item.dishId].revenue += (item.price * item.quantity);
    });
  });
  
  const topDishes = Object.values(dishSales)
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5);

  // 6. Kategoriyalar bo'yicha daromad
  const categoryRevenueMap: Record<number, number> = {};
  completedOrders.forEach(order => {
    order.items.forEach(item => {
      // Taomning kategoriyasini topish
      const dish = dishes.find(d => d.id === item.dishId);
      if (dish) {
        if (!categoryRevenueMap[dish.categoryId]) categoryRevenueMap[dish.categoryId] = 0;
        categoryRevenueMap[dish.categoryId] += (item.price * item.quantity);
      }
    });
  });

  const categoryRevenue = Object.entries(categoryRevenueMap).map(([catId, value]) => {
    const cat = categories.find(c => c.id === Number(catId));
    return {
      name: cat ? cat.name : 'Boshqa',
      value
    };
  }).sort((a, b) => b.value - a.value);

  // 7. Buyurtma holatlari taqsimoti
  const statusCounts = orders.reduce((acc, order) => {
    acc[order.status] = (acc[order.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const statusLabels: Record<string, string> = {
    new: 'Yangi',
    preparing: 'Tayyorlanmoqda',
    ready: 'Tayyor',
    completed: 'Yakunlangan',
    cancelled: 'Bekor qilingan'
  };

  const orderStatusDistribution = Object.entries(statusCounts).map(([status, count]) => ({
    name: statusLabels[status] || status,
    value: count
  }));

  return {
    totalRevenue,
    totalOrders: orders.length,
    completedOrders: completedOrders.length,
    averageOrderValue,
    revenueByDay: last7Days,
    topDishes,
    categoryRevenue,
    orderStatusDistribution
  };
}
