"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useRestaurantStore } from "@/stores/restaurant-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import QRCode from "qrcode";
import { Download, QrCode, ExternalLink, Palette } from "lucide-react";
import { toast } from "sonner";

const QR_TEMPLATES = [
  { id: 'emerald', name: 'Emerald Green', color: '#10B981', bg: '#ffffff' },
  { id: 'dark', name: 'Premium Black', color: '#18181B', bg: '#ffffff' },
  { id: 'gold', name: 'Luxury Gold', color: '#D4AF37', bg: '#09090B' },
  { id: 'orange', name: 'Fast Food', color: '#F97316', bg: '#ffffff' },
];

function QRStudioContent() {
  const { restaurants, fetchRestaurants } = useRestaurantStore();
  const searchParams = useSearchParams();
  const initialTable = searchParams.get('table') || "1";
  
  const [activeRestaurantId, setActiveRestaurantId] = useState<string>("");
  const [tableNumber, setTableNumber] = useState(initialTable);
  const [qrUrl, setQrUrl] = useState("");
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [activeTemplate, setActiveTemplate] = useState(QR_TEMPLATES[0]);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    fetchRestaurants();
  }, [fetchRestaurants]);

  useEffect(() => {
    if (restaurants.length > 0 && !activeRestaurantId) {
      setActiveRestaurantId(restaurants[0].id!.toString());
    }
  }, [restaurants, activeRestaurantId]);

  useEffect(() => {
    if (!activeRestaurantId) return;

    const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
    const url = `${baseUrl}/m?restaurant=${activeRestaurantId}&table=${tableNumber}`;
    setQrUrl(url);

    const qrOptions = {
      width: 300,
      margin: 2,
      color: {
        dark: activeTemplate.color,
        light: activeTemplate.bg
      }
    };

    if (canvasRef.current) {
      QRCode.toCanvas(canvasRef.current, url, qrOptions, (error) => {
        if (error) console.error(error);
      });
    }

    QRCode.toDataURL(url, { ...qrOptions, width: 600 }, (error, dataUrl) => {
      if (!error) setQrDataUrl(dataUrl);
    });

  }, [activeRestaurantId, tableNumber, activeTemplate]);

  const handleDownload = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `qr-menu-table-${tableNumber}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("QR kod yuklab olindi!");
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">QR Studio</h1>
        <p className="text-muted-foreground">Stollar uchun professional QR kodlar yarating.</p>
      </div>

      <div className="grid md:grid-cols-5 gap-6">
        <div className="md:col-span-3 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Asosiy sozlamalar</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Restoran</Label>
                <Select value={activeRestaurantId} onValueChange={(val) => setActiveRestaurantId(val ?? "")}>
                  <SelectTrigger><SelectValue placeholder="Tanlang" /></SelectTrigger>
                  <SelectContent>
                    {restaurants.map(r => (
                      <SelectItem key={r.id} value={r.id!.toString()}>{r.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Stol raqami</Label>
                <Input 
                  value={tableNumber} 
                  onChange={e => setTableNumber(e.target.value)} 
                  placeholder="Masalan: 5"
                />
              </div>

              <div className="p-3 bg-muted rounded-lg break-all text-xs font-mono text-muted-foreground">
                {qrUrl || "URL yuklanmoqda..."}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="w-5 h-5" /> Shablonlar
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3">
                {QR_TEMPLATES.map(tpl => (
                  <button
                    key={tpl.id}
                    onClick={() => setActiveTemplate(tpl)}
                    className={`p-3 rounded-lg border-2 text-left transition-all ${
                      activeTemplate.id === tpl.id ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-4 h-4 rounded-full border" style={{ backgroundColor: tpl.color }} />
                      <span className="font-medium text-sm">{tpl.name}</span>
                    </div>
                    <div className="h-2 rounded-full" style={{ backgroundColor: tpl.bg, border: '1px solid #e5e7eb' }} />
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-2">
          <Card className="sticky top-20 flex flex-col items-center justify-center p-6" style={{ backgroundColor: activeTemplate.bg }}>
            <div className="text-center mb-4" style={{ color: activeTemplate.color }}>
              <h3 className="font-bold text-xl">Stol #{tableNumber}</h3>
              <p className="text-sm opacity-80">Menyuni ko'rish uchun skanerlang</p>
            </div>
            
            <div className="p-4 bg-white rounded-xl shadow-lg border-2" style={{ borderColor: activeTemplate.color }}>
              <canvas ref={canvasRef} />
            </div>

            <div className="mt-6 w-full space-y-2">
              <Button className="w-full bg-primary hover:bg-primary/90 text-white" onClick={handleDownload}>
                <Download className="w-4 h-4 mr-2" /> PNG yuklab olish
              </Button>
              <Button variant="outline" className="w-full" onClick={() => window.open(qrUrl, '_blank')}>
                <ExternalLink className="w-4 h-4 mr-2" /> Menyuni ochish
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function QRStudioPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center">Yuklanmoqda...</div>}>
      <QRStudioContent />
    </Suspense>
  );
}
