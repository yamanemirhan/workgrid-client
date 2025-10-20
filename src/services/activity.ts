import apiClient from "@/lib/api";
import type {
  GetWorkspaceActivitiesResponse,
  GetBoardActivitiesResponse,
  GetListActivitiesResponse,
  GetCardActivitiesResponse,
} from "@/types/api";

export const activityService = {
  getWorkspaceActivities: async (
    workspaceId: string,
    take: number = 50
  ): Promise<GetWorkspaceActivitiesResponse> => {
    try {
      const response = await apiClient.get<GetWorkspaceActivitiesResponse>(
        `/Activity/workspace/${workspaceId}`,
        {
          params: { take },
        }
      );
      return response.data;
    } catch (error: any) {
      throw error;
    }
  },

  getBoardActivities: async (
    boardId: string,
    take: number = 50
  ): Promise<GetBoardActivitiesResponse> => {
    try {
      const response = await apiClient.get<GetBoardActivitiesResponse>(
        `/Activity/board/${boardId}`,
        {
          params: { take },
        }
      );
      return response.data;
    } catch (error: any) {
      throw error;
    }
  },

  getListActivities: async (
    listId: string,
    take: number = 50
  ): Promise<GetListActivitiesResponse> => {
    try {
      const response = await apiClient.get<GetListActivitiesResponse>(
        `/Activity/list/${listId}`,
        {
          params: { take },
        }
      );
      return response.data;
    } catch (error: any) {
      throw error;
    }
  },

  getCardActivities: async (
    cardId: string,
    take: number = 50
  ): Promise<GetCardActivitiesResponse> => {
    try {
      const response = await apiClient.get<GetCardActivitiesResponse>(
        `/Activity/card/${cardId}`,
        {
          params: { take },
        }
      );
      return response.data;
    } catch (error: any) {
      throw error;
    }
  },
};
