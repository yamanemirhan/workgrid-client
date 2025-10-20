import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { workspaceService } from "@/services/workspace";
import type {
  CreateWorkspaceRequest,
  UpdateWorkspaceRequest,
  InviteMemberRequest,
} from "@/types/api";

export const useUserWorkspaces = () => {
  return useQuery({
    queryKey: ["user", "workspaces"],
    queryFn: workspaceService.getUserWorkspaces,
    staleTime: 5 * 60 * 1000,
  });
};

export const useCreateWorkspace = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: workspaceService.createWorkspace,
    onSuccess: (data) => {
      if (data.success) {
        queryClient.invalidateQueries({ queryKey: ["user", "workspaces"] });
        queryClient.invalidateQueries({ queryKey: ["user", "detail"] });
      }
    },
    onError: (error: any) => {
      console.error(
        "Workspace creation failed:",
        error.response?.data?.message || error.message
      );
    },
  });
};

export const useGetWorkspace = (workspaceId: string) => {
  return useQuery({
    queryKey: ["workspace", workspaceId],
    queryFn: () => workspaceService.getWorkspace(workspaceId),
    enabled: !!workspaceId,
  });
};

export const useGetWorkspaceBoards = (workspaceId: string) => {
  return useQuery({
    queryKey: ["workspace", workspaceId, "boards"],
    queryFn: () => workspaceService.getWorkspaceBoards(workspaceId),
    enabled: !!workspaceId,
    staleTime: 30 * 1000,
  });
};

export const useUpdateWorkspace = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      workspaceId,
      data,
    }: {
      workspaceId: string;
      data: UpdateWorkspaceRequest;
    }) => workspaceService.updateWorkspace(workspaceId, data),
    onSuccess: (data, variables) => {
      if (data.success) {
        queryClient.invalidateQueries({
          queryKey: ["workspace", variables.workspaceId],
        });
        queryClient.invalidateQueries({ queryKey: ["user", "detail"] });
        queryClient.invalidateQueries({ queryKey: ["user", "workspaces"] });

        queryClient.invalidateQueries({
          queryKey: ["workspace", variables.workspaceId, "boards"],
        });
        queryClient.invalidateQueries({
          queryKey: ["workspace", variables.workspaceId, "activities"],
        });
      }
    },
    onError: (error: any) => {
      console.error(
        "Workspace update failed:",
        error.response?.data?.message || error.message
      );
    },
  });
};

export const useDeleteWorkspace = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: workspaceService.deleteWorkspace,
    onSuccess: (data, workspaceId) => {
      if (data.success) {
        queryClient.removeQueries({ queryKey: ["workspace", workspaceId] });
        queryClient.invalidateQueries({ queryKey: ["user", "detail"] });
        queryClient.invalidateQueries({ queryKey: ["user", "workspaces"] });
      }
    },
    onError: (error: any) => {
      console.error(
        "Workspace deletion failed:",
        error.response?.data?.message || error.message
      );
    },
  });
};

export const useGetWorkspaceMembers = (workspaceId: string) => {
  return useQuery({
    queryKey: ["workspace", workspaceId, "members"],
    queryFn: () => workspaceService.getWorkspaceMembers(workspaceId),
    enabled: !!workspaceId,
    staleTime: 0,
  });
};

export const useInviteMember = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: InviteMemberRequest) =>
      workspaceService.inviteMember(data),
    onSuccess: (data, variables) => {
      if (data.success) {
        queryClient.invalidateQueries({
          queryKey: ["workspace", variables.workspaceId, "members"],
        });
        queryClient.invalidateQueries({
          queryKey: ["workspace", variables.workspaceId, "invitations"],
        });
      }
    },
    onError: (error: any) => {
      console.error(
        "Member invitation failed:",
        error.response?.data?.message || error.message
      );
    },
  });
};

export const useGetWorkspaceInvitations = (workspaceId: string) => {
  return useQuery({
    queryKey: ["workspace", workspaceId, "invitations"],
    queryFn: () => workspaceService.getWorkspaceInvitations(workspaceId),
    enabled: !!workspaceId,
    staleTime: 2 * 60 * 1000,
    retry: (failureCount, error: any) => {
      if (error?.response?.status === 401 || error?.response?.status === 403) {
        return false;
      }
      if (error?.response?.status === 404) {
        return false;
      }
      return failureCount < 3;
    },
  });
};

export const useCancelInvitation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (invitationId: string) =>
      workspaceService.cancelInvitation(invitationId),
    onSuccess: (data, invitationId) => {
      queryClient.invalidateQueries({
        queryKey: ["workspace"],
        predicate: (query) => {
          return query.queryKey.includes("invitations");
        },
      });
    },
    onError: (error: any) => {
      console.error(
        "Cancel invitation failed:",
        error.response?.data?.message || error.message
      );
    },
  });
};

export const useResendInvitation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (invitationId: string) =>
      workspaceService.resendInvitation(invitationId),
    onSuccess: (data, invitationId) => {
      queryClient.invalidateQueries({
        queryKey: ["workspace"],
        predicate: (query) => {
          return query.queryKey.includes("invitations");
        },
      });
    },
    onError: (error: any) => {
      console.error(
        "Resend invitation failed:",
        error.response?.data?.message || error.message
      );
    },
  });
};

export const useAcceptInvitation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: workspaceService.acceptInvitation,
    onSuccess: (data) => {
      if (data.success) {
        queryClient.invalidateQueries({ queryKey: ["user", "detail"] });
        queryClient.invalidateQueries({ queryKey: ["workspace"] });
      }
    },
    onError: (error: any) => {
      console.error(
        "Accept invitation failed:",
        error.response?.data?.message || error.message
      );
    },
  });
};

export const useAcceptInvitationPublic = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: workspaceService.acceptInvitationPublic,
    onSuccess: (data) => {
      if (data.success) {
        queryClient.invalidateQueries({ queryKey: ["user", "detail"] });
        queryClient.invalidateQueries({ queryKey: ["workspace"] });
      }
    },
    onError: (error: any) => {
      console.error(
        "Accept invitation public failed:",
        error.response?.data?.message || error.message
      );
    },
  });
};

// Member Management Hooks
export const useUpdateMemberRole = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      workspaceId,
      memberId,
      newRole,
    }: {
      workspaceId: string;
      memberId: string;
      newRole: number;
    }) => workspaceService.updateMemberRole(workspaceId, memberId, newRole),
    onSuccess: async (data, variables) => {
      if (data.success) {
        await queryClient.invalidateQueries({
          queryKey: ["workspace", variables.workspaceId, "members"],
        });
        await queryClient.refetchQueries({
          queryKey: ["workspace", variables.workspaceId, "members"],
        });
      }
    },
    onError: (error: any) => {
      console.error(
        "Update member role failed:",
        error.response?.data?.message || error.message
      );
    },
  });
};

export const useRemoveMember = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      workspaceId,
      memberId,
    }: {
      workspaceId: string;
      memberId: string;
    }) => workspaceService.removeMember(workspaceId, memberId),
    onSuccess: (data, variables) => {
      if (data.success) {
        queryClient.invalidateQueries({
          queryKey: ["workspace", variables.workspaceId, "members"],
        });
        queryClient.invalidateQueries({
          queryKey: ["workspace", variables.workspaceId],
        });
      }
    },
    onError: (error: any) => {
      console.error(
        "Remove member failed:",
        error.response?.data?.message || error.message
      );
    },
  });
};

export const useLeaveWorkspace = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: workspaceService.leaveWorkspace,
    onSuccess: (data, workspaceId) => {
      if (data.success) {
        queryClient.removeQueries({ queryKey: ["workspace", workspaceId] });
        queryClient.invalidateQueries({ queryKey: ["user", "detail"] });
        queryClient.invalidateQueries({ queryKey: ["user", "workspaces"] });
      }
    },
    onError: (error: any) => {
      console.error(
        "Leave workspace failed:",
        error.response?.data?.message || error.message
      );
    },
  });
};
