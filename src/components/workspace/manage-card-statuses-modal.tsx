"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  Plus,
  Edit3,
  Trash2,
  GripVertical,
  X,
  Save,
  AlertTriangle,
  Palette,
} from "lucide-react";
import {
  useAvailableCardStatuses,
  useCreateCardStatus,
  useUpdateCardStatus,
  useDeleteCardStatus,
} from "@/hooks/use-card-status";
import { CardStatusDto } from "@/types/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface CardStatusManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  workspaceId: string;
}

interface StatusFormData {
  name: string;
  description: string;
  color: string;
}

const DEFAULT_COLORS = [
  "#6B7280", // Gray
  "#EF4444", // Red
  "#F97316", // Orange
  "#EAB308", // Yellow
  "#22C55E", // Green
  "#3B82F6", // Blue
  "#8B5CF6", // Purple
  "#EC4899", // Pink
  "#06B6D4", // Cyan
  "#84CC16", // Lime
];

export function CardStatusManagementModal({
  isOpen,
  onClose,
  workspaceId,
}: CardStatusManagementModalProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState<StatusFormData>({
    name: "",
    description: "",
    color: "#6B7280",
  });
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const { statuses, defaultStatuses, customStatuses, isLoading } =
    useAvailableCardStatuses(workspaceId);
  const createMutation = useCreateCardStatus();
  const updateMutation = useUpdateCardStatus();
  const deleteMutation = useDeleteCardStatus();

  // Reset form when modal closes
  useEffect(() => {
    if (!isOpen) {
      setEditingId(null);
      setShowCreateForm(false);
      setFormData({ name: "", description: "", color: "#6B7280" });
      setDeleteConfirmId(null);
    }
  }, [isOpen]);

  const handleCreateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    try {
      await createMutation.mutateAsync({
        name: formData.name.trim(),
        description: formData.description.trim() || undefined,
        color: formData.color,
        workspaceId,
      });

      setShowCreateForm(false);
      setFormData({ name: "", description: "", color: "#6B7280" });
    } catch (error) {
      // Error handled by mutation
    }
  };

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId || !formData.name.trim()) return;

    try {
      await updateMutation.mutateAsync({
        id: editingId,
        name: formData.name.trim(),
        description: formData.description.trim() || undefined,
        color: formData.color,
      });

      setEditingId(null);
      setFormData({ name: "", description: "", color: "#6B7280" });
    } catch (error) {
      // Error handled by mutation
    }
  };

  const handleEditClick = (status: CardStatusDto) => {
    setEditingId(status.id);
    setFormData({
      name: status.name,
      description: status.description || "",
      color: status.color,
    });
    setShowCreateForm(false);
  };

  const handleDeleteClick = async (statusId: string) => {
    try {
      await deleteMutation.mutateAsync(statusId);
      setDeleteConfirmId(null);
    } catch (error) {
      // Error handled by mutation
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setShowCreateForm(false);
    setFormData({ name: "", description: "", color: "#6B7280" });
  };

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black bg-opacity-50"
        onClick={onClose}
      />
      <div className="relative bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
            Manage Card Statuses
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          {isLoading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Default Statuses */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-3">
                  Default Statuses
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  These are system-wide default statuses that cannot be deleted
                  or modified.
                </p>
                <div className="space-y-2">
                  {defaultStatuses.map((status) => (
                    <div
                      key={status.id}
                      className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="w-4 h-4 rounded-full"
                          style={{ backgroundColor: status.color }}
                        />
                        <div>
                          <div className="font-medium text-sm text-gray-900 dark:text-gray-100">
                            {status.name}
                          </div>
                          {status.description && (
                            <div className="text-xs text-gray-500 dark:text-gray-400">
                              {status.description}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="text-xs text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-gray-600 px-2 py-1 rounded">
                        {status.cardCount} cards
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Custom Statuses */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">
                    Custom Statuses
                  </h3>
                  <Button
                    onClick={() => setShowCreateForm(true)}
                    size="sm"
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Status
                  </Button>
                </div>

                {/* Create Form */}
                {showCreateForm && (
                  <form
                    onSubmit={handleCreateStatus}
                    className="mb-4 p-4 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-700/50"
                  >
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Name *
                        </label>
                        <Input
                          value={formData.name}
                          onChange={(e) =>
                            setFormData({ ...formData, name: e.target.value })
                          }
                          placeholder="Status name"
                          className="w-full"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Description
                        </label>
                        <Input
                          value={formData.description}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              description: e.target.value,
                            })
                          }
                          placeholder="Optional description"
                          className="w-full"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Color
                        </label>
                        <div className="flex items-center gap-3 mb-2">
                          <div
                            className="w-8 h-8 rounded-full border-2 border-gray-200"
                            style={{ backgroundColor: formData.color }}
                          />
                          <Input
                            type="color"
                            value={formData.color}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                color: e.target.value,
                              })
                            }
                            className="w-20 h-8 p-0 border-0"
                          />
                          <Input
                            value={formData.color}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                color: e.target.value,
                              })
                            }
                            placeholder="#6B7280"
                            className="flex-1"
                          />
                        </div>
                        <div className="flex gap-1 flex-wrap">
                          {DEFAULT_COLORS.map((color) => (
                            <button
                              key={color}
                              type="button"
                              onClick={() =>
                                setFormData({ ...formData, color })
                              }
                              className="w-6 h-6 rounded border-2 border-gray-200 hover:border-gray-400"
                              style={{ backgroundColor: color }}
                            />
                          ))}
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <Button
                          type="submit"
                          disabled={
                            !formData.name.trim() || createMutation.isPending
                          }
                          className="bg-blue-600 hover:bg-blue-700"
                        >
                          <Save className="w-4 h-4 mr-2" />
                          Create Status
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setShowCreateForm(false)}
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  </form>
                )}

                {/* Custom Status List */}
                <div className="space-y-2">
                  {customStatuses.length === 0 ? (
                    <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                      <Palette className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
                      <p>No custom statuses yet.</p>
                      <p className="text-sm">
                        Create your first custom status above.
                      </p>
                    </div>
                  ) : (
                    customStatuses.map((status) => (
                      <div
                        key={status.id}
                        className="border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-700/50"
                      >
                        {editingId === status.id ? (
                          <form onSubmit={handleUpdateStatus} className="p-4">
                            <div className="space-y-4">
                              <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                  Name *
                                </label>
                                <Input
                                  value={formData.name}
                                  onChange={(e) =>
                                    setFormData({
                                      ...formData,
                                      name: e.target.value,
                                    })
                                  }
                                  className="w-full"
                                  required
                                />
                              </div>

                              <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                  Description
                                </label>
                                <Input
                                  value={formData.description}
                                  onChange={(e) =>
                                    setFormData({
                                      ...formData,
                                      description: e.target.value,
                                    })
                                  }
                                  className="w-full"
                                />
                              </div>

                              <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                  Color
                                </label>
                                <div className="flex items-center gap-3 mb-2">
                                  <div
                                    className="w-8 h-8 rounded-full border-2 border-gray-200"
                                    style={{ backgroundColor: formData.color }}
                                  />
                                  <Input
                                    type="color"
                                    value={formData.color}
                                    onChange={(e) =>
                                      setFormData({
                                        ...formData,
                                        color: e.target.value,
                                      })
                                    }
                                    className="w-20 h-8 p-0 border-0"
                                  />
                                  <Input
                                    value={formData.color}
                                    onChange={(e) =>
                                      setFormData({
                                        ...formData,
                                        color: e.target.value,
                                      })
                                    }
                                    className="flex-1"
                                  />
                                </div>
                                <div className="flex gap-1 flex-wrap">
                                  {DEFAULT_COLORS.map((color) => (
                                    <button
                                      key={color}
                                      type="button"
                                      onClick={() =>
                                        setFormData({ ...formData, color })
                                      }
                                      className="w-6 h-6 rounded border-2 border-gray-200 hover:border-gray-400"
                                      style={{ backgroundColor: color }}
                                    />
                                  ))}
                                </div>
                              </div>

                              <div className="flex gap-2">
                                <Button
                                  type="submit"
                                  disabled={
                                    !formData.name.trim() ||
                                    updateMutation.isPending
                                  }
                                  className="bg-blue-600 hover:bg-blue-700"
                                >
                                  <Save className="w-4 h-4 mr-2" />
                                  Save Changes
                                </Button>
                                <Button
                                  type="button"
                                  variant="outline"
                                  onClick={cancelEdit}
                                >
                                  Cancel
                                </Button>
                              </div>
                            </div>
                          </form>
                        ) : (
                          <div className="flex items-center justify-between p-4">
                            <div className="flex items-center gap-3">
                              <GripVertical className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                              <div
                                className="w-4 h-4 rounded-full"
                                style={{ backgroundColor: status.color }}
                              />
                              <div>
                                <div className="font-medium text-sm text-gray-900 dark:text-gray-100">
                                  {status.name}
                                </div>
                                {status.description && (
                                  <div className="text-xs text-gray-500 dark:text-gray-400">
                                    {status.description}
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-2">
                              <div className="text-xs text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-gray-600 px-2 py-1 rounded">
                                {status.cardCount} cards
                              </div>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleEditClick(status)}
                              >
                                <Edit3 className="w-3 h-3" />
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setDeleteConfirmId(status.id)}
                                className="text-red-600 hover:text-red-700 hover:border-red-300"
                              >
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="absolute inset-0 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black bg-opacity-50" />
          <div className="relative bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md">
            <div className="flex items-center gap-3 mb-4">
              <AlertTriangle className="w-6 h-6 text-red-500 dark:text-red-400" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                Delete Status
              </h3>
            </div>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Are you sure you want to delete this status? This action cannot be
              undone. All cards with this status will need to be reassigned.
            </p>
            <div className="flex gap-3 justify-end">
              <Button
                variant="outline"
                onClick={() => setDeleteConfirmId(null)}
              >
                Cancel
              </Button>
              <Button
                onClick={() => handleDeleteClick(deleteConfirmId)}
                disabled={deleteMutation.isPending}
                className="bg-red-600 hover:bg-red-700"
              >
                Delete Status
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>,
    document.body
  );
}
