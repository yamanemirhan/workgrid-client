import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import {
  createComment,
  updateComment,
  deleteComment,
  addCommentReaction,
  removeCommentReaction,
} from "@/services/comment";
import { CreateCommentRequest } from "@/types/api";

export const useCreateComment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createComment,
    onSuccess: (data) => {
      if (data.success) {
        toast.success("Comment created successfully!");
        queryClient.invalidateQueries({ queryKey: ["card"] });
      } else {
        toast.error(data.message || "Failed to create comment");
      }
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to create comment"
      );
    },
  });
};

export const useUpdateComment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      commentId,
      content,
    }: {
      commentId: string;
      content: string;
    }) => updateComment(commentId, { content }),
    onSuccess: (data) => {
      if (data.success) {
        toast.success("Comment updated successfully!");
        queryClient.invalidateQueries({ queryKey: ["card"] });
      } else {
        toast.error(data.message || "Failed to update comment");
      }
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to update comment"
      );
    },
  });
};

export const useDeleteComment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteComment,
    onSuccess: (data) => {
      if (data.success) {
        toast.success("Comment deleted successfully!");
        queryClient.invalidateQueries({ queryKey: ["card"] });
      } else {
        toast.error(data.message || "Failed to delete comment");
      }
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to delete comment"
      );
    },
  });
};

export const useCommentReaction = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      commentId,
      emoji,
      action,
    }: {
      commentId: string;
      emoji: string;
      action: "add" | "remove";
    }) => {
      return action === "add"
        ? addCommentReaction(commentId, emoji)
        : removeCommentReaction(commentId);
    },
    onSuccess: (data, variables) => {
      if (data.success) {
        queryClient.invalidateQueries({ queryKey: ["card"] });
      }
    },
    onError: (error: any) => {
      toast.error("Failed to update reaction");
    },
  });
};
