"use client";

import { useState, useEffect } from "react";
import { db, Category, Dish } from "@/lib/storage/db";
import { useRestaurantStore } from "@/stores/restaurant-store";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { UtensilsCrossed, Eye, BookOpen } from "lucide-react";
import Link from "next/link";

export default function MenuPage() {
  const { restaurants, fetchRestaurants } = useRestaurantStore();
  const [activeRestaurantId, setActiveRestaurantId] = useState<number | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [dishes, setDishes] = useState<Dish[]>([]);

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
    
    async function loadData() {
      const cats = await db.categories.where('restaurantId').equals(activeRestaurantId!).sortBy('displayOrder');
      const dshs = await db.dishes.where('restaurantId').equals(activeRestaurantId!).toArray();
      setCategories(cats);
      setDishes(dshs);
    }
    loadData();
  }, [activeRestaurantId]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Raqamli Menyu</h1>
          <p className="text-muted-foreground">Menyuingizni oldindan ko'ring va boshqaring.</p>
        </div>
        <div className="flex gap-2">
          <Select value={activeRestaurantId?.toString()} onValueChange={(v) => setActiveRestaurantId(Number(v))}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Restoranni tanlang" />
            </SelectTrigger>
            <SelectContent>
              {restaurants.map(r => (
                <SelectItem key={r.id} value={r.id!.toString()}>{r.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Link href={`/m?restaurant=${activeRestaurantId}`} target="_blank">
            <Button className="bg-primary hover:bg-primary/90 text-white">
              <Eye className="w-4 h-4 mr-2" /> Mijoz menyusini ko'rish
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {categories.map(cat => {
          const catDishes = dishes.filter(d => d.categoryId === cat.id);
          return (
            <Card key={cat.id}>
              <CardHeader className="pb-3 border-b">
                <div className="flex justify-between items-center">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-primary" /> {cat.name}
                  </CardTitle>
                  <Badge variant="secondary">{catDishes.length} ta taom</Badge>
                </div>
              </CardHeader>
              <CardContent className="pt-3 space-y-2">
                {catDishes.slice(0, 3).map(dish => (
                  <div key={dish.id} className="flex justify-between text-sm items-center">
                    <span className="truncate pr-2">{dish.name}</span>
                    <span className="font-medium text-primary shrink-0">{dish.price.toLocaleString()} so'm</span>
                  </div>
                ))}
                {catDishes.length > 3 && (
                  <p className="text-xs text-muted-foreground text-center pt-2">+ yana {catDishes.length - 3} ta taom</p>
                )}
                {catDishes.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-2">Taomlar yo'q</p>
                )}
              </CardContent>
            </Card>
          );
        })}
        {categories.length === 0 && (
          <div className="col-span-full text-center py-12 border-2 border-dashed rounded-xl">
            <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium">Menyu bo'sh</h3>
            <p className="text-muted-foreground mb-4">Boshlash uchun kategoriya va taom qo'shing.</p>
            <Link href="/categories">
              <Button variant="outline">Kategoriya qo'shish</Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
