import { useQuery } from "@tanstack/react-query";
import { activityService } from "@/services/activity";

export const useGetWorkspaceActivities = (
  workspaceId: string,
  take: number = 50
) => {
  return useQuery({
    queryKey: ["workspace", workspaceId, "activities", take],
    queryFn: () => activityService.getWorkspaceActivities(workspaceId, take),
    enabled: !!workspaceId,
    staleTime: 30 * 1000,
  });
};

export const useGetBoardActivities = (boardId: string, take: number = 50) => {
  return useQuery({
    queryKey: ["board", boardId, "activities", take],
    queryFn: () => activityService.getBoardActivities(boardId, take),
    enabled: !!boardId,
    staleTime: 30 * 1000,
  });
};

export const useGetListActivities = (listId: string, take: number = 50) => {
  return useQuery({
    queryKey: ["list", listId, "activities", take],
    queryFn: () => activityService.getListActivities(listId, take),
    enabled: !!listId,
    staleTime: 30 * 1000,
  });
};

export const useGetCardActivities = (cardId: string, take: number = 50) => {
  return useQuery({
    queryKey: ["card", cardId, "activities", take],
    queryFn: () => activityService.getCardActivities(cardId, take),
    enabled: !!cardId,
    staleTime: 30 * 1000,
  });
};
