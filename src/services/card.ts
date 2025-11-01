import { apiClient } from "@/lib/api";
import {
  CreateCardRequest,
  CreateCardResponse,
  UpdateCardRequest,
  UpdateCardResponse,
  DeleteCardResponse,
  ApiResponse,
  CardMember,
  FollowCardResponse,
  UnfollowCardResponse,
} from "@/types/api";

export const createCard = async (
  data: CreateCardRequest
): Promise<CreateCardResponse> => {
  const response = await apiClient.post<CreateCardResponse>("/Card", data);
  return response.data;
};

export const updateCard = async (
  cardId: string,
  data: UpdateCardRequest
): Promise<UpdateCardResponse> => {
  const response = await apiClient.put<UpdateCardResponse>(`/Card/${cardId}`, {
    ...data,
    id: cardId,
  });
  return response.data;
};

export const deleteCard = async (
  cardId: string
): Promise<DeleteCardResponse> => {
  const response = await apiClient.delete<DeleteCardResponse>(
    `/Card/${cardId}`
  );
  return response.data;
};

export const assignUserToCard = async (
  cardId: string,
  userId: string
): Promise<ApiResponse<CardMember>> => {
  const response = await apiClient.post<ApiResponse<CardMember>>(
    `/Card/${cardId}/members/${userId}`
  );
  return response.data;
};

export const unassignUserFromCard = async (
  cardId: string,
  userId: string
): Promise<ApiResponse<boolean>> => {
  const response = await apiClient.delete<ApiResponse<boolean>>(
    `/Card/${cardId}/members/${userId}`
  );
  return response.data;
};

export const getCardDetails = async (
  cardId: string
): Promise<ApiResponse<any>> => {
  const response = await apiClient.get<ApiResponse<any>>(`/Card/${cardId}`);
  return response.data;
};

export const followCard = async (
  cardId: string
): Promise<FollowCardResponse> => {
  const response = await apiClient.post<FollowCardResponse>(
    `/Card/${cardId}/follow`
  );
  return response.data;
};

export const unfollowCard = async (
  cardId: string
): Promise<UnfollowCardResponse> => {
  const response = await apiClient.delete<UnfollowCardResponse>(
    `/Card/${cardId}/follow`
  );
  return response.data;
};

export const updateCardStatus = async (
  cardId: string,
  statusId: string
): Promise<ApiResponse<boolean>> => {
  const response = await apiClient.put<ApiResponse<boolean>>(
    `/Card/${cardId}/status/${statusId}`
  );
  return response.data;
};

export const moveCard = async (
  cardId: string,
  data: { targetListId: string; position?: number }
): Promise<ApiResponse<any>> => {
  const response = await apiClient.put<ApiResponse<any>>(
    `/Card/${cardId}/move`,
    data
  );
  return response.data;
};
