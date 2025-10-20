"use client";

import React, { useState } from "react";
import { ChevronDown, Plus, Edit, Trash2, Check } from "lucide-react";
import { CardStatusDto } from "@/types/api";
import {
  useAvailableCardStatuses,
  useCreateCardStatus,
  useUpdateCardStatus,
  useDeleteCardStatus,
} from "@/hooks/use-card-status";
import { useUpdateCardStatus as useUpdateCard } from "@/hooks/use-card";

interface CardStatusDropdownProps {
  workspaceId: string;
  currentStatusId?: string | null;
  cardId?: string;
  onStatusSelect?: (statusId: string) => void;
  className?: string;
  disabled?: boolean;
}

interface StatusFormData {
  name: string;
  description: string;
  color: string;
}

export function CardStatusDropdown({
  workspaceId,
  currentStatusId,
  cardId,
  onStatusSelect,
  className = "",
  disabled = false,
}: CardStatusDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingStatus, setEditingStatus] = useState<CardStatusDto | null>(
    null
  );
  const [formData, setFormData] = useState<StatusFormData>({
    name: "",
    description: "",
    color: "#6B7280",
  });

  const { statuses, isLoading } = useAvailableCardStatuses(workspaceId);
  const createStatusMutation = useCreateCardStatus();
  const updateStatusMutation = useUpdateCardStatus();
  const deleteStatusMutation = useDeleteCardStatus();
  const updateCardMutation = useUpdateCard();

  const currentStatus = statuses.find((s) => s.id === currentStatusId);

  const handleStatusSelect = (statusId: string) => {
    if (cardId) {
      updateCardMutation.mutate(
        { cardId, statusId },
        {
          onSuccess: () => {
            onStatusSelect?.(statusId);
          },
        }
      );
    } else {
      onStatusSelect?.(statusId);
    }
    setIsOpen(false);
  };

  const handleCreateStatus = (e: React.FormEvent) => {
    e.preventDefault();
    createStatusMutation.mutate(
      {
        name: formData.name,
        description: formData.description || undefined,
        color: formData.color,
        workspaceId,
      },
      {
        onSuccess: () => {
          setShowCreateForm(false);
          setFormData({ name: "", description: "", color: "#6B7280" });
        },
      }
    );
  };

  const handleUpdateStatus = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStatus) return;

    updateStatusMutation.mutate(
      {
        id: editingStatus.id,
        name: formData.name,
        description: formData.description || undefined,
        color: formData.color,
      },
      {
        onSuccess: () => {
          setEditingStatus(null);
          setFormData({ name: "", description: "", color: "#6B7280" });
        },
      }
    );
  };

  const handleEditStatus = (status: CardStatusDto) => {
    setEditingStatus(status);
    setFormData({
      name: status.name,
      description: status.description || "",
      color: status.color,
    });
    setShowCreateForm(false);
  };

  const handleDeleteStatus = (statusId: string) => {
    if (window.confirm("Are you sure you want to delete this status?")) {
      deleteStatusMutation.mutate(statusId);
    }
  };

  const resetForms = () => {
    setShowCreateForm(false);
    setEditingStatus(null);
    setFormData({ name: "", description: "", color: "#6B7280" });
  };

  if (isLoading) {
    return (
      <div
        className={`animate-pulse bg-gray-200 rounded-md h-8 w-32 ${className}`}
      />
    );
  }

  return (
    <div className={`relative ${className}`}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        disabled={disabled}
        className={`
          flex items-center gap-2 px-3 py-2 rounded-md border text-sm
          ${
            disabled
              ? "bg-gray-100 text-gray-400 cursor-not-allowed"
              : "bg-white text-gray-900 hover:bg-gray-50 border-gray-300"
          }
        `}
      >
        {currentStatus ? (
          <>
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: currentStatus.color }}
            />
            <span>{currentStatus.name}</span>
          </>
        ) : (
          <span className="text-gray-500">Select status</span>
        )}
        <ChevronDown className="w-4 h-4 text-gray-400" />
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => {
              setIsOpen(false);
              resetForms();
            }}
          />
          <div className="absolute top-full left-0 mt-1 w-80 bg-white border border-gray-200 rounded-lg shadow-lg z-20">
            <div className="p-2">
              {/* Status List */}
              {!showCreateForm && !editingStatus && (
                <>
                  <div className="space-y-1 max-h-60 overflow-y-auto">
                    {statuses.map((status) => (
                      <div
                        key={status.id}
                        className="flex items-center justify-between p-2 rounded-md hover:bg-gray-50 group"
                      >
                        <button
                          onClick={() => handleStatusSelect(status.id)}
                          className="flex items-center gap-3 flex-1 text-left"
                        >
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: status.color }}
                          />
                          <div>
                            <div className="font-medium text-sm">
                              {status.name}
                            </div>
                            {status.description && (
                              <div className="text-xs text-gray-500">
                                {status.description}
                              </div>
                            )}
                          </div>
                          {currentStatusId === status.id && (
                            <Check className="w-4 h-4 text-blue-600" />
                          )}
                        </button>

                        {!status.isDefault && (
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleEditStatus(status);
                              }}
                              className="p-1 text-gray-400 hover:text-blue-600"
                            >
                              <Edit className="w-3 h-3" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteStatus(status.id);
                              }}
                              className="p-1 text-gray-400 hover:text-red-600"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="border-t pt-2 mt-2">
                    <button
                      onClick={() => setShowCreateForm(true)}
                      className="flex items-center gap-2 w-full p-2 text-sm text-gray-600 hover:bg-gray-50 rounded-md"
                    >
                      <Plus className="w-4 h-4" />
                      Create new status
                    </button>
                  </div>
                </>
              )}

              {/* Create/Edit Form */}
              {(showCreateForm || editingStatus) && (
                <form
                  onSubmit={
                    editingStatus ? handleUpdateStatus : handleCreateStatus
                  }
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-medium text-sm">
                        {editingStatus ? "Edit Status" : "Create New Status"}
                      </h3>
                      <button
                        type="button"
                        onClick={resetForms}
                        className="text-gray-400 hover:text-gray-600"
                      >
                        ×
                      </button>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Name
                      </label>
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Status name"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Description (optional)
                      </label>
                      <textarea
                        value={formData.description}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            description: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                        placeholder="Brief description"
                        rows={2}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Color
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={formData.color}
                          onChange={(e) =>
                            setFormData({ ...formData, color: e.target.value })
                          }
                          className="w-10 h-8 rounded-md border border-gray-300"
                        />
                        <input
                          type="text"
                          value={formData.color}
                          onChange={(e) =>
                            setFormData({ ...formData, color: e.target.value })
                          }
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="#6B7280"
                        />
                      </div>
                    </div>

                    <div className="flex gap-2 pt-2">
                      <button
                        type="submit"
                        disabled={
                          !formData.name ||
                          createStatusMutation.isPending ||
                          updateStatusMutation.isPending
                        }
                        className="flex-1 bg-blue-600 text-white px-3 py-2 rounded-md text-sm hover:bg-blue-700 disabled:opacity-50"
                      >
                        {editingStatus ? "Update" : "Create"}
                      </button>
                      <button
                        type="button"
                        onClick={resetForms}
                        className="px-3 py-2 text-gray-600 hover:bg-gray-100 rounded-md text-sm"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
