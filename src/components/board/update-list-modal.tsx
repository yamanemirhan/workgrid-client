"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useList } from "@/hooks/use-list";

interface UpdateListModalProps {
  isOpen: boolean;
  onClose: () => void;
  listId: string;
  currentTitle: string;
  onListUpdated?: () => void;
}

export const UpdateListModal: React.FC<UpdateListModalProps> = ({
  isOpen,
  onClose,
  listId,
  currentTitle,
  onListUpdated,
}) => {
  const [title, setTitle] = useState(currentTitle);
  const { updateList, isLoading } = useList();

  useEffect(() => {
    if (isOpen) {
      setTitle(currentTitle);
    }
  }, [isOpen, currentTitle]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) return;

    try {
      await updateList(listId, {
        title: title.trim(),
      });

      onListUpdated?.(); // Notify parent component
      onClose();
    } catch (error) {
      console.error("Failed to update list:", error);
    }
  };

  const handleClose = () => {
    setTitle(currentTitle); // Reset to original title
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black bg-opacity-50"
        onClick={handleClose}
      />

      {/* Modal */}
      <div className="relative z-10 w-full max-w-md mx-4 bg-white dark:bg-gray-800 rounded-lg shadow-lg">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Update List
            </h2>
            <button
              onClick={handleClose}
              className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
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

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="listTitle"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
              >
                List Title
              </label>
              <Input
                id="listTitle"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter list title..."
                className="w-full"
                autoFocus
              />
            </div>

            <div className="flex justify-end space-x-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={
                  !title.trim() ||
                  isLoading ||
                  title.trim() === currentTitle.trim()
                }
              >
                {isLoading ? "Updating..." : "Update List"}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
