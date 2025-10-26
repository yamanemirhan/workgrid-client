import axios, { AxiosError } from "axios";
import { safeLocalStorage } from "./storage";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 30000,
});

apiClient.interceptors.request.use(
  (config) => {
    const token = safeLocalStorage.getItem("auth_token");
    if (token && token.trim().length > 0) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    // Network error
    if (!error.response) {
      console.error("[API] Network error:", error.message);
      return Promise.reject(error);
    }

    const status = error.response?.status;

    if (status === 401) {
      const currentPath = window.location.pathname;
      const isPublicPage =
        currentPath === "/login" ||
        currentPath === "/register" ||
        currentPath === "/" ||
        currentPath.startsWith("/invite/");

      if (!isPublicPage) {
        const token = safeLocalStorage.getItem("auth_token");

        if (token) {
          const data = error.response?.data as
            | { message?: string; errors?: string[] }
            | undefined;
          const errorMessage =
            typeof data?.message === "string" ? data.message.toLowerCase() : "";
          const errorDetails =
            Array.isArray(data?.errors) && typeof data.errors[0] === "string"
              ? data.errors[0].toLowerCase()
              : "";

          const isAuthError =
            errorMessage.includes("token") ||
            errorMessage.includes("expired") ||
            errorMessage.includes("invalid") ||
            errorMessage.includes("unauthorized") ||
            errorDetails.includes("token") ||
            errorDetails.includes("expired");

          if (isAuthError) {
            console.log("[API] Auth token invalid, clearing...");
            safeLocalStorage.removeItem("auth_token");
          }
        }
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;
