import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Member, BoardDetail, Card } from "@/types/api";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const canEditBoard = (
  user: { id: string } | null,
  workspace: { ownerId: string } | null,
  workspaceMembers: Member[],
  board: BoardDetail | null
): boolean => {
  if (!user || !workspace || !board) return false;

  const currentUserMember = workspaceMembers.find(
    (member) => member.userId === user.id
  );

  const isWorkspaceOwner = workspace.ownerId === user.id;
  const isWorkspaceAdmin =
    currentUserMember?.isOwner ||
    currentUserMember?.isAdmin ||
    currentUserMember?.role === 2 || // Owner
    currentUserMember?.role === 1; // Admin

  const isBoardMember = board.boardMembers?.some(
    (member) => member.userId === user.id
  );

  if (isWorkspaceOwner || isWorkspaceAdmin) return true;

  return false;
};

export const canDeleteBoard = (
  user: { id: string } | null,
  workspace: { ownerId: string } | null,
  workspaceMembers: Member[]
): boolean => {
  if (!user || !workspace) return false;

  const currentUserMember = workspaceMembers.find(
    (member) => member.userId === user.id
  );

  const isWorkspaceOwner = workspace.ownerId === user.id;
  const isWorkspaceAdmin =
    currentUserMember?.isOwner ||
    currentUserMember?.isAdmin ||
    currentUserMember?.role === 2 || // Owner
    currentUserMember?.role === 1; // Admin

  return isWorkspaceOwner || isWorkspaceAdmin;
};

export const canManageBoardMembers = (
  user: { id: string } | null,
  workspace: { ownerId: string } | null,
  workspaceMembers: Member[]
): boolean => {
  if (!user || !workspace) return false;

  const currentUserMember = workspaceMembers.find(
    (member) => member.userId === user.id
  );

  const isWorkspaceOwner = workspace.ownerId === user.id;
  const isWorkspaceAdmin =
    currentUserMember?.isOwner ||
    currentUserMember?.isAdmin ||
    currentUserMember?.role === 2 || // Owner
    currentUserMember?.role === 1; // Admin

  return isWorkspaceOwner || isWorkspaceAdmin;
};

export const canEditCard = (
  user: { id: string } | null,
  workspace: { ownerId: string } | null,
  workspaceMembers: Member[],
  card: Card | null
): boolean => {
  if (!user || !workspace || !card) return false;

  const currentUserMember = workspaceMembers.find(
    (member) => member.userId === user.id
  );

  const isWorkspaceOwner = workspace.ownerId === user.id;
  const isWorkspaceAdmin =
    currentUserMember?.isOwner ||
    currentUserMember?.isAdmin ||
    currentUserMember?.role === 2 || // Owner
    currentUserMember?.role === 1; // Admin

  if (isWorkspaceOwner || isWorkspaceAdmin) return true;

  const isCardCreator = card.creator?.id === user.id;

  return isCardCreator;
};

export const canDeleteCard = (
  user: { id: string } | null,
  workspace: { ownerId: string } | null,
  workspaceMembers: Member[],
  card: Card | null
): boolean => {
  return canEditCard(user, workspace, workspaceMembers, card);
};

export const canAssignCardMembers = (
  user: { id: string } | null,
  workspace: { ownerId: string } | null,
  workspaceMembers: Member[]
): boolean => {
  if (!user || !workspace) return false;

  const currentUserMember = workspaceMembers.find(
    (member) => member.userId === user.id
  );

  const isWorkspaceOwner = workspace.ownerId === user.id;
  const isWorkspaceAdmin =
    currentUserMember?.isOwner ||
    currentUserMember?.isAdmin ||
    currentUserMember?.role === 2 || // Owner
    currentUserMember?.role === 1; // Admin

  return isWorkspaceOwner || isWorkspaceAdmin;
};

export const canEditList = (
  user: { id: string } | null,
  workspace: { ownerId: string } | null,
  workspaceMembers: Member[],
  list: { createdBy?: string } | null
): boolean => {
  if (!user || !workspace || !list) return false;

  const currentUserMember = workspaceMembers.find(
    (member) => member.userId === user.id
  );

  const isWorkspaceOwner = workspace.ownerId === user.id;
  const isWorkspaceAdmin =
    currentUserMember?.isOwner ||
    currentUserMember?.isAdmin ||
    currentUserMember?.role === 2 || // Owner
    currentUserMember?.role === 1; // Admin

  if (isWorkspaceOwner || isWorkspaceAdmin) return true;

  const isListCreator = list.createdBy === user.id;

  return isListCreator;
};

export const canDeleteList = (
  user: { id: string } | null,
  workspace: { ownerId: string } | null,
  workspaceMembers: Member[],
  list: { createdBy?: string } | null
): boolean => {
  return canEditList(user, workspace, workspaceMembers, list);
};

// Estimated Time Parsing Utilities
export const parseEstimatedTime = (
  timeString: string
): {
  value: number;
  unit: string;
  displayText: string;
  totalMinutes: number;
} => {
  if (!timeString)
    return { value: 0, unit: "", displayText: "", totalMinutes: 0 };

  const input = timeString.toLowerCase().trim();

  // Common patterns: 2h, 30min, 1 day, 2 hours 30 minutes, 2h 30m, etc.
  const patterns = [
    {
      regex: /(\d+)\s*h(?:ours?)?\s*(\d+)\s*m(?:in(?:utes?)?)?/g,
      hoursIndex: 1,
      minutesIndex: 2,
    },
    { regex: /(\d+)\s*h(?:ours?)?/g, hoursIndex: 1, minutesIndex: null },
    { regex: /(\d+)\s*m(?:in(?:utes?)?)?/g, hoursIndex: null, minutesIndex: 1 },
    {
      regex: /(\d+)\s*days?\s*(\d+)\s*h(?:ours?)?/g,
      daysIndex: 1,
      hoursIndex: 2,
    },
    { regex: /(\d+)\s*days?/g, daysIndex: 1 },
    { regex: /(\d+)\s*w(?:eeks?)?/g, weeksIndex: 1 },
  ];

  let totalMinutes = 0;
  let displayParts: string[] = [];

  // Try to match hours and minutes combination first
  const hourMinuteMatch = input.match(
    /(\d+)\s*h(?:ours?)?\s*(\d+)\s*m(?:in(?:utes?)?)?/
  );
  if (hourMinuteMatch) {
    const hours = parseInt(hourMinuteMatch[1]);
    const minutes = parseInt(hourMinuteMatch[2]);
    totalMinutes = hours * 60 + minutes;
    displayParts.push(`${hours}h ${minutes}m`);
  } else {
    // Try individual patterns
    const dayMatch = input.match(/(\d+)\s*days?/);
    if (dayMatch) {
      const days = parseInt(dayMatch[1]);
      totalMinutes += days * 24 * 60;
      displayParts.push(`${days} day${days > 1 ? "s" : ""}`);
    }

    const weekMatch = input.match(/(\d+)\s*w(?:eeks?)?/);
    if (weekMatch) {
      const weeks = parseInt(weekMatch[1]);
      totalMinutes += weeks * 7 * 24 * 60;
      displayParts.push(`${weeks} week${weeks > 1 ? "s" : ""}`);
    }

    const hourMatch = input.match(/(\d+)\s*h(?:ours?)?/);
    if (hourMatch && !hourMinuteMatch) {
      const hours = parseInt(hourMatch[1]);
      totalMinutes += hours * 60;
      displayParts.push(`${hours}h`);
    }

    const minuteMatch = input.match(/(\d+)\s*m(?:in(?:utes?)?)?/);
    if (minuteMatch && !hourMinuteMatch) {
      const minutes = parseInt(minuteMatch[1]);
      totalMinutes += minutes;
      displayParts.push(`${minutes}m`);
    }
  }

  if (totalMinutes === 0) {
    // If no pattern matched, return original
    return { value: 0, unit: "", displayText: timeString, totalMinutes: 0 };
  }

  return {
    value: totalMinutes,
    unit: "minutes",
    displayText: displayParts.join(" "),
    totalMinutes,
  };
};

export const formatEstimatedTime = (timeString: string): string => {
  const parsed = parseEstimatedTime(timeString);
  return parsed.displayText || timeString;
};

// Tag Styling Utilities
export const getTagStyle = (tag: string): string => {
  const trimmedTag = tag.trim().toLowerCase();
  const isUrgent =
    trimmedTag.includes("urgent") ||
    trimmedTag.includes("high") ||
    trimmedTag.includes("critical");
  const isBug =
    trimmedTag.includes("bug") ||
    trimmedTag.includes("error") ||
    trimmedTag.includes("issue");
  const isFeature =
    trimmedTag.includes("feature") ||
    trimmedTag.includes("enhancement") ||
    trimmedTag.includes("new");

  let baseStyle = "px-2 py-1 rounded-md text-sm font-medium border";

  if (isUrgent) {
    return `${baseStyle} bg-red-100 text-red-800 border-red-200`;
  } else if (isBug) {
    return `${baseStyle} bg-orange-100 text-orange-800 border-orange-200`;
  } else if (isFeature) {
    return `${baseStyle} bg-green-100 text-green-800 border-green-200`;
  } else {
    return `${baseStyle} bg-gray-100 text-gray-700 border-gray-200`;
  }
};
