"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useRestaurantStore } from "@/stores/restaurant-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowRight, Store, CheckCircle2 } from "lucide-react";

export default function NewRestaurantPage() {
  const router = useRouter();
  const { addRestaurant } = useRestaurantStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    name: "",
    type: "Restoran",
    phone: "",
    address: "",
    primaryColor: "#10B981",
    slug: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      // Slug yaratish (agar bo'sh bo'lsa)
      const generatedSlug = formData.slug || formData.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
      
      await addRestaurant({
        ...formData,
        slug: generatedSlug,
      });
      
      router.push("/restaurants"); // Muvaffaqiyatli qo'shilgach ro'yxatga qaytish
    } catch (error) {
      console.error(error);
      alert("Xatolik yuz berdi");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Yangi restoran qo'shish</h1>
        <p className="text-muted-foreground">Restoraningiz haqida asosiy ma'lumotlarni kiriting.</p>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Restoran ma'lumotlari</CardTitle>
            <CardDescription>Keyinchalik bu ma'lumotlarni Sozlamalar bo'limida o'zgartirishingiz mumkin.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Restoran nomi *</Label>
              <Input 
                id="name" 
                required 
                placeholder="Masalan: Navro'z Restaurant"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="type">Biznes turi *</Label>
              <Select 
                value={formData.type} 
                onValueChange={(val) => setFormData({...formData, type: val ?? ""})}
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
                  placeholder="+998 90 123 45 67"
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
                placeholder="Shahar, ko'cha, uy raqami"
                value={formData.address}
                onChange={(e) => setFormData({...formData, address: e.target.value})}
              />
            </div>
          </CardContent>
          <CardFooter className="flex justify-between border-t pt-6">
            <Button type="button" variant="ghost" onClick={() => router.back()}>Bekor qilish</Button>
            <Button type="submit" disabled={isSubmitting} className="bg-primary hover:bg-primary/90 text-white">
              {isSubmitting ? "Saqlanmoqda..." : "Restoranni saqlash"}
              {!isSubmitting && <ArrowRight className="ml-2 w-4 h-4" />}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}
