export type RentalStatus = "Active" | "ReturnRequested" | "Returned" | "Cancelled";

export type PaymentMethod = "CashOnDelivery" | "Card" | "BankTransfer";

export interface RentalOrderDto {
  id: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  productId: string;
  productVariantId: string;
  vendorStoreId?: string | null;
  storeName?: string | null;
  productName: string;
  brand: string;
  size: string;
  color: string;
  imageUrl?: string | null;
  rentalStartDate: string;
  rentalEndDate: string;
  rentalDays: number;
  totalAmount: number;
  promoCode?: string | null;
  deliveryCity: string;
  deliveryAddress: string;
  contactPhone: string;
  paymentMethod: string;
  status: RentalStatus;
  createdAt: string;
  returnRequestedAt?: string | null;
  returnedAt?: string | null;
  returnNotes?: string | null;
}

export interface RentalEligibilityDto {
  canRentNewItem: boolean;
  isWelcomePromoEligible: boolean;
  blockingReason?: string | null;
  activeRental?: RentalOrderDto | null;
}

export interface CreateRentalOrderRequest {
  productVariantId: string;
  rentalStartDate: string;
  rentalDays: number;
  deliveryCity: string;
  deliveryAddress: string;
  contactPhone: string;
  paymentMethod: PaymentMethod;
  promoCode?: string;
}

export interface ConfirmReturnRequest {
  returnNotes?: string;
  isDamaged?: boolean;
}
