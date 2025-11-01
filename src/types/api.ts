import { User, UserDetail, ActivityType } from "./index";

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message: string;
  errors: string[];
}

export interface PaginatedResponse<T> {
  data: T[];
  currentPage: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  message: string;
}

// Auth Types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface LoginResponse {
  user: User;
  token: string;
  expiresAt: string;
}

// User Detail API Types
export interface UserDetailResponse extends ApiResponse<UserDetail> {}

// Workspace API Types
export interface CreateWorkspaceRequest {
  name: string;
  description?: string;
  logo?: string;
}

export interface UpdateWorkspaceRequest {
  id: string;
  name?: string;
  description?: string;
  logo?: string;
}

// Subscription Types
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

// Workspace Detail Response
export interface WorkspaceDetail {
  id: string;
  name: string;
  description: string;
  logo: string;
  ownerId: string;
  ownerName: string;
  createdAt: string;
  memberCount: number;
  boardCount: number;
  subscription: Subscription;
}

export interface WorkspaceDetailResponse extends ApiResponse<WorkspaceDetail> {}

// User Workspace Types (for navbar)
export interface UserWorkspace {
  id: string;
  name: string;
  description: string;
  logo: string;
  ownerId: string;
  ownerName: string;
  createdAt: string;
  memberCount: number;
  boardCount: number;
  subscription: Subscription | null;
}

export interface UserWorkspacesResponse extends ApiResponse<UserWorkspace[]> {}

// Member Types
export interface Member {
  id: string;
  userId: string;
  workspaceId: string;
  userName: string;
  userEmail: string;
  userAvatar?: string | null;
  role: number; // 0 = Member, 1 = Admin, 2 = Owner
  roleDisplayName: string;
  joinedAt: string;
  isOwner: boolean;
  isAdmin: boolean;
  canManageMembers: boolean;
  canManageWorkspace: boolean;
}

// Member API Types
export interface GetWorkspaceMembersResponse extends ApiResponse<Member[]> {}

export interface UpdateMemberRoleRequest {
  workspaceId: string;
  memberId: string;
  newRole: number; // 0 = Member, 1 = Admin, 2 = Owner
}

export interface UpdateMemberRoleResponse extends ApiResponse<Member> {}

export interface RemoveMemberResponse extends ApiResponse<boolean> {}

export interface Invitation {
  id: string;
  workspaceId: string;
  workspaceName: string;
  email: string;
  role: number; // 0 = Member, 1 = Admin, 2 = Owner
  invitedByUserId: string;
  invitedByUserName: string;
  token: string;
  status: number; // 0 = Pending, 1 = Accepted, 2 = Rejected, 3 = Expired
  createdAt: string;
  expiresAt: string;
}

// Member API Types
export interface InviteMemberRequest {
  workspaceId: string;
  email: string;
}

export interface InviteMemberResponse extends ApiResponse<Invitation> {}

export interface GetInvitationsResponse extends ApiResponse<Invitation[]> {}

export interface CancelInvitationResponse extends ApiResponse<null> {}

export interface ResendInvitationResponse extends ApiResponse<null> {}

// Accept Invitation Types
export interface AcceptInvitationRequest {
  token: string;
}

export interface AcceptInvitationPublicRequest {
  email: string;
  token: string;
}

export interface AcceptInvitationResponse extends ApiResponse<Member> {}

// Board Types
export interface BoardSummary {
  id: string;
  title: string;
  description: string;
  logo: string | null;
  workspaceId: string;
  workspaceName: string;
  createdBy: string;
  creatorName: string;
  createdAt: string;
  listCount: number;
  cardCount: number;
  isPrivate?: boolean;
  boardMembers?: Member[];
}

export interface BoardsInWorkspaceResponse
  extends ApiResponse<BoardSummary[]> {}

export interface CreateBoardResponse extends ApiResponse<BoardSummary> {}

export interface UpdateBoardResponse extends ApiResponse<BoardSummary> {}

export interface DeleteBoardResponse extends ApiResponse<boolean> {}

// Board Detail Types
export interface CardMember {
  id: string;
  cardId: string;
  userId: string;
  userName: string;
  userEmail: string;
  userAvatar: string | null;
  assignedAt: string;
  assignedBy: string;
  assignedByName: string;
}

// User DTO Type
export interface UserDto {
  id: string;
  name: string;
  email: string;
  avatar?: string | null;
  createdAt: string;
}

export interface Card {
  id: string;
  title: string;
  description: string;
  position: number;
  listId: string;
  listTitle: string;
  createdBy: string;
  creatorName: string;
  createdAt: string;
  updatedAt: string;
  estimatedTime?: string;
  tags?: string;
  statusId?: string | null;
  status?: CardStatusDto | null;
  cardMembers?: CardMember[];
  creator?: UserDto | null;
}

export interface List {
  id: string;
  title: string;
  position: number;
  boardId: string;
  boardTitle: string;
  createdBy: string;
  createdAt: string;
  cardCount: number;
  cards: Card[];
  statusId?: string | null;
  isDefault?: boolean;
}

export interface BoardDetail {
  id: string;
  title: string;
  description: string;
  logo: string | null;
  workspaceId: string;
  workspaceName: string;
  createdBy: string;
  creatorName: string;
  createdAt: string;
  listCount: number;
  cardCount: number;
  lists: List[];
  isPrivate?: boolean;
  boardMembers?: Member[];
}

export interface BoardDetailResponse extends ApiResponse<BoardDetail> {}

// Board API Types
export interface CreateBoardRequest {
  title: string;
  description?: string;
  logo?: string;
  workspaceId: string;
  isPrivate?: boolean;
}

export interface UpdateBoardRequest {
  id?: string;
  title?: string;
  description?: string;
  logo?: string;
  isPrivate?: boolean;
}

// Board Member Management Types
export interface AssignUserToBoardRequest {
  boardId: string;
  userId: string;
}

export interface UnassignUserFromBoardRequest {
  boardId: string;
  userId: string;
}

export interface AssignUserToBoardResponse extends ApiResponse<any> {}
export interface UnassignUserFromBoardResponse extends ApiResponse<any> {}

// List API Types
export interface CreateListRequest {
  title: string;
  boardId: string;
  position?: number;
}

export interface UpdateListRequest {
  id?: string;
  title?: string;
  position?: number;
}

export interface MoveListRequest {
  position: number;
}

export interface UpdateListPositionRequest {
  id: string;
  position: number;
}

export interface CreateListResponse extends ApiResponse<List> {}

export interface DeleteListResponse extends ApiResponse<boolean> {}

// Card API Types
export interface CreateCardRequest {
  title: string;
  description?: string;
  listId: string;
  position?: number;
  estimatedTime?: string;
  tags?: string;
  statusId?: string;
}

export interface UpdateCardRequest {
  id?: string;
  title?: string;
  description?: string;
  position?: number;
  estimatedTime?: string;
  tags?: string;
  statusId?: string;
}

export interface MoveCardRequest {
  targetListId: string;
  position?: number;
}

export interface CreateCardResponse extends ApiResponse<Card> {}

export interface UpdateCardResponse extends ApiResponse<Card> {}

export interface DeleteCardResponse extends ApiResponse<null> {}

// Activity API Types
export interface Activity {
  id: string;
  workspaceId: string;
  boardId: string | null;
  listId: string | null;
  cardId: string | null;
  userId: string | null;
  userName: string | null;
  userAvatar: string | null;
  type: string;
  description: string | null;
  createdAt: string;
  entityId: string | null;
  entityType: string | null;
  metadata: string | null;
  workspaceName: string | null;
  boardName: string | null;
  listName: string | null;
  cardName: string | null;
}

export interface GetWorkspaceActivitiesResponse
  extends ApiResponse<Activity[]> {}
export interface GetBoardActivitiesResponse extends ApiResponse<Activity[]> {}
export interface GetListActivitiesResponse extends ApiResponse<Activity[]> {}
export interface GetCardActivitiesResponse extends ApiResponse<Activity[]> {}

export interface ActivityFilters {
  entityType?: "card" | "list" | "board" | "workspace";
  entityId?: string;
  userId?: string;
  type?: ActivityType[];
  startDate?: string;
  endDate?: string;
}

// Notification Types
export enum NotificationType {
  // Workspace notifications
  WorkspaceInvitation = 0,
  WorkspaceJoined = 1,
  WorkspaceLeft = 2,
  WorkspaceUpdated = 3,

  // Member notifications
  MemberInvited = 4,
  MemberJoined = 5,
  MemberRemoved = 6,
  MemberLeft = 7,
  MemberRoleChanged = 8,

  // Board notifications
  BoardCreated = 9,
  BoardUpdated = 10,
  BoardDeleted = 11,
  BoardMemberAdded = 12,

  // List notifications
  ListCreated = 13,
  ListUpdated = 14,
  ListDeleted = 15,
  ListMoved = 16,

  // Card notifications
  CardCreated = 17,
  CardUpdated = 18,
  CardDeleted = 19,
  CardMoved = 20,
  CardAssigned = 21,
  CardCommentAdded = 22,

  // System notifications
  SystemMaintenance = 23,
  SystemUpdate = 24,
}

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  data: string | null;
  isRead: boolean;
  createdAt: string;
  readAt: string | null;

  // Related entity information
  workspaceId: string | null;
  workspaceName: string | null;
  boardId: string | null;
  boardTitle: string | null;
  listId: string | null;
  listTitle: string | null;
  cardId: string | null;
  cardTitle: string | null;

  // Trigger user information
  relatedUserId: string | null;
  relatedUserName: string | null;
  relatedUserAvatar: string | null;
}

// Card Detail Types (for individual card page)
export interface CommentReactionDto {
  id: string;
  commentId: string;
  userId: string;
  emoji: string;
  createdAt: string;
  user: UserDto;
}

export interface CommentAttachmentDto {
  id: string;
  commentId: string;
  fileName: string;
  filePath: string;
  contentType: string;
  fileSize: number;
  thumbnailUrl?: string | null;
  createdAt: string;
}

export interface CommentMentionDto {
  id: string;
  commentId: string;
  mentionedUserId: string;
  startIndex: number;
  length: number;
  createdAt: string;
  mentionedUser: UserDto;
}

export interface CommentDto {
  id: string;
  cardId: string;
  userId: string;
  parentCommentId?: string | null;
  content: string;
  isEdited: boolean;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;

  // Navigation properties
  user: UserDto;
  parentComment?: CommentDto | null;
  replies?: CommentDto[];
  reactions?: CommentReactionDto[];
  attachments?: CommentAttachmentDto[];
  mentions?: CommentMentionDto[];
}

export interface CardFollowerDto {
  id: string;
  cardId: string;
  userId: string;
  followedAt: string;
  user: UserDto;
}

// Card Status Types
export enum CardStatusType {
  Default = 0,
  Custom = 1,
}

export interface CardStatusDto {
  id: string;
  name: string;
  description?: string | null;
  color: string;
  position: number;
  isDefault: boolean;
  type: CardStatusType;
  workspaceId?: string | null;
  workspaceName?: string | null;
  createdAt: string;
  updatedAt: string;
  cardCount: number;
}

export interface CardDto {
  id: string;
  title: string;
  description?: string | null;
  position: number;
  listId: string;
  listTitle: string;
  createdBy: string;
  creatorName: string;
  creator?: UserDto | null;
  estimatedTime?: string | null;
  tags?: string | null;
  statusId?: string | null;
  status?: CardStatusDto | null;
  createdAt: string;
  updatedAt: string;
  isDeleted: boolean;
  cardMembers?: CardMember[];
  cardFollowers?: CardFollowerDto[];
  cardComments?: CommentDto[];
}

export interface CardDetailResponse extends ApiResponse<CardDto> {}

// Comment API Types
export interface CreateCommentRequest {
  cardId: string;
  content: string;
  parentCommentId?: string | null;
  attachments?: File[];
  mentionedUserIds?: string[];
}

export interface CreateCommentResponse extends ApiResponse<CommentDto> {}

export interface UpdateCommentRequest {
  content: string;
  mentionedUserIds?: string[];
}

export interface UpdateCommentResponse extends ApiResponse<CommentDto> {}

// Card Follow/Unfollow API Types
export interface FollowCardResponse extends ApiResponse<CardFollowerDto> {}

export interface UnfollowCardResponse extends ApiResponse<boolean> {}

// Card Status API Types
export interface CreateCardStatusRequest {
  name: string;
  description?: string | null;
  color?: string;
  workspaceId: string;
}

export interface UpdateCardStatusRequest {
  id: string;
  name: string;
  description?: string | null;
  color: string;
}

export interface CardStatusResponse extends ApiResponse<CardStatusDto> {}

export interface CardStatusListResponse extends ApiResponse<CardStatusDto[]> {}
