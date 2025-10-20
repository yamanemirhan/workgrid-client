"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Bell, BellOff } from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import {
  useUpdateCard,
  useDeleteCard,
  useUpdateCardStatus,
} from "@/hooks/use-card";
import { canEditCard, canDeleteCard } from "@/lib/utils";
import { CardMembersDropdown } from "./card-members-dropdown";
import { CardStatusDropdown } from "./card-status-dropdown";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Card, Member } from "@/types/api";

interface CardDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  card: Card | null;
  onCardUpdated: (updatedCard?: Card) => void;
  onCardDeleted: () => void;
  boardMembers?: Member[];
  workspace?: { ownerId: string } | null;
  workspaceMembers?: Member[];
}

export default function CardDetailModal({
  isOpen,
  onClose,
  card,
  onCardUpdated,
  onCardDeleted,
  boardMembers = [],
  workspace = null,
  workspaceMembers = [],
}: CardDetailModalProps) {
  const params = useParams();
  const workspaceId = params.workspaceId as string;
  const boardId = params.boardId as string;
  const { user } = useAuth();

  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [estimatedTime, setEstimatedTime] = useState("");
  const [tags, setTags] = useState("");
  const [statusId, setStatusId] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false); // Card takip durumu (UI only)

  const updateCardMutation = useUpdateCard();
  const deleteCardMutation = useDeleteCard();
  const updateCardStatusMutation = useUpdateCardStatus();

  const canEdit = canEditCard(user, workspace, workspaceMembers, card);
  const canDelete = canDeleteCard(user, workspace, workspaceMembers, card);

  useEffect(() => {
    if (card) {
      setTitle(card.title);
      setDescription(card.description || "");
      setEstimatedTime(card.estimatedTime || "");
      setTags(card.tags || "");
      setStatusId((card as any).statusId || "");
      setIsEditing(false);
      setShowDeleteConfirm(false);
      setIsFollowing(false); // Reset follow state
    }
  }, [
    card,
    card?.title,
    card?.description,
    card?.estimatedTime,
    card?.tags,
    (card as any)?.statusId,
  ]);

  const handleUpdateCard = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!card || !title.trim()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await updateCardMutation.mutateAsync({
        cardId: card.id,
        data: {
          title: title.trim(),
          description: description.trim() || undefined,
          estimatedTime: estimatedTime.trim() || undefined,
          tags: tags.trim() || undefined,
        },
      });

      if (response?.data) {
        setTitle(response.data.title);
        setDescription(response.data.description || "");
        setEstimatedTime(response.data.estimatedTime || "");
        setTags(response.data.tags || "");
      }

      setIsEditing(false);
      onCardUpdated(response?.data);
    } catch (error) {
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteCard = async () => {
    if (!card) return;

    setIsSubmitting(true);

    try {
      await deleteCardMutation.mutateAsync(card.id);
      onCardDeleted();
      onClose();
    } catch (error) {
      // Error is handled in the mutation
    } finally {
      setIsSubmitting(false);
      setShowDeleteConfirm(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      setIsEditing(false);
      setShowDeleteConfirm(false);
      onClose();
    }
  };

  const handleCancelEdit = () => {
    if (card) {
      setTitle(card.title);
      setDescription(card.description || "");
    }
    setIsEditing(false);
  };

  if (!isOpen || !card) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black bg-opacity-50"
        onClick={handleClose}
      />

      {/* Modal */}
      <div className="relative bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-2xl mx-4 max-h-[90vh] flex flex-col">
        <div className="overflow-y-auto flex-1">
          <div className="flex items-start justify-between mb-6">
            <div className="flex-1">
              {isEditing ? (
                <form onSubmit={handleUpdateCard} className="space-y-4">
                  <div>
                    <label
                      htmlFor="card-title"
                      className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                    >
                      Card Title *
                    </label>
                    <Input
                      id="card-title"
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Enter card title..."
                      disabled={isSubmitting}
                      autoFocus
                      className="text-xl font-semibold"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="card-description"
                      className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                    >
                      Description
                    </label>
                    <textarea
                      id="card-description"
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
                      <label
                        htmlFor="estimated-time"
                        className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                      >
                        Estimated Time
                      </label>
                      <Input
                        id="estimated-time"
                        type="text"
                        value={estimatedTime}
                        onChange={(e) => setEstimatedTime(e.target.value)}
                        placeholder="e.g., 2 hours, 30 min, 1 day"
                        disabled={isSubmitting}
                        className="w-full"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="tags"
                        className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                      >
                        Tags
                      </label>
                      <Input
                        id="tags"
                        type="text"
                        value={tags}
                        onChange={(e) => setTags(e.target.value)}
                        placeholder="e.g., urgent, bug, feature"
                        disabled={isSubmitting}
                        className="w-full"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end space-x-3">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleCancelEdit}
                      disabled={isSubmitting}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={!title.trim() || isSubmitting}
                      className="bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      {isSubmitting ? (
                        <div className="flex items-center">
                          <svg
                            className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                          >
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                            />
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                            />
                          </svg>
                          Updating...
                        </div>
                      ) : (
                        "Save Changes"
                      )}
                    </Button>
                  </div>
                </form>
              ) : (
                <div>
                  <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
                    {card.title}
                  </h2>
                  {card.description && (
                    <div className="mb-6">
                      <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Description
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400 whitespace-pre-wrap">
                        {card.description}
                      </p>
                    </div>
                  )}

                  {/* Estimated Time and Tags */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div>
                      <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Status
                      </h3>
                      {canEdit ? (
                        <CardStatusDropdown
                          workspaceId={workspaceId}
                          currentStatusId={(card as any).statusId}
                          cardId={card.id}
                          className="w-fit"
                        />
                      ) : (card as any).status ? (
                        <div className="flex items-center space-x-2">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{
                              backgroundColor: (card as any).status.color,
                            }}
                          />
                          <span className="text-sm font-medium">
                            {(card as any).status.name}
                          </span>
                          {(card as any).status.description && (
                            <span className="text-xs text-gray-500">
                              - {(card as any).status.description}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-sm text-gray-500">No status</span>
                      )}
                    </div>

                    {card.estimatedTime && (
                      <div>
                        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Estimated Time
                        </h3>
                        <div className="flex items-center space-x-2">
                          <svg
                            className="w-4 h-4 text-gray-500 dark:text-gray-400"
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
                          <span className="px-2 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-md text-sm font-medium">
                            {card.estimatedTime}
                          </span>
                        </div>
                      </div>
                    )}

                    {card.tags && (
                      <div>
                        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Tags
                        </h3>
                        <div className="flex items-center flex-wrap gap-2">
                          <svg
                            className="w-4 h-4 text-gray-500 dark:text-gray-400"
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
                          {card.tags.split(",").map((tag, index) => (
                            <span
                              key={index}
                              className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-md text-sm"
                            >
                              {tag.trim()}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={handleClose}
              disabled={isSubmitting}
              className="ml-4 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-colors disabled:opacity-50"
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
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          {/* Card Info */}
          <div className="border-t border-gray-200 dark:border-gray-700 pt-4 mb-6">
            <div className="grid grid-cols-2 gap-4 text-sm text-gray-500 dark:text-gray-400">
              <div>
                <span className="font-medium">Created by:</span>{" "}
                {card.creatorName}
              </div>
              <div>
                <span className="font-medium">Created:</span>{" "}
                {new Date(card.createdAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </div>
              <div>
                <span className="font-medium">Last updated:</span>{" "}
                {new Date(card.updatedAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </div>
              <div>
                <span className="font-medium">List:</span> {card.listTitle}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          {!isEditing && (
            <div className="flex justify-between items-start">
              <div className="flex gap-3 flex-wrap">
                {canEdit && (
                  <Button
                    onClick={() => setIsEditing(true)}
                    disabled={isSubmitting}
                    className="bg-blue-600 hover:bg-blue-700 text-white"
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
                        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                      />
                    </svg>
                    Edit Card
                  </Button>
                )}

                {/* Card Members Dropdown */}
                {boardMembers.length > 0 && (
                  <CardMembersDropdown
                    card={card}
                    availableMembers={boardMembers}
                    workspace={workspace}
                    workspaceMembers={workspaceMembers}
                  />
                )}

                <Button
                  onClick={() => setIsFollowing(!isFollowing)}
                  variant="outline"
                  className={
                    isFollowing
                      ? "border-yellow-300 text-yellow-600 hover:bg-yellow-50"
                      : "border-gray-300 text-gray-600 hover:bg-gray-50"
                  }
                >
                  {isFollowing ? (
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
                  }&cardTitle=${encodeURIComponent(
                    card.title
                  )}&listTitle=${encodeURIComponent(card.listTitle)}`}
                  onClick={handleClose}
                >
                  <Button
                    variant="outline"
                    className="border-blue-300 text-blue-600 hover:bg-blue-50"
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
                    View Activity
                  </Button>
                </Link>
              </div>

              {canDelete && (
                <Button
                  onClick={() => setShowDeleteConfirm(true)}
                  disabled={isSubmitting}
                  variant="outline"
                  className="text-red-600 border-red-300 hover:bg-red-50 hover:border-red-400"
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
                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                    />
                  </svg>
                  Delete Card
                </Button>
              )}
            </div>
          )}

          {/* Delete Confirmation */}
          {showDeleteConfirm && canDelete && (
            <div className="mt-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
              <div className="flex items-start">
                <svg
                  className="w-5 h-5 text-red-400 dark:text-red-500 mt-0.5 mr-3"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.268 14.5c-.77.833.192 2.5 1.732 2.5z"
                  />
                </svg>
                <div className="flex-1">
                  <h3 className="text-sm font-medium text-red-800 dark:text-red-300">
                    Delete this card?
                  </h3>
                  <p className="mt-1 text-sm text-red-700 dark:text-red-400">
                    This action cannot be undone. The card will be permanently
                    deleted.
                  </p>
                  <div className="mt-4 flex space-x-3">
                    <Button
                      onClick={handleDeleteCard}
                      disabled={isSubmitting}
                      className="bg-red-600 hover:bg-red-700 text-white text-sm px-3 py-1.5"
                    >
                      {isSubmitting ? "Deleting..." : "Delete"}
                    </Button>
                    <Button
                      onClick={() => setShowDeleteConfirm(false)}
                      disabled={isSubmitting}
                      variant="outline"
                      className="text-sm px-3 py-1.5"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
