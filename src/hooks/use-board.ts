import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { boardService } from "@/services/board";
import type { CreateBoardRequest, UpdateBoardRequest } from "@/types/api";

export const useGetBoard = (boardId: string) => {
  return useQuery({
    queryKey: ["board", boardId],
    queryFn: () => boardService.getBoardById(boardId),
    enabled: !!boardId,
  });
};

export const useCreateBoard = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: boardService.createBoard,
    onSuccess: (data) => {
      toast.success(data.message || "Board created successfully!");

      if (data.data?.workspaceId) {
        queryClient.invalidateQueries({
          queryKey: ["workspace", data.data.workspaceId, "boards"],
        });

        queryClient.invalidateQueries({
          queryKey: ["workspace", data.data.workspaceId],
        });
      }

      queryClient.invalidateQueries({
        queryKey: ["workspace"],
      });
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to create board";
      toast.error(errorMessage);
    },
  });
};

export const useMoveCard = (boardId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      cardId,
      listId,
      position,
    }: {
      cardId: string;
      listId: string;
      position: number;
    }) => boardService.moveCard(cardId, listId, position),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["board", boardId],
      });
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to move card";
      toast.error(errorMessage);
    },
  });
};

export const useMoveList = (boardId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ listId, position }: { listId: string; position: number }) =>
      boardService.moveList(listId, position),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["board", boardId],
      });
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to move list";
      toast.error(errorMessage);
    },
  });
};

export const useUpdateBoard = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      boardId,
      data,
    }: {
      boardId: string;
      data: UpdateBoardRequest;
    }) => boardService.updateBoard(boardId, data),
    onSuccess: (response, { boardId, data }) => {
      queryClient.setQueryData(["board", boardId], (oldData: any) => {
        if (!oldData?.data) return oldData;

        return {
          ...oldData,
          data: {
            ...oldData.data,
            ...data,
            updatedAt: new Date().toISOString(),
            lists: oldData.data.lists,
          },
        };
      });

      queryClient.invalidateQueries({
        queryKey: ["board", boardId],
        refetchType: "none",
      });

      if (response.data?.workspaceId) {
        queryClient.invalidateQueries({
          queryKey: ["workspace", response.data.workspaceId, "boards"],
        });

        queryClient.invalidateQueries({
          queryKey: ["workspace", response.data.workspaceId],
        });
      }

      queryClient.invalidateQueries({
        queryKey: ["workspace"],
      });

      toast.success(response.message || "Board updated successfully!");
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to update board";
      toast.error(errorMessage);
    },
  });
};

export const useDeleteBoard = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (boardId: string) => boardService.deleteBoard(boardId),
    onSuccess: (response, boardId) => {
      toast.success(response.message || "Board deleted successfully!");

      queryClient.removeQueries({
        queryKey: ["board", boardId],
      });

      queryClient.invalidateQueries({
        queryKey: ["workspace"],
      });
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to delete board";
      toast.error(errorMessage);
    },
  });
};

export const useAssignUserToBoard = (boardId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) =>
      boardService.assignUserToBoard(boardId, userId),
    onSuccess: (response) => {
      toast.success(response.message || "User assigned to board successfully!");

      queryClient.invalidateQueries({
        queryKey: ["board", boardId],
      });

      queryClient.invalidateQueries({
        queryKey: ["workspace"],
      });
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to assign user to board";
      toast.error(errorMessage);
    },
  });
};

export const useUnassignUserFromBoard = (boardId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) =>
      boardService.unassignUserFromBoard(boardId, userId),
    onSuccess: (response) => {
      toast.success(
        response.message || "User removed from board successfully!"
      );

      queryClient.invalidateQueries({
        queryKey: ["board", boardId],
      });

      queryClient.invalidateQueries({
        queryKey: ["workspace"],
      });
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to remove user from board";
      toast.error(errorMessage);
    },
  });
};
