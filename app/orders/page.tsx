"use client";

import { useState, useEffect } from "react";
import { useRestaurantStore } from "@/stores/restaurant-store";
import { useOrderStore } from "@/stores/order-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Clock, CheckCircle2 } from "lucide-react";
import { Order } from "@/lib/storage/db";

export default function OrdersPage() {
  const { restaurants, fetchRestaurants } = useRestaurantStore();
  const { orders, fetchOrders, updateOrderStatus, isLoading } = useOrderStore();
  const [activeRestaurantId, setActiveRestaurantId] = useState<number | null>(null);

  useEffect(() => {
    fetchRestaurants();
  }, [fetchRestaurants]);

  useEffect(() => {
    if (restaurants.length > 0 && !activeRestaurantId) {
      setActiveRestaurantId(restaurants[0].id!);
    }
    if (activeRestaurantId) {
      fetchOrders(activeRestaurantId);
    }
  }, [restaurants, activeRestaurantId, fetchOrders]);

  const getStatusBadge = (status: Order['status']) => {
    const map = {
      new: { label: "Yangi", color: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200" },
      preparing: { label: "Tayyorlanmoqda", color: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200" },
      ready: { label: "Tayyor", color: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200" },
      completed: { label: "Yakunlangan", color: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200" },
      cancelled: { label: "Bekor qilingan", color: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200" },
    };
    const info = map[status];
    return <Badge className={info.color} variant="outline">{info.label}</Badge>;
  };

  if (isLoading) return <div className="p-8 text-center">Yuklanmoqda...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Buyurtmalar</h1>
        <p className="text-muted-foreground">Real vaqtdagi buyurtmalar oqimi.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {orders.map((order) => (
          <Card key={order.id} className="flex flex-col">
            <CardHeader className="pb-3 border-b">
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-lg">{order.orderNumber}</CardTitle>
                  <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                    <Clock className="w-3 h-3" /> 
                    {new Date(order.createdAt).toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' })}
                    {order.tableId && ` • Stol ${order.tableId}`}
                  </p>
                </div>
                {getStatusBadge(order.status)}
              </div>
            </CardHeader>
            <CardContent className="flex-1 pt-3">
              <ul className="space-y-1 text-sm mb-4">
                {order.items.map((item, idx) => (
                  <li key={idx} className="flex justify-between">
                    <span>{item.name} x{item.quantity}</span>
                    <span className="text-muted-foreground">{(item.price * item.quantity).toLocaleString()}</span>
                  </li>
                ))}
              </ul>
              <div className="flex justify-between font-bold border-t pt-2">
                <span>Jami:</span>
                <span className="text-primary">{order.totalAmount.toLocaleString()} so'm</span>
              </div>
            </CardContent>
            <div className="p-4 pt-0">
              <Select 
                value={order.status} 
                onValueChange={(val) => updateOrderStatus(order.id!, val as Order['status'])}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Holatni o'zgartirish" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="new">Yangi</SelectItem>
                  <SelectItem value="preparing">Tayyorlanmoqda</SelectItem>
                  <SelectItem value="ready">Tayyor</SelectItem>
                  <SelectItem value="completed">Yakunlangan</SelectItem>
                  <SelectItem value="cancelled">Bekor qilingan</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </Card>
        ))}
        {orders.length === 0 && (
          <div className="col-span-full text-center py-12 border-2 border-dashed rounded-xl">
            <CheckCircle2 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium">Hozircha buyurtmalar yo'q</h3>
            <p className="text-muted-foreground">Mijozlar menyudan buyurtma berishganda shu yerda paydo bo'ladi.</p>
          </div>
        )}
      </div>
    </div>
  );
}
