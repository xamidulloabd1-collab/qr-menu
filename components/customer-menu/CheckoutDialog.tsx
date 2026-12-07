"use client";

import { useState } from "react";
import { useCartStore } from "@/stores/cart-store";
import { useOrderStore } from "@/stores/order-store";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface CheckoutDialogProps {
  isOpen: boolean;
  onClose: () => void;
  restaurantId: number;
  tableId?: string;
}

export function CheckoutDialog({ isOpen, onClose, restaurantId, tableId }: CheckoutDialogProps) {
  const { items, getTotal, clearCart } = useCartStore();
  const { createOrder } = useOrderStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [orderNumber, setOrderNumber] = useState("");

  const total = getTotal();

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const num = await createOrder({
        restaurantId,
        tableId,
        items: items.map(i => ({ dishId: i.dishId, name: i.name, price: i.price, quantity: i.quantity })),
        totalAmount: total,
        status: 'new',
      });
      setOrderNumber(num);
      setIsSuccess(true);
      clearCart();
      toast.success("Buyurtma muvaffaqiyatli yuborildi!");
    } catch (error) {
      console.error(error);
      toast.error("Xatolik yuz berdi. Qaytadan urinib ko'ring.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setIsSuccess(false);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        {isSuccess ? (
          <div className="text-center py-6">
            <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <DialogTitle className="text-2xl mb-2">Buyurtma qabul qilindi!</DialogTitle>
            <DialogDescription className="mb-6">
              Sizning buyurtma raqamingiz: <strong className="text-foreground">{orderNumber}</strong>
              <br />Oshxona tez orada tayyorlashni boshlaydi.
            </DialogDescription>
            <Button onClick={handleClose} className="w-full bg-primary">Yopish</Button>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Buyurtmani tasdiqlash</DialogTitle>
              <DialogDescription>
                Buyurtmangizni tekshirib, tasdiqlang. Bu simulyatsiya (lokal) buyurtma.
              </DialogDescription>
            </DialogHeader>
            
            <div className="py-4 space-y-2 max-h-[40vh] overflow-y-auto">
              {items.map(item => (
                <div key={item.dishId} className="flex justify-between text-sm">
                  <span>{item.name} x {item.quantity}</span>
                  <span className="font-medium">{(item.price * item.quantity).toLocaleString()} so'm</span>
                </div>
              ))}
            </div>

            <div className="border-t pt-4 flex justify-between font-bold text-lg">
              <span>Jami:</span>
              <span className="text-primary">{total.toLocaleString()} so'm</span>
            </div>

            <Button 
              className="w-full h-12 bg-primary hover:bg-primary/90 text-white mt-4" 
              onClick={handleSubmit}
              disabled={isSubmitting}
            >
              {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : "Buyurtmani yuborish"}
            </Button>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
