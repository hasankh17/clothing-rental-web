import { apiRequest } from "@/utils/apiClient";
import type {
  CreatePromoCodeRequest,
  PromoCodeDto,
  ValidatePromoResponse,
} from "@/types/promo";

export const promoService = {
  async getAll(): Promise<PromoCodeDto[]> {
    return apiRequest<PromoCodeDto[]>("/promocodes");
  },

  async create(payload: CreatePromoCodeRequest): Promise<PromoCodeDto> {
    return apiRequest<PromoCodeDto>("/promocodes", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async toggleStatus(id: string, isActive: boolean): Promise<PromoCodeDto> {
    return apiRequest<PromoCodeDto>(`/promocodes/${id}/status`, {
      method: "PUT",
      body: JSON.stringify({ isActive }),
    });
  },

  async validatePromo(
    code: string,
    orderSubtotal: number
  ): Promise<ValidatePromoResponse> {
    return apiRequest<ValidatePromoResponse>("/promocodes/validate", {
      method: "POST",
      body: JSON.stringify({ code, orderSubtotal }),
    });
  },
};
