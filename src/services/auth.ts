import { apiClient } from "@/lib/api";
import { safeLocalStorage } from "@/lib/storage";
import type {
  ApiResponse,
  LoginRequest,
  RegisterRequest,
  LoginResponse,
} from "@/types/api";
import type { User } from "@/types";

export const authService = {
  register: async (data: RegisterRequest): Promise<ApiResponse<User>> => {
    const response = await apiClient.post<ApiResponse<User>>(
      "/auth/register",
      data
    );
    return response.data;
  },

  login: async (data: LoginRequest): Promise<ApiResponse<LoginResponse>> => {
    try {
      const response = await apiClient.post<ApiResponse<LoginResponse>>(
        "/auth/login",
        data
      );

      if (response.data.success && response.data.data?.token) {
        const saved = safeLocalStorage.setItem(
          "auth_token",
          response.data.data.token
        );
        if (!saved) {
          console.error("Failed to save token to localStorage");
          return {
            success: false,
            message: "Failed to save authentication token",
            data: undefined,
            errors: [],
          };
        }
      }

      return response.data;
    } catch (error: any) {
      if (error.response?.status === 401) {
        return {
          success: false,
          message: error.response.data?.message || "Invalid email or password",
          data: undefined,
          errors: [],
        };
      }
      throw error;
    }
  },

  logout: async (): Promise<void> => {
    try {
      await apiClient.post("/auth/logout");
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      safeLocalStorage.removeItem("auth_token");
    }
  },

  getStoredToken: (): string | null => {
    if (typeof window === "undefined") return null;

    try {
      const token = safeLocalStorage.getItem("auth_token");

      if (!token) return null;

      if (token.length < 10) {
        console.warn("Token too short, removing");
        safeLocalStorage.removeItem("auth_token");
        return null;
      }

      if (!/^[A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+$/.test(token)) {
        console.warn("Invalid token format, removing");
        safeLocalStorage.removeItem("auth_token");
        return null;
      }

      return token;
    } catch (error) {
      console.error("Error getting stored token:", error);
      try {
        safeLocalStorage.removeItem("auth_token");
      } catch (e) {}
      return null;
    }
  },

  isAuthenticated: (): boolean => {
    if (typeof window === "undefined") return false;
    try {
      const token = authService.getStoredToken();
      return !!token;
    } catch (error) {
      console.error("Error checking authentication:", error);
      return false;
    }
  },
};
