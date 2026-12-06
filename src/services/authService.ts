import { apiRequest } from "@/utils/apiClient";
import type {
  AuthResponse,
  LoginRequest,
  RegisterCustomerRequest,
  RegisterVendorRequest,
  UserProfile,
  VendorStoreSummary,
} from "@/types/auth";

export const authService = {
  async registerCustomer(payload: RegisterCustomerRequest): Promise<AuthResponse> {
    return apiRequest<AuthResponse>("/auth/register-customer", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async registerVendor(payload: RegisterVendorRequest): Promise<AuthResponse> {
    return apiRequest<AuthResponse>("/auth/register-vendor", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async login(payload: LoginRequest): Promise<AuthResponse> {
    return apiRequest<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async getMe(): Promise<UserProfile> {
    return apiRequest<UserProfile>("/auth/me");
  },

  async getVendorStores(): Promise<VendorStoreSummary[]> {
    return apiRequest<VendorStoreSummary[]>("/auth/vendors");
  },

  async setVendorApproval(vendorStoreId: string, isApproved: boolean): Promise<VendorStoreSummary> {
    return apiRequest<VendorStoreSummary>(`/auth/vendors/${vendorStoreId}/approval`, {
      method: "PUT",
      body: JSON.stringify({ isApproved }),
    });
  },
};
