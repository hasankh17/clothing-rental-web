import type { ProductSummaryDto } from "@/types/api";

export interface RentalBagItem {
  id: string; // composite key: `${productId}-${variantId}-${rentalDays}`
  productId: string;
  slug: string;
  name: string;
  brand: string;
  categoryName: string;
  imageUrl?: string | null;
  variantId?: string;
  size: string;
  color: string;
  sku?: string;
  rentalDays: number;
  startDate: string; // ISO yyyy-mm-dd
  dailyRate: number;
  weeklyRate: number;
  retailPrice: number;
  quantity: number;
}

export type DrawerTab = "bag" | "saved";

export interface CartContextValue {
  bagItems: RentalBagItem[];
  savedItems: ProductSummaryDto[];
  isDrawerOpen: boolean;
  drawerTab: DrawerTab;
  bagCount: number;
  savedCount: number;
  estimatedSubtotal: number;
  totalRetailValue: number;
  totalSavings: number;
  openDrawer: (tab?: DrawerTab) => void;
  closeDrawer: () => void;
  setDrawerTab: (tab: DrawerTab) => void;
  addToBag: (item: Omit<RentalBagItem, "id" | "quantity">) => void;
  removeFromBag: (id: string) => void;
  updateBagItemDays: (id: string, days: number) => void;
  clearBag: () => void;
  toggleSaved: (product: ProductSummaryDto) => void;
  isSaved: (productId: string) => boolean;
}
