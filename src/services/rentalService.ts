import { apiRequest } from "@/utils/apiClient";
import type {
  ConfirmReturnRequest,
  CreateRentalOrderRequest,
  RentalEligibilityDto,
  RentalOrderDto,
} from "@/types/rental";

export const rentalService = {
  async getEligibility(): Promise<RentalEligibilityDto> {
    return apiRequest<RentalEligibilityDto>("/rentals/eligibility");
  },

  async getMyRentals(): Promise<RentalOrderDto[]> {
    return apiRequest<RentalOrderDto[]>("/rentals/my");
  },

  async checkout(payload: CreateRentalOrderRequest): Promise<RentalOrderDto> {
    return apiRequest<RentalOrderDto>("/rentals/checkout", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async requestReturn(rentalId: string, notes?: string): Promise<RentalOrderDto> {
    return apiRequest<RentalOrderDto>(`/rentals/${rentalId}/request-return`, {
      method: "POST",
      body: JSON.stringify({ notes }),
    });
  },

  async cancelRental(rentalId: string): Promise<RentalOrderDto> {
    return apiRequest<RentalOrderDto>(`/rentals/${rentalId}/cancel`, {
      method: "POST",
    });
  },

  async getStoreRentals(): Promise<RentalOrderDto[]> {
    return apiRequest<RentalOrderDto[]>("/rentals/manage");
  },

  async confirmReturn(
    rentalId: string,
    payload: ConfirmReturnRequest
  ): Promise<RentalOrderDto> {
    return apiRequest<RentalOrderDto>(`/rentals/${rentalId}/confirm-return`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
};
