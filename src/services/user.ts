import { apiClient } from "@/lib/api";
import type { UserDetailResponse } from "@/types/api";

export const userService = {
  getUserDetail: async (): Promise<UserDetailResponse> => {
    try {
      const response = await apiClient.get<UserDetailResponse>("/user/detail");
      return response.data;
    } catch (error: any) {
      throw error;
    }
  },

  updateProfile: async (data: {
    name?: string;
    avatar?: string;
  }): Promise<UserDetailResponse> => {
    try {
      const response = await apiClient.put<UserDetailResponse>(
        "/user/profile",
        data
      );
      return response.data;
    } catch (error: any) {
      throw error;
    }
  },

  uploadAvatar: async (file: File): Promise<{ avatarUrl: string }> => {
    try {
      const formData = new FormData();
      formData.append("avatar", file);

      const response = await apiClient.post<{ avatarUrl: string }>(
        "/user/avatar",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      return response.data;
    } catch (error: any) {
      throw error;
    }
  },
};
