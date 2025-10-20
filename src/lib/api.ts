import axios from "axios";
import { safeLocalStorage } from "./storage";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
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
  (error) => {
    if (error.response?.status === 401) {
      try {
        const currentPath = window.location.pathname;
        const isAuthPage =
          currentPath === "/login" || currentPath === "/register";

        const token = safeLocalStorage.getItem("auth_token");

        if (!isAuthPage && !token) {
          safeLocalStorage.removeItem("auth_token");
          window.location.href = "/login";
        } else if (!isAuthPage && token) {
          const errorMessage =
            error.response?.data?.message?.toLowerCase() || "";
          const isAuthenticationError =
            errorMessage.includes("token") ||
            errorMessage.includes("expired") ||
            errorMessage.includes("invalid") ||
            errorMessage.includes("authenticate");

          if (isAuthenticationError) {
            safeLocalStorage.removeItem("auth_token");
            window.location.href = "/login";
          }
        }
      } catch (e) {
        console.error("Error in response interceptor:", e);
      }
    }
    return Promise.reject(error);
  }
);
export default apiClient;
