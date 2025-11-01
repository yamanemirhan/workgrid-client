import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { listService } from "@/services/list";
import type {
  CreateListRequest,
  UpdateListRequest,
  MoveListRequest,
  UpdateListPositionRequest,
} from "@/types/api";

export const useList = () => {
  const [isLoading, setIsLoading] = useState(false);
  const queryClient = useQueryClient();

  const createListMutation = useMutation({
    mutationFn: (data: CreateListRequest) => listService.createList(data),
    onSuccess: (response) => {
      toast.success(response.message || "List created successfully!");

      queryClient.invalidateQueries({
        queryKey: ["board", response.data?.boardId],
      });

      queryClient.invalidateQueries({
        queryKey: ["workspace-boards", response.data?.boardId],
      });
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to create list";
      toast.error(errorMessage);
    },
  });

  const updateListMutation = useMutation({
    mutationFn: ({
      listId,
      data,
    }: {
      listId: string;
      data: UpdateListRequest;
    }) => listService.updateList(listId, data),
    onSuccess: (response) => {
      toast.success(response.message || "List updated successfully!");

      queryClient.invalidateQueries({
        queryKey: ["board", response.data?.boardId],
      });
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to update list";
      toast.error(errorMessage);
    },
  });

  const deleteListMutation = useMutation({
    mutationFn: (listId: string) => listService.deleteList(listId),
    onSuccess: (response) => {
      toast.success(response.message || "List deleted successfully!");

      queryClient.invalidateQueries({
        queryKey: ["board"],
      });
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to delete list";
      toast.error(errorMessage);
    },
  });

  const moveListMutation = useMutation({
    mutationFn: ({ listId, data }: { listId: string; data: MoveListRequest }) =>
      listService.moveList(listId, data),
    onSuccess: (response) => {
      queryClient.invalidateQueries({
        queryKey: ["board", response.data?.boardId],
      });
    },
  });

  const updateListPositionMutation = useMutation({
    mutationFn: ({
      listId,
      data,
    }: {
      listId: string;
      data: UpdateListPositionRequest;
    }) => listService.updateListPosition(listId, data),
    onSuccess: (response) => {
      queryClient.invalidateQueries({
        queryKey: ["board", response.data?.boardId],
      });
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to update list position";
      toast.error(errorMessage);
    },
  });

  const createList = async (data: CreateListRequest) => {
    setIsLoading(true);
    try {
      const result = await createListMutation.mutateAsync(data);
      return result;
    } catch (error) {
      console.error("Create list error:", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const updateList = async (listId: string, data: UpdateListRequest) => {
    setIsLoading(true);
    try {
      const result = await updateListMutation.mutateAsync({ listId, data });
      return result;
    } catch (error: any) {
      console.error("Update list error:", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const deleteList = async (listId: string) => {
    setIsLoading(true);
    try {
      const result = await deleteListMutation.mutateAsync(listId);
      return result;
    } catch (error: any) {
      console.error("Delete list error:", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const moveList = async (listId: string, position: number) => {
    setIsLoading(true);
    try {
      const result = await moveListMutation.mutateAsync({
        listId,
        data: { position },
      });
      return result;
    } catch (error) {
      console.error("Move list error:", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const updateListPosition = async (listId: string, position: number) => {
    setIsLoading(true);
    try {
      const result = await updateListPositionMutation.mutateAsync({
        listId,
        data: { id: listId, position },
      });
      return result;
    } catch (error) {
      console.error("Update list position error:", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    createList,
    updateList,
    deleteList,
    moveList,
    updateListPosition,
    isLoading:
      isLoading ||
      createListMutation.isPending ||
      updateListMutation.isPending ||
      deleteListMutation.isPending ||
      moveListMutation.isPending ||
      updateListPositionMutation.isPending,
    error:
      createListMutation.error ||
      updateListMutation.error ||
      deleteListMutation.error ||
      moveListMutation.error ||
      updateListPositionMutation.error,
  };
};
