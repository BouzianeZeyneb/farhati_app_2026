export type PermissionKey =
  | "viewTrousseau"
  | "addTrousseau"
  | "editTrousseau"
  | "deleteTrousseau"
  | "commentTrousseau"
  | "suggestTrousseau"
  | "viewPlanning"
  | "editPlanning"
  | "commentPlanning"
  | "suggestPlanning"
  | "viewTasks"
  | "viewAssignedTasks"
  | "addTasks"
  | "editTasks"
  | "updateAssignedTasks"
  | "deleteTasks"
  | "commentTasks"
  | "viewSharedIdeas"
  | "addSharedIdeas"
  | "commentIdeas"
  | "votePolls"
  | "viewTeamMembers"
  | "participateDiscussions";

export type CollabPermissions = Record<PermissionKey, boolean>;

export type CollabRole = "owner" | "admin" | "member" | "viewer";

export type InvitePresetRole = "admin" | "member" | "viewer";

export type InvitationStatus =
  | "pending"
  | "accepted"
  | "expired"
  | "declined"
  | "cancelled";

export type SyncStatus =
  | "idle"
  | "loading"
  | "connected"
  | "synced"
  | "offline"
  | "sync_error"
  | "unavailable";

export interface CreatedInviteResult {
  token: string;
  code?: string;
  expiresAt: string;
}

export type MemberStatus = "active" | "suspended";

export type AvatarVariant = "bride" | "mother" | "sister" | "friend";

export type ProfileType = "MARIÉE" | "MEMBRE";
export type AccountStatus = "pending_verification" | "active";

export interface VerificationChallenge {
  channel: "email" | "sms";
  target: string;
  expiresInSec: number;
  previewCode?: string;
}

export interface PasswordResetPreview {
  identifier: string;
  previewResetToken?: string;
  previewResetCode?: string;
}

export interface CollabFavorites {
  itemIds: string[];
  ideaIds: string[];
}

export interface CollabUser {
  id: string;
  name: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  emailOrPhone: string;
  profileType?: ProfileType;
  accountStatus?: AccountStatus;
  emailVerified?: boolean;
  phoneVerified?: boolean;
  weddingDate?: string;
  favorites?: CollabFavorites;
}

export interface CollabMember {
  id: string;
  userId: string;
  name: string;
  emailOrPhone: string;
  relation: string;
  role: CollabRole;
  status: MemberStatus;
  joinedAt: string;
  avatarVariant: AvatarVariant;
  permissions: CollabPermissions;
}

export interface CollabInvitation {
  id: string;
  token: string;
  code?: string;
  inviteeLabel: string;
  inviteeContact?: string;
  relation: string;
  channel: "link" | "whatsapp" | "email" | "sms";
  presetRole: InvitePresetRole;
  permissions: CollabPermissions;
  status: InvitationStatus;
  createdAt: string;
  expiresAt: string;
  acceptedByName?: string;
}

export interface CollabJoinRequest {
  id: string;
  userId: string;
  name: string;
  emailOrPhone: string;
  relation: string;
  message?: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
}

export type TaskPriority = "low" | "medium" | "high";
export type TaskStatus = "todo" | "in_progress" | "waiting" | "done";

export interface CollabTaskSubtask {
  id: string;
  title: string;
  done: boolean;
}

export interface CollabTaskAttachment {
  id: string;
  name: string;
  url: string;
}

export interface CollabSharedTask {
  id: string;
  title: string;
  description?: string;
  dueDate: string;
  category: string;
  priority?: TaskPriority;
  status?: TaskStatus;
  completed: boolean;
  assigneeUserId?: string;
  assigneeName?: string;
  assignmentAccepted?: boolean;
  subtasks?: CollabTaskSubtask[];
  progress?: number;
  attachments?: CollabTaskAttachment[];
  completedBy?: string;
  completedAt?: string;
  updatedBy?: string;
  updatedAt?: string;
  createdBy: string;
  createdAt: string;
}

export type TrousseauReactionType = "adore" | "like" | "neutral" | "dislike";

export interface CollabTrousseauReview {
  id: string;
  itemId: string;
  userId: string;
  authorName: string;
  authorAvatar: AvatarVariant;
  reaction: TrousseauReactionType;
  comment?: string;
  photoUrl?: string;
  createdAt: string;
}

export interface CollabSharedTrousseauItem {
  id: string;
  name: string;
  categoryLabel: string;
  quantity: number;
  priceDA: number;
  purchased: boolean;
  description?: string;
  imageUrl?: string;
  gallery?: string[];
  notes?: string;
  visibleToMembers?: boolean;
  visibleMemberIds?: string[];
  showPriceToMembers?: boolean;
  showStatusToMembers?: boolean;
  allowComments?: boolean;
  allowSuggestions?: boolean;
  allowEditing?: boolean;
  priceHidden?: boolean;
  statusHidden?: boolean;
  reviews?: CollabTrousseauReview[];
  createdBy: string;
  createdAt: string;
}

export type SuggestionStatus = "pending" | "accepted" | "rejected";

export interface CollabTrousseauSuggestion {
  id: string;
  spaceId: string;
  authorId: string;
  authorName: string;
  authorAvatar: AvatarVariant;
  targetItemId?: string;
  targetItemName?: string;
  name: string;
  categoryLabel: string;
  description: string;
  messageToBride?: string;
  imageUrl?: string;
  status: SuggestionStatus;
  brideReply?: string;
  reviewedAt?: string;
  createdAt: string;
}

export interface CollabSharedEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  notes?: string;
  visibleToMembers?: boolean;
  visibleMemberIds?: string[];
  createdBy: string;
  createdAt: string;
}

export interface CollabEventSuggestion {
  id: string;
  spaceId: string;
  eventId: string;
  eventTitle: string;
  authorId: string;
  authorName: string;
  authorAvatar: AvatarVariant;
  proposedDate?: string;
  proposedTime?: string;
  proposedLocation?: string;
  reason: string;
  status: SuggestionStatus;
  brideReply?: string;
  reviewedAt?: string;
  createdAt: string;
}

export interface CollabIdeaComment {
  id: string;
  authorId: string;
  authorName: string;
  text: string;
  createdAt: string;
}

export interface CollabSharedIdea {
  id: string;
  title: string;
  category: string;
  description: string;
  imageUrl?: string;
  likes: string[];
  sharesCount?: number;
  authorId: string;
  authorName: string;
  createdAt: string;
  comments: CollabIdeaComment[];
}

export type CommentTargetType =
  | "task"
  | "trousseau"
  | "event"
  | "idea"
  | "poll"
  | "general";

export interface CollabComment {
  id: string;
  spaceId: string;
  targetType: CommentTargetType;
  targetId: string;
  parentId?: string;
  authorId: string;
  authorName: string;
  authorAvatar: AvatarVariant;
  text: string;
  editedAt?: string;
  createdAt: string;
}

export interface CollabPollOption {
  id: string;
  label: string;
  voterIds: string[];
}

export interface CollabPoll {
  id: string;
  spaceId: string;
  question: string;
  description?: string;
  options: CollabPollOption[];
  allowMultipleVotes: boolean;
  invitedMemberIds?: string[];
  closed: boolean;
  closedAt?: string;
  createdById: string;
  createdByName: string;
  createdAt: string;
}

export type CollabActivityFilter =
  | "all"
  | "tasks"
  | "trousseau"
  | "planning"
  | "ideas"
  | "polls"
  | "discussions";

export interface CollabActivityItem {
  id: string;
  category:
    | "tasks"
    | "trousseau"
    | "planning"
    | "ideas"
    | "polls"
    | "discussions"
    | "membership";
  actorId: string;
  actorName: string;
  actorAvatar: AvatarVariant;
  headline: string;
  detail: string;
  timestamp: string;
}

export type NotificationTargetType =
  | "task"
  | "trousseau"
  | "event"
  | "idea"
  | "poll"
  | "general"
  | "suggestion"
  | "invite";

export interface CollabNotification {
  id: string;
  spaceId: string;
  category:
    | "invite"
    | "trousseau"
    | "tasks"
    | "planning"
    | "ideas"
    | "review"
    | "suggestion"
    | "poll"
    | "comment"
    | "reply";
  actorName: string;
  actorAvatar: AvatarVariant;
  title: string;
  detail: string;
  targetType?: NotificationTargetType;
  targetId?: string;
  read: boolean;
  timestamp: string;
}

export interface CollabSettings {
  defaultInviteRole: InvitePresetRole;
  notificationsEnabled: boolean;
  allowJoinRequests: boolean;
  hiddenTrousseauCategories?: string[];
}

export interface CollabSpaceSummary {
  id: string;
  title: string;
  ownerId: string;
  ownerName: string;
  weddingDate: string;
  memberCount: number;
  isOwner: boolean;
  myRole: CollabRole;
  myStatus: MemberStatus;
  myPermissions: CollabPermissions;
}

export interface CollabSpaceSnapshot {
  space: CollabSpaceSummary;
  settings: CollabSettings;
  members: CollabMember[];
  invitations: CollabInvitation[];
  joinRequests: CollabJoinRequest[];
  tasks: CollabSharedTask[];
  trousseau: CollabSharedTrousseauItem[];
  suggestions: CollabTrousseauSuggestion[];
  planning: CollabSharedEvent[];
  eventSuggestions: CollabEventSuggestion[];
  ideas: CollabSharedIdea[];
  comments: CollabComment[];
  polls: CollabPoll[];
  activities: CollabActivityItem[];
  history: CollabActivityItem[];
  notifications: CollabNotification[];
}

export interface InvitePreview {
  token: string;
  code?: string;
  spaceId: string;
  spaceTitle: string;
  ownerName: string;
  weddingDate: string;
  inviteeLabel: string;
  relation: string;
  presetRole: InvitePresetRole;
  status: InvitationStatus;
  expiresAt: string;
}

export const OWNER_FULL_PERMISSIONS: CollabPermissions = {
  viewTrousseau: true,
  addTrousseau: true,
  editTrousseau: true,
  deleteTrousseau: true,
  commentTrousseau: true,
  suggestTrousseau: true,
  viewPlanning: true,
  editPlanning: true,
  commentPlanning: true,
  suggestPlanning: true,
  viewTasks: true,
  viewAssignedTasks: true,
  addTasks: true,
  editTasks: true,
  updateAssignedTasks: true,
  deleteTasks: true,
  commentTasks: true,
  viewSharedIdeas: true,
  addSharedIdeas: true,
  commentIdeas: true,
  votePolls: true,
  viewTeamMembers: true,
  participateDiscussions: true,
};

export function getPresetPermissions(preset: InvitePresetRole): CollabPermissions {
  if (preset === "admin") {
    return {
      viewTrousseau: true,
      addTrousseau: true,
      editTrousseau: true,
      deleteTrousseau: false,
      commentTrousseau: true,
      suggestTrousseau: true,
      viewPlanning: true,
      editPlanning: true,
      commentPlanning: true,
      suggestPlanning: true,
      viewTasks: true,
      viewAssignedTasks: true,
      addTasks: true,
      editTasks: true,
      updateAssignedTasks: true,
      deleteTasks: false,
      commentTasks: true,
      viewSharedIdeas: true,
      addSharedIdeas: true,
      commentIdeas: true,
      votePolls: true,
      viewTeamMembers: true,
      participateDiscussions: true,
    };
  }
  if (preset === "viewer") {
    return {
      viewTrousseau: true,
      addTrousseau: false,
      editTrousseau: false,
      deleteTrousseau: false,
      commentTrousseau: true,
      suggestTrousseau: true,
      viewPlanning: true,
      editPlanning: false,
      commentPlanning: true,
      suggestPlanning: false,
      viewTasks: true,
      viewAssignedTasks: true,
      addTasks: false,
      editTasks: false,
      updateAssignedTasks: true,
      deleteTasks: false,
      commentTasks: true,
      viewSharedIdeas: true,
      addSharedIdeas: false,
      commentIdeas: true,
      votePolls: true,
      viewTeamMembers: true,
      participateDiscussions: true,
    };
  }
  return {
    viewTrousseau: true,
    addTrousseau: true,
    editTrousseau: false,
    deleteTrousseau: false,
    commentTrousseau: true,
    suggestTrousseau: true,
    viewPlanning: true,
    editPlanning: false,
    commentPlanning: true,
    suggestPlanning: true,
    viewTasks: true,
    viewAssignedTasks: true,
    addTasks: true,
    editTasks: true,
    updateAssignedTasks: true,
    deleteTasks: false,
    commentTasks: true,
    viewSharedIdeas: true,
    addSharedIdeas: true,
    commentIdeas: true,
    votePolls: true,
    viewTeamMembers: true,
    participateDiscussions: true,
  };
}
