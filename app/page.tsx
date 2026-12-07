"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ArrowRight, QrCode, Utensils, MonitorSmartphone, TrendingUp, CheckCircle2 } from "lucide-react";
import Link from "next/link";

export default function LandingPage() {
  const [mounted, setMounted] = useState(false);
  const [proClients, setProClients] = useState(100);
  const [bizClients, setBizClients] = useState(20);

  useEffect(() => {
    setMounted(true);
  }, []);

  const proPrice = 49000;
  const bizPrice = 149000;

  const monthlyRevenue = (proClients * proPrice) + (bizClients * bizPrice);
  const yearlyRevenue = monthlyRevenue * 12;

  const formatCurrency = (amount: number) => {
    if (!mounted) return "0 so'm";
    return amount.toLocaleString("ru-RU").replace(/\s/g, ",") + " so'm"; 
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <nav className="fixed top-0 w-full border-b border-border bg-background/80 backdrop-blur-md z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Logo className="w-8 h-8 text-primary" />
            <span className="text-xl font-bold tracking-tight">QR Menu</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/m" className="text-sm font-medium hover:text-primary transition-colors">
              Demo Menyu
            </Link>
            <Link href="/dashboard">
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
                Kirish
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      <section className="pt-32 pb-20 px-4 relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-primary/10 blur-[120px] rounded-full -z-10" />
        
        <div className="container mx-auto text-center max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6 border border-primary/20">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              Yangi avlod RestoranTex platformasi
            </div>
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6 leading-tight">
              Restoraningiz uchun <br className="hidden md:block" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-emerald-400">
                yangi avlod raqamli menyu.
              </span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
              QR kodli menyu yarating, taomlaringizni boshqaring va mijozlaringizga zamonaviy xizmat ko'rsatish tajribasini taqdim eting.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/dashboard">
                <Button size="lg" className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-primary-foreground text-lg h-14 px-8 shadow-lg shadow-primary/20">
                  Bepul menyu yaratish <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <Link href="/m?restaurant=1">
                <Button size="lg" variant="outline" className="w-full sm:w-auto text-lg h-14 px-8 border-border hover:bg-muted">
                  Demo menyuni ko'rish
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="py-20 bg-muted/30 border-y border-border">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Barchasi bitta platformada</h2>
            <p className="text-muted-foreground">Restoraningizni boshqarish uchun kerakli barcha vositalar</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: QrCode, title: "QR Kod Generator", desc: "Har bir stol uchun unikal QR kod yarating va chop eting." },
              { icon: Utensils, title: "Raqamli Menyu", desc: "Taomlaringizni 3 tilda (UZ, RU, EN) boshqaring." },
              { icon: MonitorSmartphone, title: "Mijoz Tajribasi", desc: "Mobil qurilmalar uchun qulay va tezkor buyurtma berish." },
              { icon: TrendingUp, title: "Statistika", desc: "Buyurtmalar va tushumlarni real vaqtda kuzatib boring." },
              { icon: CheckCircle2, title: "Oshxona Ekrani", desc: "Oshpazlar uchun maxsus KDS (Kitchen Display) tizimi." },
              { icon: Utensils, title: "Ofitsiant Dashboard", desc: "Ofitsiantlar uchun tezkor va qulay boshqaruv paneli." },
            ].map((feature, i) => (
              <Card key={i} className="border-border shadow-sm hover:shadow-md transition-all bg-card">
                <CardHeader>
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                    <feature.icon className="w-6 h-6 text-primary" />
                  </div>
                  <CardTitle>{feature.title}</CardTitle>
                  <CardDescription className="text-base mt-2">{feature.desc}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Sizning biznesingiz uchun mos tarifni tanlang</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Kelajak uchun taklif etilgan tariflar. Business tarifidagi masofaviy xizmatlar backend yaratilganidan keyin ishlaydi.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mb-20">
            <Card className="flex flex-col border-border">
              <CardHeader>
                <CardTitle>Bepul</CardTitle>
                <div className="text-3xl font-bold mt-2">0 so'm</div>
                <CardDescription>Boshlash uchun ideal</CardDescription>
              </CardHeader>
              <CardContent className="flex-1">
                <ul className="space-y-3 text-sm">
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-primary" /> 1 ta restoran</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-primary" /> Raqamli menyu</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-primary" /> QR generator</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-primary" /> Stol boshqaruvi</li>
                </ul>
              </CardContent>
              <div className="p-6 pt-0">
                <Button className="w-full" variant="outline">Bepul boshlash</Button>
              </div>
            </Card>

            <Card className="flex flex-col border-primary shadow-xl shadow-primary/10 relative scale-105 z-10">
              <div className="absolute top-0 left-0 right-0 h-1 bg-primary rounded-t-xl" />
              <CardHeader>
                <CardTitle className="text-primary">Pro</CardTitle>
                <div className="text-3xl font-bold mt-2">49 000 <span className="text-sm font-normal text-muted-foreground">so'm / oy</span></div>
                <CardDescription>O'sayotgan restoranlar uchun</CardDescription>
              </CardHeader>
              <CardContent className="flex-1">
                <ul className="space-y-3 text-sm">
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-primary" /> Premium shablonlar</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-primary" /> Brendli QR kodlar</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-primary" /> Ommaviy eksport</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-primary" /> Kengaytirilgan statistika</li>
                </ul>
              </CardContent>
              <div className="p-6 pt-0">
                <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">Pro tanlash</Button>
              </div>
            </Card>

            <Card className="flex flex-col border-border">
              <CardHeader>
                <CardTitle>Business</CardTitle>
                <div className="text-3xl font-bold mt-2">149 000 <span className="text-sm font-normal text-muted-foreground">so'm / oy</span></div>
                <CardDescription>Yirik tarmoqlar uchun</CardDescription>
              </CardHeader>
              <CardContent className="flex-1">
                <ul className="space-y-3 text-sm">
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-primary" /> Restoranlar tarmog'i</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-primary" /> Real-time buyurtmalar*</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-primary" /> Xodimlar boshqaruvi</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-primary" /> Bulutli saqlash*</li>
                </ul>
              </CardContent>
              <div className="p-6 pt-0">
                <Button className="w-full" variant="outline">Business tanlash</Button>
              </div>
            </Card>
          </div>

          <Card className="bg-muted/30 border-border">
            <CardHeader className="text-center">
              <CardTitle>Potensial oylik tushum kalkulyatori</CardTitle>
              <CardDescription>Pullik obunalar ishga tushirilganidan keyingi faraziy ssenariy.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-8 items-center">
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">PRO mijozlar (49,000 so'm/oy)</label>
                    <Input 
                      type="number" 
                      value={proClients} 
                      onChange={(e) => setProClients(Number(e.target.value))}
                      min={0}
                      className="bg-background text-lg font-semibold"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">BUSINESS mijozlar (149,000 so'm/oy)</label>
                    <Input 
                      type="number" 
                      value={bizClients} 
                      onChange={(e) => setBizClients(Number(e.target.value))}
                      min={0}
                      className="bg-background text-lg font-semibold"
                    />
                  </div>
                </div>
                <div className="bg-primary/5 rounded-xl p-6 text-center space-y-4 border border-primary/10">
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">Potensial oylik yalpi tushum</div>
                    <div className="text-3xl font-bold text-primary">
                      {mounted ? formatCurrency(monthlyRevenue) : "Hisoblanmoqda..."}
                    </div>
                  </div>
                  <div className="w-full h-px bg-border" />
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">Potensial yillik yalpi tushum</div>
                    <div className="text-2xl font-bold text-foreground">
                      {mounted ? formatCurrency(yearlyRevenue) : "Hisoblanmoqda..."}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      <footer className="border-t border-border py-12 bg-background">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Logo className="w-6 h-6 text-primary" />
            <span className="font-bold text-foreground">QR Menu</span>
          </div>
          <p>© 2026 QR Menu. Barcha huquqlar himoyalangan.</p>
          <p className="mt-2">Restoranlar uchun zamonaviy raqamli yechim.</p>
        </div>
      </footer>
    </div>
  );
}
