"use client";

import { useState, useEffect, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { ProtectedRoute } from "@/components/auth/route-guards";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { Button } from "@/components/ui/button";
import { EditWorkspaceModal } from "@/components/workspace/edit-workspace-modal";
import { DeleteWorkspaceModal } from "@/components/workspace/delete-workspace-modal";
import { LeaveWorkspaceModal } from "@/components/workspace/leave-workspace-modal";
import { CardStatusManagementModal } from "@/components/workspace/manage-card-statuses-modal";
import {
  useGetWorkspace,
  useGetWorkspaceMembers,
  useInviteMember,
  useUpdateMemberRole,
  useRemoveMember,
  useGetWorkspaceInvitations,
  useCancelInvitation,
  useResendInvitation,
  useLeaveWorkspace,
} from "@/hooks/use-workspace";
import { useAvailableCardStatuses } from "@/hooks/use-card-status";
import type { Member, WorkspaceDetail } from "@/types/api";
import { useAuth } from "@/contexts/auth-context";

export default function WorkspaceSettingsPage() {
  const params = useParams();
  const router = useRouter();
  const workspaceId = params.workspaceId as string;

  const [activeTab, setActiveTab] = useState("general");
  const [editModal, setEditModal] = useState<{
    isOpen: boolean;
    workspace: WorkspaceDetail | null;
  }>({
    isOpen: false,
    workspace: null,
  });
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    workspace: WorkspaceDetail | null;
  }>({
    isOpen: false,
    workspace: null,
  });
  const [leaveModal, setLeaveModal] = useState<{
    isOpen: boolean;
    workspace: WorkspaceDetail | null;
  }>({
    isOpen: false,
    workspace: null,
  });

  const {
    data: workspaceResponse,
    isLoading,
    error,
  } = useGetWorkspace(workspaceId);
  const { data: membersResponse, isLoading: isLoadingMembers } =
    useGetWorkspaceMembers(workspaceId);
  const { user } = useAuth();

  const workspace = workspaceResponse?.data;
  const members = membersResponse?.data || [];

  const isOwnerOrAdmin = useMemo(() => {
    if (!user || !members.length) return false;
    const currentUserMember = members.find(
      (member) => member.userId === user.id
    );
    return currentUserMember
      ? currentUserMember.isOwner || currentUserMember.canManageMembers
      : false;
  }, [user, members]);

  const tabs = useMemo(
    () => [
      { id: "general", label: "General", icon: "⚙️" },
      { id: "members", label: "Members", icon: "👥" },
      ...(isOwnerOrAdmin
        ? [
            { id: "invitations", label: "Invitations", icon: "✉️" },
            { id: "card-statuses", label: "Card Statuses", icon: "🎨" },
          ]
        : []),
    ],
    [isOwnerOrAdmin]
  );

  useEffect(() => {
    if (activeTab === "invitations" && !isOwnerOrAdmin) {
      setActiveTab("general");
    }
  }, [activeTab, isOwnerOrAdmin]);

  const handleEditWorkspace = () => {
    if (!workspace) return;
    setEditModal({
      isOpen: true,
      workspace,
    });
  };

  const handleDeleteWorkspace = () => {
    if (!workspace) return;
    setDeleteModal({
      isOpen: true,
      workspace,
    });
  };

  const handleLeaveWorkspace = () => {
    if (!workspace) return;
    setLeaveModal({
      isOpen: true,
      workspace,
    });
  };

  const handleWorkspaceDeleted = () => {
    router.push("/dashboard");
  };

  const handleWorkspaceLeft = () => {
    router.push("/dashboard");
  };

  if (isLoading) {
    return (
      <ProtectedRoute>
        <DashboardLayout workspaceId={workspaceId}>
          <div className="max-w-4xl mx-auto p-6">
            <div className="animate-pulse">
              <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
              <div className="h-64 bg-gray-200 rounded"></div>
            </div>
          </div>
        </DashboardLayout>
      </ProtectedRoute>
    );
  }

  if (error || !workspace) {
    return (
      <ProtectedRoute>
        <DashboardLayout workspaceId={workspaceId}>
          <div className="max-w-4xl mx-auto p-6">
            <div className="text-center py-12">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Workspace Not Found
              </h2>
              <p className="text-gray-600 mb-6">
                The workspace you're looking for doesn't exist or you don't have
                access to it.
              </p>
              <Link href="/dashboard">
                <Button variant="outline">Back to Dashboard</Button>
              </Link>
            </div>
          </div>
        </DashboardLayout>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <DashboardLayout workspaceId={workspaceId}>
        <div className="max-w-4xl mx-auto p-6">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center space-x-4 mb-4">
              <Link
                href={`/workspace/${workspaceId}`}
                className="text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 transition-colors"
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 19l-7-7 7-7"
                  />
                </svg>
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  Workspace Settings
                </h1>
                <p className="text-gray-600 dark:text-gray-400">
                  {workspace.name}
                </p>
              </div>
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-200 dark:border-gray-700">
              <nav className="-mb-px flex space-x-8">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`py-2 px-1 border-b-2 font-medium text-sm ${
                      activeTab === tab.id
                        ? "border-blue-500 text-blue-600 dark:text-blue-400"
                        : "border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600"
                    }`}
                  >
                    <span className="mr-2">{tab.icon}</span>
                    {tab.label}
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* Tab Content */}
          <div className="space-y-6">
            {activeTab === "general" && (
              <GeneralSettings
                workspace={workspace}
                onEdit={handleEditWorkspace}
                onDelete={handleDeleteWorkspace}
                onLeave={handleLeaveWorkspace}
                currentUserMember={members.find((m) => m.userId === user?.id)}
              />
            )}

            {activeTab === "members" && (
              <MembersSettings
                workspaceId={workspaceId}
                members={members}
                isOwnerOrAdmin={isOwnerOrAdmin}
                isLoadingMembers={isLoadingMembers}
                user={user ?? undefined}
              />
            )}

            {activeTab === "invitations" && isOwnerOrAdmin && (
              <InvitationsSettings workspaceId={workspaceId} />
            )}

            {activeTab === "card-statuses" && isOwnerOrAdmin && (
              <CardStatusSettings workspaceId={workspaceId} />
            )}
          </div>
        </div>

        {/* Edit Modal */}
        {editModal.workspace && (
          <EditWorkspaceModal
            isOpen={editModal.isOpen}
            onClose={() => setEditModal({ isOpen: false, workspace: null })}
            workspace={editModal.workspace}
          />
        )}

        {/* Delete Modal */}
        {deleteModal.workspace && (
          <DeleteWorkspaceModal
            isOpen={deleteModal.isOpen}
            onClose={() => setDeleteModal({ isOpen: false, workspace: null })}
            workspace={deleteModal.workspace}
            onDeleted={handleWorkspaceDeleted}
          />
        )}

        {/* Leave Modal */}
        {leaveModal.workspace && (
          <LeaveWorkspaceModal
            isOpen={leaveModal.isOpen}
            onClose={() => setLeaveModal({ isOpen: false, workspace: null })}
            workspace={leaveModal.workspace}
            onLeft={handleWorkspaceLeft}
          />
        )}
      </DashboardLayout>
    </ProtectedRoute>
  );
}

function GeneralSettings({
  workspace,
  onEdit,
  onDelete,
  onLeave,
  currentUserMember,
}: {
  workspace: WorkspaceDetail;
  onEdit: () => void;
  onDelete: () => void;
  onLeave: () => void;
  currentUserMember?: Member;
}) {
  return (
    <div className="space-y-6">
      {/* Workspace Info */}
      <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">
          Workspace Information
        </h3>

        <div className="flex items-start space-x-4">
          <div
            className="w-16 h-16 rounded-lg bg-cover bg-center flex-shrink-0"
            style={{
              backgroundImage: `url(${workspace.logo})`,
            }}
          />
          <div className="flex-1">
            <h4 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
              {workspace.name}
            </h4>
            {workspace.description && (
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                {workspace.description}
              </p>
            )}
            <div className="mt-3 flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
              <span>{workspace.memberCount} members</span>
              <span>{workspace.boardCount} boards</span>
              <span>
                Created {new Date(workspace.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
          {currentUserMember?.isAdmin && (
            <Button onClick={onEdit} className="bg-blue-600 hover:bg-blue-700">
              Edit Workspace
            </Button>
          )}
        </div>
      </div>

      {/* Subscription Info */}
      {workspace.subscription && (
        <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">
            Subscription Details
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <div
                  className={`px-3 py-1 rounded-full text-sm font-medium ${
                    workspace.subscription.plan.toLowerCase() === "free"
                      ? "bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200"
                      : workspace.subscription.plan.toLowerCase() === "pro"
                      ? "bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300"
                      : "bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300"
                  }`}
                >
                  {workspace.subscription.plan} Plan
                </div>
                <div
                  className={`px-3 py-1 rounded-full text-sm font-medium ${
                    workspace.subscription.status.toLowerCase() === "active"
                      ? "bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300"
                      : "bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300"
                  }`}
                >
                  {workspace.subscription.status}
                </div>
              </div>

              <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <div>
                  <span className="font-medium">Current Period:</span>{" "}
                  {new Date(
                    workspace.subscription.currentPeriodStart
                  ).toLocaleDateString()}{" "}
                  -{" "}
                  {new Date(
                    workspace.subscription.currentPeriodEnd
                  ).toLocaleDateString()}
                </div>
                <div>
                  <span className="font-medium">Next Billing:</span>{" "}
                  {new Date(
                    workspace.subscription.currentPeriodEnd
                  ).toLocaleDateString()}
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <Button
                variant="outline"
                className="bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100"
                disabled
              >
                Manage Subscription
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Danger Zone */}
      <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6 border border-red-200 dark:border-red-900/30">
        <h3 className="text-lg font-medium text-red-600 dark:text-red-400 mb-4">
          Danger Zone
        </h3>

        <div className="space-y-4">
          {!currentUserMember?.isOwner && (
            <div className="flex items-center justify-between p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
              <div>
                <h4 className="font-medium text-gray-900 dark:text-gray-100">
                  Leave Workspace
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  You will lose access to this workspace and all its boards.
                </p>
              </div>
              <Button
                onClick={onLeave}
                variant="outline"
                className="border-red-300 dark:border-red-700 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30"
              >
                Leave Workspace
              </Button>
            </div>
          )}

          {currentUserMember?.isOwner && (
            <div className="flex items-center justify-between p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
              <div>
                <h4 className="font-medium text-gray-900 dark:text-gray-100">
                  Delete Workspace
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Permanently delete this workspace and all its data. This
                  cannot be undone.
                </p>
              </div>
              <Button
                onClick={onDelete}
                className="bg-red-600 hover:bg-red-700"
              >
                Delete Workspace
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function MembersSettings({
  workspaceId,
  members,
  isOwnerOrAdmin,
  isLoadingMembers,
  user,
}: {
  workspaceId: string;
  members: Member[];
  isOwnerOrAdmin: boolean | null;
  isLoadingMembers: boolean;
  user?: { id: string };
}) {
  const [inviteEmail, setInviteEmail] = useState("");
  const [isInviting, setIsInviting] = useState(false);
  const inviteMember = useInviteMember();
  const updateMemberRole = useUpdateMemberRole();
  const removeMember = useRemoveMember();

  const handleInvite = async () => {
    if (!inviteEmail.trim()) return;

    setIsInviting(true);
    try {
      const result = await inviteMember.mutateAsync({
        workspaceId,
        email: inviteEmail.trim(),
      });

      if (result.success) {
        toast.success(`Invitation sent to ${inviteEmail.trim()}`);
        setInviteEmail("");
      } else {
        toast.error(result.message || "Failed to send invitation");
      }
    } catch (error: any) {
      console.error("Failed to invite member:", error);
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to send invitation. Please try again.";
      toast.error(errorMessage);
    } finally {
      setIsInviting(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !isInviting) {
      handleInvite();
    }
  };

  const handleKick = async (memberId: string) => {
    try {
      const result = await removeMember.mutateAsync({
        workspaceId,
        memberId,
      });

      if (result.success) {
        toast.success(result.message || "Member removed successfully");
      } else {
        toast.error(result.message || "Failed to remove member");
      }
    } catch (error: any) {
      console.error("Failed to remove member:", error);
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to remove member. Please try again.";
      toast.error(errorMessage);
    }
  };

  const handleRoleChange = async (memberId: string, newRole: number) => {
    try {
      const result = await updateMemberRole.mutateAsync({
        workspaceId,
        memberId,
        newRole,
      });

      if (result.success) {
        toast.success(result.message || "Member role updated successfully");
      } else {
        toast.error(result.message || "Failed to update member role");
      }
    } catch (error: any) {
      console.error("Failed to update member role:", error);
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to update member role. Please try again.";
      toast.error(errorMessage);
    }
  };

  return (
    <div className="space-y-6">
      {isOwnerOrAdmin && (
        <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">
            Invite Members
          </h3>

          <div className="flex space-x-3">
            <input
              type="email"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Enter email address"
              className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              disabled={isInviting}
            />
            <Button
              onClick={handleInvite}
              disabled={!inviteEmail.trim() || isInviting}
              className="bg-blue-600 hover:bg-blue-700 min-w-[80px]"
            >
              {isInviting ? "..." : "Invite"}
            </Button>
          </div>
        </div>
      )}

      {/* Members List */}
      <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">
          Members ({members.length})
        </h3>

        {isLoadingMembers ? (
          <div className="text-center py-4">
            <p className="text-gray-500 dark:text-gray-400">
              Loading members...
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {members.map((member) => (
              <div
                key={member.id}
                className="flex items-center justify-between p-3 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-700/50"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gray-300 dark:bg-gray-600 rounded-full flex items-center justify-center">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
                      {member.userName.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-gray-100">
                      {member.userName}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {member.userEmail}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  {isOwnerOrAdmin ? (
                    <>
                      <select
                        value={member.role}
                        onChange={(e) =>
                          handleRoleChange(member.id, parseInt(e.target.value))
                        }
                        disabled={Boolean(
                          member.isOwner ||
                            member.userId === user?.id ||
                            (user?.id &&
                              members.find((m) => m.userId === user.id)
                                ?.role === 0)
                        )}
                        className="px-2 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 dark:disabled:bg-gray-800"
                      >
                        <option value={0}>Member</option>
                        <option value={1}>Admin</option>
                        {members.find((m) => m.userId === user?.id)
                          ?.isOwner && <option value={2}>Owner</option>}
                      </select>

                      {!member.isOwner && (
                        <Button
                          onClick={() => handleKick(member.id)}
                          variant="outline"
                          size="sm"
                          className="text-red-600 dark:text-red-400 border-red-300 dark:border-red-700 hover:bg-red-50 dark:hover:bg-red-900/30"
                        >
                          Remove
                        </Button>
                      )}
                    </>
                  ) : (
                    <span className="px-3 py-1 text-sm bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-full">
                      {member.roleDisplayName}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function InvitationsSettings({ workspaceId }: { workspaceId: string }) {
  const {
    data: invitationsResponse,
    isLoading,
    error,
  } = useGetWorkspaceInvitations(workspaceId);
  const cancelInvitation = useCancelInvitation();
  const resendInvitation = useResendInvitation();

  const invitations = invitationsResponse?.data || [];

  const handleResendInvite = async (inviteId: string) => {
    try {
      const result = await resendInvitation.mutateAsync(inviteId);

      if (result.success) {
        toast.success(result.message || "Invitation resent successfully!");
      } else {
        toast.error(result.message || "Failed to resend invitation");
      }
    } catch (error: any) {
      console.error("Failed to resend invitation:", error);
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to resend invitation. Please try again.";
      toast.error(errorMessage);
    }
  };

  const handleCancelInvite = async (inviteId: string) => {
    try {
      const result = await cancelInvitation.mutateAsync(inviteId);

      if (result.success) {
        toast.success(result.message || "Invitation cancelled successfully!");
      } else {
        toast.error(result.message || "Failed to cancel invitation");
      }
    } catch (error: any) {
      console.error("Failed to cancel invitation:", error);
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to cancel invitation. Please try again.";
      toast.error(errorMessage);
    }
  };

  const handleCopyInvitationLink = (token: string) => {
    const invitationUrl = `${window.location.origin}/accept-invitation?token=${token}`;
    navigator.clipboard
      .writeText(invitationUrl)
      .then(() => {
        toast.success("Invitation link copied to clipboard!");
      })
      .catch(() => {
        toast.error("Failed to copy link");
      });
  };

  const getRoleName = (role: number) => {
    switch (role) {
      case 0:
        return "member";
      case 1:
        return "admin";
      case 2:
        return "owner";
      default:
        return "member";
    }
  };

  const getStatusName = (status: number) => {
    switch (status) {
      case 0:
        return "Pending";
      case 1:
        return "Accepted";
      case 2:
        return "Rejected";
      case 3:
        return "Expired";
      default:
        return "Unknown";
    }
  };

  const isExpired = (expiresAt: string) => {
    return new Date(expiresAt) < new Date();
  };

  return (
    <div className="space-y-6">
      {/* Invitations */}
      <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">
          Invitations ({invitations.length})
        </h3>

        {isLoading ? (
          <p className="text-gray-500 dark:text-gray-400 text-center py-8">
            Loading invitations...
          </p>
        ) : error ? (
          <div className="text-center py-8">
            <p className="text-gray-500 dark:text-gray-400 mb-2">
              Failed to load invitations
            </p>
            <p className="text-sm text-gray-400 dark:text-gray-500">
              {error?.response?.status === 404
                ? "Invitation endpoint not found"
                : "Please try refreshing the page"}
            </p>
          </div>
        ) : invitations.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400 text-center py-8">
            No invitations found
          </p>
        ) : (
          <div className="space-y-3">
            {invitations.map((invite) => (
              <div
                key={invite.id}
                className="flex items-center justify-between p-3 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-700/50"
              >
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-1">
                    <p className="font-medium text-gray-900 dark:text-gray-100">
                      {invite.email}
                    </p>
                    <span
                      className={`px-2 py-1 text-xs rounded-full font-medium ${
                        invite.status === 0
                          ? "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300"
                          : invite.status === 1
                          ? "bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300"
                          : invite.status === 2
                          ? "bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300"
                          : "bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300"
                      }`}
                    >
                      {getStatusName(invite.status)}
                    </span>
                    {isExpired(invite.expiresAt) && (
                      <span className="px-2 py-1 text-xs rounded-full font-medium bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300">
                        Expired
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Invited as {getRoleName(invite.role)} by{" "}
                    {invite.invitedByUserName} •{" "}
                    {new Date(invite.createdAt).toLocaleDateString()}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                    Expires: {new Date(invite.expiresAt).toLocaleDateString()}
                  </p>
                </div>

                <div className="flex items-center space-x-2">
                  <Button
                    onClick={() => handleCopyInvitationLink(invite.token)}
                    variant="outline"
                    size="sm"
                    className="text-blue-600 dark:text-blue-400 border-blue-300 dark:border-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900/30"
                  >
                    Copy Link
                  </Button>
                  <Button
                    onClick={() => handleResendInvite(invite.id)}
                    variant="outline"
                    size="sm"
                    disabled={
                      invite.status !== 0 ||
                      isExpired(invite.expiresAt) ||
                      resendInvitation.isPending
                    }
                  >
                    {resendInvitation.isPending ? "..." : "Resend"}
                  </Button>
                  <Button
                    onClick={() => handleCancelInvite(invite.id)}
                    variant="outline"
                    size="sm"
                    className="text-red-600 dark:text-red-400 border-red-300 dark:border-red-700 hover:bg-red-50 dark:hover:bg-red-900/30"
                    disabled={invite.status !== 0 || cancelInvitation.isPending}
                  >
                    {cancelInvitation.isPending ? "..." : "Cancel"}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function CardStatusSettings({ workspaceId }: { workspaceId: string }) {
  const [showManageModal, setShowManageModal] = useState(false);
  const { statuses, defaultStatuses, customStatuses, isLoading } =
    useAvailableCardStatuses(workspaceId);

  if (isLoading) {
    return (
      <div className="animate-pulse">
        <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 bg-gray-200 rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            Card Statuses
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Manage card statuses for this workspace. Default statuses are
            available across all workspaces.
          </p>
        </div>
        <Button
          onClick={() => setShowManageModal(true)}
          className="bg-blue-600 hover:bg-blue-700"
        >
          <span className="mr-2">🎨</span>
          Manage Statuses
        </Button>
      </div>

      {/* Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Default Statuses */}
        <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
          <h3 className="font-medium text-gray-900 dark:text-gray-100 mb-3 flex items-center">
            <span className="mr-2">⚡</span>
            Default Statuses
          </h3>
          <div className="space-y-2">
            {defaultStatuses.map((status) => (
              <div
                key={status.id}
                className="flex items-center justify-between p-2 bg-white dark:bg-gray-700 rounded"
              >
                <div className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: status.color }}
                  />
                  <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                    {status.name}
                  </span>
                </div>
                <span className="text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-600 px-2 py-1 rounded">
                  {status.cardCount} cards
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Custom Statuses */}
        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
          <h3 className="font-medium text-gray-900 dark:text-gray-100 mb-3 flex items-center">
            <span className="mr-2">🎨</span>
            Custom Statuses
          </h3>
          {customStatuses.length > 0 ? (
            <div className="space-y-2">
              {customStatuses.map((status) => (
                <div
                  key={status.id}
                  className="flex items-center justify-between p-2 bg-white dark:bg-gray-700 rounded"
                >
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: status.color }}
                    />
                    <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                      {status.name}
                    </span>
                  </div>
                  <span className="text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-600 px-2 py-1 rounded">
                    {status.cardCount} cards
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-4 text-gray-500 dark:text-gray-400">
              <p className="text-sm">No custom statuses yet.</p>
              <p className="text-xs">
                Click "Manage Statuses" to create your first one.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Statistics */}
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
        <h3 className="font-medium text-gray-900 dark:text-gray-100 mb-3">
          Status Usage
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {statuses.length}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Total Statuses
            </div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">
              {defaultStatuses.length}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Default
            </div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
              {customStatuses.length}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Custom
            </div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
              {statuses.reduce((sum, s) => sum + s.cardCount, 0)}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Cards Using
            </div>
          </div>
        </div>
      </div>

      {/* Management Modal */}
      <CardStatusManagementModal
        isOpen={showManageModal}
        onClose={() => setShowManageModal(false)}
        workspaceId={workspaceId}
      />
    </div>
  );
}
