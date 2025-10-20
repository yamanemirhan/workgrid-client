import { useMutation, useQueryClient } from "@tanstack/react-query";
import { authService } from "@/services/auth";

export const useRegister = () => {
  return useMutation({
    mutationFn: authService.register,
    throwOnError: false,
    onSuccess: (data) => {
      if (data.success) {
      }
    },
    onError: (error: any) => {
      console.error(
        "Registration failed:",
        error.response?.data?.message || error.message
      );
    },
  });
};

export const useLogin = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authService.login,
    throwOnError: false,
    onSuccess: (data) => {
      if (data.success && data.data) {
        queryClient.invalidateQueries({ queryKey: ["user"] });
      }
    },
    onError: (error: any) => {
      console.error(
        "Login failed:",
        error.response?.data?.message || error.message
      );
    },
  });
};

export const useLogout = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authService.logout,
    onSuccess: () => {
      queryClient.clear();
      window.location.href = "/login";
    },
    onError: (error: any) => {
      console.error("Logout failed:", error);
      queryClient.clear();
      window.location.href = "/login";
    },
  });
};
