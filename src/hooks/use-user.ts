import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { userService } from "@/services/user";
import { authService } from "@/services/auth";

export const useUserDetail = () => {
  return useQuery({
    queryKey: ["user", "detail"],
    queryFn: userService.getUserDetail,
    enabled: !!authService.getStoredToken(),
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: (failureCount, error) => {
      // Don't retry on 401/403 errors
      if (
        error instanceof Error &&
        (error.message.includes("401") || error.message.includes("403"))
      ) {
        return false;
      }
      return failureCount < 2;
    },
  });
};

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: userService.updateProfile,
    onSuccess: (data) => {
      if (data.success) {
        queryClient.invalidateQueries({ queryKey: ["user", "detail"] });
        console.log("Profile updated successfully:", data.message);
      }
    },
    onError: (error: any) => {
      console.error(
        "Profile update failed:",
        error.response?.data?.message || error.message
      );
    },
  });
};

export const useUploadAvatar = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: userService.uploadAvatar,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user", "detail"] });
      console.log("Avatar uploaded successfully");
    },
    onError: (error: any) => {
      console.error(
        "Avatar upload failed:",
        error.response?.data?.message || error.message
      );
    },
  });
};
