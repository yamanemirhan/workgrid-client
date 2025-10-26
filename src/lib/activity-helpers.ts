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
export const getActivityTypeName = (
  type: string,
  entityType?: string
): string => {
  const typeNames: Record<string, string> = {
    WorkspaceCreated: "Workspace Created",
    WorkspaceUpdated: "Workspace Updated",
    WorkspaceDeleted: "Workspace Deleted",
    MemberInvited: "Member Invited",
    MemberJoined: "Member Joined",
    MemberRemoved: "Member Removed",
    MemberLeft: "Member Left",
    MemberRoleChanged: "Member Role Changed",
    BoardCreated: "Board Created",
    BoardUpdated: "Board Updated",
    BoardDeleted: "Board Deleted",
    ListCreated: "List Created",
    ListUpdated: "List Updated",
    ListDeleted: "List Deleted",
    ListMoved: "List Moved",
    CardCreated: "Card Created",
    CardUpdated: "Card Updated",
    CardDeleted: "Card Deleted",
    CardMoved: "Card Moved",
    CardStatusChanged: "Card Status Changed",
    BoardMemberAssigned: "Board Member Assigned",
    BoardMemberUnassigned: "Board Member Unassigned",
  };
  if (typeNames[type]) return typeNames[type];
  if (entityType === "Workspace") return "Unknown Workspace Activity";
  if (entityType === "Board") return "Unknown Board Activity";
  if (entityType === "List") return "Unknown List Activity";
  if (entityType === "Card") return "Unknown Card Activity";
  if (entityType === "CardStatus") return "Unknown Card Status Activity";
  return "Unknown Activity";
};

// Activity type icons
export const getActivityTypeIcon = (
  type: string,
  entityType?: string
): string => {
  const typeIcons: Record<string, string> = {
    WorkspaceCreated: "🏢",
    WorkspaceUpdated: "✏️",
    WorkspaceDeleted: "🗑️",
    MemberInvited: "✉️",
    MemberJoined: "👋",
    MemberRemoved: "❌",
    MemberLeft: "👋",
    MemberRoleChanged: "🔄",
    BoardCreated: "📋",
    BoardUpdated: "✏️",
    BoardDeleted: "🗑️",
    ListCreated: "📝",
    ListUpdated: "✏️",
    ListDeleted: "🗑️",
    ListMoved: "↔️",
    CardCreated: "🎴",
    CardUpdated: "✏️",
    CardDeleted: "🗑️",
    CardMoved: "↔️",
    CardStatusChanged: "🎨",
    BoardMemberAssigned: "👤",
    BoardMemberUnassigned: "🚫",
  };
  if (typeIcons[type]) return typeIcons[type];
  if (entityType === "Workspace") return "🏢";
  if (entityType === "Board") return "📋";
  if (entityType === "List") return "📝";
  if (entityType === "Card") return "🎴";
  if (entityType === "CardStatus") return "🎨";
  if (entityType === "BoardMember") return "👤";
  return "❓";
};

// Activity type colors (for badges)
export const getActivityTypeColor = (
  type: string,
  entityType?: string
): string => {
  if (
    ["WorkspaceCreated", "BoardCreated", "ListCreated", "CardCreated"].includes(
      type
    )
  ) {
    return "bg-green-100 text-green-800";
  }
  if (
    ["WorkspaceUpdated", "BoardUpdated", "ListUpdated", "CardUpdated"].includes(
      type
    )
  ) {
    return "bg-blue-100 text-blue-800";
  }
  if (
    [
      "WorkspaceDeleted",
      "BoardDeleted",
      "ListDeleted",
      "CardDeleted",
      "MemberRemoved",
    ].includes(type)
  ) {
    return "bg-red-100 text-red-800";
  }
  if (["MemberInvited", "MemberJoined"].includes(type)) {
    return "bg-purple-100 text-purple-800";
  }
  if (["ListMoved", "CardMoved"].includes(type)) {
    return "bg-yellow-100 text-yellow-800";
  }
  if (entityType === "Workspace") return "bg-gray-200 text-gray-800";
  if (entityType === "Board") return "bg-gray-200 text-gray-800";
  if (entityType === "List") return "bg-gray-200 text-gray-800";
  if (entityType === "Card") return "bg-gray-200 text-gray-800";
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
