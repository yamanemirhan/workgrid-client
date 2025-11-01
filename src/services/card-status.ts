import api from "../lib/api";
import {
  ApiResponse,
  CardStatusDto,
  CreateCardStatusRequest,
  UpdateCardStatusRequest,
  CardStatusResponse,
  CardStatusListResponse,
} from "../types/api";

export const cardStatusService = {
  // Get all card statuses for a board (statuses come from lists in that board)
  getBoardCardStatuses: async (boardId: string): Promise<CardStatusDto[]> => {
    const response = await api.get<CardStatusListResponse>(
      `/CardStatus/board/${boardId}`
    );
    return response.data.data || [];
  },

  // Get all card statuses for a workspace (including defaults) - LEGACY
  getWorkspaceCardStatuses: async (
    workspaceId: string
  ): Promise<CardStatusDto[]> => {
    const response = await api.get<CardStatusListResponse>(
      `/CardStatus/workspace/${workspaceId}`
    );
    return response.data.data || [];
  },

  /*
  // Create a new custom card status for workspace
  createCardStatus: async (
    data: CreateCardStatusRequest
  ): Promise<CardStatusDto> => {
    const response = await api.post<CardStatusResponse>("/CardStatus", data);
    if (!response.data.data) {
      throw new Error(response.data.message || "Failed to create card status");
    }
    return response.data.data;
  },

  // Update an existing card status
  updateCardStatus: async (
    id: string,
    data: Omit<UpdateCardStatusRequest, "id">
  ): Promise<CardStatusDto> => {
    const response = await api.put<CardStatusResponse>(`/CardStatus/${id}`, {
      ...data,
      id,
    });
    if (!response.data.data) {
      throw new Error(response.data.message || "Failed to update card status");
    }
    return response.data.data;
  },

  // Delete a custom card status
  deleteCardStatus: async (id: string): Promise<void> => {
    const response = await api.delete<ApiResponse>(`/CardStatus/${id}`);
    if (!response.data.success) {
      throw new Error(response.data.message || "Failed to delete card status");
    }
  },
  */

  // Get default card statuses
  getDefaultCardStatuses: async (): Promise<CardStatusDto[]> => {
    const response = await api.get<CardStatusListResponse>(
      "/CardStatus/default"
    );
    return response.data.data || [];
  },
};
