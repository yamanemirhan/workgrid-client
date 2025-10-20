import { apiClient } from "@/lib/api";
import {
  ApiResponse,
  CommentDto,
  CreateCommentRequest,
  CreateCommentResponse,
  UpdateCommentRequest,
  UpdateCommentResponse,
} from "@/types/api";

export const createComment = async (
  data: CreateCommentRequest
): Promise<CreateCommentResponse> => {
  const formData = new FormData();

  formData.append("CardId", data.cardId);
  formData.append("Content", data.content);

  if (data.parentCommentId) {
    formData.append("ParentCommentId", data.parentCommentId);
  }

  if (data.attachments && data.attachments.length > 0) {
    data.attachments.forEach((file, index) => {
      formData.append(`Attachments`, file);
    });
  }

  if (data.mentionedUserIds && data.mentionedUserIds.length > 0) {
    data.mentionedUserIds.forEach((userId, index) => {
      formData.append(`MentionedUserIds[${index}]`, userId);
    });
  }

  const response = await apiClient.post<CreateCommentResponse>(
    "/Comment",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return response.data;
};

export const updateComment = async (
  commentId: string,
  data: UpdateCommentRequest
): Promise<UpdateCommentResponse> => {
  const response = await apiClient.put<UpdateCommentResponse>(
    `/Comment/${commentId}`,
    {
      content: data.content,
      mentionedUserIds: data.mentionedUserIds || [],
    }
  );
  return response.data;
};

export const deleteComment = async (
  commentId: string
): Promise<ApiResponse<boolean>> => {
  const response = await apiClient.delete<ApiResponse<boolean>>(
    `/Comment/${commentId}`
  );
  return response.data;
};

export const addCommentReaction = async (
  commentId: string,
  emoji: string
): Promise<ApiResponse<any>> => {
  const response = await apiClient.post<ApiResponse<any>>(
    `/Comment/${commentId}/reactions`,
    { emoji }
  );
  return response.data;
};

export const removeCommentReaction = async (
  commentId: string
): Promise<ApiResponse<boolean>> => {
  const response = await apiClient.delete<ApiResponse<boolean>>(
    `/Comment/${commentId}/reactions`
  );
  return response.data;
};
