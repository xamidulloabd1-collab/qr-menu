"use client";

import { useState, useEffect } from "react";
import { db, Restaurant, Table } from "@/lib/storage/db";
import { useRestaurantStore } from "@/stores/restaurant-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, Users, MapPin, QrCode } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

// Vaqtinchalik interfeys (keyin DB ga qo'shamiz)
interface RestaurantTable {
  id?: number;
  restaurantId: number;
  tableNumber: string;
  capacity: number;
  zone: string;
  status: 'available' | 'occupied' | 'reserved';
  createdAt: number;
}

export default function TablesPage() {
  const { restaurants, fetchRestaurants } = useRestaurantStore();
  const [activeRestaurantId, setActiveRestaurantId] = useState<number | null>(null);
  const [tables, setTables] = useState<RestaurantTable[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [newTable, setNewTable] = useState({ tableNumber: "", capacity: "4", zone: "Main Hall" });

  useEffect(() => {
    fetchRestaurants();
  }, [fetchRestaurants]);

  useEffect(() => {
    if (restaurants.length > 0 && !activeRestaurantId) {
      setActiveRestaurantId(restaurants[0].id!);
    }
  }, [restaurants, activeRestaurantId]);

  useEffect(() => {
    if (!activeRestaurantId) return;
    loadTables(activeRestaurantId);
  }, [activeRestaurantId]);

  const loadTables = async (restId: number) => {
    try {
      // Hozircha DB da stollar jadvali yo'q bo'lsa ham, biz local state bilan ishlaymiz.
      // Keyingi yangilanishda DB ga qo'shiladi.
      setTables([]);
    } catch (error) {
      console.error(error);
    }
  };

  const handleAddTable = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRestaurantId) return;
    
    const newTableData: RestaurantTable = {
      restaurantId: activeRestaurantId,
      tableNumber: newTable.tableNumber,
      capacity: Number(newTable.capacity),
      zone: newTable.zone,
      status: 'available',
      createdAt: Date.now(),
    };
    
    setTables([...tables, { ...newTableData, id: Date.now() }]);
    setNewTable({ tableNumber: "", capacity: "4", zone: "Main Hall" });
    setIsOpen(false);
    toast.success("Stol qo'shildi");
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'available': return 'bg-green-100 text-green-800 border-green-200';
      case 'occupied': return 'bg-red-100 text-red-800 border-red-200';
      case 'reserved': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Stollar Boshqaruvi</h1>
          <p className="text-muted-foreground">Restoran zallaridagi stollarni boshqaring.</p>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90 text-white">
              <Plus className="w-4 h-4 mr-2" /> Yangi stol
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Yangi stol qo'shish</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAddTable} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Stol raqami *</Label>
                <Input required value={newTable.tableNumber} onChange={e => setNewTable({...newTable, tableNumber: e.target.value})} placeholder="Masalan: 1" />
              </div>
              <div className="space-y-2">
                <Label>Sig'imi (odam soni) *</Label>
                <Input required type="number" min="1" value={newTable.capacity} onChange={e => setNewTable({...newTable, capacity: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Zona</Label>
                <Select value={newTable.zone} onValueChange={v => setNewTable({...newTable, zone: v})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Main Hall">Asosiy zal</SelectItem>
                    <SelectItem value="Terrace">Ayvon (Terrace)</SelectItem>
                    <SelectItem value="VIP">VIP xona</SelectItem>
                    <SelectItem value="Outdoor">Tashqari</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" className="w-full bg-primary">Qo'shish</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {tables.map(table => (
          <Card key={table.id} className={`border-l-4 ${getStatusColor(table.status).split(' ')[2]}`}>
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-xl">Stol #{table.tableNumber}</CardTitle>
                  <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                    <MapPin className="w-3 h-3" /> {table.zone}
                  </p>
                </div>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => setTables(tables.filter(t => t.id !== table.id))}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4 mb-4">
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Users className="w-4 h-4" /> {table.capacity} kishi
                </div>
                <div className={`px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(table.status)}`}>
                  {table.status === 'available' ? 'Bo\'sh' : table.status === 'occupied' ? 'Band' : 'Band qilingan'}
                </div>
              </div>
              <Link href={`/qr-studio?table=${table.tableNumber}`}>
                <Button variant="outline" size="sm" className="w-full">
                  <QrCode className="w-4 h-4 mr-2" /> QR kod yaratish
                </Button>
              </Link>
            </CardContent>
          </Card>
        ))}
        {tables.length === 0 && (
          <div className="col-span-full text-center py-12 border-2 border-dashed rounded-xl">
            <p className="text-muted-foreground">Hozircha stollar qo'shilmagan.</p>
          </div>
        )}
      </div>
    </div>
  );
}
