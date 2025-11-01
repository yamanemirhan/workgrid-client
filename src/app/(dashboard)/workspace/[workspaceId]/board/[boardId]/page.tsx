"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { createPortal } from "react-dom";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { ProtectedRoute } from "@/components/auth/route-guards";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { Button } from "@/components/ui/button";
import { CreateListModal } from "@/components/board/create-list-modal";
import { UpdateListModal } from "@/components/board/update-list-modal";
import { DeleteListModal } from "@/components/board/delete-list-modal";
import CreateCardModal from "@/components/board/create-card-modal";

import { BoardDropdownMenu } from "@/components/board/board-dropdown-menu";
import { EditBoardModal } from "@/components/board/edit-board-modal";
import { DeleteBoardModal } from "@/components/board/delete-board-modal";
import { ManageBoardMembersModal } from "@/components/board/manage-board-members-modal";
import { BoardMembersDropdown } from "@/components/board/board-members-dropdown";
import { MemberAvatar } from "@/components/board/member-avatar";
import { useGetBoard } from "@/hooks/use-board";
import { useGetWorkspace, useGetWorkspaceMembers } from "@/hooks/use-workspace";
import { useAvailableCardStatuses } from "@/hooks/use-card-status";
import { useMoveCard } from "@/hooks/use-card";
import { useList } from "@/hooks/use-list";
import { useAuth } from "@/contexts/auth-context";
import { safeLocalStorage } from "@/lib/storage";
import { canEditList, canDeleteList } from "@/lib/utils";
import type {
  List,
  Card,
  BoardSummary,
  BoardDetail,
  WorkspaceDetail,
  Member,
} from "@/types/api";

export default function BoardDetailPage() {
  const params = useParams();
  const router = useRouter();
  const workspaceId = params.workspaceId as string;
  const boardId = params.boardId as string;
  const [localBoard, setLocalBoard] = useState<any>(null);
  const [hasLocalChanges, setHasLocalChanges] = useState(false);
  const [isDataReady, setIsDataReady] = useState(false);
  const [isCreateListModalOpen, setIsCreateListModalOpen] = useState(false);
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
  const [updateListModal, setUpdateListModal] = useState<{
    isOpen: boolean;
    listId: string;
    currentTitle: string;
  }>({
    isOpen: false,
    listId: "",
    currentTitle: "",
  });
  const [deleteListModal, setDeleteListModal] = useState<{
    isOpen: boolean;
    listId: string;
    listTitle: string;
  }>({
    isOpen: false,
    listId: "",
    listTitle: "",
  });
  const [createCardModal, setCreateCardModal] = useState<{
    isOpen: boolean;
    listId: string;
    listTitle: string;
  }>({
    isOpen: false,
    listId: "",
    listTitle: "",
  });

  const [isManageMembersModalOpen, setIsManageMembersModalOpen] =
    useState(false);
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [showStatusFilter, setShowStatusFilter] = useState(false);

  // Helper function for pluralization
  const pluralize = (count: number, singular: string, plural: string) => {
    return count === 0 || count === 1 ? singular : plural;
  };

  const {
    data: boardResponse,
    isLoading,
    error,
    refetch,
  } = useGetBoard(boardId);
  const { data: workspaceMembersResponse } =
    useGetWorkspaceMembers(workspaceId);
  const { data: workspaceResponse } = useGetWorkspace(workspaceId);
  const { statuses } = useAvailableCardStatuses(boardId);
  const { user } = useAuth();
  const moveCardMutation = useMoveCard();
  const { updateListPosition } = useList();

  const saveBoardToStorage = (boardData: any) => {
    const saved = safeLocalStorage.setJSON(`board-${boardId}`, boardData);
    if (saved) {
      setHasLocalChanges(true);
    }
  };

  const loadBoardFromStorage = () => {
    return safeLocalStorage.getJSON(`board-${boardId}`);
  };

  const resetBoardToOriginal = () => {
    safeLocalStorage.removeItem(`board-${boardId}`);
    if (boardResponse?.data) {
      const sortedBoard = {
        ...boardResponse.data,
        lists: [...boardResponse.data.lists].sort(
          (a, b) => a.position - b.position
        ),
      };
      setLocalBoard(sortedBoard);
      setHasLocalChanges(false);
    }
  };

  const handleListCreated = () => {
    localStorage.removeItem(`board-${boardId}`);
    setHasLocalChanges(false);
  };

  const handleOpenUpdateListModal = (listId: string, currentTitle: string) => {
    setUpdateListModal({
      isOpen: true,
      listId,
      currentTitle,
    });
  };

  const handleCloseUpdateListModal = () => {
    setUpdateListModal({
      isOpen: false,
      listId: "",
      currentTitle: "",
    });
  };

  const handleListUpdated = () => {
    localStorage.removeItem(`board-${boardId}`);
    setHasLocalChanges(false);
  };

  const handleOpenDeleteListModal = (listId: string, listTitle: string) => {
    setDeleteListModal({
      isOpen: true,
      listId,
      listTitle,
    });
  };

  const handleCloseDeleteListModal = () => {
    setDeleteListModal({
      isOpen: false,
      listId: "",
      listTitle: "",
    });
  };

  const handleListDeleted = () => {
    localStorage.removeItem(`board-${boardId}`);
    setHasLocalChanges(false);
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

  const handleCloseEditBoardModal = () => {
    setEditBoardModal({
      isOpen: false,
      board: null,
    });

    // localStorage.removeItem(`board-${boardId}`);
    // setHasLocalChanges(false);
  };

  const handleCloseBoardDeleteModal = () => {
    setDeleteBoardModal({
      isOpen: false,
      board: null,
    });
  };

  const handleBoardDeleted = () => {
    // Navigate back to workspace after board deletion
    router.push(`/workspace/${workspaceId}`);
  };

  const handleOpenCreateCardModal = (listId: string, listTitle: string) => {
    setCreateCardModal({
      isOpen: true,
      listId,
      listTitle,
    });
  };

  const handleCloseCreateCardModal = () => {
    setCreateCardModal({
      isOpen: false,
      listId: "",
      listTitle: "",
    });
  };

  const handleCardCreated = () => {
    localStorage.removeItem(`board-${boardId}`);
    setHasLocalChanges(false);
  };

  const handleOpenCardDetail = (card: Card) => {
    router.push(`/workspace/${workspaceId}/board/${boardId}/card/${card.id}`);
  };

  useEffect(() => {
    if (boardResponse?.data) {
      const storedBoard = loadBoardFromStorage();
      if (
        storedBoard &&
        Array.isArray((storedBoard as any)?.lists) &&
        (storedBoard as any).lists.length <= boardResponse.data.lists.length
      ) {
        setLocalBoard(storedBoard);
        setHasLocalChanges(true);
      } else {
        const sortedBoard = {
          ...boardResponse.data,
          lists: [...boardResponse.data.lists].sort(
            (a, b) => a.position - b.position
          ),
        };
        setLocalBoard(sortedBoard);
        setHasLocalChanges(false);
        safeLocalStorage.removeItem(`board-${boardId}`);
      }
      setIsDataReady(true);
    }
  }, [boardResponse]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        localStorage.removeItem(`board-${boardId}`);
        setHasLocalChanges(false);
        refetch();
      }
    };

    const handleFocus = () => {
      localStorage.removeItem(`board-${boardId}`);
      setHasLocalChanges(false);
      refetch();
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("focus", handleFocus);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("focus", handleFocus);
    };
  }, [boardId, refetch]);

  const handleOnDragEnd = (result: any) => {
    if (!result.destination || !localBoard) return;

    const { source, destination, type } = result;

    if (type === "list") {
      const newLists = Array.from(localBoard.lists);
      const [reorderedList] = newLists.splice(source.index, 1);
      newLists.splice(destination.index, 0, reorderedList);

      const updatedBoard = {
        ...localBoard,
        lists: newLists,
      };

      setLocalBoard(updatedBoard);
      saveBoardToStorage(updatedBoard);

      updateListPosition((reorderedList as any).id, destination.index)
        .then(() => {
          localStorage.removeItem(`board-${boardId}`);
          setHasLocalChanges(false);
        })
        .catch((error) => {
          console.error("Failed to update list position:", error);
          setLocalBoard(boardResponse?.data);
          localStorage.removeItem(`board-${boardId}`);
          setHasLocalChanges(false);
        });

      return;
    }

    // Handle card reordering
    if (type === "card") {
      const sourceListId = source.droppableId;
      const destinationListId = destination.droppableId;

      const newLists = localBoard.lists.map((list: any) => ({
        ...list,
        cards: [...list.cards],
      }));
      const sourceList = newLists.find((list: any) => list.id === sourceListId);
      const destinationList = newLists.find(
        (list: any) => list.id === destinationListId
      );

      if (!sourceList || !destinationList) return;

      const [movedCard] = sourceList.cards.splice(source.index, 1);

      destinationList.cards.splice(destination.index, 0, movedCard);

      sourceList.cardCount = sourceList.cards.length;
      destinationList.cardCount = destinationList.cards.length;

      // Update board totals
      const totalCards = newLists.reduce(
        (sum: number, list: any) => sum + list.cardCount,
        0
      );

      const updatedBoard = {
        ...localBoard,
        lists: newLists,
        cardCount: totalCards,
      };

      setLocalBoard(updatedBoard);
      saveBoardToStorage(updatedBoard);

      if (sourceListId !== destinationListId) {
        moveCardMutation.mutate(
          {
            cardId: movedCard.id,
            data: {
              targetListId: destinationListId,
              position: destination.index,
            },
          },
          {
            onSuccess: () => {
              localStorage.removeItem(`board-${boardId}`);
              setHasLocalChanges(false);
            },
            onError: (error) => {
              console.error("Failed to move card:", error);
              setLocalBoard(boardResponse?.data);
              localStorage.removeItem(`board-${boardId}`);
              setHasLocalChanges(false);
            },
          }
        );
      }

      return;
    }
  };

  if (!isDataReady) {
    return (
      <ProtectedRoute>
        <DashboardLayout workspaceId={workspaceId}>
          <div className="max-w-full mx-auto">
            <div className="animate-pulse">
              <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/3 mb-4"></div>
              <div className="flex gap-4">
                {[...Array(3)].map((_, i) => (
                  <div
                    key={i}
                    className="w-80 h-96 bg-gray-200 dark:bg-gray-700 rounded-lg"
                  ></div>
                ))}
              </div>
            </div>
          </div>

          {/* Create List Modal */}
          <CreateListModal
            isOpen={isCreateListModalOpen}
            onClose={() => setIsCreateListModalOpen(false)}
            boardId={boardId}
          />
        </DashboardLayout>
      </ProtectedRoute>
    );
  }
  if (error) {
    return (
      <ProtectedRoute>
        <DashboardLayout workspaceId={workspaceId}>
          <div className="max-w-full mx-auto">
            <div className="text-center py-12">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                Error Loading Board
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                {error?.message || "Something went wrong"}
              </p>
              <Link href={`/workspace/${workspaceId}`}>
                <Button variant="outline">Back to Workspace</Button>
              </Link>
            </div>
          </div>
        </DashboardLayout>
      </ProtectedRoute>
    );
  }

  const board = localBoard || boardResponse?.data;
  const workspace = workspaceResponse?.data;
  const workspaceMembers = workspaceMembersResponse?.data || [];

  if (board && workspace && user) {
    const currentUserMember = workspaceMembers.find(
      (member) => member.userId === user.id
    );

    const isWorkspaceOwner = workspace.ownerId === user.id;
    const isOwnerOrAdmin =
      isWorkspaceOwner ||
      currentUserMember?.isOwner ||
      currentUserMember?.isAdmin ||
      currentUserMember?.role === 2 || // Owner
      currentUserMember?.role === 1; // Admin

    // If board is private, check access permissions
    if (board.isPrivate) {
      // Owner and Admin can access all private boards
      if (!isOwnerOrAdmin) {
        // Regular members can only access private boards they are assigned to
        const isBoardMember = board.boardMembers?.some(
          (member: any) => member.userId === user.id
        );

        if (!isBoardMember) {
          return (
            <ProtectedRoute>
              <DashboardLayout workspaceId={workspaceId}>
                <div className="max-w-full mx-auto">
                  <div className="text-center py-12">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                      Access Denied
                    </h2>
                    <p className="text-gray-600 dark:text-gray-400 mb-6">
                      This board is private and you don't have access to it.
                    </p>
                    <Link href={`/workspace/${workspaceId}`}>
                      <Button variant="outline">Back to Workspace</Button>
                    </Link>
                  </div>
                </div>
              </DashboardLayout>
            </ProtectedRoute>
          );
        }
      }
    }
  }

  if (!board) {
    return (
      <ProtectedRoute>
        <DashboardLayout workspaceId={workspaceId}>
          <div className="max-w-full mx-auto">
            <div className="text-center py-12">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                Board Not Found
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                The board you're looking for doesn't exist or you don't have
                access to it.
              </p>
              <Link href={`/workspace/${workspaceId}`}>
                <Button variant="outline">Back to Workspace</Button>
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
        <div
          className="min-h-screen bg-cover bg-center bg-no-repeat overflow-hidden"
          style={{
            backgroundImage: board.logo
              ? `url(${board.logo})`
              : "url(/board-images/board-bg-1.jpg)",
          }}
        >
          <div className="min-h-screen bg-black bg-opacity-30 overflow-hidden">
            <div className="max-w-full mx-auto p-6 h-screen flex flex-col">
              {/* Board Header */}
              <div className="mb-6 flex-shrink-0">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <Link
                      href={`/workspace/${workspaceId}`}
                      className="text-white hover:text-gray-200 transition-colors"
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
                      <h1 className="text-2xl font-bold text-white mb-1 flex items-center">
                        {board.title}
                        {hasLocalChanges && (
                          <span className="ml-3 px-2 py-1 text-xs bg-yellow-500 bg-opacity-80 text-yellow-900 rounded-full font-medium">
                            Modified
                          </span>
                        )}
                      </h1>
                      {board.description && (
                        <p className="text-white text-opacity-90 text-sm">
                          {board.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <div className="text-white text-opacity-90 text-sm">
                      {board.listCount}{" "}
                      {pluralize(board.listCount, "list", "lists")} •{" "}
                      {board.cardCount}{" "}
                      {pluralize(board.cardCount, "card", "cards")}
                    </div>

                    {/* Activity Button */}
                    <Link
                      href={`/workspace/${workspaceId}/board/${boardId}/activity`}
                    >
                      <Button
                        variant="outline"
                        className="bg-white bg-opacity-20 border-white border-opacity-30 text-white "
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
                            d="M13 10V3L4 14h7v7l9-11h-7z"
                          />
                        </svg>
                        Activity
                      </Button>
                    </Link>

                    {/* Board Members Section */}
                    <div className="flex items-center space-x-2">
                      {/* Current Board Members Display */}
                      {board.boardMembers && board.boardMembers.length > 0 && (
                        <div className="flex items-center space-x-1">
                          {board.boardMembers.slice(0, 4).map((member: any) => (
                            <div
                              key={member.id}
                              className="relative group"
                              title={`${member.userName} (${member.userEmail})`}
                            >
                              {member.userAvatar ? (
                                <img
                                  src={member.userAvatar}
                                  alt={member.userName}
                                  className="w-8 h-8 rounded-full border-2 border-white shadow-sm hover:scale-110 transition-transform"
                                />
                              ) : (
                                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white text-xs font-medium border-2 border-white shadow-sm hover:scale-110 transition-transform">
                                  {member.userName
                                    .split(" ")
                                    .map((n: string) => n[0])
                                    .join("")
                                    .toUpperCase()
                                    .slice(0, 2)}
                                </div>
                              )}
                            </div>
                          ))}
                          {board.boardMembers.length > 4 && (
                            <div className="w-8 h-8 bg-gray-500 rounded-full flex items-center justify-center text-white text-xs font-medium border-2 border-white shadow-sm">
                              +{board.boardMembers.length - 4}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Manage Board Members Button */}
                      <BoardMembersDropdown
                        board={{
                          id: board.id,
                          title: board.title,
                          description: board.description,
                          logo: board.logo,
                          workspaceId: board.workspaceId,
                          workspaceName: board.workspaceName,
                          createdBy: board.createdBy,
                          creatorName: board.creatorName,
                          createdAt: board.createdAt,
                          listCount: board.listCount,
                          cardCount: board.cardCount,
                          isPrivate: board.isPrivate,
                          boardMembers: board.boardMembers,
                        }}
                        workspaceId={workspaceId}
                      />
                    </div>

                    {/* Status Filter */}
                    <div className="relative">
                      <Button
                        variant="outline"
                        onClick={() => setShowStatusFilter(!showStatusFilter)}
                        className={`bg-white bg-opacity-20 border-white border-opacity-30 text-white ${
                          statusFilter ? "bg-opacity-40" : ""
                        }`}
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
                            d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.707A1 1 0 013 7V4z"
                          />
                        </svg>
                        Filter by Status
                        {statusFilter && (
                          <span className="ml-2 px-2 py-0.5 bg-white bg-opacity-30 rounded-full text-xs">
                            1
                          </span>
                        )}
                      </Button>

                      {showStatusFilter && (
                        <>
                          <div
                            className="fixed inset-0 z-10"
                            onClick={() => setShowStatusFilter(false)}
                          />
                          <div className="absolute right-0 top-full mt-2 w-64 bg-white dark:bg-gray-800 rounded-lg shadow-xl z-20 py-2 border border-gray-200 dark:border-gray-700">
                            <div className="px-3 py-2 border-b border-gray-100 dark:border-gray-700">
                              <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100">
                                Filter by Status
                              </h3>
                            </div>

                            <button
                              onClick={() => {
                                setStatusFilter(null);
                                setShowStatusFilter(false);
                              }}
                              className={`w-full px-3 py-2 text-left text-sm hover:bg-gray-50 dark:hover:bg-gray-700 ${
                                !statusFilter
                                  ? "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
                                  : "text-gray-700 dark:text-gray-300"
                              }`}
                            >
                              All Cards
                            </button>

                            {statuses.map((status) => (
                              <button
                                key={status.id}
                                onClick={() => {
                                  setStatusFilter(status.id);
                                  setShowStatusFilter(false);
                                }}
                                className={`w-full px-3 py-2 text-left text-sm hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-2 ${
                                  statusFilter === status.id
                                    ? "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
                                    : "text-gray-700 dark:text-gray-300"
                                }`}
                              >
                                <div
                                  className="w-3 h-3 rounded-full"
                                  style={{ backgroundColor: status.color }}
                                />
                                <span>{status.name}</span>
                                <span className="text-xs text-gray-500 dark:text-gray-400 ml-auto">
                                  {status.cardCount} cards
                                </span>
                              </button>
                            ))}
                          </div>
                        </>
                      )}
                    </div>

                    {/* Board Dropdown Menu */}
                    <BoardDropdownMenu
                      board={{
                        id: board.id,
                        title: board.title,
                        description: board.description,
                        logo: board.logo,
                        workspaceId: board.workspaceId,
                        workspaceName: board.workspaceName,
                        createdBy: board.createdBy,
                        creatorName: board.creatorName,
                        createdAt: board.createdAt,
                        listCount: board.listCount,
                        cardCount: board.cardCount,
                      }}
                      onEdit={handleEditBoard}
                      onDelete={handleDeleteBoard}
                      className=""
                      workspace={workspace}
                      workspaceMembers={workspaceMembersResponse?.data || []}
                    />

                    <Button
                      variant="outline"
                      onClick={resetBoardToOriginal}
                      className="bg-white bg-opacity-20 border-white border-opacity-30 text-white"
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
                          d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                        />
                      </svg>
                      Reset Board
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setIsCreateListModalOpen(true)}
                      className="bg-white bg-opacity-20 border-white border-opacity-30 text-white"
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
                          d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                        />
                      </svg>
                      Add List
                    </Button>
                  </div>
                </div>
              </div>

              {/* Board Content */}
              <div className="flex-1 overflow-hidden">
                <DragDropContext onDragEnd={handleOnDragEnd}>
                  <Droppable
                    droppableId="board"
                    direction="horizontal"
                    type="list"
                  >
                    {(provided) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className="flex gap-4 h-full overflow-x-auto pb-4 custom-scrollbar"
                      >
                        {/* Add List Column */}
                        <div className="flex-shrink-0 w-80">
                          <button
                            onClick={() => setIsCreateListModalOpen(true)}
                            className="w-full p-4 bg-white bg-opacity-20 backdrop-blur-sm rounded-lg border-2 border-dashed border-white border-opacity-30 hover:bg-opacity-30 transition-all text-white"
                          >
                            <div className="flex items-center justify-center">
                              <svg
                                className="w-5 h-5 mr-2"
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
                              Add a list
                            </div>
                          </button>
                        </div>
                        {board.lists.map((list: any, index: number) => (
                          <Draggable
                            key={list.id}
                            draggableId={list.id}
                            index={index}
                          >
                            {(provided) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                              >
                                <ListColumn
                                  list={list}
                                  pluralize={pluralize}
                                  dragHandleProps={provided.dragHandleProps}
                                  onEditList={handleOpenUpdateListModal}
                                  onDelete={handleOpenDeleteListModal}
                                  onAddCard={handleOpenCreateCardModal}
                                  onCardClick={handleOpenCardDetail}
                                  workspaceId={workspaceId}
                                  boardId={boardId}
                                  workspace={workspace}
                                  workspaceMembers={workspaceMembers}
                                  statusFilter={statusFilter}
                                  availableStatuses={statuses}
                                />
                              </div>
                            )}
                          </Draggable>
                        ))}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                </DragDropContext>
              </div>
            </div>
          </div>
        </div>

        {/* Create List Modal */}
        <CreateListModal
          isOpen={isCreateListModalOpen}
          onClose={() => setIsCreateListModalOpen(false)}
          boardId={boardId}
          onListCreated={handleListCreated}
        />

        {/* Update List Modal */}
        <UpdateListModal
          isOpen={updateListModal.isOpen}
          onClose={handleCloseUpdateListModal}
          listId={updateListModal.listId}
          currentTitle={updateListModal.currentTitle}
          onListUpdated={handleListUpdated}
        />

        {/* Delete List Modal */}
        <DeleteListModal
          isOpen={deleteListModal.isOpen}
          onClose={handleCloseDeleteListModal}
          listId={deleteListModal.listId}
          listTitle={deleteListModal.listTitle}
          onListDeleted={handleListDeleted}
        />

        {/* Create Card Modal */}
        <CreateCardModal
          isOpen={createCardModal.isOpen}
          onClose={handleCloseCreateCardModal}
          listId={createCardModal.listId}
          listTitle={createCardModal.listTitle}
          workspaceId={workspaceId}
          onCardCreated={handleCardCreated}
        />

        {/* Edit Board Modal */}
        {editBoardModal.board && (
          <EditBoardModal
            isOpen={editBoardModal.isOpen}
            onClose={handleCloseEditBoardModal}
            board={editBoardModal.board}
          />
        )}

        {/* Delete Board Modal */}
        {deleteBoardModal.board && (
          <DeleteBoardModal
            isOpen={deleteBoardModal.isOpen}
            onClose={handleCloseBoardDeleteModal}
            board={deleteBoardModal.board}
            onDeleted={handleBoardDeleted}
          />
        )}

        {/* Manage Board Members Modal */}
        {board && (
          <ManageBoardMembersModal
            isOpen={isManageMembersModalOpen}
            onClose={() => setIsManageMembersModalOpen(false)}
            board={board}
            workspaceId={workspaceId}
          />
        )}
      </DashboardLayout>
    </ProtectedRoute>
  );
}

function ListColumn({
  list,
  pluralize,
  dragHandleProps,
  onEditList,
  onDelete,
  onAddCard,
  onCardClick,
  workspaceId,
  boardId,
  workspace,
  workspaceMembers,
  statusFilter,
  availableStatuses,
}: {
  list: List;
  pluralize: (count: number, singular: string, plural: string) => string;
  dragHandleProps?: any;
  onEditList?: (listId: string, currentTitle: string) => void;
  onDelete?: (listId: string, listTitle: string) => void;
  onAddCard?: (listId: string, listTitle: string) => void;
  onCardClick?: (card: Card) => void;
  workspaceId: string;
  boardId: string;
  workspace: WorkspaceDetail | undefined;
  workspaceMembers: Member[];
  statusFilter: string | null;
  availableStatuses: any[];
}) {
  const [showDropdown, setShowDropdown] = useState(false);
  const { user } = useAuth();

  // Check permissions for list operations
  const canEdit =
    workspace && workspaceMembers && user
      ? canEditList(user, workspace, workspaceMembers, list)
      : false;
  const canDelete =
    workspace && workspaceMembers && user
      ? canDeleteList(user, workspace, workspaceMembers, list)
      : false;

  return (
    <div className="flex-shrink-0 w-80">
      <div className="bg-white dark:bg-gray-800 bg-opacity-95 backdrop-blur-sm rounded-lg shadow-lg">
        {/* List Header */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center flex-1">
              <div
                {...dragHandleProps}
                className="cursor-grab active:cursor-grabbing mr-2"
              >
                <svg
                  className="w-4 h-4 text-gray-400 dark:text-gray-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 8h16M4 16h16"
                  />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-gray-100 flex-1">
                {list.title}
              </h3>
            </div>

            <div className="flex items-center space-x-2">
              <div className="text-xs text-gray-500 dark:text-gray-400">
                {list.cardCount} {pluralize(list.cardCount, "card", "cards")}
              </div>

              <div className="relative">
                <button
                  onClick={() => setShowDropdown(!showDropdown)}
                  className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <svg
                    className="w-4 h-4"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" />
                  </svg>
                </button>

                {showDropdown && (
                  <>
                    {/* Backdrop */}
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setShowDropdown(false)}
                    />

                    {/* Dropdown Menu */}
                    <div className="absolute right-0 top-8 z-20 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg py-1 w-40">
                      <Link
                        href={`/workspace/${workspaceId}/board/${boardId}/list-activity?listId=${
                          list.id
                        }&listTitle=${encodeURIComponent(list.title)}`}
                        className="block w-full px-3 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                        onClick={() => setShowDropdown(false)}
                      >
                        📊 View Activity
                      </Link>
                      {canEdit && (
                        <button
                          className="w-full px-3 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                          onClick={() => {
                            setShowDropdown(false);
                            onEditList?.(list.id, list.title);
                          }}
                        >
                          ✏️ Edit List
                        </button>
                      )}
                      {canDelete && (
                        <button
                          className="w-full px-3 py-2 text-left text-sm text-red-600 dark:text-red-400 hover:bg-gray-50 dark:hover:bg-gray-700"
                          onClick={() => {
                            setShowDropdown(false);
                            onDelete?.(list.id, list.title);
                          }}
                        >
                          🗑️ Delete List
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Cards List */}
        <Droppable droppableId={list.id} type="card">
          {(provided, snapshot) => (
            <div
              ref={provided.innerRef}
              {...provided.droppableProps}
              className={`p-3 min-h-[100px] max-h-[calc(100vh-300px)] overflow-y-auto transition-all ${
                snapshot.isDraggingOver ? "bg-blue-50 dark:bg-blue-900/20" : ""
              }`}
            >
              {/* Add Card Button */}
              <button
                className="w-full p-3 mb-2 text-left text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors"
                onClick={() => onAddCard?.(list.id, list.title)}
              >
                <div className="flex items-center">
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
                  Add a card
                </div>
              </button>
              {/* Cards Container with Border */}
              <div
                className={`min-h-[50px] rounded-md transition-all ${
                  snapshot.isDraggingOver
                    ? "border-2 border-blue-300 border-dashed bg-blue-25"
                    : "border-2 border-transparent"
                }`}
              >
                {list.cards
                  .filter((card) => {
                    if (!statusFilter) return true;
                    return (card as any).statusId === statusFilter;
                  })
                  .map((card, index) => (
                    <CardItem
                      key={card.id}
                      card={card}
                      index={index}
                      workspaceId={workspaceId}
                      onCardClick={onCardClick}
                      availableStatuses={availableStatuses}
                    />
                  ))}
                {provided.placeholder}
              </div>
            </div>
          )}
        </Droppable>
      </div>
    </div>
  );
}

function CardItem({
  card,
  index,
  workspaceId,
  onCardClick,
  availableStatuses,
}: {
  card: Card;
  index: number;
  workspaceId: string;
  onCardClick?: (card: Card) => void;
  availableStatuses: any[];
}) {
  return (
    <Draggable draggableId={card.id} index={index}>
      {(provided, snapshot) => {
        const child = (
          <div
            ref={provided.innerRef}
            {...provided.draggableProps}
            {...provided.dragHandleProps}
            className={`group bg-white dark:bg-gray-700 rounded-lg shadow-sm border border-gray-200 dark:border-gray-600 p-3 mb-2 hover:shadow-md transition-shadow cursor-pointer ${
              snapshot.isDragging ? "shadow-2xl z-50" : ""
            }`}
            style={{
              ...provided.draggableProps.style,
              ...(snapshot.isDragging && {
                zIndex: 9999,
                cursor: "grabbing",
                transform: provided.draggableProps.style?.transform
                  ? `${provided.draggableProps.style.transform} rotate(2deg)`
                  : "rotate(2deg)",
              }),
            }}
            onClick={() => onCardClick?.(card)}
          >
            <div className="flex items-start justify-between gap-2 mb-1">
              <h4 className="font-medium text-gray-900 dark:text-gray-100 flex-1">
                {card.title}
              </h4>
            </div>
            {card.description && (
              <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-3 mb-3">
                {card.description}
              </p>
            )}

            {/* Card Status */}
            {(() => {
              const cardStatusId = (card as any).statusId;
              const cardStatus = (card as any).status;
              if (cardStatusId && !cardStatus && availableStatuses) {
                const foundStatus = availableStatuses.find(
                  (s: any) => s.id === cardStatusId
                );
                if (foundStatus) {
                  return (
                    <div className="mb-3">
                      <span
                        className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium text-white"
                        style={{ backgroundColor: foundStatus.color }}
                      >
                        {foundStatus.name}
                      </span>
                    </div>
                  );
                }
              }

              if (cardStatus) {
                return (
                  <div className="mb-3">
                    <span
                      className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium text-white"
                      style={{ backgroundColor: cardStatus.color }}
                    >
                      {cardStatus.name}
                    </span>
                  </div>
                );
              }

              return null;
            })()}

            {/* Tags and Estimated Time */}
            {(card.tags || card.estimatedTime) && (
              <div className="flex items-center justify-between mb-3 gap-2">
                {card.tags && (
                  <div className="flex flex-wrap gap-1">
                    {card.tags
                      .split(",")
                      .slice(0, 2)
                      .map((tag, index) => (
                        <span
                          key={index}
                          className="px-2 py-1 bg-gray-100 dark:bg-gray-600 text-gray-600 dark:text-gray-200 rounded text-xs font-medium"
                        >
                          {tag.trim()}
                        </span>
                      ))}
                    {card.tags.split(",").length > 2 && (
                      <span className="px-2 py-1 bg-gray-100 dark:bg-gray-600 text-gray-600 dark:text-gray-200 rounded text-xs">
                        +{card.tags.split(",").length - 2}
                      </span>
                    )}
                  </div>
                )}

                {card.estimatedTime && (
                  <div className="flex items-center space-x-1 text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded">
                    <svg
                      className="w-3 h-3"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    <span>{card.estimatedTime}</span>
                  </div>
                )}
              </div>
            )}

            <div className="flex items-center justify-between text-xs text-gray-400 dark:text-gray-500 mt-3">
              <span>By {card.creatorName}</span>
              <div className="flex flex-col items-end">
                {card.updatedAt && card.updatedAt !== card.createdAt ? (
                  <>
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      Updated
                    </span>
                    <span className="text-xs">
                      {new Date(card.updatedAt).toLocaleDateString()}
                    </span>
                  </>
                ) : (
                  <span>{new Date(card.createdAt).toLocaleDateString()}</span>
                )}
              </div>
            </div>

            {/* Card Members */}
            {card.cardMembers && card.cardMembers.length > 0 && (
              <div className="flex items-center gap-1 mt-3 pt-3 border-t border-gray-100 dark:border-gray-600">
                <div className="flex -space-x-2">
                  {card.cardMembers.slice(0, 3).map((member) => (
                    <div key={member.id} className="relative">
                      <MemberAvatar
                        userName={member.userName}
                        userEmail={member.userEmail}
                        userAvatar={member.userAvatar || undefined}
                        size="sm"
                        showTooltip={true}
                      />
                    </div>
                  ))}
                </div>
                {card.cardMembers.length > 3 && (
                  <span className="text-xs text-gray-500 dark:text-gray-400 font-medium ml-1">
                    +{card.cardMembers.length - 3}
                  </span>
                )}
              </div>
            )}
          </div>
        );

        if (snapshot.isDragging) {
          return createPortal(child, document.body);
        }

        return child;
      }}
    </Draggable>
  );
}
