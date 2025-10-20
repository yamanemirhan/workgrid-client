"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { useCreateWorkspace } from "@/hooks/use-workspace";
import type { CreateWorkspaceRequest } from "@/types/api";

const WORKSPACE_LOGOS = [
  "/workspace-images/workspace-bg-1.jpg",
  "/workspace-images/workspace-bg-2.jpg",
  "/workspace-images/workspace-bg-3.jpg",
  "/workspace-images/workspace-bg-4.jpg",
  "/workspace-images/workspace-bg-5.jpg",
  "/workspace-images/workspace-bg-6.jpg",
];

interface CreateWorkspaceFormProps {
  onSuccess?: (workspaceId: string) => void;
  onCancel?: () => void;
}

export function CreateWorkspaceForm({
  onSuccess,
  onCancel,
}: CreateWorkspaceFormProps) {
  const [formData, setFormData] = useState<CreateWorkspaceRequest>({
    name: "",
    description: "",
    logo: WORKSPACE_LOGOS[0],
  });
  const [errors, setErrors] = useState<Partial<CreateWorkspaceRequest>>({});
  const router = useRouter();
  const createWorkspace = useCreateWorkspace();

  const validateForm = (): boolean => {
    const newErrors: Partial<CreateWorkspaceRequest> = {};

    if (!formData.name.trim()) {
      newErrors.name = "Workspace name is required";
    } else if (formData.name.length < 2) {
      newErrors.name = "Workspace name must be at least 2 characters";
    } else if (formData.name.length > 50) {
      newErrors.name = "Workspace name must be less than 50 characters";
    }

    if (formData.description && formData.description.length > 200) {
      newErrors.description = "Description must be less than 200 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (
    field: keyof CreateWorkspaceRequest,
    value: string
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleLogoSelect = (logoPath: string) => {
    setFormData((prev) => ({ ...prev, logo: logoPath }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      const result = await createWorkspace.mutateAsync(formData);

      if (result.success && result.data) {
        toast.success(result.message || "Workspace created successfully!");

        if (onSuccess) {
          onSuccess(result.data.id);
        } else {
          router.push(`/workspace/${result.data.id}`);
        }
      } else {
        toast.error(result.message || "Failed to create workspace");
        setErrors({ name: result.message || "Failed to create workspace" });
      }
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to create workspace";

      toast.error(errorMessage);
      setErrors({ name: errorMessage });
    }
  };

  return (
    <Card className="p-6 max-w-md mx-auto">
      <div className="space-y-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Create New Workspace
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Set up a new workspace for your team
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              Workspace Name *
            </label>
            <Input
              id="name"
              type="text"
              value={formData.name}
              onChange={(e) => handleInputChange("name", e.target.value)}
              placeholder="Enter workspace name"
              className={
                errors.name ? "border-red-500 focus:border-red-500" : ""
              }
            />
            {errors.name && (
              <p className="text-red-500 text-sm mt-1">{errors.name}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="description"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              Description
            </label>
            <textarea
              id="description"
              value={formData.description || ""}
              onChange={(e) => handleInputChange("description", e.target.value)}
              placeholder="Brief description of your workspace"
              rows={3}
              className={`w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm 
                         focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 
                         dark:bg-gray-700 dark:text-white ${
                           errors.description
                             ? "border-red-500 focus:border-red-500"
                             : ""
                         }`}
            />
            {errors.description && (
              <p className="text-red-500 text-sm mt-1">{errors.description}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
              Choose Workspace Logo
            </label>
            <div className="grid grid-cols-3 gap-3">
              {WORKSPACE_LOGOS.map((logoPath, index) => (
                <button
                  key={logoPath}
                  type="button"
                  onClick={() => handleLogoSelect(logoPath)}
                  className={`relative aspect-video rounded-lg overflow-hidden border-2 transition-all hover:scale-105 ${
                    formData.logo === logoPath
                      ? "border-blue-500 ring-2 ring-blue-200 dark:ring-blue-800"
                      : "border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500"
                  }`}
                >
                  <img
                    src={logoPath}
                    alt={`Workspace logo option ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                  {formData.logo === logoPath && (
                    <div className="absolute inset-0 bg-blue-500 bg-opacity-20 flex items-center justify-center">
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

          <div className="flex gap-3 pt-4">
            <Button
              type="submit"
              disabled={createWorkspace.isPending}
              className="flex-1"
            >
              {createWorkspace.isPending ? "Creating..." : "Create Workspace"}
            </Button>
            {onCancel && (
              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                disabled={createWorkspace.isPending}
              >
                Cancel
              </Button>
            )}
          </div>
        </form>
      </div>
    </Card>
  );
}
