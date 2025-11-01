import { apiClient } from "@/lib/api";
import type {
  CreateListRequest,
  CreateListResponse,
  UpdateListRequest,
  MoveListRequest,
  UpdateListPositionRequest,
  DeleteListResponse,
} from "@/types/api";

export const listService = {
  createList: async (data: CreateListRequest): Promise<CreateListResponse> => {
    const response = await apiClient.post<CreateListResponse>("/List", data);
    return response.data;
  },

  updateList: async (
    listId: string,
    data: UpdateListRequest
  ): Promise<CreateListResponse> => {
    const requestData = {
      ...data,
      id: listId,
    };
    const response = await apiClient.put<CreateListResponse>(
      `/List/${listId}`,
      requestData
    );
    return response.data;
  },

  deleteList: async (listId: string): Promise<DeleteListResponse> => {
    const response = await apiClient.delete<DeleteListResponse>(
      `/List/${listId}`
    );
    return response.data;
  },

  moveList: async (
    listId: string,
    data: MoveListRequest
  ): Promise<CreateListResponse> => {
    const response = await apiClient.put<CreateListResponse>(
      `/List/${listId}/move`,
      data
    );
    return response.data;
  },

  updateListPosition: async (
    listId: string,
    data: UpdateListPositionRequest
  ): Promise<CreateListResponse> => {
    const requestData = {
      id: listId,
      position: data.position,
    };
    const response = await apiClient.put<CreateListResponse>(
      `/List/${listId}/position`,
      requestData
    );
    return response.data;
  },
};
