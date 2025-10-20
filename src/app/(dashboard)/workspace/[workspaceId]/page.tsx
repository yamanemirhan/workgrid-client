"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ProtectedRoute } from "@/components/auth/route-guards";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { Button } from "@/components/ui/button";
import { CreateBoardModal } from "@/components/board/create-board-modal";
import { BoardDropdownMenu } from "@/components/board/board-dropdown-menu";
import { EditBoardModal } from "@/components/board/edit-board-modal";
import { DeleteBoardModal } from "@/components/board/delete-board-modal";
import { CardStatusManagementModal } from "@/components/workspace/manage-card-statuses-modal";
import {
  useGetWorkspace,
  useGetWorkspaceBoards,
  useGetWorkspaceMembers,
} from "@/hooks/use-workspace";
import { useGetWorkspaceActivities } from "@/hooks/use-activity";
import { useAuth } from "@/contexts/auth-context";
import {
  formatActivityTime,
  getActivityTypeIcon,
} from "@/lib/activity-helpers";
import type { BoardSummary } from "@/types/api";

export default function WorkspaceDetailPage() {
  const params = useParams();
  const workspaceId = params.workspaceId as string;
  const [isCreateBoardModalOpen, setIsCreateBoardModalOpen] = useState(false);
  const [editBoardModal, setEditBoardModal] = useState<{
    isOpen: boolean;
    board: BoardSummary | null;
  }>({
    isOpen: false,
    board: null,
  });
  const [deleteBoardModal, setDeleteBoardModal] = useState<{
    isOpen: boolean;
    board: BoardSummary | null;
  }>({
    isOpen: false,
    board: null,
  });
  const [isCardStatusModalOpen, setIsCardStatusModalOpen] = useState(false);

  // Helper function for pluralization
  const pluralize = (count: number, singular: string, plural: string) => {
    return count === 0 || count === 1 ? singular : plural;
  };

  const handleEditBoard = (board: BoardSummary) => {
    setEditBoardModal({
      isOpen: true,
      board,
    });
  };

  const handleDeleteBoard = (board: BoardSummary) => {
    setDeleteBoardModal({
      isOpen: true,
      board,
    });
  };

  const handleCloseEditModal = () => {
    setEditBoardModal({
      isOpen: false,
      board: null,
    });
  };

  const handleCloseDeleteModal = () => {
    setDeleteBoardModal({
      isOpen: false,
      board: null,
    });
  };

  const {
    data: workspaceResponse,
    isLoading: isWorkspaceLoading,
    error: workspaceError,
  } = useGetWorkspace(workspaceId);

  const {
    data: boardsResponse,
    isLoading: isBoardsLoading,
    error: boardsError,
  } = useGetWorkspaceBoards(workspaceId);

  const { data: activitiesResponse, isLoading: isActivitiesLoading } =
    useGetWorkspaceActivities(workspaceId, 10);

  const { data: workspaceMembersResponse } =
    useGetWorkspaceMembers(workspaceId);
  const { user } = useAuth();

  if (isWorkspaceLoading || isBoardsLoading) {
    return (
      <ProtectedRoute>
        <DashboardLayout workspaceId={workspaceId}>
          <div className="max-w-7xl mx-auto">
            <div className="animate-pulse">
              <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/3 mb-4"></div>
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-2/3 mb-8"></div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div
                    key={i}
                    className="h-48 bg-gray-200 dark:bg-gray-700 rounded-lg"
                  ></div>
                ))}
              </div>
            </div>
          </div>
        </DashboardLayout>
      </ProtectedRoute>
    );
  }

  if (workspaceError || boardsError) {
    return (
      <ProtectedRoute>
        <DashboardLayout workspaceId={workspaceId}>
          <div className="max-w-7xl mx-auto">
            <div className="text-center py-12">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                Error Loading Workspace
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                {workspaceError?.message ||
                  boardsError?.message ||
                  "Something went wrong"}
              </p>
            </div>
          </div>
        </DashboardLayout>
      </ProtectedRoute>
    );
  }

  const workspace = workspaceResponse?.data;
  const allBoards = boardsResponse?.data || [];
  const recentActivities = activitiesResponse?.data?.slice(0, 10) || [];
  const workspaceMembers = workspaceMembersResponse?.data || [];

  const currentUserMember = workspaceMembers.find(
    (member) => member.userId === user?.id
  );

  const isWorkspaceOwner = workspace?.ownerId === user?.id;
  const isOwnerOrAdmin =
    isWorkspaceOwner ||
    currentUserMember?.isOwner ||
    currentUserMember?.isAdmin ||
    currentUserMember?.role === 2 || // Owner
    currentUserMember?.role === 1; // Admin

  const boards = allBoards.filter((board) => {
    if (!board.isPrivate) {
      return true;
    }

    // If board is private
    if (board.isPrivate) {
      // Owner and Admin can see all private boards
      if (isOwnerOrAdmin) {
        return true;
      }

      // Regular members can only see private boards they are assigned to
      return board.boardMembers?.some((member) => member.userId === user?.id);
    }

    return true;
  });

  if (!workspace) {
    return (
      <ProtectedRoute>
        <DashboardLayout workspaceId={workspaceId}>
          <div className="max-w-7xl mx-auto">
            <div className="text-center py-12">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                Workspace Not Found
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                The workspace you're looking for doesn't exist or you don't have
                access to it.
              </p>
            </div>
          </div>
        </DashboardLayout>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <DashboardLayout workspaceId={workspaceId}>
        <div className="max-w-7xl mx-auto">
          {/* Workspace Header */}
          <div className="mb-8">
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-4">
                {/* Workspace Logo */}
                {workspace.logo && (
                  <div className="w-16 h-16 rounded-lg overflow-hidden">
                    <img
                      src={workspace.logo}
                      alt={workspace.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                    {workspace.name}
                  </h1>
                  {workspace.description && (
                    <p className="text-gray-600 dark:text-gray-300 mt-1">
                      {workspace.description}
                    </p>
                  )}
                  <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500 dark:text-gray-400">
                    <span>Owner: {workspace.ownerName}</span>
                    <span>•</span>
                    <span>
                      {workspace.boardCount}{" "}
                      {pluralize(workspace.boardCount, "board", "boards")}
                    </span>
                    <span>•</span>
                    <span>
                      {workspace.memberCount}{" "}
                      {pluralize(workspace.memberCount, "member", "members")}
                    </span>
                    {workspace.subscription && (
                      <>
                        <span>•</span>
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            workspace.subscription.plan.toLowerCase() === "free"
                              ? "bg-gray-100 text-gray-800"
                              : workspace.subscription.plan.toLowerCase() ===
                                "pro"
                              ? "bg-blue-100 text-blue-800"
                              : "bg-purple-100 text-purple-800"
                          }`}
                        >
                          {workspace.subscription.plan} Plan
                        </span>
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            workspace.subscription.status.toLowerCase() ===
                            "active"
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {workspace.subscription.status}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3">
                <Link href={`/workspace/${workspaceId}/settings`}>
                  <Button variant="outline">
                    <svg
                      className="w-4 h-4 mr-2"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                    </svg>
                    Settings
                  </Button>
                </Link>
                {isOwnerOrAdmin && (
                  <Button
                    variant="outline"
                    onClick={() => setIsCardStatusModalOpen(true)}
                  >
                    <svg
                      className="w-4 h-4 mr-2"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
                      />
                    </svg>
                    Card Statuses
                  </Button>
                )}
                <Button onClick={() => setIsCreateBoardModalOpen(true)}>
                  <svg
                    className="w-4 h-4 mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                    />
                  </svg>
                  Create Board
                </Button>
              </div>
            </div>
          </div>

          {/* Boards Section */}
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                {pluralize(boards.length, "Board", "Boards")} ({boards.length})
              </h2>
            </div>

            {boards.length === 0 ? (
              <div className="text-center py-12 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div className="w-16 h-16 bg-gray-200 dark:bg-gray-700 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <svg
                    className="w-8 h-8 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  No boards yet
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  Create your first board to start organizing your work.
                </p>
                <Button onClick={() => setIsCreateBoardModalOpen(true)}>
                  <svg
                    className="w-4 h-4 mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                    />
                  </svg>
                  Create Your First Board
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {/* Create New Board Card */}
                <button
                  onClick={() => setIsCreateBoardModalOpen(true)}
                  className="group relative aspect-[4/3] bg-gray-50 dark:bg-gray-800 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg hover:border-gray-400 dark:hover:border-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all flex items-center justify-center"
                >
                  <div className="text-center">
                    <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-lg flex items-center justify-center mx-auto mb-3 group-hover:bg-gray-300 dark:group-hover:bg-gray-600 transition-colors">
                      <svg
                        className="w-6 h-6 text-gray-500 dark:text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                        />
                      </svg>
                    </div>
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Create new board
                    </p>
                  </div>
                </button>

                {boards.map((board: BoardSummary) => (
                  <BoardCard
                    key={board.id}
                    board={board}
                    pluralize={pluralize}
                    onEdit={handleEditBoard}
                    onDelete={handleDeleteBoard}
                    workspace={workspace}
                    workspaceMembers={workspaceMembers}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Recent Activity Section */}
          <div className="mt-12">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center">
                <span className="mr-2">📊</span>
                Recent Activity
              </h2>
              <Link href={`/workspace/${workspaceId}/activity`}>
                <Button variant="outline" className="text-sm">
                  View All
                  <svg
                    className="w-4 h-4 ml-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </Button>
              </Link>
            </div>

            {isActivitiesLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="animate-pulse bg-white dark:bg-gray-800 rounded-lg p-4"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
                      <div className="flex-1 space-y-2">
                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
                        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : recentActivities.length === 0 ? (
              <div className="text-center py-12 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div className="text-6xl mb-4">📭</div>
                <p className="text-gray-500 dark:text-gray-400">
                  No activities yet. Start creating boards and cards!
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentActivities.map((activity) => (
                  <div
                    key={activity.id}
                    className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start space-x-3">
                      {/* User Avatar */}
                      <div className="flex-shrink-0">
                        {activity.userAvatar ? (
                          <img
                            src={activity.userAvatar}
                            alt={activity.userName || "User"}
                            className="w-10 h-10 rounded-full"
                          />
                        ) : (
                          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
                            {activity.userName?.charAt(0).toUpperCase() || "?"}
                          </div>
                        )}
                      </div>

                      {/* Activity Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm text-gray-900 dark:text-white">
                            <span className="font-semibold">
                              {activity.userName || "Unknown User"}
                            </span>{" "}
                            <span className="text-gray-600 dark:text-gray-400">
                              {activity.description}
                            </span>
                          </p>
                          <span className="text-xl flex-shrink-0">
                            {getActivityTypeIcon(activity.type)}
                          </span>
                        </div>

                        {/* Entity Info */}
                        <div className="flex items-center gap-2 mt-1">
                          {activity.boardName && (
                            <span className="text-xs text-gray-500 dark:text-gray-400">
                              in{" "}
                              <span className="font-medium">
                                {activity.boardName}
                              </span>
                            </span>
                          )}
                          {activity.listName && (
                            <span className="text-xs text-gray-500 dark:text-gray-400">
                              •{" "}
                              <span className="font-medium">
                                {activity.listName}
                              </span>
                            </span>
                          )}
                          <span className="text-xs text-gray-400 dark:text-gray-500">
                            • {formatActivityTime(activity.createdAt)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}

                {/* View All Footer */}
                <Link
                  href={`/workspace/${workspaceId}/activity`}
                  className="block text-center py-3 text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium"
                >
                  View all activities →
                </Link>
              </div>
            )}
          </div>
        </div>
      </DashboardLayout>

      {/* Create Board Modal */}
      <CreateBoardModal
        isOpen={isCreateBoardModalOpen}
        onClose={() => setIsCreateBoardModalOpen(false)}
        workspaceId={workspaceId}
      />

      {/* Edit Board Modal */}
      {editBoardModal.board && (
        <EditBoardModal
          isOpen={editBoardModal.isOpen}
          onClose={handleCloseEditModal}
          board={editBoardModal.board}
        />
      )}

      {/* Delete Board Modal */}
      {deleteBoardModal.board && (
        <DeleteBoardModal
          isOpen={deleteBoardModal.isOpen}
          onClose={handleCloseDeleteModal}
          board={deleteBoardModal.board}
        />
      )}

      {/* Card Status Management Modal */}
      <CardStatusManagementModal
        isOpen={isCardStatusModalOpen}
        onClose={() => setIsCardStatusModalOpen(false)}
        workspaceId={workspaceId}
      />
    </ProtectedRoute>
  );
}

// Board Card Component
function BoardCard({
  board,
  pluralize,
  onEdit,
  onDelete,
  workspace,
  workspaceMembers,
}: {
  board: BoardSummary;
  pluralize: (count: number, singular: string, plural: string) => string;
  onEdit: (board: BoardSummary) => void;
  onDelete: (board: BoardSummary) => void;
  workspace: { ownerId: string } | null;
  workspaceMembers: any[];
}) {
  const defaultBoardBg = "/board-images/board-bg-1.jpg";
  return (
    <div className="group relative">
      <Link
        href={`/workspace/${board.workspaceId}/board/${board.id}`}
        className="block"
      >
        <div className="relative aspect-[4/3] rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-shadow">
          {/* Board Background */}
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: `url(${board.logo || defaultBoardBg})`,
            }}
          >
            <div className="absolute inset-0 bg-black bg-opacity-20 group-hover:bg-opacity-30 transition-all" />
          </div>

          <div className="absolute top-2 right-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
            <BoardDropdownMenu
              board={board}
              onEdit={onEdit}
              onDelete={onDelete}
              className=""
              workspace={workspace}
              workspaceMembers={workspaceMembers}
            />
          </div>

          {/* Board Content */}
          <div className="relative h-full p-4 flex flex-col justify-between text-white">
            <div>
              <h3 className="font-semibold text-lg mb-1 line-clamp-2">
                {board.title}
              </h3>
              {board.description && (
                <p className="text-sm opacity-90 line-clamp-2">
                  {board.description}
                </p>
              )}
            </div>

            <div className="flex items-center justify-between text-xs opacity-90">
              <span>
                {board.listCount} {pluralize(board.listCount, "list", "lists")}
              </span>
              <span>
                {board.cardCount} {pluralize(board.cardCount, "card", "cards")}
              </span>
              <span>
                {board.boardMembers ? board.boardMembers.length : 0}{" "}
                {pluralize(
                  board.boardMembers ? board.boardMembers.length : 0,
                  "member",
                  "members"
                )}
              </span>
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
}
