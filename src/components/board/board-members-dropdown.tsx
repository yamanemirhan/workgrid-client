"use client";

import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { Users, UserPlus, X, Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import {
  useAssignUserToBoard,
  useUnassignUserFromBoard,
} from "@/hooks/use-board";
import { useGetWorkspace, useGetWorkspaceMembers } from "@/hooks/use-workspace";
import { canManageBoardMembers } from "@/lib/utils";
import { MemberAvatar } from "./member-avatar";
import type { BoardSummary } from "@/types/api";

interface BoardMembersDropdownProps {
  board: BoardSummary;
  workspaceId: string;
}

export function BoardMembersDropdown({
  board,
  workspaceId,
}: BoardMembersDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [processingUserId, setProcessingUserId] = useState<string | null>(null);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 });
  const dropdownRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const { user } = useAuth();

  const assignMutation = useAssignUserToBoard(board.id);
  const unassignMutation = useUnassignUserFromBoard(board.id);
  const { data: workspaceMembersResponse } =
    useGetWorkspaceMembers(workspaceId);
  const { data: workspaceResponse } = useGetWorkspace(workspaceId);

  const boardMemberIds = new Set(
    board.boardMembers?.map((m) => m.userId) || []
  );
  const workspaceMembers = workspaceMembersResponse?.data || [];

  // Check if user can manage board members
  const workspace = workspaceResponse?.data;
  const canManageMembers = canManageBoardMembers(
    user,
    workspace || null,
    workspaceMembers
  );

  // Update dropdown position when opened
  useEffect(() => {
    if (isOpen && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setDropdownPosition({
        top: rect.bottom + 8,
        left: rect.right - 320,
      });
    }
  }, [isOpen]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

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

  return (
    <div className="relative">
      {/* Button to toggle dropdown */}
      <button
        ref={buttonRef}
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-white bg-white bg-opacity-20 border border-white border-opacity-30 rounded-lg hover:bg-opacity-30 transition-all duration-200 shadow-sm hover:shadow-md"
        title={canManageMembers ? "Manage board members" : "View board members"}
      >
        <Users className="w-4 h-4" />
        <span className="hidden sm:inline">
          {canManageMembers ? "Manage" : "Members"}
        </span>
        {board.boardMembers && board.boardMembers.length > 0 && (
          <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1 text-xs font-bold text-white bg-white bg-opacity-30 rounded-full">
            {board.boardMembers.length}
          </span>
        )}
      </button>

      {/* Dropdown - Using Portal */}
      {isOpen &&
        createPortal(
          <div
            ref={dropdownRef}
            className="fixed w-80 bg-white border border-gray-200 rounded-lg shadow-xl z-[9999]"
            style={{
              top: `${dropdownPosition.top}px`,
              left: `${dropdownPosition.left}px`,
            }}
          >
            {/* Header */}
            <div className="p-4 border-b">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    Board Members
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    {canManageMembers
                      ? "Manage team members for this board"
                      : "View team members assigned to this board"}
                  </p>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Current Members */}
            {board.boardMembers && board.boardMembers.length > 0 && (
              <div className="p-4 border-b bg-gray-50">
                <h4 className="text-xs font-semibold text-gray-500 uppercase mb-3">
                  Assigned ({board.boardMembers.length})
                </h4>
                <div className="space-y-2">
                  {board.boardMembers.map((member) => {
                    const isProcessing = processingUserId === member.userId;

                    return (
                      <div
                        key={member.id}
                        className="flex items-center justify-between p-2 bg-white rounded-lg"
                      >
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <MemberAvatar
                            userName={member.userName}
                            userEmail={member.userEmail}
                            userAvatar={member.userAvatar || undefined}
                            size="sm"
                            showTooltip={false}
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 truncate">
                              {member.userName}
                            </p>
                            <p className="text-xs text-gray-500 truncate">
                              {member.userEmail}
                            </p>
                          </div>
                        </div>
                        {canManageMembers && (
                          <button
                            onClick={() => handleUnassign(member.userId)}
                            disabled={isProcessing}
                            className="ml-2 p-1 text-gray-400 hover:text-red-500 transition-colors disabled:opacity-50"
                            title="Remove member"
                          >
                            {isProcessing ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <X className="w-4 h-4" />
                            )}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Available Members to Add - Only show if user can manage */}
            {canManageMembers && (
              <div className="p-4 max-h-64 overflow-y-auto border-t">
                <h4 className="text-xs font-semibold text-gray-500 uppercase mb-3">
                  Add Members
                </h4>
                {workspaceMembers.length === 0 ? (
                  <p className="text-sm text-gray-500 text-center py-4">
                    No members available to assign
                  </p>
                ) : (
                  <div className="space-y-2">
                    {workspaceMembers
                      .filter((member) => !boardMemberIds.has(member.userId))
                      .map((member) => {
                        const isProcessing = processingUserId === member.userId;

                        return (
                          <button
                            key={member.id}
                            onClick={() => handleAssign(member.userId)}
                            disabled={isProcessing}
                            className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <MemberAvatar
                              userName={member.userName}
                              userEmail={member.userEmail}
                              userAvatar={member.userAvatar || undefined}
                              size="sm"
                              showTooltip={false}
                            />
                            <div className="flex-1 min-w-0 text-left">
                              <p className="text-sm font-medium text-gray-900 truncate">
                                {member.userName}
                              </p>
                              <p className="text-xs text-gray-500 truncate">
                                {member.userEmail}
                              </p>
                            </div>
                            {isProcessing ? (
                              <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
                            ) : (
                              <UserPlus className="w-4 h-4 text-gray-400" />
                            )}
                          </button>
                        );
                      })}
                  </div>
                )}
              </div>
            )}

            {/* No Management Permission Message */}
            {!canManageMembers && (
              <div className="p-4 bg-gray-50 border-t">
                <div className="text-center text-sm text-gray-500">
                  <Users className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <p className="font-medium mb-1">View Only</p>
                  <p className="text-xs">
                    You can view board members but cannot manage them.
                  </p>
                </div>
              </div>
            )}
          </div>,
          document.body
        )}
    </div>
  );
}
