"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useParams } from "next/navigation";
import { db } from "@/lib/storage/db";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Save } from "lucide-react";

function EditRestaurantForm() {
  const router = useRouter();
  const params = useParams();
  const id = Number(params.id);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    type: "Restoran",
    phone: "",
    address: "",
    primaryColor: "#10B981",
  });

  useEffect(() => {
    async function loadData() {
      if (id) {
        const restaurant = await db.restaurants.get(id);
        if (restaurant) {
          setFormData({
            name: restaurant.name,
            type: restaurant.type,
            phone: restaurant.phone,
            address: restaurant.address,
            primaryColor: restaurant.primaryColor,
          });
        }
      }
      setIsLoading(false);
    }
    loadData();
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await db.restaurants.update(id, formData);
      router.push("/restaurants");
    } catch (error) {
      console.error(error);
      alert("Xatolik yuz berdi");
      setIsSubmitting(false);
    }
  };

  if (isLoading) return <div className="p-8 text-center">Yuklanmoqda...</div>;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Restoranni tahrirlash</h1>
          <p className="text-muted-foreground">Ma'lumotlarni yangilang.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Restoran ma'lumotlari</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Restoran nomi *</Label>
              <Input 
                id="name" 
                required 
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="type">Biznes turi *</Label>
              <Select 
                value={formData.type} 
                onValueChange={(val) => setFormData({...formData, type: val ?? "Restoran"})}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Turni tanlang" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Restoran">Restoran</SelectItem>
                  <SelectItem value="Kafe">Kafe</SelectItem>
                  <SelectItem value="Fast Food">Fast Food</SelectItem>
                  <SelectItem value="Coffee Shop">Coffee Shop</SelectItem>
                  <SelectItem value="Milliy taomlar">Milliy taomlar</SelectItem>
                  <SelectItem value="Pitseriya">Pitseriya</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="phone">Telefon raqami *</Label>
                <Input 
                  id="phone" 
                  required 
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="color">Asosiy rang</Label>
                <div className="flex gap-2">
                  <Input 
                    type="color" 
                    id="color" 
                    className="w-12 h-10 p-1 cursor-pointer"
                    value={formData.primaryColor}
                    onChange={(e) => setFormData({...formData, primaryColor: e.target.value})}
                  />
                  <Input 
                    value={formData.primaryColor}
                    onChange={(e) => setFormData({...formData, primaryColor: e.target.value})}
                    className="flex-1 font-mono uppercase"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Manzil *</Label>
              <Input 
                id="address" 
                required 
                value={formData.address}
                onChange={(e) => setFormData({...formData, address: e.target.value})}
              />
            </div>
          </CardContent>
          <CardFooter className="flex justify-end border-t pt-6 gap-2">
            <Button type="button" variant="outline" onClick={() => router.back()}>Bekor qilish</Button>
            <Button type="submit" disabled={isSubmitting} className="bg-primary hover:bg-primary/90 text-white">
              {isSubmitting ? "Saqlanmoqda..." : "O'zgarishlarni saqlash"}
              {!isSubmitting && <Save className="ml-2 w-4 h-4" />}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}

export default function EditRestaurantPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center">Yuklanmoqda...</div>}>
      <EditRestaurantForm />
    </Suspense>
  );
}
