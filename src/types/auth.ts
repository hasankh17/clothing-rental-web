export type UserRole = "Customer" | "Vendor" | "Admin";

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  role: UserRole;
  vendorStoreId?: string | null;
  storeName?: string | null;
  isStoreApproved: boolean;
}

export interface AuthResponse {
  token: string;
  expiresAt: string;
  user: UserProfile;
}

export interface RegisterCustomerRequest {
  fullName: string;
  email: string;
  phoneNumber: string;
  password: string;
}

export interface RegisterVendorRequest {
  fullName: string;
  email: string;
  phoneNumber: string;
  password: string;
  storeName: string;
  city: string;
  description?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface VendorStoreSummary {
  id: string;
  ownerUserId: string;
  ownerName: string;
  ownerEmail: string;
  storeName: string;
  slug: string;
  city: string;
  phoneNumber: string;
  description?: string | null;
  isApproved: boolean;
  createdAt: string;
}

export interface AuthContextValue {
  user: UserProfile | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isCustomer: boolean;
  isVendor: boolean;
  isAdmin: boolean;
  canAccessStudio: boolean;
  login: (payload: LoginRequest) => Promise<UserProfile>;
  registerCustomer: (payload: RegisterCustomerRequest) => Promise<UserProfile>;
  registerVendor: (payload: RegisterVendorRequest) => Promise<UserProfile>;
  refreshProfile: () => Promise<void>;
  logout: () => void;
}
