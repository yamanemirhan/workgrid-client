"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { useLeaveWorkspace } from "@/hooks/use-workspace";
import type { WorkspaceDetail } from "@/types/api";

interface LeaveWorkspaceModalProps {
  isOpen: boolean;
  onClose: () => void;
  workspace: WorkspaceDetail;
  onLeft: () => void;
}

export function LeaveWorkspaceModal({
  isOpen,
  onClose,
  workspace,
  onLeft,
}: LeaveWorkspaceModalProps) {
  const [isLeaving, setIsLeaving] = useState(false);
  const leaveWorkspaceMutation = useLeaveWorkspace();

  const handleLeave = async () => {
    try {
      setIsLeaving(true);
      await leaveWorkspaceMutation.mutateAsync(workspace.id);
      toast.success("Successfully left the workspace");
      onLeft();
      onClose();
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to leave workspace";
      toast.error(errorMessage);
    } finally {
      setIsLeaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        <div className="p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Leave Workspace
          </h2>

          <div className="mb-6">
            <p className="text-gray-600 mb-4">
              Are you sure you want to leave{" "}
              <span className="font-semibold">{workspace.name}</span>?
            </p>

            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg
                    className="h-5 w-5 text-red-400"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-red-800">Warning</h3>
                  <div className="mt-2 text-sm text-red-700">
                    <ul className="list-disc list-inside space-y-1">
                      <li>
                        You will lose access to all boards in this workspace
                      </li>
                      <li>You will no longer receive notifications</li>
                      <li>You will need to be re-invited to join again</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex space-x-3">
            <Button
              onClick={onClose}
              variant="outline"
              className="flex-1"
              disabled={isLeaving}
            >
              Cancel
            </Button>
            <Button
              onClick={handleLeave}
              className="flex-1 bg-red-600 hover:bg-red-700 text-white"
              disabled={isLeaving}
            >
              {isLeaving ? (
                <span className="flex items-center">
                  <svg
                    className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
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
                  Leaving...
                </span>
              ) : (
                "Leave Workspace"
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
