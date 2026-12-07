"use client";

import { useState, useEffect } from "react";
import { db, Order } from "@/lib/storage/db";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Clock, Utensils, Bell, RefreshCw } from "lucide-react";
import { toast } from "sonner";

export default function WaiterPage() {
  const [readyOrders, setReadyOrders] = useState<Order[]>([]);
  const [activeTables, setActiveTables] = useState<{ [key: string]: Order[] }>({});
  const [isLoading, setIsLoading] = useState(true);

  const loadData = async () => {
    try {
      // Tayyor buyurtmalar
      const ready = await db.orders.where('status').equals('ready').reverse().sortBy('createdAt');
      setReadyOrders(ready);

      // Faol stollar (new, preparing, ready, completed bo'lmagan)
      const active = await db.orders
        .where('status')
        .anyOf(['new', 'preparing', 'ready'])
        .toArray();
      
      const groupedByTable: { [key: string]: Order[] } = {};
      active.forEach(order => {
        const table = order.tableId || 'unknown';
        if (!groupedByTable[table]) groupedByTable[table] = [];
        groupedByTable[table].push(order);
      });
      setActiveTables(groupedByTable);

    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 5000);
    return () => clearInterval(interval);
  }, []);

  const markServed = async (orderId: number) => {
    await db.orders.update(orderId, { status: 'completed' });
    await loadData();
    toast.success("Buyurtma mijozga berildi");
  };

  if (isLoading) return <div className="p-8 text-center">Yuklanmoqda...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Utensils className="w-6 h-6 text-primary" /> Ofitsiant Dashboard
          </h1>
          <p className="text-muted-foreground">Tayyor buyurtmalarni mijozlarga yetkazing.</p>
        </div>
        <Button variant="outline" onClick={loadData} size="sm">
          <RefreshCw className="w-4 h-4 mr-2" /> Yangilash
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Tayyor buyurtmalar */}
        <Card className="md:col-span-2 border-green-200 dark:border-green-900 shadow-sm">
          <CardHeader className="bg-green-50/50 dark:bg-green-950/20 border-b pb-4">
            <CardTitle className="text-green-700 dark:text-green-400 flex items-center gap-2">
              <Bell className="w-5 h-5" /> Tayyor buyurtmalar ({readyOrders.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <div className="grid sm:grid-cols-2 gap-4">
              {readyOrders.map(order => (
                <Card key={order.id} className="border-l-4 border-l-green-500 shadow-sm">
                  <CardHeader className="p-4 pb-2">
                    <div className="flex justify-between items-center">
                      <CardTitle className="text-lg">{order.orderNumber}</CardTitle>
                      <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Stol {order.tableId || '?'}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="p-4 pt-0 pb-2">
                    <ul className="text-sm space-y-1 mb-2">
                      {order.items.map((i, idx) => (
                        <li key={idx}>{i.name} x{i.quantity}</li>
                      ))}
                    </ul>
                    <div className="text-sm font-bold text-muted-foreground">Jami: {order.totalAmount.toLocaleString()} so'm</div>
                  </CardContent>
                  <CardFooter className="p-4 pt-0">
                    <Button className="w-full bg-green-600 hover:bg-green-700" onClick={() => markServed(order.id!)}>
                      <CheckCircle2 className="w-4 h-4 mr-2" /> Yetkazildi
                    </Button>
                  </CardFooter>
                </Card>
              ))}
              {readyOrders.length === 0 && (
                <div className="col-span-full text-center py-8 text-muted-foreground">Hozircha tayyor buyurtmalar yo'q.</div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Faol stollar */}
        <Card>
          <CardHeader>
            <CardTitle>Faol stollar</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {Object.entries(activeTables).map(([table, orders]) => (
                <div key={table} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary">
                      {table}
                    </div>
                    <div>
                      <p className="font-medium">Stol {table}</p>
                      <p className="text-xs text-muted-foreground">{orders.length} ta faol buyurtma</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold">
                      {orders.reduce((sum, o) => sum + o.totalAmount, 0).toLocaleString()} so'm
                    </p>
                  </div>
                </div>
              ))}
              {Object.keys(activeTables).length === 0 && (
                <p className="text-center text-muted-foreground py-4">Faol stollar yo'q</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
