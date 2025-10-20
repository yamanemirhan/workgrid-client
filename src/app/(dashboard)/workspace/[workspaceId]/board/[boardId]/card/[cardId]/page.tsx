"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Bell,
  BellOff,
  ArrowLeft,
  Clock,
  Tag,
  User,
  Calendar,
  Settings2,
} from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import {
  useGetCard,
  useUpdateCard,
  useDeleteCard,
  useFollowCard,
  useUnfollowCard,
  useUpdateCardStatus,
} from "@/hooks/use-card";
import { useGetBoard } from "@/hooks/use-board";
import { useGetWorkspace } from "@/hooks/use-workspace";
import { useAvailableCardStatuses } from "@/hooks/use-card-status";
import {
  useCreateComment,
  useUpdateComment,
  useDeleteComment,
  useCommentReaction,
} from "@/hooks/use-comment";
import {
  canEditCard,
  canDeleteCard,
  canAssignCardMembers,
  formatEstimatedTime,
  getTagStyle,
} from "@/lib/utils";
import { CardMembersDropdown } from "@/components/board/card-members-dropdown";
import CardComments from "@/components/board/card-comments";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ProtectedRoute } from "@/components/auth/route-guards";
import DashboardLayout from "@/components/layout/dashboard-layout";
import type { CommentDto, CommentReactionDto, CardDto } from "@/types/api";

export default function CardDetailPage() {
  const params = useParams();
  const router = useRouter();
  const workspaceId = params.workspaceId as string;
  const boardId = params.boardId as string;
  const cardId = params.cardId as string;
  const { user } = useAuth();

  const {
    data: cardResponse,
    isLoading: cardLoading,
    error: cardError,
  } = useGetCard(cardId);
  const { data: board } = useGetBoard(boardId);
  const { data: workspace } = useGetWorkspace(workspaceId);
  const { statuses: availableStatuses, isLoading: statusesLoading } =
    useAvailableCardStatuses(workspaceId);

  const card = cardResponse?.data;
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [estimatedTime, setEstimatedTime] = useState("");
  const [tags, setTags] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [cardStatus, setCardStatus] = useState("");

  const updateCardMutation = useUpdateCard();
  const updateCardStatusMutation = useUpdateCardStatus();
  const deleteCardMutation = useDeleteCard();
  const createCommentMutation = useCreateComment();
  const updateCommentMutation = useUpdateComment();
  const deleteCommentMutation = useDeleteComment();
  const commentReactionMutation = useCommentReaction();
  const followCardMutation = useFollowCard();
  const unfollowCardMutation = useUnfollowCard();

  const canEdit = canEditCard(user, workspace?.data || null, [], card || null);
  const canDelete = canDeleteCard(
    user,
    workspace?.data || null,
    [],
    card || null
  );
  const canManageMembers = canAssignCardMembers(
    user,
    workspace?.data || null,
    []
  );

  useEffect(() => {
    if (card) {
      setTitle(card.title);
      setDescription(card.description || "");
      setEstimatedTime(card.estimatedTime || "");
      setTags(card.tags || "");
      if ((card as any).statusId) {
        setCardStatus((card as any).statusId);
      }
      if (card.cardFollowers) {
        setIsFollowing(
          card.cardFollowers.some((f: any) => f.userId === user?.id)
        );
      }
    }
  }, [card, user?.id]);

  const handleUpdateCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!card || !title.trim()) return;

    setIsSubmitting(true);
    try {
      const result = await updateCardMutation.mutateAsync({
        cardId: card.id,
        data: {
          title: title.trim(),
          description: description.trim() || undefined,
          estimatedTime: estimatedTime.trim() || undefined,
          tags: tags.trim() || undefined,
        },
      });

      setIsEditing(false);
    } catch (error) {
      if (card) {
        setTitle(card.title);
        setDescription(card.description || "");
        setEstimatedTime(card.estimatedTime || "");
        setTags(card.tags || "");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteCard = async () => {
    if (!card) return;
    setIsSubmitting(true);
    try {
      await deleteCardMutation.mutateAsync(card.id);
      router.push(`/workspace/${workspaceId}/board/${boardId}`);
    } catch (error) {
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleFollow = async () => {
    if (!card || !user) return;

    try {
      if (isFollowing) {
        await unfollowCardMutation.mutateAsync(card.id);
        setIsFollowing(false);
      } else {
        await followCardMutation.mutateAsync(card.id);
        setIsFollowing(true);
      }
    } catch (error) {}
  };

  const handleAddComment = async (content: string, attachments?: File[]) => {
    if (!card || !user) return;

    try {
      await createCommentMutation.mutateAsync({
        cardId: card.id,
        content: content,
        parentCommentId: null,
        attachments: attachments,
        mentionedUserIds: [],
      });
    } catch (error) {}
  };

  const handleReactionToggle = async (commentId: string, emoji: string) => {
    if (!user || !card?.cardComments) return;

    const findCommentInHierarchy = (
      comments: CommentDto[],
      id: string
    ): CommentDto | null => {
      for (const comment of comments) {
        if (comment.id === id) return comment;
        if (comment.replies) {
          const found = findCommentInHierarchy(comment.replies, id);
          if (found) return found;
        }
      }
      return null;
    };

    const comment = findCommentInHierarchy(card.cardComments, commentId);
    if (!comment) return;

    const userReaction = comment.reactions?.find(
      (r: any) => r.emoji === emoji && r.userId === user.id
    );

    try {
      await commentReactionMutation.mutateAsync({
        commentId,
        emoji,
        action: userReaction ? "remove" : "add",
      });
    } catch (error) {}
  };

  const handleUpdateComment = async (commentId: string, content: string) => {
    if (!user) return;

    try {
      await updateCommentMutation.mutateAsync({
        commentId,
        content,
      });
    } catch (error) {}
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!user) return;

    try {
      await deleteCommentMutation.mutateAsync(commentId);
    } catch (error) {}
  };

  // Handle status change
  const handleStatusChange = async (newStatusId: string) => {
    if (!card) return;

    try {
      await updateCardStatusMutation.mutateAsync({
        cardId: card.id,
        statusId: newStatusId,
      });
      setCardStatus(newStatusId);
    } catch (error) {}
  };

  const currentStatus =
    availableStatuses?.find((s) => s.id === cardStatus) || null;

  if (cardLoading) {
    return (
      <ProtectedRoute>
        <DashboardLayout>
          <div className="min-h-screen bg-gray-50 flex items-center justify-center">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading card...</p>
            </div>
          </div>
        </DashboardLayout>
      </ProtectedRoute>
    );
  }

  if (cardError || !card) {
    return (
      <ProtectedRoute>
        <DashboardLayout>
          <div className="min-h-screen bg-gray-50 flex items-center justify-center">
            <div className="text-center">
              <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                Card not found
              </h2>
              <p className="text-gray-600 mb-4">
                The card you're looking for doesn't exist or you don't have
                access to it.
              </p>
              <Link
                href={`/workspace/${workspaceId}/board/${boardId}`}
                className="text-blue-600 hover:text-blue-800 underline"
              >
                Back to Board
              </Link>
            </div>
          </div>
        </DashboardLayout>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <DashboardLayout>
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
          <div className="max-w-6xl mx-auto px-4 py-6">
            {/* Header with back button */}
            <div className="mb-6">
              <Link
                href={`/workspace/${workspaceId}/board/${boardId}`}
                className="inline-flex items-center text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 mb-4"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Board
              </Link>

              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                    Card Details
                  </h1>
                  <p className="text-gray-600 dark:text-gray-400">
                    Board: {board?.data?.title} • List: {card?.listTitle}
                  </p>
                </div>

                {/* Card Status Selector */}
                <div className="relative">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Status
                  </label>
                  {currentStatus ? (
                    <div className="relative inline-block">
                      <div className="flex items-center gap-3 px-4 py-2.5 rounded-lg border-2 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 shadow-sm hover:border-gray-300 dark:hover:border-gray-500 transition-colors">
                        <div
                          className="w-3 h-3 rounded-full shadow-sm"
                          style={{ backgroundColor: currentStatus.color }}
                        />
                        <select
                          value={cardStatus}
                          onChange={(e) => handleStatusChange(e.target.value)}
                          disabled={!canEdit}
                          className="bg-transparent border-0 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 rounded px-2 -mx-2 text-sm font-medium text-gray-900 dark:text-gray-100 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer pr-8 appearance-none"
                          style={{
                            backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
                            backgroundPosition: "right 0.5rem center",
                            backgroundRepeat: "no-repeat",
                            backgroundSize: "1.5em 1.5em",
                          }}
                        >
                          {availableStatuses?.map((status) => (
                            <option
                              key={status.id}
                              value={status.id}
                              className="bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                            >
                              {status.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ) : (
                    <div className="px-4 py-2.5 rounded-lg border-2 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm font-medium text-gray-800 dark:text-gray-300 shadow-sm">
                      No Status
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Main Content */}
              <div className="lg:col-span-2 space-y-6">
                {/* Card Info */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                  {isEditing ? (
                    <form onSubmit={handleUpdateCard} className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Card Title *
                        </label>
                        <Input
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          placeholder="Enter card title..."
                          disabled={isSubmitting}
                          className="text-xl font-semibold"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Description
                        </label>
                        <textarea
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          placeholder="Enter card description..."
                          disabled={isSubmitting}
                          rows={4}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50 dark:disabled:bg-gray-700 disabled:text-gray-500 dark:disabled:text-gray-400 resize-none bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            <Clock className="w-4 h-4 inline mr-1" />
                            Estimated Time
                          </label>
                          <Input
                            value={estimatedTime}
                            onChange={(e) => setEstimatedTime(e.target.value)}
                            placeholder="e.g., 2 hours, 30 min, 1 day, 2h 30m"
                            disabled={isSubmitting}
                            className="focus:ring-blue-500 focus:border-blue-500"
                          />
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            Use formats like: 2h, 30min, 1 day, 2 hours 30
                            minutes
                          </p>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            <Tag className="w-4 h-4 inline mr-1" />
                            Tags
                          </label>
                          <Input
                            value={tags}
                            onChange={(e) => setTags(e.target.value)}
                            placeholder="e.g., urgent, bug, feature, high priority"
                            disabled={isSubmitting}
                            className="focus:ring-blue-500 focus:border-blue-500"
                          />
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            Separate multiple tags with commas. Use: urgent,
                            high, critical, bug, feature, etc.
                          </p>
                        </div>
                      </div>

                      <div className="flex justify-end space-x-3">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setIsEditing(false)}
                          disabled={isSubmitting}
                        >
                          Cancel
                        </Button>
                        <Button
                          type="submit"
                          disabled={!title.trim() || isSubmitting}
                          className="bg-blue-600 hover:bg-blue-700 text-white"
                        >
                          {isSubmitting ? "Saving..." : "Save Changes"}
                        </Button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
                        {card?.title}
                      </h2>

                      {card?.description && (
                        <div className="mb-6">
                          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Description
                          </h3>
                          <p className="text-gray-600 dark:text-gray-400 whitespace-pre-wrap">
                            {card.description}
                          </p>
                        </div>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        {(estimatedTime || card?.estimatedTime) && (
                          <div>
                            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center">
                              <Clock className="w-4 h-4 text-gray-500 dark:text-gray-400 mr-1" />
                              Estimated Time
                            </h3>
                            <div className="flex items-center">
                              <span className="px-3 py-1.5 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-lg text-sm font-medium border border-blue-200 dark:border-blue-800">
                                {formatEstimatedTime(
                                  estimatedTime || card?.estimatedTime || ""
                                )}
                              </span>
                            </div>
                          </div>
                        )}

                        {(tags || card?.tags) && (
                          <div>
                            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center">
                              <Tag className="w-4 h-4 text-gray-500 dark:text-gray-400 mr-1" />
                              Tags
                            </h3>
                            <div className="flex items-center flex-wrap gap-2">
                              {(tags || card?.tags || "")
                                .split(",")
                                .filter((tag: string) => tag.trim())
                                .map((tag: string, index: number) => (
                                  <span
                                    key={index}
                                    className={getTagStyle(tag)}
                                  >
                                    {tag.trim()}
                                  </span>
                                ))}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="border-t border-gray-200 dark:border-gray-700 pt-4 mb-6">
                        <div className="grid grid-cols-2 gap-4 text-sm text-gray-500 dark:text-gray-400">
                          <div className="flex items-center space-x-2">
                            <User className="w-4 h-4" />
                            <span>
                              <span className="font-medium">Created by:</span>{" "}
                              {card?.creatorName}
                            </span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Calendar className="w-4 h-4" />
                            <span>
                              <span className="font-medium">Created:</span>{" "}
                              {new Date(card?.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </div>

                <CardComments
                  comments={card?.cardComments || []}
                  onAddComment={handleAddComment}
                  onReactionToggle={handleReactionToggle}
                  onUpdateComment={handleUpdateComment}
                  onDeleteComment={handleDeleteComment}
                  currentUser={user}
                />
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                {/* Quick Info */}
                {(estimatedTime ||
                  card?.estimatedTime ||
                  tags ||
                  card?.tags ||
                  card?.createdAt ||
                  card?.updatedAt) && (
                  <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                      Quick Info
                    </h3>

                    {(estimatedTime || card?.estimatedTime) && (
                      <div className="mb-4">
                        <div className="flex items-center text-sm text-gray-600 dark:text-gray-400 mb-2">
                          <Clock className="w-4 h-4 mr-2" />
                          Estimated Time
                        </div>
                        <div className="pl-6">
                          <span className="inline-block px-2 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded text-sm font-medium border border-blue-200 dark:border-blue-800">
                            {formatEstimatedTime(
                              estimatedTime || card?.estimatedTime || ""
                            )}
                          </span>
                        </div>
                      </div>
                    )}

                    {(tags || card?.tags) && (
                      <div className="mb-4">
                        <div className="flex items-center text-sm text-gray-600 dark:text-gray-400 mb-2">
                          <Tag className="w-4 h-4 mr-2" />
                          Tags
                        </div>
                        <div className="pl-6 flex flex-wrap gap-2">
                          {(tags || card?.tags || "")
                            .split(",")
                            .filter((tag: string) => tag.trim())
                            .map((tag: string, index: number) => (
                              <span
                                key={index}
                                className={getTagStyle(tag).replace(
                                  "text-sm",
                                  "text-xs"
                                )}
                              >
                                {tag.trim()}
                              </span>
                            ))}
                        </div>
                      </div>
                    )}

                    {/* Created Date */}
                    {card?.createdAt && (
                      <div className="mb-4">
                        <div className="flex items-center text-sm text-gray-600 dark:text-gray-400 mb-2">
                          <Calendar className="w-4 h-4 mr-2" />
                          Created
                        </div>
                        <div className="pl-6">
                          <span className="text-sm text-gray-700 dark:text-gray-300">
                            {new Date(card.createdAt).toLocaleDateString(
                              "en-US",
                              {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              }
                            )}
                          </span>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            by {card.creatorName}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Updated Date */}
                    {card?.updatedAt && card.updatedAt !== card.createdAt && (
                      <div className="mb-2">
                        <div className="flex items-center text-sm text-gray-600 dark:text-gray-400 mb-2">
                          <Calendar className="w-4 h-4 mr-2" />
                          Last Updated
                        </div>
                        <div className="pl-6">
                          <span className="text-sm text-gray-700 dark:text-gray-300">
                            {new Date(card.updatedAt).toLocaleDateString(
                              "en-US",
                              {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              }
                            )}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Actions */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                    Actions
                  </h3>

                  <div className="space-y-3">
                    {canEdit && (
                      <Button
                        onClick={() => setIsEditing(true)}
                        disabled={isSubmitting}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                      >
                        <Settings2 className="w-4 h-4 mr-2" />
                        Edit Card
                      </Button>
                    )}

                    <Button
                      onClick={handleToggleFollow}
                      variant="outline"
                      disabled={
                        followCardMutation.isPending ||
                        unfollowCardMutation.isPending
                      }
                      className={`w-full ${
                        isFollowing
                          ? "border-yellow-300 dark:border-yellow-600 text-yellow-600 dark:text-yellow-400 hover:bg-yellow-50 dark:hover:bg-yellow-900/20"
                          : "border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                      }`}
                    >
                      {followCardMutation.isPending ||
                      unfollowCardMutation.isPending ? (
                        <>
                          <div className="w-4 h-4 mr-2 border-2 border-current border-t-transparent rounded-full animate-spin" />
                          {isFollowing ? "Unfollowing..." : "Following..."}
                        </>
                      ) : isFollowing ? (
                        <>
                          <BellOff className="w-4 h-4 mr-2" />
                          Unfollow
                        </>
                      ) : (
                        <>
                          <Bell className="w-4 h-4 mr-2" />
                          Follow
                        </>
                      )}
                    </Button>

                    <Link
                      href={`/workspace/${workspaceId}/board/${boardId}/card-activity?cardId=${
                        card.id
                      }&listTitle=${encodeURIComponent(card.title)}`}
                    >
                      <Button
                        variant="outline"
                        className="w-full border-blue-300 dark:border-blue-600 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                      >
                        <Clock className="w-4 h-4 mr-2" />
                        View Activity
                      </Button>
                    </Link>

                    {canDelete && (
                      <Button
                        onClick={() => setShowDeleteConfirm(true)}
                        disabled={isSubmitting}
                        variant="outline"
                        className="w-full text-red-600 dark:text-red-400 border-red-300 dark:border-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 hover:border-red-400 dark:hover:border-red-500"
                      >
                        Delete Card
                      </Button>
                    )}
                  </div>
                </div>

                {/* Card Members */}
                {board?.data?.boardMembers &&
                  board.data.boardMembers.length > 0 &&
                  card && (
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                      <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 flex items-center">
                          <User className="w-5 h-5 mr-2" />
                          Card Members
                          {card.cardMembers && card.cardMembers.length > 0 && (
                            <span className="ml-2 inline-flex items-center justify-center px-2 py-1 text-xs font-bold text-white bg-blue-500 rounded-full">
                              {card.cardMembers.length}
                            </span>
                          )}
                        </h3>
                      </div>

                      {/* Currently Assigned Members */}
                      {card.cardMembers && card.cardMembers.length > 0 && (
                        <div className="mb-6">
                          <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                            Assigned to this card
                          </h4>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {card.cardMembers.map((member: any) => (
                              <div
                                key={member.id}
                                className="flex items-center p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg"
                              >
                                <div className="flex-shrink-0">
                                  {member.userAvatar ? (
                                    <img
                                      src={member.userAvatar}
                                      alt={member.userName}
                                      className="w-10 h-10 rounded-full object-cover border-2 border-blue-200"
                                    />
                                  ) : (
                                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-medium text-sm shadow-sm">
                                      {member.userName
                                        .split(" ")
                                        .map((n: string) => n[0])
                                        .join("")
                                        .toUpperCase()
                                        .slice(0, 2)}
                                    </div>
                                  )}
                                </div>
                                <div className="ml-3 flex-1 min-w-0">
                                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                                    {member.userName}
                                  </p>
                                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                                    {member.userEmail}
                                  </p>
                                  <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                                    Assigned by {member.assignedByName}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* No Members Assigned */}
                      {(!card.cardMembers || card.cardMembers.length === 0) && (
                        <div className="text-center py-8 bg-gray-50 dark:bg-gray-700/50 rounded-lg border-2 border-dashed border-gray-200 dark:border-gray-600 mb-6">
                          <User className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                          <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                            No members assigned to this card
                          </p>
                          <p className="text-xs text-gray-400 dark:text-gray-500">
                            Use the button below to assign team members
                          </p>
                        </div>
                      )}

                      {/* Member Management */}
                      <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">
                            {canManageMembers
                              ? "Manage Members"
                              : "Member Access"}
                          </h4>
                          {!canManageMembers && (
                            <span className="text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded-full">
                              View Only
                            </span>
                          )}
                        </div>

                        {canManageMembers ? (
                          <CardMembersDropdown
                            card={card}
                            availableMembers={board.data.boardMembers}
                            workspace={workspace?.data || null}
                            workspaceMembers={[]}
                          />
                        ) : (
                          <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              Only workspace administrators can manage card
                              members.
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                {/* Delete confirmation */}
                {showDeleteConfirm && canDelete && (
                  <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                    <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                      <div className="flex items-start">
                        <div className="flex-1">
                          <h3 className="text-sm font-medium text-red-800 dark:text-red-300">
                            Delete this card?
                          </h3>
                          <p className="mt-1 text-sm text-red-700 dark:text-red-400">
                            This action cannot be undone. The card will be
                            permanently deleted.
                          </p>
                          <div className="mt-4 flex space-x-3">
                            <Button
                              onClick={handleDeleteCard}
                              disabled={isSubmitting}
                              className="bg-red-600 hover:bg-red-700 text-white text-sm"
                            >
                              {isSubmitting ? "Deleting..." : "Delete"}
                            </Button>
                            <Button
                              onClick={() => setShowDeleteConfirm(false)}
                              disabled={isSubmitting}
                              variant="outline"
                              className="text-sm"
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
