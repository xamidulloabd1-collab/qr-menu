"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRestaurantStore } from "@/stores/restaurant-store";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Plus, Store, MapPin, Phone, Trash2 } from "lucide-react";

export default function RestaurantsPage() {
  const { restaurants, isLoading, fetchRestaurants, deleteRestaurant } = useRestaurantStore();

  useEffect(() => {
    fetchRestaurants();
  }, [fetchRestaurants]);

  if (isLoading) {
    return <div className="p-8 text-center text-muted-foreground">Yuklanmoqda...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Restoranlar</h1>
          <p className="text-muted-foreground">Platformadagi barcha restoranlar ro'yxati.</p>
        </div>
        <Link href="/restaurants/new">
          <Button className="bg-primary hover:bg-primary/90 text-white">
            <Plus className="w-4 h-4 mr-2" /> Yangi restoran qo'shish
          </Button>
        </Link>
      </div>

      {restaurants.length === 0 ? (
        <div className="text-center py-20 border-2 border-dashed rounded-xl">
          <Store className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium">Hozircha restoranlar yo'q</h3>
          <p className="text-muted-foreground mb-4">Boshlash uchun birinchi restoraningizni qo'shing.</p>
          <Link href="/restaurants/new">
            <Button>Restoran qo'shish</Button>
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {restaurants.map((restaurant) => (
            <Card key={restaurant.id} className="flex flex-col hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div className="w-12 h-12 rounded-lg flex items-center justify-center mb-2" style={{ backgroundColor: `${restaurant.primaryColor}20` }}>
                    <Store className="w-6 h-6" style={{ color: restaurant.primaryColor }} />
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      if (confirm("Rostdan ham ushbu restoranni o'chirmoqchimisiz?")) {
                        deleteRestaurant(restaurant.id!);
                      }
                    }}
                    className="text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
                <CardTitle>{restaurant.name}</CardTitle>
                <CardDescription>{restaurant.type}</CardDescription>
              </CardHeader>
              <CardContent className="flex-1 space-y-2 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Phone className="w-4 h-4" /> {restaurant.phone}
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="w-4 h-4" /> {restaurant.address}
                </div>
              </CardContent>
              <div className="p-4 pt-0 flex gap-2">
                <Link href={`/restaurants/${restaurant.id}/edit`} className="flex-1">
                  <Button variant="outline" className="w-full">Tahrirlash</Button>
                </Link>
                <Link href={`/menu?restaurant=${restaurant.id}`} className="flex-1">
                  <Button variant="secondary" className="w-full">Menyu</Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
