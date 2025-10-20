"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { X, UserPlus, UserMinus, Loader2 } from "lucide-react";
import { useGetWorkspaceMembers } from "@/hooks/use-workspace";
import {
  useAssignUserToBoard,
  useUnassignUserFromBoard,
} from "@/hooks/use-board";
import { MemberAvatar } from "./member-avatar";
import { Button } from "../ui/button";
import type { BoardDetail, Member } from "@/types/api";

interface ManageBoardMembersModalProps {
  isOpen: boolean;
  onClose: () => void;
  board: BoardDetail;
  workspaceId: string;
}

export function ManageBoardMembersModal({
  isOpen,
  onClose,
  board,
  workspaceId,
}: ManageBoardMembersModalProps) {
  const [processingUserId, setProcessingUserId] = useState<string | null>(null);

  const { data: workspaceMembersResponse, isLoading: isLoadingMembers } =
    useGetWorkspaceMembers(workspaceId);
  const assignMutation = useAssignUserToBoard(board.id);
  const unassignMutation = useUnassignUserFromBoard(board.id);

  const workspaceMembers = workspaceMembersResponse?.data || [];
  const boardMemberIds = new Set(
    board.boardMembers?.map((m) => m.userId) || []
  );

  const handleAssign = async (userId: string) => {
    setProcessingUserId(userId);
    try {
      await assignMutation.mutateAsync(userId);
    } finally {
      setProcessingUserId(null);
    }
  };

  const handleUnassign = async (userId: string) => {
    setProcessingUserId(userId);
    try {
      await unassignMutation.mutateAsync(userId);
    } finally {
      setProcessingUserId(null);
    }
  };

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black bg-opacity-50"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-lg shadow-xl w-full max-w-2xl mx-4 max-h-[80vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              Manage Board Members
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Assign workspace members to this private board
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors p-1"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {isLoadingMembers ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
            </div>
          ) : workspaceMembers.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              No workspace members found
            </div>
          ) : (
            <div className="space-y-3">
              {workspaceMembers.map((member) => {
                const isAssigned = boardMemberIds.has(member.userId);
                const isProcessing = processingUserId === member.userId;
                const isOwner = member.role === 0; // Owner role

                return (
                  <div
                    key={member.id}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center gap-4 flex-1 min-w-0">
                      <MemberAvatar
                        userName={member.userName}
                        userEmail={member.userEmail}
                        userAvatar={member.userAvatar || undefined}
                        size="md"
                        showTooltip={false}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-gray-900 truncate">
                            {member.userName}
                          </p>
                          {isOwner && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-800">
                              Owner
                            </span>
                          )}
                          {member.role === 1 && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                              Admin
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 truncate">
                          {member.userEmail}
                        </p>
                      </div>
                    </div>

                    <div className="ml-4">
                      {isAssigned ? (
                        <Button
                          onClick={() => handleUnassign(member.userId)}
                          disabled={isProcessing || isOwner}
                          variant="outline"
                          className="flex items-center gap-2 min-w-[120px]"
                        >
                          {isProcessing ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin" />
                              <span>Removing...</span>
                            </>
                          ) : (
                            <>
                              <UserMinus className="w-4 h-4" />
                              <span>Remove</span>
                            </>
                          )}
                        </Button>
                      ) : (
                        <Button
                          onClick={() => handleAssign(member.userId)}
                          disabled={isProcessing}
                          className="flex items-center gap-2 min-w-[120px]"
                        >
                          {isProcessing ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin" />
                              <span>Adding...</span>
                            </>
                          ) : (
                            <>
                              <UserPlus className="w-4 h-4" />
                              <span>Add</span>
                            </>
                          )}
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t bg-gray-50">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-600">
              {board.boardMembers?.length || 0} member(s) assigned to this board
            </p>
            <Button onClick={onClose} variant="outline">
              Close
            </Button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
