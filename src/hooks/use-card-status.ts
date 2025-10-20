import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { cardStatusService } from "../services/card-status";
import {
  CardStatusDto,
  CreateCardStatusRequest,
  UpdateCardStatusRequest,
} from "../types/api";
import { toast } from "react-hot-toast";

export const cardStatusKeys = {
  all: ["cardStatuses"] as const,
  workspace: (workspaceId: string) =>
    ["cardStatuses", "workspace", workspaceId] as const,
  defaults: () => ["cardStatuses", "defaults"] as const,
};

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

export function useUpdateCardStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, ...data }: UpdateCardStatusRequest) =>
      cardStatusService.updateCardStatus(id, data),
    onSuccess: (updatedStatus) => {
      queryClient.setQueriesData<CardStatusDto[]>(
        { queryKey: cardStatusKeys.all },
        (old) => {
          if (!old) return old;
          return old.map((status) =>
            status.id === updatedStatus.id ? updatedStatus : status
          );
        }
      );

      toast.success("Card status updated successfully");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to update card status");
    },
  });
}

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

export function useAvailableCardStatuses(workspaceId: string) {
  const { data: workspaceStatuses, isLoading } =
    useWorkspaceCardStatuses(workspaceId);

  const sortedStatuses =
    workspaceStatuses?.sort((a, b) => a.position - b.position) || [];

  return {
    statuses: sortedStatuses,
    defaultStatuses: sortedStatuses.filter((s) => s.isDefault),
    customStatuses: sortedStatuses.filter((s) => !s.isDefault),
    isLoading,
  };
}
