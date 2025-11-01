export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

// User Detail Response (more comprehensive)
export interface UserDetail extends User {
  workspaceMemberships: WorkspaceMembership[];
  ownedWorkspaces: WorkspaceSummary[];
  totalBoardsCount: number;
  totalCardsCount: number;
}

export interface WorkspaceMembership {
  id: string;
  userId: string;
  workspaceId: string;
  role: WorkspaceRole;
  joinedAt: string;
  workspace: WorkspaceSummary;
}

export interface WorkspaceSummary {
  id: string;
  name: string;
  description?: string;
  logo?: string;
  ownerId: string;
  ownerName: string;
  createdAt: string;
  memberCount: number;
  boardCount: number;
  subscription?: Subscription;
}

// Full Workspace Entity (for workspace detail pages)
export interface Workspace {
  id: string;
  name: string;
  description?: string;
  logo?: string;
  ownerId: string;
  ownerName: string;
  createdAt: string;
  memberCount: number;
  boardCount: number;
  subscription?: Subscription;
}

export interface BoardSummary {
  id: string;
  title: string;
  description?: string;
  workspaceId: string;
  workspaceName: string;
  createdAt: string;
  listCount: number;
  cardCount: number;
}

export interface ActivitySummary {
  id: string;
  type: ActivityType;
  description: string;
  entityType: EntityType;
  entityId: string;
  workspaceId: string;
  workspaceName: string;
  createdAt: string;
  metadata?: string;
}

export type ActivityType =
  | "card_created"
  | "card_updated"
  | "card_moved"
  | "card_deleted"
  | "card_status_changed"
  | "board_created"
  | "board_updated"
  | "board_deleted"
  | "workspace_created"
  | "workspace_updated"
  | "member_added"
  | "member_removed"
  | "member_role_changed";

export type EntityType = "card" | "board" | "workspace" | "user";

export interface Workspace {
  id: string;
  name: string;
  description?: string;
  logo?: string;
  ownerId: string;
  owner: User;
  createdAt: string;
  updatedAt: string;
  members: WorkspaceMember[];
  boards: Board[];
  subscription?: Subscription;
}

export interface WorkspaceMember {
  id: string;
  userId: string;
  workspaceId: string;
  role: WorkspaceRole;
  joinedAt: string;
  user: User;
}

export type WorkspaceRole = "owner" | "admin" | "member";

export interface Board {
  id: string;
  title: string;
  description?: string;
  workspaceId: string;
  workspace: Workspace;
  lists: List[];
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  creator: User;
}

export interface List {
  id: string;
  title: string;
  position: number;
  boardId: string;
  board: Board;
  cards: Card[];
  createdAt: string;
  updatedAt: string;
  statusId?: string;
  isDefault?: boolean;
}

export interface Card {
  id: string;
  title: string;
  description?: string;
  position: number;
  listId: string;
  list: List;
  statusId?: string;
  status?: import("./api").CardStatusDto;
  estimatedTime?: string;
  tags?: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  creator: User;
  activities: Activity[];
}

export interface Activity {
  id: string;
  type: ActivityType;
  description: string;
  entityType: "card" | "list" | "board" | "workspace";
  entityId: string;
  userId: string;
  user: User;
  workspaceId: string;
  workspace: Workspace;
  metadata?: Record<string, any>;
  createdAt: string;
}

export interface Subscription {
  id: string;
  workspaceId: string;
  plan: string;
  status: string;
  stripeCustomerId: string | null;
  stripeSubscriptionId: string | null;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  createdAt: string;
}

export type SubscriptionPlan = "free" | "plus" | "pro" | "premium";

export type SubscriptionStatus = "active" | "past_due" | "canceled" | "unpaid";

export interface PlanLimits {
  boards: number;
  members: number;
  fileUpload: number; // MB
  automation: boolean;
  calendarView: boolean;
  timelineView: boolean;
  reporting: boolean;
}

export const PLAN_LIMITS: Record<SubscriptionPlan, PlanLimits> = {
  free: {
    boards: 10,
    members: 10,
    fileUpload: 10,
    automation: false,
    calendarView: false,
    timelineView: false,
    reporting: false,
  },
  plus: {
    boards: 50,
    members: 50,
    fileUpload: 100,
    automation: true,
    calendarView: false,
    timelineView: false,
    reporting: false,
  },
  pro: {
    boards: 100,
    members: 100,
    fileUpload: 250,
    automation: true,
    calendarView: true,
    timelineView: true,
    reporting: true,
  },
  premium: {
    boards: -1, // unlimited
    members: -1, // unlimited
    fileUpload: 1000,
    automation: true,
    calendarView: true,
    timelineView: true,
    reporting: true,
  },
};
