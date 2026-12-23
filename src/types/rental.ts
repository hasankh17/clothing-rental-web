export type RentalStatus = "Active" | "ReturnRequested" | "Returned" | "Cancelled";

export type PaymentMethod = "CashOnDelivery" | "Card" | "BankTransfer";

export type DamageSeverity =
  | "None"
  | "MinorCovered"
  | "Repairable"
  | "SevereOrLost";

export type DamageStatus =
  | "None"
  | "PendingReview"
  | "PendingPayment"
  | "Settled"
  | "Waived";

export interface DamagePolicyDto {
  enableDamagePenalties: boolean;
  coverMinorWearFree: boolean;
  requireAdminApprovalForVendorClaims: boolean;
  requireDamagePhotoProof: boolean;
  lockAccountOnUnpaidPenalty: boolean;
  faultReportWindowHours: number;
  defaultMinorFeePkr: number;
  defaultRepairableFeePkr: number;
  defaultSevereFeePercent: number;
  updatedAt: string;
}

export interface UpdateDamagePolicyRequest {
  enableDamagePenalties: boolean;
  coverMinorWearFree: boolean;
  requireAdminApprovalForVendorClaims: boolean;
  requireDamagePhotoProof: boolean;
  lockAccountOnUnpaidPenalty: boolean;
  faultReportWindowHours: number;
  defaultMinorFeePkr: number;
  defaultRepairableFeePkr: number;
  defaultSevereFeePercent: number;
}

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
  retailPrice: number;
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
  preExistingFaultNote?: string | null;
  preExistingFaultPhotoUrl?: string | null;
  preExistingFaultReportedAt?: string | null;
  damageSeverity: DamageSeverity;
  damageAmount: number;
  damageStatus: DamageStatus;
  damagePhotoUrl?: string | null;
}

export interface RentalEligibilityDto {
  canRentNewItem: boolean;
  isWelcomePromoEligible: boolean;
  unpaidDamageTotalPkr: number;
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
  damageSeverity?: DamageSeverity;
  damageAmount?: number;
  imposePenalty?: boolean;
  damagePhotoUrl?: string;
}

export interface UpdateRentalDamageRequest {
  damageSeverity: DamageSeverity;
  damageAmount: number;
  damageStatus: DamageStatus;
  returnNotes?: string;
}
