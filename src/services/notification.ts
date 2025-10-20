import apiClient from "@/lib/api";
import type { ApiResponse, Notification } from "@/types/api";

export const notificationService = {
  getUserNotifications: async (
    take: number = 50
  ): Promise<ApiResponse<Notification[]>> => {
    const response = await apiClient.get<ApiResponse<Notification[]>>(
      `/Notification?take=${take}`
    );
    return response.data;
  },

  markAsRead: async (notificationId: string): Promise<ApiResponse<boolean>> => {
    const response = await apiClient.put<ApiResponse<boolean>>(
      `/Notification/${notificationId}/mark-as-read`
    );
    return response.data;
  },

  markAllAsRead: async (): Promise<ApiResponse<{ markedCount: number }>> => {
    const response = await apiClient.put<ApiResponse<{ markedCount: number }>>(
      `/Notification/mark-all-as-read`
    );
    return response.data;
  },

  deleteNotification: async (
    notificationId: string
  ): Promise<ApiResponse<boolean>> => {
    const response = await apiClient.delete<ApiResponse<boolean>>(
      `/Notification/${notificationId}`
    );
    return response.data;
  },

  getUnreadCount: async (): Promise<ApiResponse<{ count: number }>> => {
    const response = await apiClient.get<ApiResponse<{ count: number }>>(
      `/Notification/unread-count`
    );
    return response.data;
  },
};
