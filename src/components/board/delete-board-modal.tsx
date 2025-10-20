"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useDeleteBoard } from "@/hooks/use-board";
import type { BoardSummary } from "@/types/api";

interface DeleteBoardModalProps {
  isOpen: boolean;
  onClose: () => void;
  board: BoardSummary;
  onDeleted?: () => void;
}

export function DeleteBoardModal({
  isOpen,
  onClose,
  board,
  onDeleted,
}: DeleteBoardModalProps) {
  const [confirmText, setConfirmText] = useState("");
  const deleteBoard = useDeleteBoard();

  const handleDelete = async () => {
    try {
      await deleteBoard.mutateAsync(board.id);
      onClose();
      if (onDeleted) {
        onDeleted();
      }
    } catch (error) {
      console.error("Failed to delete board:", error);
    }
  };

  const handleClose = () => {
    setConfirmText("");
    onClose();
  };

  const isConfirmationValid = confirmText === board.title;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black bg-opacity-50"
        onClick={handleClose}
      />

      {/* Modal */}
      <div className="relative bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-md mx-4">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold text-red-600 dark:text-red-400">
            Delete Board
          </h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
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

        {/* Content */}
        <div className="p-6">
          <div className="flex items-start space-x-4">
            {/* Warning Icon */}
            <div className="flex-shrink-0">
              <div className="w-10 h-10 bg-red-100 dark:bg-red-900 dark:bg-opacity-20 rounded-full flex items-center justify-center">
                <svg
                  className="w-6 h-6 text-red-600 dark:text-red-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 15.5c-.77.833.192 2.5 1.732 2.5z"
                  />
                </svg>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                Are you sure you want to delete this board?
              </h3>
              <div className="text-sm text-gray-600 dark:text-gray-400 space-y-2">
                <p>
                  <strong>Board:</strong> {board.title}
                </p>
                {board.description && (
                  <p>
                    <strong>Description:</strong> {board.description}
                  </p>
                )}
                <p>
                  <strong>Lists:</strong> {board.listCount}{" "}
                  {board.listCount === 1 ? "list" : "lists"}
                </p>
                <p>
                  <strong>Cards:</strong> {board.cardCount}{" "}
                  {board.cardCount === 1 ? "card" : "cards"}
                </p>
              </div>

              <div className="mt-4 p-3 bg-red-50 dark:bg-red-900 dark:bg-opacity-20 rounded-md">
                <p className="text-sm text-red-800 dark:text-red-200 font-medium">
                  ⚠️ This action cannot be undone!
                </p>
                <p className="text-sm text-red-700 dark:text-red-300 mt-1">
                  All lists, cards, and data in this board will be permanently
                  deleted.
                </p>
              </div>

              {/* Confirmation Input */}
              <div className="mt-4">
                <label
                  htmlFor="confirmText"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
                >
                  Type the board title "{board.title}" to confirm:
                </label>
                <input
                  id="confirmText"
                  type="text"
                  value={confirmText}
                  onChange={(e) => setConfirmText(e.target.value)}
                  placeholder={board.title}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 dark:bg-gray-700 dark:text-white"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 p-6 border-t border-gray-200 dark:border-gray-700">
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={deleteBoard.isPending}
          >
            Cancel
          </Button>
          <Button
            onClick={handleDelete}
            disabled={deleteBoard.isPending || !isConfirmationValid}
            className="bg-red-600 hover:bg-red-700 text-white disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {deleteBoard.isPending ? "Deleting..." : "Delete Board"}
          </Button>
        </div>
      </div>
    </div>
  );
}
