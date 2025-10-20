"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDeleteWorkspace } from "@/hooks/use-workspace";
import type { WorkspaceDetail } from "@/types/api";

interface DeleteWorkspaceModalProps {
  isOpen: boolean;
  onClose: () => void;
  workspace: WorkspaceDetail;
  onDeleted: () => void;
}

export function DeleteWorkspaceModal({
  isOpen,
  onClose,
  workspace,
  onDeleted,
}: DeleteWorkspaceModalProps) {
  const [confirmationText, setConfirmationText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const deleteWorkspaceMutation = useDeleteWorkspace();

  const handleDelete = async () => {
    if (confirmationText.trim() !== workspace.name) {
      return;
    }

    try {
      setIsSubmitting(true);
      await deleteWorkspaceMutation.mutateAsync(workspace.id);
      onDeleted();
      onClose();
    } catch (error) {
      console.error("Failed to delete workspace:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleClose = () => {
    setConfirmationText("");
    onClose();
  };

  if (!isOpen) return null;

  const isDeleteDisabled =
    confirmationText.trim() !== workspace.name || isSubmitting;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      onClick={handleOverlayClick}
    >
      {/* Backdrop */}
      <div className="absolute inset-0" onClick={handleClose} />

      {/* Modal */}
      <div className="relative bg-white rounded-lg shadow-xl w-full max-w-md">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-red-600">
              Delete Workspace
            </h2>
            <button
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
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
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {/* Warning Icon */}
          <div className="flex items-center justify-center w-12 h-12 mx-auto bg-red-100 rounded-full">
            <svg
              className="w-6 h-6 text-red-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16c-.77.833.192 2.5 1.732 2.5z"
              />
            </svg>
          </div>

          {/* Warning Text */}
          <div className="text-center">
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Are you absolutely sure?
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              This action cannot be undone. This will permanently delete the{" "}
              <span className="font-semibold text-gray-900">
                "{workspace.name}"
              </span>{" "}
              workspace and all of its data including boards, lists, and cards.
            </p>
          </div>

          {/* Workspace Info */}
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center space-x-3">
              <div
                className="w-10 h-10 rounded-lg bg-cover bg-center flex-shrink-0"
                style={{
                  backgroundImage: `url(${workspace.logo})`,
                }}
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {workspace.name}
                </p>
                <p className="text-xs text-gray-500">
                  {workspace.memberCount} members • {workspace.boardCount}{" "}
                  boards
                </p>
              </div>
            </div>
          </div>

          {/* Confirmation Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Please type{" "}
              <span className="font-bold text-gray-900">{workspace.name}</span>{" "}
              to confirm:
            </label>
            <Input
              value={confirmationText}
              onChange={(e) => setConfirmationText(e.target.value)}
              placeholder="Enter workspace name"
              className="border-red-300 focus:border-red-500 focus:ring-red-500"
            />
          </div>

          {/* Error Message */}
          {deleteWorkspaceMutation.error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-sm text-red-600">
                {deleteWorkspaceMutation.error?.response?.data?.message ||
                  deleteWorkspaceMutation.error?.message ||
                  "Failed to delete workspace"}
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end space-x-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              onClick={handleDelete}
              disabled={isDeleteDisabled}
              className="bg-red-600 hover:bg-red-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              {isSubmitting ? "Deleting..." : "Delete Workspace"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
