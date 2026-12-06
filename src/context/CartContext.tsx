import { useEffect, useMemo, useState, type ReactNode } from "react";
import type { ProductSummaryDto } from "@/types/api";
import type { CartContextValue, DrawerTab, RentalBagItem } from "@/types/cart";
import { CartContext, calculateItemRentalPrice } from "@/context/cartUtils";

const BAG_STORAGE_KEY = "rentmyfit_rental_bag_v1";
const SAVED_STORAGE_KEY = "rentmyfit_saved_closet_v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const [bagItems, setBagItems] = useState<RentalBagItem[]>(() => {
    try {
      const raw = localStorage.getItem(BAG_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as RentalBagItem[]) : [];
    } catch {
      return [];
    }
  });

  const [savedItems, setSavedItems] = useState<ProductSummaryDto[]>(() => {
    try {
      const raw = localStorage.getItem(SAVED_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as ProductSummaryDto[]) : [];
    } catch {
      return [];
    }
  });

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<DrawerTab>("bag");

  useEffect(() => {
    try {
      localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(bagItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [bagItems]);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(savedItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedItems]);

  const openDrawer = (tab: DrawerTab = "bag") => {
    setDrawerTab(tab);
    setIsDrawerOpen(true);
  };

  const closeDrawer = () => setIsDrawerOpen(false);

  const addToBag = (item: Omit<RentalBagItem, "id" | "quantity">) => {
    const compositeId = `${item.productId}-${item.size}-${item.color}-${item.startDate}`;
    setBagItems((prev) => {
      const existing = prev.find((b) => b.id === compositeId);
      if (existing) {
        return prev.map((b) =>
          b.id === compositeId
            ? { ...b, rentalDays: item.rentalDays, quantity: b.quantity + 1 }
            : b
        );
      }
      return [...prev, { ...item, id: compositeId, quantity: 1 }];
    });
    setDrawerTab("bag");
    setIsDrawerOpen(true);
  };

  const removeFromBag = (id: string) => {
    setBagItems((prev) => prev.filter((b) => b.id !== id));
  };

  const updateBagItemDays = (id: string, days: number) => {
    setBagItems((prev) =>
      prev.map((b) => (b.id === id ? { ...b, rentalDays: days } : b))
    );
  };

  const clearBag = () => setBagItems([]);

  const toggleSaved = (product: ProductSummaryDto) => {
    setSavedItems((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      if (exists) {
        return prev.filter((p) => p.id !== product.id);
      }
      return [product, ...prev];
    });
  };

  const isSaved = (productId: string) =>
    savedItems.some((p) => p.id === productId);

  const metrics = useMemo(() => {
    const bagCount = bagItems.reduce((sum, item) => sum + item.quantity, 0);
    const estimatedSubtotal = bagItems.reduce(
      (sum, item) =>
        sum +
        calculateItemRentalPrice(item.dailyRate, item.weeklyRate, item.rentalDays) *
          item.quantity,
      0
    );
    const totalRetailValue = bagItems.reduce(
      (sum, item) => sum + item.retailPrice * item.quantity,
      0
    );
    const totalSavings = Math.max(0, totalRetailValue - estimatedSubtotal);

    return {
      bagCount,
      savedCount: savedItems.length,
      estimatedSubtotal,
      totalRetailValue,
      totalSavings,
    };
  }, [bagItems, savedItems]);

  const value: CartContextValue = {
    bagItems,
    savedItems,
    isDrawerOpen,
    drawerTab,
    ...metrics,
    openDrawer,
    closeDrawer,
    setDrawerTab,
    addToBag,
    removeFromBag,
    updateBagItemDays,
    clearBag,
    toggleSaved,
    isSaved,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
