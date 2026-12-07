"use client";

import { useState, useEffect } from "react";
import { db, Order } from "@/lib/storage/db";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, CheckCircle2, ChefHat, ArrowRight, RefreshCw } from "lucide-react";
import { toast } from "sonner";

const COLUMNS = [
  { id: "new", title: "Yangi", color: "border-blue-500" },
  { id: "preparing", title: "Tayyorlanmoqda", color: "border-orange-500" },
  { id: "ready", title: "Tayyor", color: "border-green-500" },
];

export default function KitchenPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  const loadOrders = async () => {
    try {
      // Faqat new, preparing, ready holatlarini olish
      const activeOrders = await db.orders
        .where('status')
        .anyOf(['new', 'preparing', 'ready'])
        .reverse()
        .sortBy('createdAt');
      setOrders(activeOrders);
      setLastUpdate(new Date());
    } catch (error) {
      console.error("Buyurtmalarni yuklashda xatolik:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
    // Har 5 soniyada yangilash (real vaqt simulyatsiyasi)
    const interval = setInterval(loadOrders, 5000);
    return () => clearInterval(interval);
  }, []);

  const updateStatus = async (orderId: number, newStatus: Order['status']) => {
    try {
      await db.orders.update(orderId, { status: newStatus });
      await loadOrders(); // Ro'yxatni yangilash
      toast.success("Buyurtma holati o'zgartirildi");
    } catch (error) {
      console.error(error);
      toast.error("Xatolik yuz berdi");
    }
  };

  const getOrdersByStatus = (status: Order['status']) => {
    return orders.filter(o => o.status === status);
  };

  const getElapsedTime = (createdAt: number) => {
    const diff = Math.floor((Date.now() - createdAt) / 60000); // daqiqalarda
    if (diff < 1) return "Hozir";
    return `${diff} daqiqa oldin`;
  };

  if (isLoading) return <div className="p-8 text-center">Yuklanmoqda...</div>;

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <ChefHat className="w-6 h-6 text-primary" /> Oshxona Ekrani
          </h1>
          <p className="text-muted-foreground">Buyurtmalarni tayyorlash jarayonini boshqaring.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-sm text-muted-foreground flex items-center gap-2">
            <RefreshCw className="w-4 h-4 animate-spin" />
            {lastUpdate.toLocaleTimeString('uz-UZ')}
          </div>
          <Button variant="outline" onClick={loadOrders} size="sm">
            <RefreshCw className="w-4 h-4 mr-2" /> Yangilash
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 flex-1">
        {COLUMNS.map(col => (
          <div key={col.id} className="flex flex-col bg-muted/30 rounded-xl p-4">
            <div className={`flex items-center justify-between mb-4 pb-2 border-b-2 ${col.color}`}>
              <h3 className="font-bold text-lg">{col.title}</h3>
              <Badge variant="secondary">{getOrdersByStatus(col.id as Order['status']).length}</Badge>
            </div>
            
            <div className="space-y-3 overflow-y-auto flex-1">
              {getOrdersByStatus(col.id as Order['status']).map(order => (
                <Card key={order.id} className="border-none shadow-sm">
                  <CardHeader className="p-4 pb-2">
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-lg">{order.orderNumber}</CardTitle>
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {getElapsedTime(order.createdAt)}
                      </span>
                    </div>
                    {order.tableId && (
                      <p className="text-sm font-medium text-primary">Stol: {order.tableId}</p>
                    )}
                  </CardHeader>
                  <CardContent className="p-4 pt-2">
                    <ul className="space-y-1 text-sm">
                      {order.items.map((item, idx) => (
                        <li key={idx} className="flex justify-between">
                          <span className="font-medium">{item.name}</span>
                          <span className="font-bold text-primary">x{item.quantity}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                  <CardFooter className="p-4 pt-0">
                    {order.status === 'new' && (
                      <Button className="w-full bg-blue-600 hover:bg-blue-700" onClick={() => updateStatus(order.id!, 'preparing')}>
                        Qabul qilish <ArrowRight className="ml-2 w-4 h-4" />
                      </Button>
                    )}
                    {order.status === 'preparing' && (
                      <Button className="w-full bg-orange-500 hover:bg-orange-600" onClick={() => updateStatus(order.id!, 'ready')}>
                        Tayyorlash <CheckCircle2 className="ml-2 w-4 h-4" />
                      </Button>
                    )}
                    {order.status === 'ready' && (
                      <Button variant="outline" className="w-full text-green-600 border-green-200 hover:bg-green-50" onClick={() => updateStatus(order.id!, 'completed')}>
                        Ofitsiantga berish <CheckCircle2 className="ml-2 w-4 h-4" />
                      </Button>
                    )}
                  </CardFooter>
                </Card>
              ))}
              {getOrdersByStatus(col.id as Order['status']).length === 0 && (
                <div className="text-center py-8 text-muted-foreground/50 text-sm">
                  Buyurtmalar yo'q
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
