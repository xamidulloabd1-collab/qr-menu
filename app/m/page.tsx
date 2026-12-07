"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { db, Category, Dish, Restaurant } from "@/lib/storage/db";
import { useCartStore } from "@/stores/cart-store";
import { CartDrawer } from "@/components/customer-menu/CartDrawer";
import { CheckoutDialog } from "@/components/customer-menu/CheckoutDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Plus, UtensilsCrossed } from "lucide-react";
import { toast } from "sonner";

function MenuContent() {
  const searchParams = useSearchParams();
  const restaurantId = Number(searchParams.get('restaurant')) || 1;
  const tableId = searchParams.get('table') || undefined;

  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [activeCategory, setActiveCategory] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  
  const { addItem } = useCartStore();

  useEffect(() => {
    async function loadData() {
      try {
        const rest = await db.restaurants.get(restaurantId);
        if (rest) setRestaurant(rest);
        
        const cats = await db.categories.where('restaurantId').equals(restaurantId).sortBy('displayOrder');
        setCategories(cats);
        if (cats.length > 0) setActiveCategory(cats[0].id!);

        const dshs = await db.dishes.where('restaurantId').equals(restaurantId).toArray();
        setDishes(dshs.filter(d => d.isAvailable));
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [restaurantId]);

  const filteredDishes = dishes.filter(d => {
    const matchesCategory = activeCategory ? d.categoryId === activeCategory : true;
    const matchesSearch = d.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          d.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center">Yuklanmoqda...</div>;
  }

  if (!restaurant) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 text-center">
        <UtensilsCrossed className="w-16 h-16 text-muted-foreground mb-4" />
        <h1 className="text-2xl font-bold mb-2">Restoran topilmadi</h1>
        <p className="text-muted-foreground">Iltimos, QR kodni qaytadan skanerlang yoki administrator bilan bog'laning.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/20 pb-24">
      <header 
        className="text-white p-6 pb-12 rounded-b-3xl shadow-lg relative overflow-hidden"
        style={{ backgroundColor: restaurant.primaryColor }}
      >
        <div className="relative z-10 max-w-2xl mx-auto">
          <h1 className="text-3xl font-bold mb-2">{restaurant.name}</h1>
          <p className="opacity-90">{restaurant.type}</p>
          {tableId && (
            <div className="inline-block mt-4 bg-white/20 backdrop-blur px-3 py-1 rounded-full text-sm font-medium">
              Stol: {tableId}
            </div>
          )}
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20" />
      </header>

      <main className="max-w-2xl mx-auto px-4 -mt-6 space-y-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input 
            placeholder="Taom qidirish..." 
            className="pl-10 h-12 bg-card shadow-sm border-none"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="sticky top-2 z-30 bg-background/80 backdrop-blur-md py-2 -mx-4 px-4 overflow-x-auto flex gap-2 scrollbar-hide">
          {categories.map(cat => (
            <Button
              key={cat.id}
              variant={activeCategory === cat.id ? "default" : "outline"}
              className={`whitespace-nowrap rounded-full ${activeCategory === cat.id ? 'bg-primary text-white' : 'bg-card'}`}
              onClick={() => setActiveCategory(cat.id!)}
            >
              {cat.name}
            </Button>
          ))}
        </div>

        <div className="space-y-4">
          {filteredDishes.map(dish => (
            <div key={dish.id} className="bg-card rounded-xl p-4 flex gap-4 shadow-sm items-center">
              {dish.image ? (
                <img src={dish.image} alt={dish.name} className="w-24 h-24 rounded-lg object-cover shrink-0" />
              ) : (
                <div className="w-24 h-24 rounded-lg bg-muted flex items-center justify-center shrink-0">
                  <UtensilsCrossed className="w-8 h-8 text-muted-foreground/30" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-lg truncate">{dish.name}</h3>
                <p className="text-sm text-muted-foreground line-clamp-2 mb-2">{dish.description}</p>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-primary">{dish.price.toLocaleString()} so'm</span>
                  <Button 
                    size="sm" 
                    className="rounded-full h-8 w-8 p-0 bg-primary hover:bg-primary/90"
                    onClick={() => {
                      addItem({ dishId: dish.id!, name: dish.name, price: dish.price, image: dish.image }, restaurantId, tableId || undefined);
                      toast.success(`${dish.name} savatchaga qo'shildi`);
                    }}
                  >
                    <Plus className="w-4 h-4 text-white" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
          
          {filteredDishes.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Hech narsa topilmadi.</p>
            </div>
          )}
        </div>
      </main>

      <CartDrawer onCheckout={() => setIsCheckoutOpen(true)} />

      <CheckoutDialog 
        isOpen={isCheckoutOpen} 
        onClose={() => setIsCheckoutOpen(false)}
        restaurantId={restaurantId}
        tableId={tableId}
      />
    </div>
  );
}

export default function CustomerMenuPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Yuklanmoqda...</div>}>
      <MenuContent />
    </Suspense>
  );
}
