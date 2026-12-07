"use client";

import { useState, useEffect } from "react";
import { db, Order, Dish, Category } from "@/lib/storage/db";
import { useRestaurantStore } from "@/stores/restaurant-store";
import { calculateAnalytics, AnalyticsSummary } from "@/lib/analytics-engine";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar, Legend 
} from "recharts";
import { TrendingUp, ShoppingBag, DollarSign, Activity, ArrowUpRight, ArrowDownRight } from "lucide-react";

const COLORS = ['#10B981', '#F97316', '#3B82F6', '#8B5CF6', '#EF4444'];

export default function AnalyticsPage() {
  const { restaurants, fetchRestaurants } = useRestaurantStore();
  const [activeRestaurantId, setActiveRestaurantId] = useState<number | null>(null);
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchRestaurants();
  }, [fetchRestaurants]);

  useEffect(() => {
    if (restaurants.length > 0 && !activeRestaurantId) {
      setActiveRestaurantId(restaurants[0].id!);
    }
  }, [restaurants, activeRestaurantId]);

  useEffect(() => {
    async function loadData() {
      if (!activeRestaurantId) return;
      setIsLoading(true);
      try {
        const orders = await db.orders.where('restaurantId').equals(activeRestaurantId).toArray();
        const dishes = await db.dishes.where('restaurantId').equals(activeRestaurantId).toArray();
        const categories = await db.categories.where('restaurantId').equals(activeRestaurantId).toArray();
        
        const result = calculateAnalytics(orders, dishes, categories);
        setAnalytics(result);
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [activeRestaurantId]);

  if (isLoading || !analytics) {
    return <div className="p-8 text-center">Statistika hisoblanmoqda...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Statistika</h1>
          <p className="text-muted-foreground">Restoraningizning real vaqtdagi ko'rsatkichlari.</p>
        </div>
        <Select value={activeRestaurantId?.toString()} onValueChange={(v) => setActiveRestaurantId(Number(v))}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Restoranni tanlang" />
          </SelectTrigger>
          <SelectContent>
            {restaurants.map(r => (
              <SelectItem key={r.id} value={r.id!.toString()}>{r.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Asosiy Ko'rsatkichlar (KPI) */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Umumiy Daromad</CardTitle>
            <DollarSign className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.totalRevenue.toLocaleString()} so'm</div>
            <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
              <ArrowUpRight className="w-3 h-3 text-green-500" /> Yakunlangan buyurtmalardan
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Jami Buyurtmalar</CardTitle>
            <ShoppingBag className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.totalOrders} ta</div>
            <p className="text-xs text-muted-foreground mt-1">
              {analytics.completedOrders} ta yakunlangan
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">O'rtacha Chek</CardTitle>
            <Activity className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.averageOrderValue.toLocaleString()} so'm</div>
            <p className="text-xs text-muted-foreground mt-1">Har bir buyurtma uchun</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Faol Holat</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {analytics.orderStatusDistribution.reduce((sum, item) => sum + item.value, 0)} ta
            </div>
            <p className="text-xs text-muted-foreground mt-1">Barcha vaqtlardagi buyurtmalar</p>
          </CardContent>
        </Card>
      </div>

      {/* Grafiklar */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        {/* Daromad dinamikasi (Line Chart) */}
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Daromad Dinamikasi</CardTitle>
            <CardDescription>Oxirgi 7 kunlik tushum.</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={analytics.revenueByDay} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis dataKey="date" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis tickLine={false} axisLine={false} fontSize={12} tickFormatter={(v) => `${v / 1000}k`} />
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                  formatter={(value: number) => [`${value.toLocaleString()} so'm`, 'Daromad']}
                />
                <Line type="monotone" dataKey="revenue" stroke="#10B981" strokeWidth={3} dot={{ fill: '#10B981', strokeWidth: 2, r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Buyurtma holatlari (Donut Chart) */}
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Buyurtmalar Holati</CardTitle>
            <CardDescription>Tizimdagi barcha buyurtmalar taqsimoti.</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={analytics.orderStatusDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {analytics.orderStatusDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                  formatter={(value: number, name: string) => [`${value} ta`, name]}
                />
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Eng ko'p sotilgan taomlar (Bar Chart) */}
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Eng ko'p sotilgan taomlar</CardTitle>
            <CardDescription>Top 5 taomlar (dona bo'yicha).</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.topDishes} layout="vertical" margin={{ top: 10, right: 10, left: 40, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border))" />
                <XAxis type="number" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis type="category" dataKey="name" tickLine={false} axisLine={false} fontSize={12} width={100} />
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                  formatter={(value: number) => [`${value} dona`, 'Sotildi']}
                />
                <Bar dataKey="quantity" fill="#F97316" radius={[0, 4, 4, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Kategoriyalar bo'yicha daromad (Horizontal Bar) */}
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Kategoriyalar bo'yicha daromad</CardTitle>
            <CardDescription>Qaysi bo'lim ko'proq foyda keltirdi.</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.categoryRevenue} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis tickLine={false} axisLine={false} fontSize={12} tickFormatter={(v) => `${v / 1000}k`} />
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                  formatter={(value: number) => [`${value.toLocaleString()} so'm`, 'Daromad']}
                />
                <Bar dataKey="value" fill="#3B82F6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
