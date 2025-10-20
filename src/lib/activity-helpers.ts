import type { Activity } from "@/types/api";

export const ActivityTypeEnum = {
  WorkspaceCreated: 0,
  WorkspaceUpdated: 1,
  WorkspaceDeleted: 2,
  MemberInvited: 3,
  MemberJoined: 4,
  MemberRemoved: 5,
  MemberLeft: 6,
  MemberRoleChanged: 7,
  BoardCreated: 8,
  BoardUpdated: 9,
  BoardDeleted: 10,
  ListCreated: 11,
  ListUpdated: 12,
  ListDeleted: 13,
  ListMoved: 14,
  CardCreated: 15,
  CardUpdated: 16,
  CardDeleted: 17,
  CardMoved: 18,
} as const;

// Activity type display names
export const getActivityTypeName = (type: number): string => {
  const typeNames: Record<number, string> = {
    [ActivityTypeEnum.WorkspaceCreated]: "Workspace Created",
    [ActivityTypeEnum.WorkspaceUpdated]: "Workspace Updated",
    [ActivityTypeEnum.WorkspaceDeleted]: "Workspace Deleted",
    [ActivityTypeEnum.MemberInvited]: "Member Invited",
    [ActivityTypeEnum.MemberJoined]: "Member Joined",
    [ActivityTypeEnum.MemberRemoved]: "Member Removed",
    [ActivityTypeEnum.MemberLeft]: "Member Left",
    [ActivityTypeEnum.MemberRoleChanged]: "Member Role Changed",
    [ActivityTypeEnum.BoardCreated]: "Board Created",
    [ActivityTypeEnum.BoardUpdated]: "Board Updated",
    [ActivityTypeEnum.BoardDeleted]: "Board Deleted",
    [ActivityTypeEnum.ListCreated]: "List Created",
    [ActivityTypeEnum.ListUpdated]: "List Updated",
    [ActivityTypeEnum.ListDeleted]: "List Deleted",
    [ActivityTypeEnum.ListMoved]: "List Moved",
    [ActivityTypeEnum.CardCreated]: "Card Created",
    [ActivityTypeEnum.CardUpdated]: "Card Updated",
    [ActivityTypeEnum.CardDeleted]: "Card Deleted",
    [ActivityTypeEnum.CardMoved]: "Card Moved",
  };

  return typeNames[type] || "Unknown Activity";
};

// Activity type icons
export const getActivityTypeIcon = (type: number): string => {
  const typeIcons: Record<number, string> = {
    [ActivityTypeEnum.WorkspaceCreated]: "🏢",
    [ActivityTypeEnum.WorkspaceUpdated]: "✏️",
    [ActivityTypeEnum.WorkspaceDeleted]: "🗑️",
    [ActivityTypeEnum.MemberInvited]: "✉️",
    [ActivityTypeEnum.MemberJoined]: "👋",
    [ActivityTypeEnum.MemberRemoved]: "❌",
    [ActivityTypeEnum.MemberLeft]: "👋",
    [ActivityTypeEnum.MemberRoleChanged]: "🔄",
    [ActivityTypeEnum.BoardCreated]: "📋",
    [ActivityTypeEnum.BoardUpdated]: "✏️",
    [ActivityTypeEnum.BoardDeleted]: "🗑️",
    [ActivityTypeEnum.ListCreated]: "📝",
    [ActivityTypeEnum.ListUpdated]: "✏️",
    [ActivityTypeEnum.ListDeleted]: "🗑️",
    [ActivityTypeEnum.ListMoved]: "↔️",
    [ActivityTypeEnum.CardCreated]: "🎴",
    [ActivityTypeEnum.CardUpdated]: "✏️",
    [ActivityTypeEnum.CardDeleted]: "🗑️",
    [ActivityTypeEnum.CardMoved]: "↔️",
  };

  return typeIcons[type] || "📌";
};

// Activity type colors (for badges)
export const getActivityTypeColor = (type: number): string => {
  if (
    type === ActivityTypeEnum.WorkspaceCreated ||
    type === ActivityTypeEnum.BoardCreated ||
    type === ActivityTypeEnum.ListCreated ||
    type === ActivityTypeEnum.CardCreated
  ) {
    return "bg-green-100 text-green-800";
  }

  if (
    type === ActivityTypeEnum.WorkspaceUpdated ||
    type === ActivityTypeEnum.BoardUpdated ||
    type === ActivityTypeEnum.ListUpdated ||
    type === ActivityTypeEnum.CardUpdated
  ) {
    return "bg-blue-100 text-blue-800";
  }

  if (
    type === ActivityTypeEnum.WorkspaceDeleted ||
    type === ActivityTypeEnum.BoardDeleted ||
    type === ActivityTypeEnum.ListDeleted ||
    type === ActivityTypeEnum.CardDeleted ||
    type === ActivityTypeEnum.MemberRemoved
  ) {
    return "bg-red-100 text-red-800";
  }

  if (
    type === ActivityTypeEnum.MemberInvited ||
    type === ActivityTypeEnum.MemberJoined
  ) {
    return "bg-purple-100 text-purple-800";
  }

  if (
    type === ActivityTypeEnum.ListMoved ||
    type === ActivityTypeEnum.CardMoved
  ) {
    return "bg-yellow-100 text-yellow-800";
  }

  return "bg-gray-100 text-gray-800";
};

// Format activity time
export const formatActivityTime = (createdAt: string): string => {
  const date = new Date(createdAt);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
  });
};

// Get activity entity link
export const getActivityEntityLink = (activity: Activity): string | null => {
  if (activity.cardId && activity.boardId) {
    return `/workspace/${activity.workspaceId}/board/${activity.boardId}`;
  }
  if (activity.boardId) {
    return `/workspace/${activity.workspaceId}/board/${activity.boardId}`;
  }
  if (activity.workspaceId) {
    return `/workspace/${activity.workspaceId}`;
  }
  return null;
};
