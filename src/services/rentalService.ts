import { apiRequest } from "@/utils/apiClient";
import type {
  ConfirmReturnRequest,
  CreateRentalOrderRequest,
  DamagePolicyDto,
  RentalEligibilityDto,
  RentalOrderDto,
  UpdateDamagePolicyRequest,
  UpdateRentalDamageRequest,
} from "@/types/rental";

export const rentalService = {
  async getDamagePolicy(): Promise<DamagePolicyDto> {
    return apiRequest<DamagePolicyDto>("/rentals/damage-policy");
  },

  async updateDamagePolicy(
    payload: UpdateDamagePolicyRequest
  ): Promise<DamagePolicyDto> {
    return apiRequest<DamagePolicyDto>("/rentals/damage-policy", {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },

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

  async reportPreExistingFault(
    rentalId: string,
    note: string,
    file?: File | null
  ): Promise<RentalOrderDto> {
    const formData = new FormData();
    formData.append("note", note);
    if (file) {
      formData.append("file", file);
    }
    return apiRequest<RentalOrderDto>(`/rentals/${rentalId}/report-fault`, {
      method: "POST",
      body: formData,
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

  async uploadDamageEvidence(rentalId: string, file: File): Promise<string> {
    const formData = new FormData();
    formData.append("file", file);
    return apiRequest<string>(`/rentals/${rentalId}/damage-evidence`, {
      method: "POST",
      body: formData,
    });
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

  async updateDamageAssessment(
    rentalId: string,
    payload: UpdateRentalDamageRequest
  ): Promise<RentalOrderDto> {
    return apiRequest<RentalOrderDto>(`/rentals/${rentalId}/damage`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },
};
