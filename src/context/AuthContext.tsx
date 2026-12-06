import { useCallback, useEffect, useState, type ReactNode } from "react";
import { authService } from "@/services/authService";
import { AUTH_TOKEN_STORAGE_KEY } from "@/utils/apiClient";
import { AuthContext } from "@/context/authUtils";
import type {
  AuthResponse,
  LoginRequest,
  RegisterCustomerRequest,
  RegisterVendorRequest,
  UserProfile,
} from "@/types/auth";

const USER_STORAGE_KEY = "rentmyfit_auth_user_v1";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => {
    try {
      return localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
    } catch {
      return null;
    }
  });

  const [user, setUser] = useState<UserProfile | null>(() => {
    try {
      const raw = localStorage.getItem(USER_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as UserProfile) : null;
    } catch {
      return null;
    }
  });

  const [isLoading, setIsLoading] = useState<boolean>(() => Boolean(token));

  const persistSession = useCallback((res: AuthResponse) => {
    setToken(res.token);
    setUser(res.user);
    try {
      localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, res.token);
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(res.user));
    } catch {
      // ignore storage errors
    }
    return res.user;
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    try {
      localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
      localStorage.removeItem(USER_STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    const activeToken = localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
    if (!activeToken) {
      setIsLoading(false);
      return;
    }
    try {
      const profile = await authService.getMe();
      setUser(profile);
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(profile));
    } catch {
      logout();
    } finally {
      setIsLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    const activeToken = localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
    if (!activeToken) return;

    let active = true;
    authService
      .getMe()
      .then((profile) => {
        if (!active) return;
        setUser(profile);
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(profile));
      })
      .catch(() => {
        if (active) logout();
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [logout]);

  const login = async (payload: LoginRequest): Promise<UserProfile> => {
    const res = await authService.login(payload);
    return persistSession(res);
  };

  const registerCustomer = async (
    payload: RegisterCustomerRequest
  ): Promise<UserProfile> => {
    const res = await authService.registerCustomer(payload);
    return persistSession(res);
  };

  const registerVendor = async (
    payload: RegisterVendorRequest
  ): Promise<UserProfile> => {
    const res = await authService.registerVendor(payload);
    return persistSession(res);
  };

  const isAuthenticated = Boolean(token && user);
  const isCustomer = user?.role === "Customer";
  const isVendor = user?.role === "Vendor";
  const isAdmin = user?.role === "Admin";
  const canAccessStudio = Boolean(
    isAuthenticated && (isAdmin || (isVendor && user?.isStoreApproved))
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        isAuthenticated,
        isCustomer,
        isVendor,
        isAdmin,
        canAccessStudio,
        login,
        registerCustomer,
        registerVendor,
        refreshProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
