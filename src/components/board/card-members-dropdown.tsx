"use client";

import { useState, useRef, useEffect } from "react";
import { Users, UserPlus, X, Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { useAssignUserToCard, useUnassignUserFromCard } from "@/hooks/use-card";
import { canAssignCardMembers } from "@/lib/utils";
import { MemberAvatar } from "./member-avatar";
import type { Card, Member } from "@/types/api";

interface CardMembersDropdownProps {
  card: Card;
  availableMembers: Member[];
  workspace?: { ownerId: string } | null;
  workspaceMembers?: Member[];
}

export function CardMembersDropdown({
  card,
  availableMembers,
  workspace = null,
  workspaceMembers = [],
}: CardMembersDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [processingUserId, setProcessingUserId] = useState<string | null>(null);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 });
  const dropdownRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const { user } = useAuth();

  const assignMutation = useAssignUserToCard(card.id);
  const unassignMutation = useUnassignUserFromCard(card.id);

  const canManageMembers = canAssignCardMembers(
    user,
    workspace,
    workspaceMembers
  );

  const cardMemberIds = new Set(card.cardMembers?.map((m) => m.userId) || []);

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
        className="w-full flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 border border-blue-600 hover:border-blue-700 rounded-lg transition-all duration-200 shadow-sm hover:shadow-md"
      >
        <Users className="w-4 h-4" />
        <span>{canManageMembers ? "Manage Members" : "View Members"}</span>
        {card.cardMembers && card.cardMembers.length > 0 && (
          <span className="inline-flex items-center justify-center w-5 h-5 text-xs font-bold text-blue-600 bg-white rounded-full">
            {card.cardMembers.length}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div
          ref={dropdownRef}
          className="absolute top-full left-0 w-80 mt-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg shadow-xl z-50"
        >
          {/* Header */}
          <div className="p-4 border-b border-gray-200 dark:border-gray-600">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                Card Members
              </h3>
              <button
                onClick={() => setIsOpen(false)}
                className="text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Current Members */}
          {card.cardMembers && card.cardMembers.length > 0 && (
            <div className="p-4 border-b border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50">
              <h4 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase mb-3">
                Assigned ({card.cardMembers.length})
              </h4>
              <div className="space-y-2">
                {card.cardMembers.map((member) => {
                  const isProcessing = processingUserId === member.userId;

                  return (
                    <div
                      key={member.id}
                      className="flex items-center justify-between p-2 bg-white dark:bg-gray-800 rounded-lg"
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
                          <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                            {member.userName}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                            {member.userEmail}
                          </p>
                        </div>
                      </div>
                      {canManageMembers && (
                        <button
                          onClick={() => handleUnassign(member.userId)}
                          disabled={isProcessing}
                          className="ml-2 p-1 text-gray-400 hover:text-red-500 dark:text-gray-500 dark:hover:text-red-400 transition-colors disabled:opacity-50"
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

          {/* Available Members to Add */}
          {canManageMembers && (
            <div className="p-4 max-h-64 overflow-y-auto">
              <h4 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase mb-3">
                Add Members
              </h4>
              {availableMembers.length === 0 ? (
                <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
                  No members available to assign
                </p>
              ) : (
                <div className="space-y-2">
                  {availableMembers
                    .filter((member) => !cardMemberIds.has(member.userId))
                    .map((member) => {
                      const isProcessing = processingUserId === member.userId;

                      return (
                        <button
                          key={member.id}
                          onClick={() => handleAssign(member.userId)}
                          disabled={isProcessing}
                          className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <MemberAvatar
                            userName={member.userName}
                            userEmail={member.userEmail}
                            userAvatar={member.userAvatar || undefined}
                            size="sm"
                            showTooltip={false}
                          />
                          <div className="flex-1 min-w-0 text-left">
                            <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                              {member.userName}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                              {member.userEmail}
                            </p>
                          </div>
                          {isProcessing ? (
                            <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
                          ) : (
                            <UserPlus className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                          )}
                        </button>
                      );
                    })}
                </div>
              )}
            </div>
          )}

          {!canManageMembers && (
            <div className="p-4 text-center">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Only workspace admins can manage card members
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
