import { createContext, useContext } from "react";
import type { CartContextValue } from "@/types/cart";

export const CartContext = createContext<CartContextValue | undefined>(undefined);

export function calculateItemRentalPrice(
  dailyRate: number,
  weeklyRate: number,
  rentalDays: number
): number {
  if (rentalDays >= 7 && weeklyRate > 0) {
    return Math.round((rentalDays / 7) * weeklyRate);
  }
  return Math.round(dailyRate * rentalDays);
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used inside a CartProvider");
  }
  return ctx;
}
