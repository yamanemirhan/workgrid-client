import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { cardStatusService } from "../services/card-status";
import {
  CardStatusDto,
  CreateCardStatusRequest,
  UpdateCardStatusRequest,
} from "../types/api";
import { toast } from "react-hot-toast";
import { updateCardStatus } from "@/services/card";

export const cardStatusKeys = {
  all: ["cardStatuses"] as const,
  board: (boardId: string) => ["cardStatuses", "board", boardId] as const,
  workspace: (workspaceId: string) =>
    ["cardStatuses", "workspace", workspaceId] as const,
  defaults: () => ["cardStatuses", "defaults"] as const,
};

export function useBoardCardStatuses(boardId: string) {
  return useQuery({
    queryKey: cardStatusKeys.board(boardId),
    queryFn: () => cardStatusService.getBoardCardStatuses(boardId),
    enabled: !!boardId,
  });
}

export function useWorkspaceCardStatuses(workspaceId: string) {
  return useQuery({
    queryKey: cardStatusKeys.workspace(workspaceId),
    queryFn: () => cardStatusService.getWorkspaceCardStatuses(workspaceId),
    enabled: !!workspaceId,
  });
}

// Get default card statuses
export function useDefaultCardStatuses() {
  return useQuery({
    queryKey: cardStatusKeys.defaults(),
    queryFn: () => cardStatusService.getDefaultCardStatuses(),
  });
}

/*
export function useCreateCardStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateCardStatusRequest) =>
      cardStatusService.createCardStatus(data),
    onSuccess: (newStatus, variables) => {
      queryClient.invalidateQueries({
        queryKey: cardStatusKeys.workspace(variables.workspaceId),
      });

      // Update cache optimistically
      queryClient.setQueryData<CardStatusDto[]>(
        cardStatusKeys.workspace(variables.workspaceId),
        (old) => (old ? [...old, newStatus] : [newStatus])
      );

      toast.success("Card status created successfully");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to create card status");
    },
  });
}
*/

export const useUpdateCardStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ cardId, statusId }: { cardId: string; statusId: string }) =>
      updateCardStatus(cardId, statusId),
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
            statusId: variables.statusId,
            updatedAt: new Date().toISOString(),
          },
        };
      });

      queryClient.invalidateQueries({
        predicate: (query) => {
          const key = query.queryKey[0];
          return key === "board" || key === "board-lists";
        },
      });

      queryClient.invalidateQueries({
        predicate: (query) => {
          return query.queryKey.includes("boards");
        },
      });

      const message = (response as { message?: string })?.message;
      toast.success(message || "Card status updated successfully!");
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message || "Failed to update card status";
      toast.error(errorMessage);
    },
  });
};

/*
export function useDeleteCardStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => cardStatusService.deleteCardStatus(id),
    onSuccess: (_, deletedId) => {
      queryClient.setQueriesData<CardStatusDto[]>(
        { queryKey: cardStatusKeys.all },
        (old) => {
          if (!old) return old;
          return old.filter((status) => status.id !== deletedId);
        }
      );

      toast.success("Card status deleted successfully");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to delete card status");
    },
  });
}
*/

export function useAvailableCardStatuses(boardId: string) {
  const { data: boardStatuses, isLoading } = useBoardCardStatuses(boardId);

  const sortedStatuses =
    boardStatuses?.sort((a, b) => a.position - b.position) || [];

  return {
    statuses: sortedStatuses,
    defaultStatuses: sortedStatuses.filter((s) => s.isDefault),
    customStatuses: sortedStatuses.filter((s) => !s.isDefault),
    isLoading,
  };
}
