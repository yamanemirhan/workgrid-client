"use client";

import { useState } from "react";
import { useCreateBoard } from "@/hooks/use-board";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { CreateBoardRequest } from "@/types/api";

interface CreateBoardModalProps {
  isOpen: boolean;
  onClose: () => void;
  workspaceId: string;
}

const BOARD_BACKGROUNDS = [
  "/board-images/board-bg-1.jpg",
  "/board-images/board-bg-2.jpg",
  "/board-images/board-bg-3.jpg",
  "/board-images/board-bg-4.jpg",
  "/board-images/board-bg-5.jpg",
  "/board-images/board-bg-6.jpg",
];

export function CreateBoardModal({
  isOpen,
  onClose,
  workspaceId,
}: CreateBoardModalProps) {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    logo: BOARD_BACKGROUNDS[0],
    isPrivate: false,
  });

  const createBoardMutation = useCreateBoard();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      return;
    }

    const boardData: CreateBoardRequest = {
      title: formData.title.trim(),
      description: formData.description.trim() || undefined,
      logo: formData.logo,
      workspaceId,
      isPrivate: formData.isPrivate,
    };

    try {
      await createBoardMutation.mutateAsync(boardData);
      onClose();
      setFormData({
        title: "",
        description: "",
        logo: BOARD_BACKGROUNDS[0],
        isPrivate: false,
      });
    } catch (error) {}
  };

  const handleClose = () => {
    onClose();
    setFormData({
      title: "",
      description: "",
      logo: BOARD_BACKGROUNDS[0],
      isPrivate: false,
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-md">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Create Board
          </h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            type="button"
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

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Board Title *
            </label>
            <Input
              type="text"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              placeholder="Enter board title"
              required
              autoFocus
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Description (Optional)
            </label>
            <textarea
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              placeholder="Enter board description"
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400"
            />
          </div>

          {/* Privacy Setting */}
          <div>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={formData.isPrivate}
                onChange={(e) =>
                  setFormData({ ...formData, isPrivate: e.target.checked })
                }
                className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
              />
              <span className="ml-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                Private Board
              </span>
            </label>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Private boards are only visible to assigned members
            </p>
          </div>

          {/* Background Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
              Board Background
            </label>
            <div className="grid grid-cols-3 gap-3">
              {BOARD_BACKGROUNDS.map((bg, index) => (
                <button
                  key={bg}
                  type="button"
                  onClick={() => setFormData({ ...formData, logo: bg })}
                  className={`relative aspect-[4/3] rounded-lg overflow-hidden border-2 transition-all ${
                    formData.logo === bg
                      ? "border-blue-500 shadow-lg scale-105"
                      : "border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500"
                  }`}
                >
                  <div
                    className="w-full h-full bg-cover bg-center"
                    style={{ backgroundImage: `url(${bg})` }}
                  >
                    <div className="absolute inset-0 bg-black bg-opacity-20" />
                  </div>
                  {formData.logo === bg && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                        <svg
                          className="w-4 h-4 text-white"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      </div>
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              className="flex-1"
              disabled={createBoardMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1"
              disabled={!formData.title.trim() || createBoardMutation.isPending}
            >
              {createBoardMutation.isPending ? "Creating..." : "Create Board"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
