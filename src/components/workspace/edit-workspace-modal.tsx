"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useUpdateWorkspace } from "@/hooks/use-workspace";
import type { UpdateWorkspaceRequest } from "@/types/api";
import type { WorkspaceDetail } from "@/types/api";

const WORKSPACE_LOGOS = [
  "/workspace-images/workspace-bg-1.jpg",
  "/workspace-images/workspace-bg-2.jpg",
  "/workspace-images/workspace-bg-3.jpg",
  "/workspace-images/workspace-bg-4.jpg",
  "/workspace-images/workspace-bg-5.jpg",
  "/workspace-images/workspace-bg-6.jpg",
];

interface EditWorkspaceModalProps {
  isOpen: boolean;
  onClose: () => void;
  workspace: WorkspaceDetail;
}

export function EditWorkspaceModal({
  isOpen,
  onClose,
  workspace,
}: EditWorkspaceModalProps) {
  const [selectedLogo, setSelectedLogo] = useState(
    workspace.logo || WORKSPACE_LOGOS[0]
  );
  const updateWorkspaceMutation = useUpdateWorkspace();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<UpdateWorkspaceRequest>({
    defaultValues: {
      id: workspace.id,
      name: workspace.name,
      description: workspace.description || "",
      logo: workspace.logo || WORKSPACE_LOGOS[0],
    },
  });

  useEffect(() => {
    if (isOpen) {
      reset({
        id: workspace.id,
        name: workspace.name,
        description: workspace.description || "",
        logo: workspace.logo || WORKSPACE_LOGOS[0],
      });
      setSelectedLogo(workspace.logo || WORKSPACE_LOGOS[0]);
    }
  }, [isOpen, workspace, reset]);

  const onSubmit = async (data: UpdateWorkspaceRequest) => {
    try {
      const updateData = {
        ...data,
        logo: selectedLogo,
      };

      await updateWorkspaceMutation.mutateAsync({
        workspaceId: workspace.id,
        data: updateData,
      });

      onClose();
    } catch (error) {
      console.error("Failed to update workspace:", error);
    }
  };

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      onClick={handleOverlayClick}
    >
      {/* Backdrop */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Modal */}
      <div className="relative bg-white rounded-lg shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">
              Edit Workspace
            </h2>
            <button
              onClick={onClose}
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

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
          {/* Workspace Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Workspace Name *
            </label>
            <Input
              {...register("name", {
                required: "Workspace name is required",
                minLength: {
                  value: 2,
                  message: "Workspace name must be at least 2 characters",
                },
                maxLength: {
                  value: 50,
                  message: "Workspace name must be less than 50 characters",
                },
              })}
              placeholder="Enter workspace name"
              className={errors.name ? "border-red-300" : ""}
            />
            {errors.name && (
              <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              {...register("description", {
                maxLength: {
                  value: 200,
                  message: "Description must be less than 200 characters",
                },
              })}
              placeholder="Enter workspace description (optional)"
              rows={3}
              className={`w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                errors.description ? "border-red-300" : ""
              }`}
            />
            {errors.description && (
              <p className="mt-1 text-sm text-red-600">
                {errors.description.message}
              </p>
            )}
          </div>

          {/* Logo Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Choose Background
            </label>
            <div className="grid grid-cols-3 gap-3">
              {WORKSPACE_LOGOS.map((logo) => (
                <button
                  key={logo}
                  type="button"
                  onClick={() => setSelectedLogo(logo)}
                  className={`relative aspect-video rounded-lg overflow-hidden border-2 transition-all ${
                    selectedLogo === logo
                      ? "border-blue-500 ring-2 ring-blue-200"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <img
                    src={logo}
                    alt="Workspace background"
                    className="w-full h-full object-cover"
                  />
                  {selectedLogo === logo && (
                    <div className="absolute inset-0 bg-blue-500 bg-opacity-20 flex items-center justify-center">
                      <svg
                        className="w-6 h-6 text-blue-600"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" />
                      </svg>
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Error Message */}
          {updateWorkspaceMutation.error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-sm text-red-600">
                {updateWorkspaceMutation.error?.response?.data?.message ||
                  updateWorkspaceMutation.error?.message ||
                  "Failed to update workspace"}
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end space-x-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {isSubmitting ? "Updating..." : "Update Workspace"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
