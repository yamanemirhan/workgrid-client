"use client";

import React, { useState } from "react";
import { ChevronDown, Check } from "lucide-react";
import { CardStatusDto } from "@/types/api";
import { useAvailableCardStatuses } from "@/hooks/use-card-status";
import { useUpdateCardStatus as useUpdateCard } from "@/hooks/use-card";

interface CardStatusDropdownProps {
  boardId: string;
  currentStatusId?: string | null;
  cardId?: string;
  onStatusSelect?: (statusId: string) => void;
  className?: string;
  disabled?: boolean;
}

export function CardStatusDropdown({
  boardId,
  currentStatusId,
  cardId,
  onStatusSelect,
  className = "",
  disabled = false,
}: CardStatusDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);

  const { statuses, isLoading } = useAvailableCardStatuses(boardId);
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
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute top-full left-0 mt-1 w-80 bg-white border border-gray-200 rounded-lg shadow-lg z-20">
            <div className="p-2">
              {/* Status List - Read Only */}
              <div className="space-y-1 max-h-60 overflow-y-auto">
                {statuses.length === 0 ? (
                  <div className="text-center text-gray-500 text-sm py-4">
                    No statuses available. Create lists to add statuses.
                  </div>
                ) : (
                  statuses.map((status) => (
                    <button
                      key={status.id}
                      onClick={() => handleStatusSelect(status.id)}
                      className="flex items-center justify-between w-full p-2 rounded-md hover:bg-gray-50 group"
                    >
                      <div className="flex items-center gap-3 flex-1">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: status.color }}
                        />
                        <div className="text-left">
                          <div className="font-medium text-sm">
                            {status.name}
                          </div>
                          {status.description && (
                            <div className="text-xs text-gray-500">
                              {status.description}
                            </div>
                          )}
                        </div>
                      </div>
                      {currentStatusId === status.id && (
                        <Check className="w-4 h-4 text-blue-600" />
                      )}
                    </button>
                  ))
                )}
              </div>

              {/* Info message about status management */}
              <div className="border-t pt-2 mt-2">
                <p className="text-xs text-gray-500 px-2 py-1">
                  💡 Tip: Create a new list to add a status
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
