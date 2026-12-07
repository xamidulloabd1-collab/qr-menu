"use client";

import { useState, useEffect, useRef } from "react";
import { useRestaurantStore } from "@/stores/restaurant-store";
import { useMenuStore } from "@/stores/menu-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, UtensilsCrossed, Image as ImageIcon, CheckCircle2, XCircle } from "lucide-react";

export default function DishesPage() {
  const { restaurants, fetchRestaurants } = useRestaurantStore();
  const { categories, dishes, fetchMenu, addDish, deleteDish, updateDish } = useMenuStore();
  const [activeRestaurantId, setActiveRestaurantId] = useState<number | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [newDish, setNewDish] = useState({
    name: "",
    description: "",
    price: "",
    categoryId: "",
  });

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

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRestaurantId || !newDish.categoryId) return;

    await addDish({
      restaurantId: activeRestaurantId,
      categoryId: Number(newDish.categoryId),
      name: newDish.name,
      description: newDish.description,
      price: Number(newDish.price),
      image: imagePreview || undefined,
      isAvailable: true,
    });

    setNewDish({ name: "", description: "", price: "", categoryId: "" });
    setImagePreview(null);
    setIsOpen(false);
  };

  if (!activeRestaurantId) return <div className="p-8">Restoran topilmadi.</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Taomlar</h1>
          <p className="text-muted-foreground">Menyudagi barcha taomlar.</p>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground shadow hover:bg-primary/90 h-9 px-4 py-2">
            <Plus className="w-4 h-4 mr-2" /> Yangi taom
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Yangi taom qo'shish</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAdd} className="space-y-4 pt-4">
              <div 
                className="w-full h-40 border-2 border-dashed rounded-lg flex flex-col items-center justify-center cursor-pointer bg-muted/30 hover:bg-muted/50 transition-colors overflow-hidden relative"
                onClick={() => fileInputRef.current?.click()}
              >
                {imagePreview ? (
                  <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <>
                    <ImageIcon className="w-8 h-8 text-muted-foreground mb-2" />
                    <span className="text-sm text-muted-foreground">Rasm yuklash uchun bosing</span>
                  </>
                )}
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  accept="image/*"
                  onChange={handleImageUpload}
                />
              </div>

              <div className="space-y-2">
                <Label>Nomi *</Label>
                <Input required value={newDish.name} onChange={e => setNewDish({...newDish, name: e.target.value})} />
              </div>
              
              <div className="space-y-2">
                <Label>Kategoriya *</Label>
                <Select value={newDish.categoryId} onValueChange={val => setNewDish({...newDish, categoryId: val ?? ""})}>
                  <SelectTrigger><SelectValue placeholder="Tanlang" /></SelectTrigger>
                  <SelectContent>
                    {categories.map(c => (
                      <SelectItem key={c.id} value={c.id!.toString()}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Narxi (so'm) *</Label>
                <Input required type="number" min="0" value={newDish.price} onChange={e => setNewDish({...newDish, price: e.target.value})} />
              </div>

              <div className="space-y-2">
                <Label>Tavsif</Label>
                <Input value={newDish.description} onChange={e => setNewDish({...newDish, description: e.target.value})} />
              </div>

              <Button type="submit" className="w-full bg-primary">Saqlash</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {dishes.map((dish) => (
          <Card key={dish.id} className="overflow-hidden flex flex-col">
            <div className="h-40 bg-muted relative">
              {dish.image ? (
                <img src={dish.image} alt={dish.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-muted">
                  <UtensilsCrossed className="w-10 h-10 text-muted-foreground/30" />
                </div>
              )}
              <div className="absolute top-2 right-2">
                <Button variant="secondary" size="icon" className="h-8 w-8 rounded-full" onClick={() => deleteDish(dish.id!)}>
                  <Trash2 className="w-4 h-4 text-destructive" />
                </Button>
              </div>
            </div>
            <CardHeader className="p-4 pb-2">
              <CardTitle className="text-lg">{dish.name}</CardTitle>
              <p className="text-sm font-bold text-primary">{dish.price.toLocaleString()} so'm</p>
            </CardHeader>
            <CardContent className="p-4 pt-0 flex-1">
              <p className="text-sm text-muted-foreground line-clamp-2">{dish.description}</p>
            </CardContent>
            <CardFooter className="p-4 pt-0">
              <Button 
                variant="outline" 
                size="sm" 
                className="w-full"
                onClick={() => updateDish(dish.id!, { isAvailable: !dish.isAvailable })}
              >
                {dish.isAvailable ? (
                  <><CheckCircle2 className="w-4 h-4 mr-2 text-green-500" /> Mavjud</>
                ) : (
                  <><XCircle className="w-4 h-4 mr-2 text-red-500" /> Mavjud emas</>
                )}
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
