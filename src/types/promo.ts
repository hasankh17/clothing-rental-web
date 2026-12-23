export type PromoDiscountType = "Percentage" | "FixedPkr";

export interface PromoCodeDto {
  id: string;
  code: string;
  description?: string | null;
  discountType: PromoDiscountType;
  discountValue: number;
  maxDiscountPkr?: number | null;
  minOrderPkr?: number | null;
  isFirstOrderOnly: boolean;
  oneTimePerUser: boolean;
  maxTotalRedemptions?: number | null;
  timesUsed: number;
  expiresAt?: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface CreatePromoCodeRequest {
  code: string;
  description?: string;
  discountType: PromoDiscountType;
  discountValue: number;
  maxDiscountPkr?: number;
  minOrderPkr?: number;
  isFirstOrderOnly: boolean;
  oneTimePerUser: boolean;
  maxTotalRedemptions?: number;
  expiresAt?: string;
  isActive: boolean;
}

export interface ValidatePromoResponse {
  isValid: boolean;
  code: string;
  discountType: PromoDiscountType;
  discountValue: number;
  discountAmount: number;
  message: string;
}
