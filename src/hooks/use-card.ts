import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createCard,
  updateCard,
  deleteCard,
  assignUserToCard,
  unassignUserFromCard,
  getCardDetails,
  followCard,
  unfollowCard,
  updateCardStatus,
  moveCard,
} from "@/services/card";
import {
  CreateCardRequest,
  UpdateCardRequest,
  MoveCardRequest,
} from "@/types/api";
import { toast } from "react-hot-toast";

export const useGetCard = (cardId: string) => {
  return useQuery({
    queryKey: ["card", cardId],
    queryFn: () => getCardDetails(cardId),
    enabled: !!cardId,
  });
};

export const useCreateCard = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateCardRequest) => createCard(data),
    onSuccess: (response) => {
      // Invalidate board data
      queryClient.invalidateQueries({ queryKey: ["board"] });
      queryClient.invalidateQueries({
        predicate: (query) => {
          const key = query.queryKey[0];
          return key === "cardStatuses";
        },
      });
      toast.success("Card created successfully!");
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message || "Failed to create card";
      toast.error(errorMessage);
    },
  });
};

export const useUpdateCard = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      cardId,
      data,
    }: {
      cardId: string;
      data: UpdateCardRequest;
    }) => updateCard(cardId, data),
    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["card", variables.cardId],
      });

      queryClient.setQueryData(["card", variables.cardId], (oldData: any) => {
        if (!oldData?.data) return oldData;

        return {
          ...oldData,
          data: {
            ...oldData.data,
            ...variables.data,
            updatedAt: new Date().toISOString(),
          },
        };
      });

      queryClient.invalidateQueries({ queryKey: ["board"] });

      toast.success("Card updated successfully!");
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message || "Failed to update card";
      toast.error(errorMessage);
    },
  });
};

export const useDeleteCard = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (cardId: string) => deleteCard(cardId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["board"] });
      toast.success("Card deleted successfully!");
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message || "Failed to delete card";
      toast.error(errorMessage);
    },
  });
};

export const useAssignUserToCard = (cardId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => assignUserToCard(cardId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["board"] });
      toast.success("User assigned to card successfully!");
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message || "Failed to assign user to card";
      toast.error(errorMessage);
    },
  });
};

export const useUnassignUserFromCard = (cardId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => unassignUserFromCard(cardId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["board"] });
      toast.success("User unassigned from card successfully!");
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message || "Failed to unassign user from card";
      toast.error(errorMessage);
    },
  });
};

export const useFollowCard = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (cardId: string) => followCard(cardId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["card"] });
      queryClient.invalidateQueries({ queryKey: ["board"] });
      toast.success("Card followed successfully!");
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message || "Failed to follow card";
      toast.error(errorMessage);
    },
  });
};

export const useUnfollowCard = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (cardId: string) => unfollowCard(cardId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["card"] });
      queryClient.invalidateQueries({ queryKey: ["board"] });
      toast.success("Card unfollowed successfully!");
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message || "Failed to unfollow card";
      toast.error(errorMessage);
    },
  });
};

export const useUpdateCardStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ cardId, statusId }: { cardId: string; statusId: string }) =>
      updateCardStatus(cardId, statusId),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ["card"] });
      queryClient.invalidateQueries({ queryKey: ["board"] });
      // Invalidate card statuses (they come from lists now)
      queryClient.invalidateQueries({
        predicate: (query) => {
          const key = query.queryKey[0];
          return key === "cardStatuses";
        },
      });
      toast.success(response.message || "Card status updated successfully!");
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message || "Failed to update card status";
      toast.error(errorMessage);
    },
  });
};

export const useMoveCard = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ cardId, data }: { cardId: string; data: MoveCardRequest }) =>
      moveCard(cardId, data),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ["card"] });
      queryClient.invalidateQueries({ queryKey: ["board"] });
      // Invalidate card statuses (they come from lists now)
      queryClient.invalidateQueries({
        predicate: (query) => {
          const key = query.queryKey[0];
          return key === "cardStatuses";
        },
      });
      toast.success(response.message || "Card moved successfully!");
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message || "Failed to move card";
      toast.error(errorMessage);
    },
  });
};
