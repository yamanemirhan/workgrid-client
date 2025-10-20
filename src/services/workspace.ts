import { apiClient } from "@/lib/api";
import type {
  ApiResponse,
  CreateWorkspaceRequest,
  UpdateWorkspaceRequest,
  WorkspaceDetail,
  WorkspaceDetailResponse,
  BoardSummary,
  BoardsInWorkspaceResponse,
  InviteMemberRequest,
  InviteMemberResponse,
  GetInvitationsResponse,
  CancelInvitationResponse,
  ResendInvitationResponse,
  AcceptInvitationRequest,
  AcceptInvitationPublicRequest,
  AcceptInvitationResponse,
  UserWorkspacesResponse,
  GetWorkspaceMembersResponse,
  UpdateMemberRoleRequest,
  UpdateMemberRoleResponse,
  RemoveMemberResponse,
} from "@/types/api";
import type { Workspace } from "@/types";

export const workspaceService = {
  getUserWorkspaces: async (): Promise<UserWorkspacesResponse> => {
    try {
      const response = await apiClient.get<UserWorkspacesResponse>(
        "/Workspace"
      );
      return response.data;
    } catch (error: any) {
      throw error;
    }
  },

  createWorkspace: async (
    data: CreateWorkspaceRequest
  ): Promise<ApiResponse<Workspace>> => {
    try {
      const response = await apiClient.post<ApiResponse<Workspace>>(
        "/workspace",
        data
      );
      return response.data;
    } catch (error: any) {
      throw error;
    }
  },

  getWorkspace: async (
    workspaceId: string
  ): Promise<WorkspaceDetailResponse> => {
    try {
      const response = await apiClient.get<WorkspaceDetailResponse>(
        `/workspace/${workspaceId}`
      );
      return response.data;
    } catch (error: any) {
      throw error;
    }
  },

  getWorkspaceBoards: async (
    workspaceId: string
  ): Promise<BoardsInWorkspaceResponse> => {
    try {
      const response = await apiClient.get<BoardsInWorkspaceResponse>(
        `/Board/workspace/${workspaceId}`
      );
      return response.data;
    } catch (error: any) {
      throw error;
    }
  },

  updateWorkspace: async (
    workspaceId: string,
    data: UpdateWorkspaceRequest
  ): Promise<ApiResponse<Workspace>> => {
    try {
      const response = await apiClient.put<ApiResponse<Workspace>>(
        `/workspace/${workspaceId}`,
        data
      );
      return response.data;
    } catch (error: any) {
      console.error(`[Workspace Service] Update failed:`, error);
      throw error;
    }
  },

  deleteWorkspace: async (workspaceId: string): Promise<ApiResponse<void>> => {
    try {
      const response = await apiClient.delete<ApiResponse<void>>(
        `/workspace/${workspaceId}`
      );
      return response.data;
    } catch (error: any) {
      throw error;
    }
  },

  getWorkspaceMembers: async (
    workspaceId: string
  ): Promise<GetWorkspaceMembersResponse> => {
    try {
      const response = await apiClient.get<GetWorkspaceMembersResponse>(
        `/Member/${workspaceId}/members`
      );
      return response.data;
    } catch (error: any) {
      throw error;
    }
  },

  updateMemberRole: async (
    workspaceId: string,
    memberId: string,
    newRole: number
  ): Promise<UpdateMemberRoleResponse> => {
    try {
      const data: UpdateMemberRoleRequest = {
        workspaceId,
        memberId,
        newRole,
      };
      const response = await apiClient.put<UpdateMemberRoleResponse>(
        `/Member/${workspaceId}/members/${memberId}/role`,
        data
      );
      return response.data;
    } catch (error: any) {
      throw error;
    }
  },

  removeMember: async (
    workspaceId: string,
    memberId: string
  ): Promise<RemoveMemberResponse> => {
    try {
      const response = await apiClient.delete<RemoveMemberResponse>(
        `/Member/${workspaceId}/members/${memberId}`
      );
      return response.data;
    } catch (error: any) {
      throw error;
    }
  },

  inviteMember: async (
    data: InviteMemberRequest
  ): Promise<InviteMemberResponse> => {
    try {
      const response = await apiClient.post<InviteMemberResponse>(
        "/Member/invite",
        data
      );
      return response.data;
    } catch (error: any) {
      throw error;
    }
  },

  getWorkspaceInvitations: async (
    workspaceId: string
  ): Promise<GetInvitationsResponse> => {
    try {
      const response = await apiClient.get<GetInvitationsResponse>(
        `/Member/invitations/${workspaceId}`
      );
      return response.data;
    } catch (error: any) {
      throw error;
    }
  },

  cancelInvitation: async (
    invitationId: string
  ): Promise<CancelInvitationResponse> => {
    try {
      const response = await apiClient.delete<CancelInvitationResponse>(
        `/Member/invitations/${invitationId}`
      );
      return response.data;
    } catch (error: any) {
      throw error;
    }
  },

  resendInvitation: async (
    invitationId: string
  ): Promise<ResendInvitationResponse> => {
    try {
      const response = await apiClient.post<ResendInvitationResponse>(
        `/Member/invitations/${invitationId}/resend`
      );
      return response.data;
    } catch (error: any) {
      throw error;
    }
  },

  acceptInvitation: async (
    data: AcceptInvitationRequest
  ): Promise<AcceptInvitationResponse> => {
    try {
      const response = await apiClient.post<AcceptInvitationResponse>(
        `/Member/accept-invitation`,
        data
      );
      return response.data;
    } catch (error: any) {
      throw error;
    }
  },

  acceptInvitationPublic: async (
    data: AcceptInvitationPublicRequest
  ): Promise<AcceptInvitationResponse> => {
    try {
      const response = await apiClient.post<AcceptInvitationResponse>(
        `/Member/accept-invitation/public`,
        data
      );
      return response.data;
    } catch (error: any) {
      throw error;
    }
  },

  leaveWorkspace: async (
    workspaceId: string
  ): Promise<ApiResponse<boolean>> => {
    try {
      const response = await apiClient.post<ApiResponse<boolean>>(
        `/Member/${workspaceId}/leave`
      );
      return response.data;
    } catch (error: any) {
      throw error;
    }
  },
};
