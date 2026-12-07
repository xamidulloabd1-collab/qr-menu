"use client";

import { useState, useRef } from "react";
import { db } from "@/lib/storage/db";
import { useRestaurantStore } from "@/stores/restaurant-store";
import { useI18n } from "@/lib/i18n";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Download, Upload, ShieldAlert, Save } from "lucide-react";
import { toast } from "sonner";

export default function SettingsPage() {
  const { restaurants, fetchRestaurants } = useRestaurantStore();
  const { t } = useI18n();
  const [activeRestaurantId, setActiveRestaurantId] = useState<string>("");
  const [formData, setFormData] = useState({ name: "", type: "", phone: "", address: "", primaryColor: "#10B981" });
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Restoranni tanlash va ma'lumotlarni yuklash
  const handleRestaurantSelect = async (id: string) => {
    setActiveRestaurantId(id);
    const rest = await db.restaurants.get(Number(id));
    if (rest) {
      setFormData({
        name: rest.name,
        type: rest.type,
        phone: rest.phone,
        address: rest.address,
        primaryColor: rest.primaryColor,
      });
    }
  };

  const handleSave = async () => {
    if (!activeRestaurantId) return;
    await db.restaurants.update(Number(activeRestaurantId), formData);
    toast.success("Sozlamalar saqlandi");
    fetchRestaurants();
  };

  // JSON Backup (Zaxira nusxa olish)
  const handleExportBackup = async () => {
    try {
      const restaurants = await db.restaurants.toArray();
      const categories = await db.categories.toArray();
      const dishes = await db.dishes.toArray();
      const orders = await db.orders.toArray();

      const backupData = {
        version: 1,
        timestamp: Date.now(),
        data: { restaurants, categories, dishes, orders }
      };

      const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `qr-menu-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      toast.success("Zaxira nusxa yuklab olindi");
    } catch (error) {
      toast.error("Xatolik yuz berdi");
    }
  };

  // JSON Restore (Tiklash)
  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const content = JSON.parse(event.target?.result as string);
        if (!content.data || !content.version) throw new Error("Noto'g'ri format");

        // Bazani tozalash va qayta yozish
        await db.transaction('rw', db.restaurants, db.categories, db.dishes, db.orders, async () => {
          await db.restaurants.clear();
          await db.categories.clear();
          await db.dishes.clear();
          await db.orders.clear();

          await db.restaurants.bulkAdd(content.data.restaurants);
          await db.categories.bulkAdd(content.data.categories);
          await db.dishes.bulkAdd(content.data.dishes);
          await db.orders.bulkAdd(content.data.orders);
        });

        toast.success("Ma'lumotlar muvaffaqiyatli tiklandi!");
        fetchRestaurants();
      } catch (error) {
        console.error(error);
        toast.error("Faylni o'qishda xatolik. To'g'ri JSON fayl yuklang.");
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{t('settings')}</h1>
        <p className="text-muted-foreground">Platforma va restoran sozlamalari.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Chap tomon: Sozlamalar formasi */}
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Restoran profili</CardTitle>
              <CardDescription>Asosiy ma'lumotlarni tahrirlang.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Restoranni tanlang</Label>
                <Select value={activeRestaurantId} onValueChange={(val) => handleRestaurantSelect(val ?? "")}>
                  <SelectTrigger><SelectValue placeholder="Tanlang" /></SelectTrigger>
                  <SelectContent>
                    {restaurants.map(r => (
                      <SelectItem key={r.id} value={r.id!.toString()}>{r.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {activeRestaurantId && (
                <>
                  <div className="space-y-2">
                    <Label>Nomi</Label>
                    <Input value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Telefon</Label>
                      <Input value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
                    </div>
                    <div className="space-y-2">
                      <Label>Asosiy rang</Label>
                      <div className="flex gap-2">
                        <Input type="color" className="w-12 h-10 p-1" value={formData.primaryColor} onChange={e => setFormData({...formData, primaryColor: e.target.value})} />
                        <Input value={formData.primaryColor} onChange={e => setFormData({...formData, primaryColor: e.target.value})} />
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Manzil</Label>
                    <Input value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} />
                  </div>
                </>
              )}
            </CardContent>
            {activeRestaurantId && (
              <CardFooter className="border-t pt-4">
                <Button onClick={handleSave} className="bg-primary text-white">
                  <Save className="w-4 h-4 mr-2" /> {t('save')}
                </Button>
              </CardFooter>
            )}
          </Card>
        </div>

        {/* O'ng tomon: Backup va Restore */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Zaxira va Tiklash</CardTitle>
              <CardDescription>Ma'lumotlaringizni xavfsiz saqlang.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-muted/50 rounded-lg text-sm text-muted-foreground flex gap-3">
                <ShieldAlert className="w-5 h-5 shrink-0 text-orange-500" />
                <p>Brauzer tarixini tozalasangiz, barcha ma'lumotlar o'chib ketadi. Iltimos, vaqti-vaqti bilan zaxira nusxa oling.</p>
              </div>

              <Button variant="outline" className="w-full justify-start h-12" onClick={handleExportBackup}>
                <Download className="w-4 h-4 mr-2" /> {t('backup')} (JSON)
              </Button>

              <div className="relative">
                <Button variant="outline" className="w-full justify-start h-12" onClick={() => fileInputRef.current?.click()}>
                  <Upload className="w-4 h-4 mr-2" /> {t('restore')}
                </Button>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  accept=".json"
                  onChange={handleImportBackup}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
