"use client";

import { useCartStore } from "@/stores/cart-store";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter, SheetTrigger } from "@/components/ui/sheet";
import { ShoppingBag, Trash2, Plus, Minus } from "lucide-react";
import { useState } from "react";

export function CartDrawer({ onCheckout }: { onCheckout: () => void }) {
  const { items, updateQuantity, removeItem, getTotal, clearCart } = useCartStore();
  const [isOpen, setIsOpen] = useState(false);
  const total = getTotal();
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  if (totalItems === 0) return null;

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger className="fixed bottom-6 right-6 h-14 rounded-full shadow-lg px-6 bg-primary hover:bg-primary/90 text-primary-foreground z-50 inline-flex items-center justify-center font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50">
        <ShoppingBag className="w-5 h-5 mr-2" />
        Savatcha ({totalItems})
        <span className="ml-4 font-bold">{total.toLocaleString()} so'm</span>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-md flex flex-col">
        <SheetHeader>
          <SheetTitle>Savatcha</SheetTitle>
        </SheetHeader>
        
        <div className="flex-1 overflow-y-auto py-4 space-y-4">
          {items.map((item) => (
            <div key={item.dishId} className="flex gap-4 border-b pb-4">
              {item.image && (
                <img src={item.image} alt={item.name} className="w-16 h-16 rounded-md object-cover" />
              )}
              <div className="flex-1">
                <h4 className="font-medium">{item.name}</h4>
                <p className="text-sm text-muted-foreground">{item.price.toLocaleString()} so'm</p>
                <div className="flex items-center gap-2 mt-2">
                  <Button 
                    variant="outline" 
                    size="icon" 
                    className="h-8 w-8"
                    onClick={() => updateQuantity(item.dishId, item.quantity - 1)}
                  >
                    <Minus className="w-3 h-3" />
                  </Button>
                  <span className="w-8 text-center font-medium">{item.quantity}</span>
                  <Button 
                    variant="outline" 
                    size="icon" 
                    className="h-8 w-8"
                    onClick={() => updateQuantity(item.dishId, item.quantity + 1)}
                  >
                    <Plus className="w-3 h-3" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8 ml-auto text-destructive"
                    onClick={() => removeItem(item.dishId)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <div className="font-bold">
                {(item.price * item.quantity).toLocaleString()}
              </div>
            </div>
          ))}
        </div>

        <SheetFooter className="border-t pt-4 flex-col gap-4 sm:flex-col">
          <div className="flex justify-between w-full text-lg font-bold">
            <span>Jami:</span>
            <span className="text-primary">{total.toLocaleString()} so'm</span>
          </div>
          <Button 
            className="w-full h-12 text-lg bg-primary hover:bg-primary/90 text-primary-foreground"
            onClick={() => {
              setIsOpen(false);
              onCheckout();
            }}
          >
            Buyurtma berish
          </Button>
          <Button variant="ghost" className="w-full text-muted-foreground" onClick={clearCart}>
            Savatchani tozalash
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
