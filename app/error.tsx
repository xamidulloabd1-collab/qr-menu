"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { AlertTriangle, RefreshCcw, Home } from "lucide-react";
import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Global Error:", error);
  }, [error]);

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center p-4 text-center">
      <div className="w-20 h-20 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-6">
        <AlertTriangle className="w-10 h-10" />
      </div>
      <h1 className="text-3xl font-bold mb-2">Kutilmagan xatolik!</h1>
      <p className="text-muted-foreground mb-8 max-w-md">
        Tizimda xatolik yuz berdi. Iltimos, sahifani yangilang yoki bosh sahifaga qayting.
        Agar muammo davom etsa, administrator bilan bog'laning.
      </p>
      <div className="flex gap-4">
        <Button onClick={() => reset()} variant="outline">
          <RefreshCcw className="w-4 h-4 mr-2" /> Qayta urinish
        </Button>
        <Link href="/dashboard">
          <Button className="bg-primary text-white">
            <Home className="w-4 h-4 mr-2" /> Bosh sahifa
          </Button>
        </Link>
      </div>
    </div>
  );
}
