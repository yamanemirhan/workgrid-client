import { apiClient } from "@/lib/api";
import type {
  CreateBoardRequest,
  CreateBoardResponse,
  BoardDetailResponse,
  UpdateBoardRequest,
  UpdateBoardResponse,
  DeleteBoardResponse,
  ApiResponse,
  Member,
} from "@/types/api";

export const boardService = {
  createBoard: async (
    data: CreateBoardRequest
  ): Promise<CreateBoardResponse> => {
    const response = await apiClient.post<CreateBoardResponse>("/Board", data);
    return response.data;
  },

  getBoardById: async (boardId: string): Promise<BoardDetailResponse> => {
    const response = await apiClient.get<BoardDetailResponse>(
      `/Board/${boardId}`
    );
    return response.data;
  },

  updateBoard: async (
    boardId: string,
    data: UpdateBoardRequest
  ): Promise<UpdateBoardResponse> => {
    const response = await apiClient.put<UpdateBoardResponse>(
      `/Board/${boardId}`,
      data
    );
    return response.data;
  },

  deleteBoard: async (boardId: string): Promise<DeleteBoardResponse> => {
    const response = await apiClient.delete<DeleteBoardResponse>(
      `/Board/${boardId}`
    );
    return response.data;
  },

  moveCard: async (cardId: string, listId: string, position: number) => {
    const response = await apiClient.put(`/Card/${cardId}/move`, {
      listId,
      position,
    });
    return response.data;
  },

  moveList: async (listId: string, position: number) => {
    const response = await apiClient.put(`/List/${listId}/move`, {
      position,
    });
    return response.data;
  },

  assignUserToBoard: async (
    boardId: string,
    userId: string
  ): Promise<ApiResponse<Member>> => {
    const response = await apiClient.post<ApiResponse<Member>>(
      `/Board/${boardId}/members/${userId}`
    );
    return response.data;
  },

  unassignUserFromBoard: async (
    boardId: string,
    userId: string
  ): Promise<ApiResponse<boolean>> => {
    const response = await apiClient.delete<ApiResponse<boolean>>(
      `/Board/${boardId}/members/${userId}`
    );
    return response.data;
  },
};
