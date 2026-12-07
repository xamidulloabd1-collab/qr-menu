"use client";

import { useState, useEffect } from "react";
import { useRestaurantStore } from "@/stores/restaurant-store";
import { useMenuStore } from "@/stores/menu-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Trash2, FolderTree } from "lucide-react";

export default function CategoriesPage() {
  const { restaurants, fetchRestaurants } = useRestaurantStore();
  const { categories, fetchMenu, addCategory, deleteCategory } = useMenuStore();
  const [activeRestaurantId, setActiveRestaurantId] = useState<number | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [newCategory, setNewCategory] = useState({ name: "", description: "" });

  useEffect(() => {
    fetchRestaurants();
  }, [fetchRestaurants]);

  useEffect(() => {
    if (restaurants.length > 0 && !activeRestaurantId) {
      setActiveRestaurantId(restaurants[0].id!);
    }
    if (activeRestaurantId) {
      fetchMenu(activeRestaurantId);
    }
  }, [restaurants, activeRestaurantId, fetchMenu]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRestaurantId) return;
    
    await addCategory({
      restaurantId: activeRestaurantId,
      name: newCategory.name,
      description: newCategory.description,
      displayOrder: categories.length + 1,
    });
    
    setNewCategory({ name: "", description: "" });
    setIsOpen(false);
  };

  if (!activeRestaurantId) return <div className="p-8">Restoran topilmadi. Avval restoran yarating.</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Kategoriyalar</h1>
          <p className="text-muted-foreground">Menyu bo'limlarini boshqaring.</p>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground shadow hover:bg-primary/90 h-9 px-4 py-2">
            <Plus className="w-4 h-4 mr-2" /> Yangi kategoriya
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Yangi kategoriya qo'shish</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAdd} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Nomi *</Label>
                <Input 
                  required 
                  value={newCategory.name} 
                  onChange={e => setNewCategory({...newCategory, name: e.target.value})} 
                  placeholder="Masalan: Salatlar"
                />
              </div>
              <div className="space-y-2">
                <Label>Tavsif</Label>
                <Input 
                  value={newCategory.description} 
                  onChange={e => setNewCategory({...newCategory, description: e.target.value})} 
                  placeholder="Qisqacha tavsif"
                />
              </div>
              <Button type="submit" className="w-full bg-primary">Saqlash</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => (
          <Card key={cat.id}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div className="flex items-center gap-2">
                <FolderTree className="w-5 h-5 text-primary" />
                <CardTitle className="text-lg">{cat.name}</CardTitle>
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" onClick={() => deleteCategory(cat.id!)} className="text-destructive hover:bg-destructive/10">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{cat.description || "Tavsif yo'q"}</p>
            </CardContent>
          </Card>
        ))}
        {categories.length === 0 && (
          <div className="col-span-full text-center py-12 border-2 border-dashed rounded-xl">
            <FolderTree className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium">Kategoriyalar yo'q</h3>
            <p className="text-muted-foreground">Boshlash uchun birinchi kategoriyani qo'shing.</p>
          </div>
        )}
      </div>
    </div>
  );
}
