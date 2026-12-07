import Link from "next/link";
import { Button } from "@/components/ui/button";
import { SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 text-center bg-background">
      <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center mb-6">
        <SearchX className="w-12 h-12 text-muted-foreground" />
      </div>
      <h1 className="text-4xl font-bold mb-2">404</h1>
      <h2 className="text-xl font-medium mb-4">Sahifa topilmadi</h2>
      <p className="text-muted-foreground mb-8 max-w-md">
        Siz izlagan sahifa o'chirilgan, nomi o'zgartirilgan yoki vaqtincha mavjud emas.
      </p>
      <Link href="/dashboard">
        <Button className="bg-primary text-white">Bosh sahifaga qaytish</Button>
      </Link>
    </div>
  );
}
