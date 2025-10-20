"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useUpdateBoard } from "@/hooks/use-board";
import type { BoardSummary, UpdateBoardRequest } from "@/types/api";

const BOARD_BACKGROUNDS = [
  "/board-images/board-bg-1.jpg",
  "/board-images/board-bg-2.jpg",
  "/board-images/board-bg-3.jpg",
  "/board-images/board-bg-4.jpg",
  "/board-images/board-bg-5.jpg",
  "/board-images/board-bg-6.jpg",
];

interface EditBoardModalProps {
  isOpen: boolean;
  onClose: () => void;
  board: BoardSummary;
}

export function EditBoardModal({
  isOpen,
  onClose,
  board,
}: EditBoardModalProps) {
  const [formData, setFormData] = useState<UpdateBoardRequest>({
    id: "",
    title: "",
    description: "",
    logo: "",
    isPrivate: false,
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const updateBoard = useUpdateBoard();

  useEffect(() => {
    if (isOpen && board) {
      setFormData({
        id: board.id,
        title: board.title || "",
        description: board.description || "",
        logo: board.logo || BOARD_BACKGROUNDS[0],
        isPrivate: board.isPrivate || false,
      });
      setErrors({});
    }
  }, [isOpen, board]);

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.title?.trim()) {
      newErrors.title = "Board title is required";
    } else if (formData.title.trim().length < 2) {
      newErrors.title = "Board title must be at least 2 characters";
    } else if (formData.title.trim().length > 100) {
      newErrors.title = "Board title must be less than 100 characters";
    }

    if (formData.description && formData.description.length > 500) {
      newErrors.description = "Description must be less than 500 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      await updateBoard.mutateAsync({
        boardId: board.id,
        data: {
          id: board.id,
          title: formData.title?.trim(),
          description: formData.description?.trim() || undefined,
          logo: formData.logo?.trim() || undefined,
          isPrivate: formData.isPrivate,
        },
      });
      onClose();
    } catch (error) {
      console.error("Failed to update board:", error);
    }
  };

  const handleInputChange = (
    field: keyof UpdateBoardRequest,
    value: string
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: "",
      }));
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black bg-opacity-50"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Edit Board
          </h2>
          <button
            onClick={onClose}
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
        <form onSubmit={handleSubmit}>
          <div className="p-6 space-y-4">
            {/* Title */}
            <div>
              <label
                htmlFor="title"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
              >
                Title *
              </label>
              <Input
                id="title"
                type="text"
                value={formData.title || ""}
                onChange={(e) => handleInputChange("title", e.target.value)}
                placeholder="Enter board title"
                className={errors.title ? "border-red-500" : ""}
              />
              {errors.title && (
                <p className="text-red-500 text-sm mt-1">{errors.title}</p>
              )}
            </div>

            {/* Description */}
            <div>
              <label
                htmlFor="description"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
              >
                Description
              </label>
              <textarea
                id="description"
                value={formData.description || ""}
                onChange={(e) =>
                  handleInputChange("description", e.target.value)
                }
                placeholder="Enter board description (optional)"
                rows={3}
                className={`w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white ${
                  errors.description ? "border-red-500" : ""
                }`}
              />
              {errors.description && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.description}
                </p>
              )}
            </div>

            {/* Privacy Setting */}
            <div>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.isPrivate || false}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      isPrivate: e.target.checked,
                    }))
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
                    onClick={() => handleInputChange("logo", bg)}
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
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-3 p-6 border-t border-gray-200 dark:border-gray-700">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={updateBoard.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={updateBoard.isPending}>
              {updateBoard.isPending ? "Updating..." : "Update Board"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
