import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import express from "express";
import type { NextFunction, Request, Response } from "express";

type PermissionKey =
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

type CollabPermissions = Record<PermissionKey, boolean>;
type CollabRole = "owner" | "admin" | "member" | "viewer";
type InvitePresetRole = "admin" | "member" | "viewer";
type InvitationStatus = "pending" | "accepted" | "expired" | "declined" | "cancelled";
type MemberStatus = "active" | "suspended";
type AvatarVariant = "bride" | "mother" | "sister" | "friend";

type ProfileType = "MARIÉE" | "MEMBRE";
type AccountStatus = "pending_verification" | "active";

interface StoredUser {
  id: string;
  name: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  normalizedEmail?: string;
  phone?: string;
  normalizedPhone?: string;
  emailOrPhone: string;
  normalizedId: string;
  passwordHash: string;
  passwordSalt: string;
  profileType: ProfileType;
  accountStatus: AccountStatus;
  emailVerified: boolean;
  phoneVerified: boolean;
  weddingDate?: string;
  favorites?: {
    itemIds: string[];
    ideaIds: string[];
  };
  createdAt: string;
}

interface StoredVerification {
  id: string;
  userId: string;
  channel: "email" | "sms";
  target: string;
  codeHash: string;
  codeSalt: string;
  createdAt: string;
  expiresAt: string;
  attempts: number;
  verifiedAt?: string;
}

interface StoredPasswordReset {
  id: string;
  userId: string;
  identifier: string;
  tokenHash: string;
  codeHash: string;
  salt: string;
  createdAt: string;
  expiresAt: string;
  usedAt?: string;
}

interface StoredMember {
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

interface StoredInvitation {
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
  acceptedByUserId?: string;
  acceptedByName?: string;
}

interface StoredJoinRequest {
  id: string;
  userId: string;
  name: string;
  emailOrPhone: string;
  relation: string;
  message?: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
}

type TaskPriority = "low" | "medium" | "high";
type TaskStatus = "todo" | "in_progress" | "waiting" | "done";

interface StoredTaskSubtask {
  id: string;
  title: string;
  done: boolean;
}

interface StoredTaskAttachment {
  id: string;
  name: string;
  url: string;
}

interface StoredTask {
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
  subtasks?: StoredTaskSubtask[];
  progress?: number;
  attachments?: StoredTaskAttachment[];
  completedBy?: string;
  completedAt?: string;
  updatedBy?: string;
  updatedAt?: string;
  createdBy: string;
  createdAt: string;
}

type TrousseauReactionType = "adore" | "like" | "neutral" | "dislike";

interface StoredTrousseauReview {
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

interface StoredTrousseauItem {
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
  reviews?: StoredTrousseauReview[];
  createdBy: string;
  createdAt: string;
}

interface StoredTrousseauSuggestion {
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
  status: "pending" | "accepted" | "rejected";
  brideReply?: string;
  reviewedAt?: string;
  createdAt: string;
}

interface StoredEvent {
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

interface StoredEventSuggestion {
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
  status: "pending" | "accepted" | "rejected";
  brideReply?: string;
  reviewedAt?: string;
  createdAt: string;
}

interface StoredIdeaComment {
  id: string;
  authorId: string;
  authorName: string;
  text: string;
  createdAt: string;
}

interface StoredIdea {
  id: string;
  title: string;
  category: string;
  description: string;
  imageUrl?: string;
  likes?: string[];
  sharesCount?: number;
  authorId: string;
  authorName: string;
  createdAt: string;
  comments: StoredIdeaComment[];
}

type CommentTargetType =
  | "task"
  | "trousseau"
  | "event"
  | "idea"
  | "poll"
  | "general";

interface StoredComment {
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

interface StoredPollOption {
  id: string;
  label: string;
  voterIds: string[];
}

interface StoredPoll {
  id: string;
  spaceId: string;
  question: string;
  description?: string;
  options: StoredPollOption[];
  allowMultipleVotes: boolean;
  invitedMemberIds?: string[];
  closed: boolean;
  closedAt?: string;
  createdById: string;
  createdByName: string;
  createdAt: string;
}

interface StoredActivity {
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

interface StoredNotification {
  id: string;
  recipientUserId: string;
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
  targetType?: CommentTargetType | "suggestion" | "invite";
  targetId?: string;
  read: boolean;
  timestamp: string;
}

interface StoredSpace {
  id: string;
  title: string;
  joinCode: string;
  ownerId: string;
  ownerName: string;
  weddingDate: string;
  settings: {
    defaultInviteRole: InvitePresetRole;
    notificationsEnabled: boolean;
    allowJoinRequests: boolean;
    hiddenTrousseauCategories?: string[];
  };
  members: StoredMember[];
  invitations: StoredInvitation[];
  joinRequests: StoredJoinRequest[];
  tasks: StoredTask[];
  trousseau: StoredTrousseauItem[];
  suggestions?: StoredTrousseauSuggestion[];
  planning: StoredEvent[];
  eventSuggestions?: StoredEventSuggestion[];
  ideas: StoredIdea[];
  comments?: StoredComment[];
  polls?: StoredPoll[];
  activities: StoredActivity[];
  createdAt: string;
}

interface CollabDatabase {
  users: StoredUser[];
  spaces: StoredSpace[];
  notifications: StoredNotification[];
  verifications: StoredVerification[];
  passwordResets: StoredPasswordReset[];
}

export interface CollabRouterOptions {
  dbFilePath?: string;
  allowShortInviteTtlForTest?: boolean;
}

const SESSION_SECRET: string =
  process.env.FARHATI_SESSION_SECRET?.trim() ||
  crypto.randomBytes(32).toString("hex");

const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const INVITE_TTL_MS = 14 * 24 * 60 * 60 * 1000;
const OTP_TTL_MS = 10 * 60 * 1000;
const RESET_TTL_MS = 15 * 60 * 1000;
const SESSION_COOKIE_NAME = "farhati_session";

const PERMISSION_KEYS: PermissionKey[] = [
  "viewTrousseau",
  "addTrousseau",
  "editTrousseau",
  "deleteTrousseau",
  "commentTrousseau",
  "suggestTrousseau",
  "viewPlanning",
  "editPlanning",
  "commentPlanning",
  "suggestPlanning",
  "viewTasks",
  "viewAssignedTasks",
  "addTasks",
  "editTasks",
  "updateAssignedTasks",
  "deleteTasks",
  "commentTasks",
  "viewSharedIdeas",
  "addSharedIdeas",
  "commentIdeas",
  "votePolls",
  "viewTeamMembers",
  "participateDiscussions",
];

const OWNER_PERMISSIONS: CollabPermissions = {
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

function presetPermissions(preset: InvitePresetRole): CollabPermissions {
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

function resolveMemberPermissions(
  stored: Partial<Record<PermissionKey, unknown>> | undefined,
  role: CollabRole
): CollabPermissions {
  if (role === "owner") return { ...OWNER_PERMISSIONS };
  const base = presetPermissions(role === "admin" || role === "viewer" ? role : "member");
  const result: CollabPermissions = { ...base };
  if (!stored || typeof stored !== "object") return result;

  for (const key of PERMISSION_KEYS) {
    if (typeof stored[key] === "boolean") {
      result[key] = stored[key] as boolean;
    }
  }

  // Backward-compatible derivation for legacy member records lacking new keys
  if (typeof stored.commentTrousseau !== "boolean") {
    result.commentTrousseau = result.viewTrousseau;
  }
  if (typeof stored.suggestTrousseau !== "boolean") {
    result.suggestTrousseau = result.viewTrousseau;
  }
  if (typeof stored.viewAssignedTasks !== "boolean") {
    result.viewAssignedTasks = true;
  }
  if (typeof stored.updateAssignedTasks !== "boolean") {
    result.updateAssignedTasks = result.editTasks || result.viewTasks;
  }
  if (typeof stored.commentTasks !== "boolean") {
    result.commentTasks = result.viewTasks || result.viewAssignedTasks;
  }
  if (typeof stored.commentPlanning !== "boolean") {
    result.commentPlanning = result.viewPlanning;
  }
  if (typeof stored.suggestPlanning !== "boolean") {
    result.suggestPlanning = result.viewPlanning && role !== "viewer";
  }
  if (typeof stored.addSharedIdeas !== "boolean") {
    result.addSharedIdeas = result.viewSharedIdeas && role !== "viewer";
  }
  if (typeof stored.commentIdeas !== "boolean") {
    result.commentIdeas = result.viewSharedIdeas;
  }
  if (typeof stored.votePolls !== "boolean") {
    result.votePolls = true;
  }
  if (typeof stored.viewTeamMembers !== "boolean") {
    result.viewTeamMembers = true;
  }
  if (typeof stored.participateDiscussions !== "boolean") {
    result.participateDiscussions = true;
  }
  return result;
}

function sanitizePermissions(
  input: Partial<Record<PermissionKey, unknown>> | undefined,
  fallback: CollabPermissions
): CollabPermissions {
  const result: CollabPermissions = { ...fallback };
  if (!input || typeof input !== "object") return result;
  for (const key of PERMISSION_KEYS) {
    if (typeof input[key] === "boolean") {
      result[key] = input[key] as boolean;
    }
  }
  return result;
}

function cleanStr(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLen);
}

function sanitizeMediaUrl(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 3_000_000) return undefined;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return trimmed;
  }
  return undefined;
}

function sanitizeSafeLink(value: unknown): string {
  if (typeof value !== "string") return "";
  const trimmed = value.trim().slice(0, 500);
  if (!trimmed) return "";
  if (
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    (trimmed.startsWith("/") && !trimmed.startsWith("//"))
  ) {
    return trimmed;
  }
  return "";
}

function normalizeIdentifier(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, "");
}

function normalizeAlgerianPhone(raw: string): string | null {
  const trimmed = raw.trim();
  if (!/^[+\d\s().-]+$/.test(trimmed)) return null;
  if ((trimmed.match(/\+/g) || []).length > 1 || (trimmed.includes("+") && !trimmed.startsWith("+"))) return null;
  const digits = trimmed.replace(/\D/g, "");
  let normalized: string;
  if (digits.startsWith("00213")) {
    normalized = `+${digits.slice(2)}`;
  } else if (digits.startsWith("213")) {
    normalized = `+${digits}`;
  } else if (digits.startsWith("0")) {
    normalized = `+213${digits.slice(1)}`;
  } else {
    return null;
  }
  return /^\+213[567]\d{8}$/.test(normalized) ? normalized : null;
}

function isValidEntityId(id: unknown): id is string {
  return typeof id === "string" && /^[a-zA-Z0-9_-]{1,128}$/.test(id);
}

function hashPassword(
  password: string,
  saltHex?: string
): { hash: string; salt: string } {
  const salt = saltHex || crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return { hash: derived, salt };
}

function verifyPassword(
  password: string,
  salt: string,
  expectedHash: string
): boolean {
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expectedBuf = Buffer.from(expectedHash, "hex");
    if (derived.length !== expectedBuf.length) return false;
    return crypto.timingSafeEqual(derived, expectedBuf);
  } catch {
    return false;
  }
}

function hashSecretValue(
  value: string,
  saltHex?: string
): { hash: string; salt: string } {
  const salt = saltHex || crypto.randomBytes(16).toString("hex");
  const hash = crypto
    .createHmac("sha256", `${SESSION_SECRET}:${salt}`)
    .update(value)
    .digest("hex");
  return { hash, salt };
}

function verifySecretValue(
  value: string,
  salt: string,
  expectedHash: string
): boolean {
  try {
    const derived = crypto
      .createHmac("sha256", `${SESSION_SECRET}:${salt}`)
      .update(value)
      .digest();
    const expectedBuf = Buffer.from(expectedHash, "hex");
    if (derived.length !== expectedBuf.length) return false;
    return crypto.timingSafeEqual(derived, expectedBuf);
  } catch {
    return false;
  }
}

function isStrongPassword(password: string): boolean {
  return password.length >= 6 && /\p{L}/u.test(password) && /\d/.test(password);
}

function parseCookies(req: Request): Record<string, string> {
  const header = req.headers.cookie;
  if (!header) return {};
  const result: Record<string, string> = {};
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    try {
      result[key] = decodeURIComponent(val);
    } catch {
      result[key] = val;
    }
  }
  return result;
}

function isHttpsRequest(req: Request): boolean {
  return (
    req.secure ||
    req.headers["x-forwarded-proto"] === "https" ||
    (typeof req.headers.origin === "string" &&
      req.headers.origin.startsWith("https://"))
  );
}

function setSessionCookie(
  req: Request,
  res: Response,
  token: string,
  rememberMe: boolean
): void {
  const isHttps = isHttpsRequest(req);
  const attrs = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    "Path=/api/collab",
    "HttpOnly",
  ];
  if (rememberMe) {
    attrs.push(`Max-Age=${Math.floor(TOKEN_TTL_MS / 1000)}`);
  }
  if (isHttps) {
    attrs.push("Secure", "SameSite=None", "Partitioned");
  } else {
    attrs.push("SameSite=Lax");
  }
  res.setHeader("Set-Cookie", attrs.join("; "));
}

function clearSessionCookie(req: Request, res: Response): void {
  const isHttps = isHttpsRequest(req);
  const attrs = [
    `${SESSION_COOKIE_NAME}=`,
    "Path=/api/collab",
    "HttpOnly",
    "Max-Age=0",
  ];
  if (isHttps) {
    attrs.push("Secure", "SameSite=None", "Partitioned");
  } else {
    attrs.push("SameSite=Lax");
  }
  res.setHeader("Set-Cookie", attrs.join("; "));
}

function verifyCsrfForCookieMutation(req: Request): boolean {
  if (req.method === "GET" || req.method === "HEAD" || req.method === "OPTIONS") {
    return true;
  }
  if (req.headers["x-requested-with"] !== "farhati-app") {
    return false;
  }
  const origin = req.headers.origin;
  if (typeof origin === "string" && origin) {
    try {
      const originHost = new URL(origin).host;
      const expectedHost =
        (typeof req.headers["x-forwarded-host"] === "string" &&
          req.headers["x-forwarded-host"].split(",")[0]?.trim()) ||
        req.headers.host ||
        "";
      if (expectedHost && originHost !== expectedHost) {
        return false;
      }
    } catch {
      return false;
    }
  }
  return true;
}

function signSessionToken(userId: string): string {
  const payload = {
    uid: userId,
    iat: Date.now(),
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const sig = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

function verifySessionToken(token: string): string | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 2) return null;
    const [encoded, providedSig] = parts;
    const expectedSig = crypto
      .createHmac("sha256", SESSION_SECRET)
      .update(encoded)
      .digest("base64url");
    const a = Buffer.from(providedSig, "utf8");
    const b = Buffer.from(expectedSig, "utf8");
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return null;
    }
    const payload = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as { uid?: string; exp?: number };
    if (
      !payload.uid ||
      typeof payload.exp !== "number" ||
      Date.now() > payload.exp
    ) {
      return null;
    }
    return payload.uid;
  } catch {
    return null;
  }
}

interface AuthedRequest extends Request {
  authUser?: StoredUser;
  authToken?: string;
}

function serializeUser(user: StoredUser) {
  const isEmailPrimary = user.emailOrPhone.includes("@");
  return {
    id: user.id,
    name: user.name,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email || (isEmailPrimary ? user.emailOrPhone : ""),
    phone: user.phone || (!isEmailPrimary ? user.emailOrPhone : ""),
    emailOrPhone: user.emailOrPhone,
    profileType: user.profileType || "MARIÉE",
    accountStatus: user.accountStatus || "active",
    emailVerified: Boolean(user.emailVerified ?? true),
    phoneVerified: Boolean(user.phoneVerified ?? true),
    weddingDate: user.weddingDate,
    favorites: {
      itemIds: Array.isArray(user.favorites?.itemIds)
        ? user.favorites.itemIds
        : [],
      ideaIds: Array.isArray(user.favorites?.ideaIds)
        ? user.favorites.ideaIds
        : [],
    },
  };
}

function hasExternalDeliveryConfigured(channel: "email" | "sms"): boolean {
  if (channel === "email") {
    return Boolean(process.env.SMTP_HOST?.trim());
  }
  return Boolean(process.env.TWILIO_ACCOUNT_SID?.trim());
}

function inferAvatarVariant(relation: string): AvatarVariant {
  const lower = relation.toLowerCase();
  if (
    lower.includes("maman") ||
    lower.includes("mère") ||
    lower.includes("mere")
  ) {
    return "mother";
  }
  if (lower.includes("sœur") || lower.includes("soeur")) {
    return "sister";
  }
  return "friend";
}

function generateShortInviteCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let body = "";
  for (let i = 0; i < 6; i += 1) {
    body += alphabet[crypto.randomInt(0, alphabet.length)];
  }
  return `FAR-${body}`;
}

function refreshExpiredInvitations(space: StoredSpace): boolean {
  const now = Date.now();
  let changed = false;
  for (const inv of space.invitations) {
    if (inv.status === "pending" && new Date(inv.expiresAt).getTime() <= now) {
      inv.status = "expired";
      changed = true;
    }
  }
  return changed;
}

function normalizeCategoryKey(raw: string): string {
  const lower = raw.trim().toLowerCase();
  if (lower.includes("robe") || lower.includes("tenue") || lower.includes("caftan") || lower.includes("karakou")) {
    return "robes";
  }
  if (lower.includes("abaya") || lower.includes("vêtement") || lower.includes("vetement")) {
    return "abayas";
  }
  if (lower.includes("hijab") || lower.includes("voile") || lower.includes("foulard")) {
    return "hijabs";
  }
  if (lower.includes("chaussure") || lower.includes("escarpin")) {
    return "chaussures";
  }
  if (lower.includes("sac") || lower.includes("pochette")) {
    return "sacs";
  }
  if (lower.includes("bijou") || lower.includes("accessoire") || lower.includes("parure")) {
    return "bijoux";
  }
  if (lower.includes("beaut") || lower.includes("soin") || lower.includes("parfum") || lower.includes("maquill")) {
    return "beaute";
  }
  if (lower.includes("déco") || lower.includes("deco") || lower.includes("maison") || lower.includes("literie")) {
    return "deco";
  }
  return lower;
}

function computeTaskProgress(task: StoredTask): number {
  if (task.completed || task.status === "done") return 100;
  if (Array.isArray(task.subtasks) && task.subtasks.length > 0) {
    const done = task.subtasks.filter((s) => s.done).length;
    return Math.round((done / task.subtasks.length) * 100);
  }
  if (typeof task.progress === "number" && Number.isFinite(task.progress)) {
    return Math.max(0, Math.min(100, Math.round(task.progress)));
  }
  if (task.status === "in_progress") return 40;
  if (task.status === "waiting") return 20;
  return 0;
}

function normalizeTask(task: StoredTask): StoredTask {
  const status: TaskStatus =
    task.status || (task.completed ? "done" : "todo");
  const completed = status === "done" || Boolean(task.completed);
  const progress = computeTaskProgress({ ...task, status, completed });
  return {
    ...task,
    priority: task.priority || "medium",
    status: completed ? "done" : status,
    completed,
    subtasks: Array.isArray(task.subtasks) ? task.subtasks : [],
    attachments: Array.isArray(task.attachments) ? task.attachments : [],
    progress,
  };
}

export function createCollabRouter(options: CollabRouterOptions = {}): express.Router {
  const resolvedDbFile = options.dbFilePath
    ? path.resolve(options.dbFilePath)
    : process.env.COLLAB_DB_FILE
      ? path.resolve(process.env.COLLAB_DB_FILE)
      : path.resolve(process.cwd(), "data", "farhati-collab-db.json");
  const dataDir = path.dirname(resolvedDbFile);

  function loadDatabase(): CollabDatabase {
    try {
      if (!fs.existsSync(resolvedDbFile)) {
        return {
          users: [],
          spaces: [],
          notifications: [],
          verifications: [],
          passwordResets: [],
        };
      }
      const raw = fs.readFileSync(resolvedDbFile, "utf8");
      const parsed = JSON.parse(raw) as Partial<CollabDatabase>;
      return {
        users: Array.isArray(parsed.users) ? parsed.users : [],
        spaces: Array.isArray(parsed.spaces) ? parsed.spaces : [],
        notifications: Array.isArray(parsed.notifications)
          ? parsed.notifications
          : [],
        verifications: Array.isArray(parsed.verifications)
          ? parsed.verifications
          : [],
        passwordResets: Array.isArray(parsed.passwordResets)
          ? parsed.passwordResets
          : [],
      };
    } catch {
      return {
        users: [],
        spaces: [],
        notifications: [],
        verifications: [],
        passwordResets: [],
      };
    }
  }

  let db: CollabDatabase = loadDatabase();
  let writeChain: Promise<void> = Promise.resolve();

  function persistDatabase(): void {
    const snapshot = JSON.stringify(db, null, 2);
    writeChain = writeChain
      .then(async () => {
        await fs.promises.mkdir(dataDir, { recursive: true });
        const tmpPath = `${resolvedDbFile}.${process.pid}.${crypto.randomBytes(3).toString("hex")}.tmp`;
        await fs.promises.writeFile(tmpPath, snapshot, "utf8");
        await fs.promises.rename(tmpPath, resolvedDbFile);
      })
      .catch((err) => {
        console.error("Collaboration DB write error:", err);
      });
  }

  function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
    const authHeader = req.headers.authorization || "";
    const bearerToken = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : "";
    const cookies = parseCookies(req);
    const cookieToken = cookies[SESSION_COOKIE_NAME] || "";

    const usedCookieOnly = !bearerToken && Boolean(cookieToken);
    if (usedCookieOnly && !verifyCsrfForCookieMutation(req)) {
      res.status(403).json({ error: "Requête non autorisée (protection CSRF)." });
      return;
    }

    const token = bearerToken || cookieToken;
    if (!token) {
      res.status(401).json({ error: "Authentification requise." });
      return;
    }
    const userId = verifySessionToken(token);
    if (!userId) {
      res.status(401).json({ error: "Session expirée ou invalide." });
      return;
    }
    const user = db.users.find((u) => u.id === userId);
    if (!user) {
      res.status(401).json({ error: "Compte utilisateur introuvable." });
      return;
    }
    req.authUser = user;
    req.authToken = token;
    next();
  }

  function createVerificationCode(
    userId: string,
    channel: "email" | "sms",
    target: string
  ): { code: string; expiresInSec: number } {
    db.verifications = db.verifications.filter(
      (v) => !(v.userId === userId && v.channel === channel && !v.verifiedAt)
    );
    const code = String(crypto.randomInt(100000, 1000000));
    const { hash, salt } = hashSecretValue(code);
    db.verifications.unshift({
      id: `ver-${crypto.randomBytes(6).toString("hex")}`,
      userId,
      channel,
      target,
      codeHash: hash,
      codeSalt: salt,
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + OTP_TTL_MS).toISOString(),
      attempts: 0,
    });
    if (db.verifications.length > 500) {
      db.verifications = db.verifications.slice(0, 500);
    }
    return { code, expiresInSec: Math.floor(OTP_TTL_MS / 1000) };
  }

  function findUserByIdentifier(rawIdentifier: string): StoredUser | undefined {
    const norm = normalizeAlgerianPhone(rawIdentifier) || normalizeIdentifier(rawIdentifier);
    if (!norm) return undefined;
    return db.users.find(
      (u) =>
        u.normalizedId === norm ||
        (u.normalizedEmail && u.normalizedEmail === norm) ||
        (u.normalizedPhone && u.normalizedPhone === norm) ||
        (norm.startsWith("+213") && normalizeAlgerianPhone(u.phone || "") === norm)
    );
  }

  function findSpaceAndInvitationByTokenOrCode(rawInput: string): {
    space: StoredSpace;
    invitation: StoredInvitation;
  } | null {
    const cleaned = cleanStr(rawInput, 128);
    if (!cleaned) return null;
    const upper = cleaned.toUpperCase();
    for (const space of db.spaces) {
      if (refreshExpiredInvitations(space)) {
        persistDatabase();
      }
      const inv = space.invitations.find(
        (i) => i.token === cleaned || (i.code && i.code.toUpperCase() === upper)
      );
      if (inv) {
        return { space, invitation: inv };
      }
    }
    return null;
  }

  interface StreamClient {
    userId: string;
    res: Response;
  }
  const streamSubscribers = new Map<string, Set<StreamClient>>();

  function notifySpaceSubscribers(spaceId: string, eventName = "sync") {
    const clients = streamSubscribers.get(spaceId);
    if (!clients || clients.size === 0) return;
    const space = db.spaces.find((s) => s.id === spaceId);
    for (const client of Array.from(clients)) {
      try {
        if (!space) {
          client.res.write(`event: revoked\ndata: {}\n\n`);
          client.res.end();
          clients.delete(client);
          continue;
        }
        const isOwner = space.ownerId === client.userId;
        const member = space.members.find((m) => m.userId === client.userId);
        if (!isOwner && (!member || member.status !== "active")) {
          client.res.write(`event: revoked\ndata: {}\n\n`);
          client.res.end();
          clients.delete(client);
          continue;
        }
        client.res.write(`event: ${eventName}\ndata: {"ts":${Date.now()}}\n\n`);
      } catch {
        clients.delete(client);
      }
    }
  }

  function getCallerAccess(space: StoredSpace, userId: string): {
    isOwner: boolean;
    member: StoredMember | null;
    permissions: CollabPermissions;
  } | null {
    const owner = space.ownerId === userId;
    const member = space.members.find((m) => m.userId === userId) || null;
    if (owner) {
      return {
        isOwner: true,
        member,
        permissions: { ...OWNER_PERMISSIONS },
      };
    }
    if (!member || member.status !== "active") {
      return null;
    }
    return {
      isOwner: false,
      member,
      permissions: resolveMemberPermissions(member.permissions, member.role),
    };
  }

  function canCallerSeeTrousseauItem(
    space: StoredSpace,
    isOwner: boolean,
    userId: string,
    permissions: CollabPermissions,
    item: StoredTrousseauItem
  ): boolean {
    if (isOwner) return true;
    if (!permissions.viewTrousseau) return false;
    if (item.visibleToMembers === false) return false;

    const hiddenCats = Array.isArray(space.settings.hiddenTrousseauCategories)
      ? space.settings.hiddenTrousseauCategories
      : [];
    if (hiddenCats.length > 0) {
      const itemNorm = normalizeCategoryKey(item.categoryLabel);
      const isHiddenCat = hiddenCats.some((hc) => {
        const cleanHc = hc.trim().toLowerCase();
        return (
          cleanHc === item.categoryLabel.trim().toLowerCase() ||
          normalizeCategoryKey(hc) === itemNorm
        );
      });
      if (isHiddenCat) return false;
    }

    if (
      Array.isArray(item.visibleMemberIds) &&
      item.visibleMemberIds.length > 0 &&
      !item.visibleMemberIds.includes(userId)
    ) {
      return false;
    }
    return true;
  }

  function canCallerSeeTask(
    isOwner: boolean,
    userId: string,
    permissions: CollabPermissions,
    task: StoredTask
  ): boolean {
    if (isOwner) return true;
    if (permissions.viewTasks) return true;
    if (permissions.viewAssignedTasks && task.assigneeUserId === userId) {
      return true;
    }
    return false;
  }

  function canCallerSeeEvent(
    isOwner: boolean,
    userId: string,
    permissions: CollabPermissions,
    ev: StoredEvent
  ): boolean {
    if (isOwner) return true;
    if (!permissions.viewPlanning) return false;
    if (ev.visibleToMembers === false) return false;
    if (
      Array.isArray(ev.visibleMemberIds) &&
      ev.visibleMemberIds.length > 0 &&
      !ev.visibleMemberIds.includes(userId)
    ) {
      return false;
    }
    return true;
  }

  function canCallerSeePoll(
    isOwner: boolean,
    userId: string,
    poll: StoredPoll
  ): boolean {
    if (isOwner) return true;
    if (
      Array.isArray(poll.invitedMemberIds) &&
      poll.invitedMemberIds.length > 0 &&
      !poll.invitedMemberIds.includes(userId)
    ) {
      return false;
    }
    return true;
  }

  function addActivityAndNotifications(params: {
    space: StoredSpace;
    category: StoredActivity["category"];
    notifCategory: StoredNotification["category"];
    actorId: string;
    actorName: string;
    actorAvatar: AvatarVariant;
    headline: string;
    detail: string;
    notifyMemberPermission?: PermissionKey;
    directRecipientUserId?: string;
    directRecipientUserIds?: string[];
    ownerOnlyNotification?: boolean;
    targetType?: StoredNotification["targetType"];
    targetId?: string;
  }) {
    const nowIso = new Date().toISOString();
    const activity: StoredActivity = {
      id: `act-${crypto.randomBytes(6).toString("hex")}`,
      category: params.category,
      actorId: params.actorId,
      actorName: params.actorName,
      actorAvatar: params.actorAvatar,
      headline: params.headline,
      detail: params.detail,
      timestamp: nowIso,
    };
    params.space.activities.unshift(activity);
    if (params.space.activities.length > 250) {
      params.space.activities = params.space.activities.slice(0, 250);
    }

    if (!params.space.settings.notificationsEnabled) return;

    const recipients = new Set<string>();
    if (params.directRecipientUserId) {
      if (params.directRecipientUserId !== params.actorId) {
        recipients.add(params.directRecipientUserId);
      }
    } else if (Array.isArray(params.directRecipientUserIds)) {
      for (const uid of params.directRecipientUserIds) {
        if (uid && uid !== params.actorId) recipients.add(uid);
      }
    } else {
      if (params.space.ownerId !== params.actorId) {
        recipients.add(params.space.ownerId);
      }
      if (!params.ownerOnlyNotification) {
        for (const m of params.space.members) {
          if (m.userId === params.actorId || m.status !== "active") continue;
          const perms = resolveMemberPermissions(m.permissions, m.role);
          if (!params.notifyMemberPermission || perms[params.notifyMemberPermission]) {
            recipients.add(m.userId);
          }
        }
      }
    }

    for (const recipientUserId of recipients) {
      db.notifications.unshift({
        id: `notif-${crypto.randomBytes(6).toString("hex")}`,
        recipientUserId,
        spaceId: params.space.id,
        category: params.notifCategory,
        actorName: params.actorName,
        actorAvatar: params.actorAvatar,
        title: params.headline,
        detail: params.detail,
        targetType: params.targetType,
        targetId: params.targetId,
        read: false,
        timestamp: nowIso,
      });
    }
    if (db.notifications.length > 600) {
      db.notifications = db.notifications.slice(0, 600);
    }
  }

  function buildSpaceSummary(space: StoredSpace, userId: string) {
    const access = getCallerAccess(space, userId);
    if (!access) return null;
    const activeCount = space.members.filter((m) => m.status === "active").length;
    return {
      id: space.id,
      title: space.title,
      ownerId: space.ownerId,
      ownerName: space.ownerName,
      weddingDate: space.weddingDate,
      memberCount: activeCount,
      isOwner: access.isOwner,
      myRole: access.isOwner ? ("owner" as const) : access.member?.role || "member",
      myStatus: access.isOwner
        ? ("active" as const)
        : access.member?.status || "active",
      myPermissions: access.permissions,
    };
  }

  function buildFilteredSnapshot(space: StoredSpace, userId: string) {
    if (refreshExpiredInvitations(space)) {
      persistDatabase();
    }
    const access = getCallerAccess(space, userId);
    if (!access) return null;

    const { isOwner, permissions } = access;

    const visibleActivities = space.activities.filter((act) => {
      if (isOwner) return true;
      if (act.category === "tasks") {
        return permissions.viewTasks || permissions.viewAssignedTasks;
      }
      if (act.category === "trousseau") return permissions.viewTrousseau;
      if (act.category === "planning") return permissions.viewPlanning;
      if (act.category === "ideas") return permissions.viewSharedIdeas;
      if (act.category === "polls") return permissions.votePolls;
      if (act.category === "discussions") return permissions.participateDiscussions;
      return false;
    });

    const membersForCaller = isOwner
      ? space.members.map((m) => ({
          ...m,
          permissions: resolveMemberPermissions(m.permissions, m.role),
        }))
      : space.members
          .filter(
            (m) =>
              m.status === "active" &&
              (permissions.viewTeamMembers ||
                m.role === "owner" ||
                m.userId === userId)
          )
          .map((m) => ({
            id: m.id,
            userId: m.userId,
            name: m.name,
            emailOrPhone: "",
            relation: m.relation,
            role: m.role,
            status: m.status,
            joinedAt: m.joinedAt,
            avatarVariant: m.avatarVariant,
            permissions:
              m.userId === userId ? permissions : presetPermissions("viewer"),
          }));

    const trousseauForCaller = (() => {
      if (isOwner) {
        return space.trousseau.map((item) => ({
          ...item,
          visibleToMembers: item.visibleToMembers !== false,
          visibleMemberIds: Array.isArray(item.visibleMemberIds)
            ? item.visibleMemberIds
            : [],
          showPriceToMembers: item.showPriceToMembers !== false,
          showStatusToMembers: item.showStatusToMembers !== false,
          allowComments: item.allowComments !== false,
          allowSuggestions: item.allowSuggestions !== false,
          allowEditing: item.allowEditing !== false,
          reviews: Array.isArray(item.reviews) ? item.reviews : [],
        }));
      }
      return space.trousseau
        .filter((item) =>
          canCallerSeeTrousseauItem(space, false, userId, permissions, item)
        )
        .map((item) => {
          const hidePrice = item.showPriceToMembers === false;
          const hideStatus = item.showStatusToMembers === false;
          return {
            id: item.id,
            name: item.name,
            categoryLabel: item.categoryLabel,
            quantity: item.quantity,
            priceDA: hidePrice ? 0 : item.priceDA,
            purchased: hideStatus ? false : item.purchased,
            description: item.description,
            imageUrl: item.imageUrl,
            gallery: item.gallery,
            notes: item.notes,
            visibleToMembers: true,
            visibleMemberIds: Array.isArray(item.visibleMemberIds)
              ? item.visibleMemberIds
              : [],
            showPriceToMembers: !hidePrice,
            showStatusToMembers: !hideStatus,
            allowComments: item.allowComments !== false,
            allowSuggestions: item.allowSuggestions !== false,
            allowEditing: item.allowEditing !== false,
            priceHidden: hidePrice,
            statusHidden: hideStatus,
            reviews: Array.isArray(item.reviews) ? item.reviews : [],
            createdBy: item.createdBy,
            createdAt: item.createdAt,
          };
        });
    })();

    const allSuggestions = Array.isArray(space.suggestions)
      ? space.suggestions
      : [];
    const suggestionsForCaller = isOwner
      ? allSuggestions
      : allSuggestions.filter((s) => s.authorId === userId);

    const tasksForCaller = space.tasks
      .filter((t) => canCallerSeeTask(isOwner, userId, permissions, t))
      .map(normalizeTask);

    const planningForCaller = space.planning
      .filter((ev) => canCallerSeeEvent(isOwner, userId, permissions, ev))
      .map((ev) => ({
        ...ev,
        visibleToMembers: ev.visibleToMembers !== false,
        visibleMemberIds: Array.isArray(ev.visibleMemberIds)
          ? ev.visibleMemberIds
          : [],
      }));

    const allEventSuggestions = Array.isArray(space.eventSuggestions)
      ? space.eventSuggestions
      : [];
    const eventSuggestionsForCaller = isOwner
      ? allEventSuggestions
      : allEventSuggestions.filter(
          (es) =>
            es.authorId === userId &&
            planningForCaller.some((ev) => ev.id === es.eventId)
        );

    const ideasForCaller =
      isOwner || permissions.viewSharedIdeas
        ? space.ideas.map((idea) => ({
            ...idea,
            likes: Array.isArray(idea.likes) ? idea.likes : [],
            sharesCount: idea.sharesCount || 0,
            comments: Array.isArray(idea.comments) ? idea.comments : [],
          }))
        : [];

    const allPolls = Array.isArray(space.polls) ? space.polls : [];
    const pollsForCaller = allPolls.filter((p) =>
      canCallerSeePoll(isOwner, userId, p)
    );

    const visibleTaskIds = new Set(tasksForCaller.map((t) => t.id));
    const visibleItemIds = new Set(trousseauForCaller.map((i) => i.id));
    const visibleEventIds = new Set(planningForCaller.map((e) => e.id));
    const visibleIdeaIds = new Set(ideasForCaller.map((i) => i.id));
    const visiblePollIds = new Set(pollsForCaller.map((p) => p.id));

    const allComments = Array.isArray(space.comments) ? space.comments : [];
    const commentsForCaller = allComments.filter((cmt) => {
      if (isOwner) return true;
      if (cmt.targetType === "task") return visibleTaskIds.has(cmt.targetId);
      if (cmt.targetType === "trousseau") return visibleItemIds.has(cmt.targetId);
      if (cmt.targetType === "event") return visibleEventIds.has(cmt.targetId);
      if (cmt.targetType === "idea") return visibleIdeaIds.has(cmt.targetId);
      if (cmt.targetType === "poll") return visiblePollIds.has(cmt.targetId);
      if (cmt.targetType === "general") return permissions.participateDiscussions;
      return false;
    });

    return {
      space: buildSpaceSummary(space, userId),
      settings: isOwner
        ? {
            ...space.settings,
            hiddenTrousseauCategories: Array.isArray(
              space.settings.hiddenTrousseauCategories
            )
              ? space.settings.hiddenTrousseauCategories
              : [],
          }
        : {
            defaultInviteRole: "member" as const,
            notificationsEnabled: space.settings.notificationsEnabled,
            allowJoinRequests: false,
            hiddenTrousseauCategories: [],
          },
      members: membersForCaller,
      invitations: isOwner ? space.invitations : [],
      joinRequests: isOwner ? space.joinRequests : [],
      tasks: tasksForCaller,
      trousseau: trousseauForCaller,
      suggestions: suggestionsForCaller,
      planning: planningForCaller,
      eventSuggestions: eventSuggestionsForCaller,
      ideas: ideasForCaller,
      comments: commentsForCaller,
      polls: pollsForCaller,
      activities: visibleActivities,
      history: isOwner ? space.activities : [],
      notifications: db.notifications.filter(
        (n) => n.recipientUserId === userId && n.spaceId === space.id
      ),
    };
  }

  function listSpacesForUser(userId: string) {
    return db.spaces
      .map((sp) => buildSpaceSummary(sp, userId))
      .filter((s): s is NonNullable<typeof s> => s !== null);
  }

  const router = express.Router();

  router.get("/health", (_req: Request, res: Response) => {
    res.json({ ok: true, ts: Date.now() });
  });

  // Register account (server-hashed password via scrypt, persists MARIÉE vs MEMBRE profileType)
  router.post("/auth/register", (req: Request, res: Response) => {
    const firstName = cleanStr(req.body?.firstName, 50);
    const lastName = cleanStr(req.body?.lastName, 50);
    const rawName = cleanStr(req.body?.name, 80);
    const name = rawName || [firstName, lastName].filter(Boolean).join(" ").trim();
    const rawEmail = cleanStr(req.body?.email, 120);
    const rawPhone = cleanStr(req.body?.phone, 40);
    const rawEmailOrPhone = cleanStr(req.body?.emailOrPhone, 120);
    const email = rawEmail.toLowerCase();
    const phoneInput = rawPhone || (!rawEmail && !rawEmailOrPhone.includes("@") ? rawEmailOrPhone : "");
    const normalizedPhone = phoneInput ? normalizeAlgerianPhone(phoneInput) : undefined;
    const phone = normalizedPhone || "";
    const emailOrPhone = email || phone || rawEmailOrPhone;
    const password =
      typeof req.body?.password === "string" ? req.body.password : "";
    const weddingDate = cleanStr(req.body?.weddingDate, 20);
    const rememberMe = req.body?.rememberMe !== false;

    const rawProfileType = req.body?.profileType || req.body?.accountType;
    const isMember = rawProfileType === "MEMBRE" || rawProfileType === "member";
    const profileType: ProfileType = isMember ? "MEMBRE" : "MARIÉE";

    if (!name || !emailOrPhone) {
      res.status(400).json({
        error:
          "Veuillez renseigner votre prénom, nom et votre email ou téléphone.",
      });
      return;
    }

    if (!isStrongPassword(password)) {
      res.status(400).json({
        error:
          "Le mot de passe doit contenir au moins 6 caractères, une lettre et un chiffre.",
      });
      return;
    }

    if (email && (email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
      res.status(400).json({
        error: "Veuillez saisir une adresse email valide.",
      });
      return;
    }

    if (phoneInput && !normalizedPhone) {
      res.status(400).json({
        error: "Veuillez saisir un numéro algérien valide (0551234567 ou +213551234567).",
      });
      return;
    }

    const normalizedEmail = email ? normalizeIdentifier(email) : undefined;
    const normalizedId = normalizedEmail || normalizedPhone || normalizeIdentifier(emailOrPhone);

    if (normalizedEmail && findUserByIdentifier(normalizedEmail)) {
      res.status(409).json({
        error: "Un compte existe déjà avec cette adresse email.",
      });
      return;
    }
    if (normalizedPhone && findUserByIdentifier(normalizedPhone)) {
      res.status(409).json({
        error: "Un compte existe déjà avec ce numéro de téléphone.",
      });
      return;
    }

    if (!email && phone) {
      res.status(503).json({
        error: "L'inscription par téléphone est momentanément indisponible : aucun service d'envoi SMS n'est configuré.",
      });
      return;
    }
    if (findUserByIdentifier(normalizedId)) {
      res.status(409).json({
        error: "Un compte existe déjà avec cet identifiant.",
      });
      return;
    }

    const { hash, salt } = hashPassword(password);
    const user: StoredUser = {
      id: `usr-${crypto.randomBytes(6).toString("hex")}`,
      name,
      firstName: firstName || undefined,
      lastName: lastName || undefined,
      email: email || (emailOrPhone.includes("@") ? emailOrPhone : undefined),
      normalizedEmail:
        normalizedEmail || (emailOrPhone.includes("@") ? normalizedId : undefined),
      phone: phone || (!emailOrPhone.includes("@") ? emailOrPhone : undefined),
      normalizedPhone:
        normalizedPhone || (!emailOrPhone.includes("@") ? normalizedId : undefined),
      emailOrPhone,
      normalizedId,
      passwordHash: hash,
      passwordSalt: salt,
      profileType,
      accountStatus: "pending_verification",
      emailVerified: false,
      phoneVerified: false,
      weddingDate: weddingDate || undefined,
      createdAt: new Date().toISOString(),
    };
    db.users.push(user);

    if (profileType === "MARIÉE") {
      const spaceId = `spc-${crypto.randomBytes(6).toString("hex")}`;
      const space: StoredSpace = {
        id: spaceId,
        title: `Mariage de ${name}`,
        joinCode: crypto.randomBytes(4).toString("hex").toUpperCase(),
        ownerId: user.id,
        ownerName: name,
        weddingDate: weddingDate || "2026-07-18",
        settings: {
          defaultInviteRole: "member",
          notificationsEnabled: true,
          allowJoinRequests: true,
          hiddenTrousseauCategories: [],
        },
        members: [
          {
            id: `mem-${crypto.randomBytes(5).toString("hex")}`,
            userId: user.id,
            name,
            emailOrPhone,
            relation: "mariée",
            role: "owner",
            status: "active",
            joinedAt: new Date().toISOString(),
            avatarVariant: "bride",
            permissions: { ...OWNER_PERMISSIONS },
          },
        ],
        invitations: [],
        joinRequests: [],
        tasks: [],
        trousseau: [],
        suggestions: [],
        planning: [],
        eventSuggestions: [],
        ideas: [],
        comments: [],
        polls: [],
        activities: [],
        createdAt: new Date().toISOString(),
      };
      db.spaces.unshift(space);
    }

    const initialChannel: "email" | "sms" = user.email ? "email" : "sms";
    const target = user.email || user.phone || user.emailOrPhone;
    const otp = createVerificationCode(user.id, initialChannel, target);

    persistDatabase();
    const token = signSessionToken(user.id);
    setSessionCookie(req, res, token, rememberMe);

    res.status(201).json({
      token,
      user: serializeUser(user),
      spaces: listSpacesForUser(user.id),
      verification: {
        channel: initialChannel,
        target,
        expiresInSec: otp.expiresInSec,
        ...(initialChannel === "sms" || hasExternalDeliveryConfigured(initialChannel)
          ? {}
          : { previewCode: otp.code }),
      },
    });
  });

  router.post(
    "/auth/verify-code",
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const user = req.authUser!;
      const channel = req.body?.channel === "sms" ? "sms" : "email";
      const code = cleanStr(req.body?.code, 12).replace(/\s+/g, "");

      if (channel === "sms") {
        res.status(503).json({ error: "La vérification SMS n'est pas configurée sur ce serveur." });
        return;
      }

      if (!/^\d{6}$/.test(code)) {
        res.status(400).json({ error: "Veuillez saisir un code à 6 chiffres." });
        return;
      }

      const record = db.verifications.find(
        (v) => v.userId === user.id && v.channel === channel && !v.verifiedAt
      );
      if (!record) {
        res.status(404).json({
          error:
            "Aucun code de vérification actif. Veuillez en demander un nouveau.",
        });
        return;
      }

      if (new Date(record.expiresAt).getTime() <= Date.now()) {
        res.status(410).json({
          error:
            "Ce code a expiré. Cliquez sur Renvoyer pour recevoir un nouveau code.",
        });
        return;
      }

      if (record.attempts >= 5) {
        res.status(429).json({
          error: "Trop de tentatives. Demandez un nouveau code de vérification.",
        });
        return;
      }

      record.attempts += 1;
      if (!verifySecretValue(code, record.codeSalt, record.codeHash)) {
        persistDatabase();
        res.status(400).json({ error: "Code de vérification incorrect." });
        return;
      }

      record.verifiedAt = new Date().toISOString();
      if (channel === "email") {
        user.emailVerified = true;
      } else {
        user.phoneVerified = true;
      }
      user.accountStatus = "active";

      persistDatabase();
      res.json({
        ok: true,
        user: serializeUser(user),
        spaces: listSpacesForUser(user.id),
      });
    }
  );

  router.post(
    "/auth/resend-code",
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const user = req.authUser!;
      const channel = req.body?.channel === "sms" ? "sms" : "email";
      if (channel === "sms") {
        res.status(503).json({ error: "Le renvoi de code SMS n'est pas configuré sur ce serveur." });
        return;
      }
      const target = user.email || user.emailOrPhone;

      if (!target) {
        res.status(400).json({
          error:
            "Aucune adresse email ou numéro de téléphone associé à ce compte.",
        });
        return;
      }

      const previousCode = db.verifications.find(
        (record) => record.userId === user.id && record.channel === channel && !record.verifiedAt
      );
      if (previousCode && Date.now() - new Date(previousCode.createdAt).getTime() < 60_000) {
        res.status(429).json({ error: "Veuillez attendre une minute avant de demander un nouveau code." });
        return;
      }

      const otp = createVerificationCode(user.id, channel, target);
      persistDatabase();

      res.json({
        ok: true,
        verification: {
          channel,
          target,
          expiresInSec: otp.expiresInSec,
          ...(hasExternalDeliveryConfigured(channel)
            ? {}
            : { previewCode: otp.code }),
        },
      });
    }
  );

  router.post("/auth/login", (req: Request, res: Response) => {
    const emailOrPhone = cleanStr(
      req.body?.identifier || req.body?.emailOrPhone,
      120
    );
    const password =
      typeof req.body?.password === "string" ? req.body.password : "";
    const rememberMe = req.body?.rememberMe !== false;

    if (!emailOrPhone || !password) {
      res.status(400).json({ error: "Identifiant et mot de passe requis." });
      return;
    }

    const user = findUserByIdentifier(emailOrPhone);
    if (!user || !verifyPassword(password, user.passwordSalt, user.passwordHash)) {
      res
        .status(401)
        .json({ error: "Email/téléphone ou mot de passe incorrect." });
      return;
    }

    const token = signSessionToken(user.id);
    setSessionCookie(req, res, token, rememberMe);

    res.json({
      token,
      user: serializeUser(user),
      spaces: listSpacesForUser(user.id),
    });
  });

  router.post("/auth/logout", (req: Request, res: Response) => {
    clearSessionCookie(req, res);
    res.json({ ok: true });
  });

  router.get("/auth/me", requireAuth, (req: AuthedRequest, res: Response) => {
    const user = req.authUser!;
    const freshToken = signSessionToken(user.id);
    res.json({
      token: freshToken,
      user: serializeUser(user),
      spaces: listSpacesForUser(user.id),
    });
  });

  router.patch(
    "/auth/profile",
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const user = req.authUser!;
      const firstName = cleanStr(req.body?.firstName, 50);
      const lastName = cleanStr(req.body?.lastName, 50);
      const rawName = cleanStr(req.body?.name, 80);
      const email = cleanStr(req.body?.email, 120);
      const phone = cleanStr(req.body?.phone, 40);

      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        res
          .status(400)
          .json({ error: "Veuillez saisir une adresse email valide." });
        return;
      }

      if (email) {
        const normEmail = normalizeIdentifier(email);
        const conflict = findUserByIdentifier(normEmail);
        if (conflict && conflict.id !== user.id) {
          res
            .status(409)
            .json({ error: "Cette adresse email est déjà utilisée." });
          return;
        }
        user.email = email;
        user.normalizedEmail = normEmail;
      }

      if (phone) {
        const normPhone = normalizeIdentifier(phone);
        const conflict = findUserByIdentifier(normPhone);
        if (conflict && conflict.id !== user.id) {
          res
            .status(409)
            .json({ error: "Ce numéro de téléphone est déjà utilisé." });
          return;
        }
        user.phone = phone;
        user.normalizedPhone = normPhone;
      }

      if (firstName) user.firstName = firstName;
      if (lastName) user.lastName = lastName;
      const computedName =
        rawName ||
        [user.firstName, user.lastName].filter(Boolean).join(" ").trim();
      if (computedName) {
        user.name = computedName;
        for (const sp of db.spaces) {
          if (sp.ownerId === user.id) {
            sp.ownerName = computedName;
          }
          const m = sp.members.find((mem) => mem.userId === user.id);
          if (m) m.name = computedName;
        }
      }

      if (email) {
        user.emailOrPhone = email;
        user.normalizedId = normalizeIdentifier(email);
      } else if (phone && !user.email) {
        user.emailOrPhone = phone;
        user.normalizedId = normalizeIdentifier(phone);
      }

      persistDatabase();
      res.json({
        user: serializeUser(user),
        spaces: listSpacesForUser(user.id),
      });
    }
  );

  router.post(
    "/favorites/toggle",
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const user = req.authUser!;
      const kind = req.body?.kind === "idea" ? "idea" : "item";
      const targetId = cleanStr(req.body?.targetId, 128);
      if (!targetId) {
        res.status(400).json({ error: "Identifiant de favori manquant." });
        return;
      }

      if (!user.favorites) {
        user.favorites = { itemIds: [], ideaIds: [] };
      }
      const bucket =
        kind === "idea" ? user.favorites.ideaIds : user.favorites.itemIds;
      const idx = bucket.indexOf(targetId);
      let added = false;
      if (idx === -1) {
        bucket.unshift(targetId);
        added = true;
      } else {
        bucket.splice(idx, 1);
      }

      persistDatabase();
      res.json({
        added,
        user: serializeUser(user),
      });
    }
  );

  router.post("/auth/forgot-password", (req: Request, res: Response) => {
    const identifier = cleanStr(req.body?.identifier, 120);
    if (!identifier) {
      res.status(400).json({
        error: "Veuillez saisir votre adresse email ou numéro de téléphone.",
      });
      return;
    }

    const user = findUserByIdentifier(identifier);
    if (!user) {
      res.json({
        ok: true,
        message:
          "Si un compte correspond à cet identifiant, un lien de réinitialisation a été envoyé.",
      });
      return;
    }

    db.passwordResets = db.passwordResets.filter(
      (r) => !(r.userId === user.id && !r.usedAt)
    );

    const resetToken = `rst_${crypto.randomBytes(16).toString("hex")}`;
    const resetCode = String(crypto.randomInt(100000, 1000000));
    const salt = crypto.randomBytes(16).toString("hex");

    db.passwordResets.unshift({
      id: `prs-${crypto.randomBytes(6).toString("hex")}`,
      userId: user.id,
      identifier: user.email || user.emailOrPhone,
      tokenHash: hashSecretValue(resetToken, salt).hash,
      codeHash: hashSecretValue(resetCode, salt).hash,
      salt,
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + RESET_TTL_MS).toISOString(),
    });
    if (db.passwordResets.length > 300) {
      db.passwordResets = db.passwordResets.slice(0, 300);
    }
    persistDatabase();

    res.json({
      ok: true,
      message:
        "Vérifiez votre boîte mail ou SMS pour réinitialiser votre mot de passe.",
      ...(hasExternalDeliveryConfigured("email")
        ? {}
        : { previewResetToken: resetToken, previewResetCode: resetCode }),
    });
  });

  router.post("/auth/reset-password", (req: Request, res: Response) => {
    const tokenOrCode = cleanStr(req.body?.tokenOrCode, 128);
    const identifier = cleanStr(req.body?.identifier, 120);
    const newPassword =
      typeof req.body?.newPassword === "string" ? req.body.newPassword : "";

    if (!tokenOrCode) {
      res.status(400).json({
        error: "Lien ou code de réinitialisation requis.",
      });
      return;
    }

    if (!isStrongPassword(newPassword)) {
      res.status(400).json({
        error:
          "Le mot de passe doit contenir au moins 6 caractères, une lettre et un chiffre.",
      });
      return;
    }

    const now = Date.now();
    const matchedUser = identifier ? findUserByIdentifier(identifier) : undefined;
    const record = db.passwordResets.find((r) => {
      if (r.usedAt || new Date(r.expiresAt).getTime() <= now) return false;
      if (matchedUser && r.userId !== matchedUser.id) return false;
      return (
        verifySecretValue(tokenOrCode, r.salt, r.tokenHash) ||
        verifySecretValue(tokenOrCode, r.salt, r.codeHash)
      );
    });

    if (!record) {
      res.status(400).json({
        error: "Ce lien ou code de réinitialisation est invalide ou expiré.",
      });
      return;
    }

    const user = db.users.find((u) => u.id === record.userId);
    if (!user) {
      res.status(404).json({ error: "Compte utilisateur introuvable." });
      return;
    }

    const { hash, salt } = hashPassword(newPassword);
    user.passwordHash = hash;
    user.passwordSalt = salt;
    user.accountStatus = "active";
    record.usedAt = new Date().toISOString();

    persistDatabase();
    res.json({ ok: true });
  });

  // Initialize / create bride workspace (MARIÉE / OWNER only)
  router.post(
    "/spaces/init",
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const user = req.authUser!;
      if (user.profileType === "MEMBRE") {
        res.status(403).json({
          error:
            "Un compte Membre ne peut pas créer son propre espace. Utilisez un code ou lien d'invitation pour rejoindre celui de la mariée.",
        });
        return;
      }
      let space = db.spaces.find((s) => s.ownerId === user.id);

      const weddingDate =
        cleanStr(req.body?.weddingDate, 20) || user.weddingDate || "2026-07-18";
      const brideTitle =
        cleanStr(req.body?.title, 80) || `Mariage de ${user.name}`;

      if (!space) {
        space = {
          id: `spc-${crypto.randomBytes(6).toString("hex")}`,
          title: brideTitle,
          joinCode: crypto.randomBytes(4).toString("hex").toUpperCase(),
          ownerId: user.id,
          ownerName: user.name,
          weddingDate,
          settings: {
            defaultInviteRole: "member",
            notificationsEnabled: true,
            allowJoinRequests: true,
            hiddenTrousseauCategories: [],
          },
          members: [
            {
              id: `mem-${crypto.randomBytes(5).toString("hex")}`,
              userId: user.id,
              name: user.name,
              emailOrPhone: user.emailOrPhone,
              relation: "mariée",
              role: "owner",
              status: "active",
              joinedAt: new Date().toISOString(),
              avatarVariant: "bride",
              permissions: { ...OWNER_PERMISSIONS },
            },
          ],
          invitations: [],
          joinRequests: [],
          tasks: [],
          trousseau: [],
          suggestions: [],
          planning: [],
          eventSuggestions: [],
          ideas: [],
          comments: [],
          polls: [],
          activities: [],
          createdAt: new Date().toISOString(),
        };

        const seedTasks = Array.isArray(req.body?.tasks) ? req.body.tasks : [];
        for (const t of seedTasks.slice(0, 60)) {
          const title = cleanStr(t?.title, 120);
          if (!title) continue;
          const completed = Boolean(t?.completed);
          space.tasks.push({
            id: `ctsk-${crypto.randomBytes(5).toString("hex")}`,
            title,
            dueDate: cleanStr(t?.dueDate, 20) || "2026-06-15",
            category: cleanStr(t?.category, 40) || "Préparatifs",
            priority: "medium",
            status: completed ? "done" : "todo",
            completed,
            subtasks: [],
            attachments: [],
            progress: completed ? 100 : 0,
            createdBy: user.name,
            createdAt: new Date().toISOString(),
          });
        }

        const seedTrousseau = Array.isArray(req.body?.trousseau)
          ? req.body.trousseau
          : [];
        for (const item of seedTrousseau.slice(0, 60)) {
          const name = cleanStr(item?.name, 120);
          if (!name) continue;
          space.trousseau.push({
            id: `ctro-${crypto.randomBytes(5).toString("hex")}`,
            name,
            categoryLabel: cleanStr(item?.categoryLabel, 60) || "Trousseau",
            quantity: Math.max(1, Math.min(99, Number(item?.quantity) || 1)),
            priceDA: Math.max(0, Number(item?.priceDA) || 0),
            purchased: Boolean(item?.purchased),
            notes: cleanStr(item?.notes, 200) || undefined,
            visibleToMembers: true,
            visibleMemberIds: [],
            showPriceToMembers: true,
            showStatusToMembers: true,
            allowComments: true,
            allowSuggestions: true,
            allowEditing: true,
            reviews: [],
            createdBy: user.name,
            createdAt: new Date().toISOString(),
          });
        }

        const seedEvents = Array.isArray(req.body?.planning)
          ? req.body.planning
          : [];
        for (const ev of seedEvents.slice(0, 40)) {
          const title = cleanStr(ev?.title, 120);
          if (!title) continue;
          space.planning.push({
            id: `cevt-${crypto.randomBytes(5).toString("hex")}`,
            title,
            date: cleanStr(ev?.date, 20) || "2026-06-20",
            time: cleanStr(ev?.time, 10) || "15:00",
            location: cleanStr(ev?.location, 100) || "Alger",
            notes: cleanStr(ev?.notes, 200) || undefined,
            visibleToMembers: true,
            visibleMemberIds: [],
            createdBy: user.name,
            createdAt: new Date().toISOString(),
          });
        }

        db.spaces.unshift(space);
        persistDatabase();
      }

      res.json({
        snapshot: buildFilteredSnapshot(space, user.id),
        spaces: listSpacesForUser(user.id),
      });
    }
  );

  router.get("/invitations/preview/:token", (req: Request, res: Response) => {
    const token = cleanStr(req.params.token, 128);
    if (!isValidEntityId(token)) {
      res.status(400).json({ error: "Code ou lien d'invitation invalide." });
      return;
    }
    const found = findSpaceAndInvitationByTokenOrCode(token);
    if (found) {
      const { space, invitation: inv } = found;
      res.json({
        token: inv.token,
        code: inv.code,
        spaceId: space.id,
        spaceTitle: space.title,
        ownerName: space.ownerName,
        weddingDate: space.weddingDate,
        inviteeLabel: inv.inviteeLabel,
        relation: inv.relation,
        presetRole: inv.presetRole,
        status: inv.status,
        expiresAt: inv.expiresAt,
      });
      return;
    }
    res
      .status(404)
      .json({ error: "Code ou lien d'invitation introuvable ou expiré." });
  });

  router.post(
    "/invitations/accept",
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const user = req.authUser!;
      const rawToken = cleanStr(req.body?.token || req.body?.code, 128);
      if (!isValidEntityId(rawToken)) {
        res.status(400).json({ error: "Code ou lien d'invitation invalide." });
        return;
      }

      const found = findSpaceAndInvitationByTokenOrCode(rawToken);
      if (!found) {
        res.status(404).json({ error: "Code ou lien d'invitation introuvable." });
        return;
      }

      const { space, invitation: inv } = found;

      if (space.ownerId === user.id) {
        res.status(400).json({
          error: "Vous êtes déjà la propriétaire de cet espace.",
        });
        return;
      }

      if (inv.status === "cancelled") {
        res
          .status(410)
          .json({ error: "Cette invitation a été annulée par la mariée." });
        return;
      }
      if (inv.status === "expired") {
        res.status(410).json({ error: "Cette invitation a expiré." });
        return;
      }
      if (inv.status === "declined") {
        res.status(410).json({ error: "Cette invitation a été refusée." });
        return;
      }
      if (inv.status === "accepted" && inv.acceptedByUserId !== user.id) {
        res.status(409).json({
          error: "Cette invitation a déjà été utilisée.",
        });
        return;
      }

      const existingMember = space.members.find((m) => m.userId === user.id);
      if (existingMember) {
        if (existingMember.status === "suspended") {
          res.status(403).json({
            error: "Votre accès à cet espace a été suspendu par la mariée.",
          });
          return;
        }
        if (inv.status === "pending") {
          res.status(409).json({
            error: "Vous êtes déjà membre de cet espace de collaboration.",
          });
          return;
        }
      } else {
        const avatar = inferAvatarVariant(inv.relation);
        space.members.push({
          id: `mem-${crypto.randomBytes(5).toString("hex")}`,
          userId: user.id,
          name: user.name,
          emailOrPhone: user.emailOrPhone,
          relation: inv.relation || "Proche",
          role: inv.presetRole,
          status: "active",
          joinedAt: new Date().toISOString(),
          avatarVariant: avatar,
          permissions: resolveMemberPermissions(inv.permissions, inv.presetRole),
        });
      }

      if (inv.status === "pending") {
        inv.status = "accepted";
        inv.acceptedByUserId = user.id;
        inv.acceptedByName = user.name;
        addActivityAndNotifications({
          space,
          category: "membership",
          notifCategory: "invite",
          actorId: user.id,
          actorName: user.name,
          actorAvatar: inferAvatarVariant(inv.relation),
          headline: `${user.name} a accepté votre invitation`,
          detail: `${inv.relation} a rejoint la collaboration`,
          targetType: "invite",
          targetId: inv.id,
        });
      }

      persistDatabase();
      notifySpaceSubscribers(space.id);
      res.json({
        snapshot: buildFilteredSnapshot(space, user.id),
        spaces: listSpacesForUser(user.id),
      });
    }
  );

  router.post(
    "/invitations/decline",
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const user = req.authUser!;
      const rawToken = cleanStr(req.body?.token || req.body?.code, 128);
      if (!isValidEntityId(rawToken)) {
        res.status(400).json({ error: "Jeton d'invitation invalide." });
        return;
      }

      const found = findSpaceAndInvitationByTokenOrCode(rawToken);
      if (!found) {
        res.status(404).json({ error: "Invitation introuvable." });
        return;
      }

      const { space, invitation: inv } = found;
      if (inv.status !== "pending") {
        res
          .status(409)
          .json({ error: "Cette invitation n'est plus en attente." });
        return;
      }
      inv.status = "declined";
      addActivityAndNotifications({
        space,
        category: "membership",
        notifCategory: "invite",
        actorId: user.id,
        actorName: user.name,
        actorAvatar: inferAvatarVariant(inv.relation),
        headline: `${user.name} a décliné l'invitation`,
        detail: inv.inviteeLabel,
        ownerOnlyNotification: true,
        targetType: "invite",
        targetId: inv.id,
      });
      persistDatabase();
      notifySpaceSubscribers(space.id);
      res.json({ ok: true });
    }
  );

  router.get(
    "/spaces/:spaceId",
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const user = req.authUser!;
      const { spaceId } = req.params;
      if (!isValidEntityId(spaceId)) {
        res.status(400).json({ error: "Identifiant d'espace invalide." });
        return;
      }
      const space = db.spaces.find((s) => s.id === spaceId);
      if (!space) {
        res.status(404).json({ error: "Espace introuvable." });
        return;
      }
      const snapshot = buildFilteredSnapshot(space, user.id);
      if (!snapshot) {
        res.status(403).json({ error: "Accès refusé à cet espace." });
        return;
      }
      res.json(snapshot);
    }
  );

  router.get(
    "/spaces/:spaceId/stream",
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const user = req.authUser!;
      const { spaceId } = req.params;
      if (!isValidEntityId(spaceId)) {
        res.status(400).json({ error: "Identifiant invalide." });
        return;
      }
      const space = db.spaces.find((s) => s.id === spaceId);
      if (!space || !getCallerAccess(space, user.id)) {
        res.status(403).json({ error: "Accès refusé au flux temps réel." });
        return;
      }

      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache, no-transform");
      res.setHeader("Connection", "keep-alive");
      res.flushHeaders?.();
      res.write(`event: connected\ndata: {"ts":${Date.now()}}\n\n`);

      const client: StreamClient = { userId: user.id, res };
      let set = streamSubscribers.get(spaceId);
      if (!set) {
        set = new Set();
        streamSubscribers.set(spaceId, set);
      }
      set.add(client);

      const heartbeat = setInterval(() => {
        try {
          res.write(": ping\n\n");
        } catch {
          clearInterval(heartbeat);
        }
      }, 25000);

      req.on("close", () => {
        clearInterval(heartbeat);
        set?.delete(client);
      });
    }
  );

  // =========================================================================
  // OWNER-ONLY ENDPOINTS (Strictly restricted to space.ownerId === user.id)
  // =========================================================================

  router.post(
    "/spaces/:spaceId/invitations",
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const user = req.authUser!;
      const space = db.spaces.find((s) => s.id === req.params.spaceId);
      if (!space) {
        res.status(404).json({ error: "Espace introuvable." });
        return;
      }
      if (space.ownerId !== user.id) {
        res.status(403).json({
          error:
            "Accès refusé : seule la mariée peut inviter de nouveaux membres.",
        });
        return;
      }

      const inviteeLabel =
        cleanStr(req.body?.inviteeLabel, 100) || "Proche invitée";
      const inviteeContact = cleanStr(req.body?.inviteeContact, 120) || undefined;
      const relation = cleanStr(req.body?.relation, 50) || "Famille";
      const channel = (["link", "whatsapp", "email", "sms"].includes(
        req.body?.channel
      )
        ? req.body.channel
        : "link") as StoredInvitation["channel"];
      const presetRole = (["admin", "member", "viewer"].includes(
        req.body?.presetRole
      )
        ? req.body.presetRole
        : space.settings.defaultInviteRole) as InvitePresetRole;

      const permissions = sanitizePermissions(
        req.body?.permissions,
        presetPermissions(presetRole)
      );

      let ttlMs = INVITE_TTL_MS;
      if (
        options.allowShortInviteTtlForTest &&
        typeof req.body?.expiresInMs === "number" &&
        Number.isFinite(req.body.expiresInMs)
      ) {
        ttlMs = req.body.expiresInMs;
      }

      const invitation: StoredInvitation = {
        id: `inv-${crypto.randomBytes(5).toString("hex")}`,
        token: `inv_${crypto.randomBytes(12).toString("hex")}`,
        code: generateShortInviteCode(),
        inviteeLabel,
        inviteeContact,
        relation,
        channel,
        presetRole,
        permissions,
        status: ttlMs <= 0 ? "expired" : "pending",
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + ttlMs).toISOString(),
      };

      space.invitations.unshift(invitation);
      addActivityAndNotifications({
        space,
        category: "membership",
        notifCategory: "invite",
        actorId: user.id,
        actorName: user.name,
        actorAvatar: "bride",
        headline: `Invitation envoyée à ${inviteeLabel}`,
        detail: `${relation} • Statut : En attente`,
        ownerOnlyNotification: true,
        targetType: "invite",
        targetId: invitation.id,
      });
      persistDatabase();
      notifySpaceSubscribers(space.id);
      res.status(201).json({
        invitation,
        snapshot: buildFilteredSnapshot(space, user.id),
      });
    }
  );

  router.post(
    "/spaces/:spaceId/invitations/:invId/revoke",
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const user = req.authUser!;
      const { spaceId, invId } = req.params;
      const space = db.spaces.find((s) => s.id === spaceId);
      if (!space) {
        res.status(404).json({ error: "Espace introuvable." });
        return;
      }
      if (space.ownerId !== user.id) {
        res.status(403).json({
          error: "Accès refusé : seule la mariée peut gérer les invitations.",
        });
        return;
      }
      const inv = space.invitations.find((i) => i.id === invId);
      if (!inv) {
        res.status(404).json({ error: "Invitation introuvable." });
        return;
      }
      if (inv.status === "accepted") {
        res
          .status(409)
          .json({ error: "Cette invitation a déjà été acceptée." });
        return;
      }
      inv.status = "cancelled";
      addActivityAndNotifications({
        space,
        category: "membership",
        notifCategory: "invite",
        actorId: user.id,
        actorName: user.name,
        actorAvatar: "bride",
        headline: `Invitation annulée pour ${inv.inviteeLabel}`,
        detail: `${inv.relation} • Annulée par la mariée`,
        ownerOnlyNotification: true,
        targetType: "invite",
        targetId: inv.id,
      });
      persistDatabase();
      notifySpaceSubscribers(space.id);
      res.json({ snapshot: buildFilteredSnapshot(space, user.id) });
    }
  );

  router.post(
    "/spaces/:spaceId/invitations/:invId/resend",
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const user = req.authUser!;
      const { spaceId, invId } = req.params;
      const space = db.spaces.find((s) => s.id === spaceId);
      if (!space) {
        res.status(404).json({ error: "Espace introuvable." });
        return;
      }
      if (space.ownerId !== user.id) {
        res.status(403).json({
          error: "Accès refusé : seule la mariée peut renvoyer une invitation.",
        });
        return;
      }
      const inv = space.invitations.find((i) => i.id === invId);
      if (!inv) {
        res.status(404).json({ error: "Invitation introuvable." });
        return;
      }
      if (inv.status === "accepted") {
        res
          .status(409)
          .json({ error: "Cette invitation a déjà été acceptée." });
        return;
      }
      inv.status = "pending";
      inv.expiresAt = new Date(Date.now() + INVITE_TTL_MS).toISOString();
      if (!inv.code) {
        inv.code = generateShortInviteCode();
      }
      addActivityAndNotifications({
        space,
        category: "membership",
        notifCategory: "invite",
        actorId: user.id,
        actorName: user.name,
        actorAvatar: "bride",
        headline: `Invitation renvoyée à ${inv.inviteeLabel}`,
        detail: `${inv.relation} • Code : ${inv.code}`,
        ownerOnlyNotification: true,
        targetType: "invite",
        targetId: inv.id,
      });
      persistDatabase();
      notifySpaceSubscribers(space.id);
      res.json({
        invitation: inv,
        snapshot: buildFilteredSnapshot(space, user.id),
      });
    }
  );

  router.post(
    "/spaces/:spaceId/requests/:reqId/respond",
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const user = req.authUser!;
      const { spaceId, reqId } = req.params;
      const space = db.spaces.find((s) => s.id === spaceId);
      if (!space) {
        res.status(404).json({ error: "Espace introuvable." });
        return;
      }
      if (space.ownerId !== user.id) {
        res.status(403).json({
          error:
            "Accès refusé : seule la mariée peut accepter ou refuser une demande.",
        });
        return;
      }

      const joinReq = space.joinRequests.find((r) => r.id === reqId);
      if (!joinReq || joinReq.status !== "pending") {
        res.status(404).json({ error: "Demande introuvable ou déjà traitée." });
        return;
      }

      const decision =
        req.body?.decision === "approve" ? "approved" : "rejected";
      joinReq.status = decision;

      if (decision === "approved") {
        const existing = space.members.find((m) => m.userId === joinReq.userId);
        if (!existing) {
          space.members.push({
            id: `mem-${crypto.randomBytes(5).toString("hex")}`,
            userId: joinReq.userId,
            name: joinReq.name,
            emailOrPhone: joinReq.emailOrPhone,
            relation: joinReq.relation,
            role: space.settings.defaultInviteRole,
            status: "active",
            joinedAt: new Date().toISOString(),
            avatarVariant: inferAvatarVariant(joinReq.relation),
            permissions: presetPermissions(space.settings.defaultInviteRole),
          });
        } else {
          existing.status = "active";
        }
      }

      addActivityAndNotifications({
        space,
        category: "membership",
        notifCategory: "invite",
        actorId: user.id,
        actorName: user.name,
        actorAvatar: "bride",
        headline:
          decision === "approved"
            ? `Demande de ${joinReq.name} acceptée`
            : `Demande de ${joinReq.name} refusée`,
        detail: joinReq.relation,
        directRecipientUserId: joinReq.userId,
        targetType: "invite",
        targetId: joinReq.id,
      });

      persistDatabase();
      notifySpaceSubscribers(space.id);
      res.json({ snapshot: buildFilteredSnapshot(space, user.id) });
    }
  );

  router.put(
    "/spaces/:spaceId/members/:memberId/permissions",
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const user = req.authUser!;
      const { spaceId, memberId } = req.params;
      const space = db.spaces.find((s) => s.id === spaceId);
      if (!space) {
        res.status(404).json({ error: "Espace introuvable." });
        return;
      }
      if (space.ownerId !== user.id) {
        res.status(403).json({
          error:
            "Accès refusé : seule la mariée peut gérer les permissions des membres.",
        });
        return;
      }

      const member = space.members.find((m) => m.id === memberId);
      if (!member) {
        res.status(404).json({ error: "Membre introuvable." });
        return;
      }
      if (member.userId === space.ownerId || member.role === "owner") {
        res.status(400).json({
          error: "Le rôle de la propriétaire ne peut pas être modifié.",
        });
        return;
      }

      if (
        typeof req.body?.role === "string" &&
        ["admin", "member", "viewer"].includes(req.body.role)
      ) {
        member.role = req.body.role as InvitePresetRole;
      }
      const currentPerms = resolveMemberPermissions(member.permissions, member.role);
      member.permissions = sanitizePermissions(req.body?.permissions, currentPerms);

      addActivityAndNotifications({
        space,
        category: "membership",
        notifCategory: "invite",
        actorId: user.id,
        actorName: user.name,
        actorAvatar: "bride",
        headline: `Permissions mises à jour pour ${member.name}`,
        detail: "Droits d'accès modifiés par la mariée",
        directRecipientUserId: member.userId,
        targetType: "invite",
        targetId: member.id,
      });

      persistDatabase();
      notifySpaceSubscribers(space.id);
      res.json({ snapshot: buildFilteredSnapshot(space, user.id) });
    }
  );

  router.patch(
    "/spaces/:spaceId/members/:memberId/status",
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const user = req.authUser!;
      const { spaceId, memberId } = req.params;
      const space = db.spaces.find((s) => s.id === spaceId);
      if (!space) {
        res.status(404).json({ error: "Espace introuvable." });
        return;
      }
      if (space.ownerId !== user.id) {
        res.status(403).json({
          error:
            "Accès refusé : seule la mariée peut suspendre ou réactiver un membre.",
        });
        return;
      }

      const member = space.members.find((m) => m.id === memberId);
      if (!member) {
        res.status(404).json({ error: "Membre introuvable." });
        return;
      }
      if (member.userId === space.ownerId || member.role === "owner") {
        res.status(400).json({
          error: "La propriétaire ne peut pas être suspendue.",
        });
        return;
      }

      member.status = req.body?.status === "suspended" ? "suspended" : "active";
      addActivityAndNotifications({
        space,
        category: "membership",
        notifCategory: "invite",
        actorId: user.id,
        actorName: user.name,
        actorAvatar: "bride",
        headline:
          member.status === "suspended"
            ? `Accès suspendu pour ${member.name}`
            : `Accès rétabli pour ${member.name}`,
        detail: member.relation,
        ownerOnlyNotification: true,
        targetType: "invite",
        targetId: member.id,
      });

      persistDatabase();
      notifySpaceSubscribers(space.id);
      res.json({ snapshot: buildFilteredSnapshot(space, user.id) });
    }
  );

  router.delete(
    "/spaces/:spaceId/members/:memberId",
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const user = req.authUser!;
      const { spaceId, memberId } = req.params;
      const space = db.spaces.find((s) => s.id === spaceId);
      if (!space) {
        res.status(404).json({ error: "Espace introuvable." });
        return;
      }
      if (space.ownerId !== user.id) {
        res.status(403).json({
          error: "Accès refusé : seule la mariée peut retirer un membre.",
        });
        return;
      }

      const target = space.members.find((m) => m.id === memberId);
      if (!target) {
        res.status(404).json({ error: "Membre introuvable." });
        return;
      }
      if (target.userId === space.ownerId || target.role === "owner") {
        res.status(400).json({
          error: "La propriétaire ne peut pas être retirée.",
        });
        return;
      }

      space.members = space.members.filter((m) => m.id !== memberId);
      addActivityAndNotifications({
        space,
        category: "membership",
        notifCategory: "invite",
        actorId: user.id,
        actorName: user.name,
        actorAvatar: "bride",
        headline: `${target.name} a été retirée de l'équipe`,
        detail: target.relation,
        ownerOnlyNotification: true,
      });

      persistDatabase();
      notifySpaceSubscribers(space.id);
      res.json({ snapshot: buildFilteredSnapshot(space, user.id) });
    }
  );

  router.put(
    "/spaces/:spaceId/settings",
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const user = req.authUser!;
      const { spaceId } = req.params;
      const space = db.spaces.find((s) => s.id === spaceId);
      if (!space) {
        res.status(404).json({ error: "Espace introuvable." });
        return;
      }
      if (space.ownerId !== user.id) {
        res.status(403).json({
          error:
            "Accès refusé : seule la mariée peut modifier les paramètres de collaboration.",
        });
        return;
      }

      if (
        typeof req.body?.defaultInviteRole === "string" &&
        ["admin", "member", "viewer"].includes(req.body.defaultInviteRole)
      ) {
        space.settings.defaultInviteRole =
          req.body.defaultInviteRole as InvitePresetRole;
      }
      if (typeof req.body?.notificationsEnabled === "boolean") {
        space.settings.notificationsEnabled = req.body.notificationsEnabled;
      }
      if (typeof req.body?.allowJoinRequests === "boolean") {
        space.settings.allowJoinRequests = req.body.allowJoinRequests;
      }
      if (Array.isArray(req.body?.hiddenTrousseauCategories)) {
        space.settings.hiddenTrousseauCategories =
          req.body.hiddenTrousseauCategories
            .filter((c: unknown): c is string => typeof c === "string")
            .map((c: string) => cleanStr(c, 80))
            .filter(Boolean);
      }

      persistDatabase();
      notifySpaceSubscribers(space.id);
      res.json({ snapshot: buildFilteredSnapshot(space, user.id) });
    }
  );

  // Selective category visibility for Trousseau (Owner ONLY)
  router.put(
    "/spaces/:spaceId/trousseau-categories",
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const user = req.authUser!;
      const space = db.spaces.find((s) => s.id === req.params.spaceId);
      if (!space) {
        res.status(404).json({ error: "Espace introuvable." });
        return;
      }
      if (space.ownerId !== user.id) {
        res.status(403).json({
          error:
            "Accès refusé : seule la mariée peut gérer la visibilité des catégories.",
        });
        return;
      }
      const hidden = Array.isArray(req.body?.hiddenCategories)
        ? req.body.hiddenCategories
            .filter((c: unknown): c is string => typeof c === "string")
            .map((c: string) => cleanStr(c, 80))
            .filter(Boolean)
        : [];
      space.settings.hiddenTrousseauCategories = hidden;
      persistDatabase();
      notifySpaceSubscribers(space.id);
      res.json({ snapshot: buildFilteredSnapshot(space, user.id) });
    }
  );

  router.get(
    "/spaces/:spaceId/history",
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const user = req.authUser!;
      const { spaceId } = req.params;
      const space = db.spaces.find((s) => s.id === spaceId);
      if (!space) {
        res.status(404).json({ error: "Espace introuvable." });
        return;
      }
      if (space.ownerId !== user.id) {
        res.status(403).json({
          error:
            "Accès refusé : l'historique complet est réservé à la mariée.",
        });
        return;
      }
      res.json({ history: space.activities });
    }
  );

  // =========================================================================
  // MEMBER-CAPABLE SHARED DATA ENDPOINTS (Permission-checked per operation)
  // =========================================================================

  router.post(
    "/spaces/:spaceId/leave",
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const user = req.authUser!;
      const { spaceId } = req.params;
      const space = db.spaces.find((s) => s.id === spaceId);
      if (!space) {
        res.status(404).json({ error: "Espace introuvable." });
        return;
      }
      if (space.ownerId === user.id) {
        res.status(400).json({
          error:
            "La mariée reste propriétaire de son espace et ne peut pas le quitter.",
        });
        return;
      }

      const member = space.members.find((m) => m.userId === user.id);
      if (!member) {
        res
          .status(404)
          .json({ error: "Vous n'êtes plus membre de cet espace." });
        return;
      }
      space.members = space.members.filter((m) => m.userId !== user.id);
      addActivityAndNotifications({
        space,
        category: "membership",
        notifCategory: "invite",
        actorId: user.id,
        actorName: user.name,
        actorAvatar: member.avatarVariant,
        headline: `${user.name} a quitté la collaboration`,
        detail: member.relation,
        ownerOnlyNotification: true,
      });
      persistDatabase();
      notifySpaceSubscribers(space.id);
      res.json({ spaces: listSpacesForUser(user.id) });
    }
  );

  // Shared Tasks & Missions CRUD
  router.post(
    "/spaces/:spaceId/tasks",
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const user = req.authUser!;
      const space = db.spaces.find((s) => s.id === req.params.spaceId);
      if (!space) {
        res.status(404).json({ error: "Espace introuvable." });
        return;
      }
      const access = getCallerAccess(space, user.id);
      if (!access || (!access.isOwner && !access.permissions.addTasks)) {
        res.status(403).json({
          error: "Permission refusée : vous ne pouvez pas ajouter de tâches.",
        });
        return;
      }

      const title = cleanStr(req.body?.title, 120);
      if (!title) {
        res.status(400).json({ error: "Le titre de la tâche est requis." });
        return;
      }

      const rawAssigneeId = cleanStr(req.body?.assigneeUserId, 128);
      const matchedAssignee = rawAssigneeId
        ? space.members.find(
            (m) => m.userId === rawAssigneeId && m.status === "active"
          )
        : undefined;

      const priority: TaskPriority = ["low", "medium", "high"].includes(
        req.body?.priority
      )
        ? req.body.priority
        : "medium";
      const status: TaskStatus = [
        "todo",
        "in_progress",
        "waiting",
        "done",
      ].includes(req.body?.status)
        ? req.body.status
        : "todo";

      const rawSubtasks = Array.isArray(req.body?.subtasks)
        ? req.body.subtasks
            .slice(0, 20)
            .map((st: unknown) => {
              const obj = st as { id?: unknown; title?: unknown; done?: unknown };
              const stTitle = cleanStr(obj?.title, 120);
              if (!stTitle) return null;
              return {
                id: isValidEntityId(obj?.id)
                  ? obj.id
                  : `sub-${crypto.randomBytes(4).toString("hex")}`,
                title: stTitle,
                done: Boolean(obj?.done),
              };
            })
            .filter((s: StoredTaskSubtask | null): s is StoredTaskSubtask => Boolean(s))
        : [];

      const rawAttachments = Array.isArray(req.body?.attachments)
        ? req.body.attachments
            .slice(0, 10)
            .map((att: unknown) => {
              const obj = att as { id?: unknown; name?: unknown; url?: unknown };
              const attName = cleanStr(obj?.name, 100);
              const attUrl = sanitizeSafeLink(obj?.url);
              if (!attName) return null;
              return {
                id: isValidEntityId(obj?.id)
                  ? obj.id
                  : `att-${crypto.randomBytes(4).toString("hex")}`,
                name: attName,
                url: attUrl,
              };
            })
            .filter((a: StoredTaskAttachment | null): a is StoredTaskAttachment => Boolean(a))
        : [];

      const completed = status === "done" || Boolean(req.body?.completed);
      const task: StoredTask = normalizeTask({
        id: `ctsk-${crypto.randomBytes(5).toString("hex")}`,
        title,
        description: cleanStr(req.body?.description, 600) || undefined,
        dueDate: cleanStr(req.body?.dueDate, 20) || "2026-06-20",
        category: cleanStr(req.body?.category, 40) || "Préparatifs",
        priority,
        status: completed ? "done" : status,
        completed,
        assigneeUserId: matchedAssignee?.userId,
        assigneeName: matchedAssignee?.name,
        assignmentAccepted:
          matchedAssignee?.userId === user.id ? true : undefined,
        subtasks: rawSubtasks,
        attachments: rawAttachments,
        createdBy: user.name,
        createdAt: new Date().toISOString(),
      });
      space.tasks.unshift(task);

      if (matchedAssignee && matchedAssignee.userId !== user.id) {
        addActivityAndNotifications({
          space,
          category: "tasks",
          notifCategory: "tasks",
          actorId: user.id,
          actorName: user.name,
          actorAvatar: access.isOwner
            ? "bride"
            : access.member?.avatarVariant || "friend",
          headline: `${user.name} vous a assigné une mission`,
          detail: title,
          directRecipientUserId: matchedAssignee.userId,
          targetType: "task",
          targetId: task.id,
        });
      } else {
        addActivityAndNotifications({
          space,
          category: "tasks",
          notifCategory: "tasks",
          actorId: user.id,
          actorName: user.name,
          actorAvatar: access.isOwner
            ? "bride"
            : access.member?.avatarVariant || "friend",
          headline: `${access.isOwner ? "Vous avez" : `${user.name} a`} ajouté une tâche`,
          detail: title,
          notifyMemberPermission: "viewTasks",
          targetType: "task",
          targetId: task.id,
        });
      }

      persistDatabase();
      notifySpaceSubscribers(space.id);
      res.status(201).json({ snapshot: buildFilteredSnapshot(space, user.id) });
    }
  );

  router.patch(
    "/spaces/:spaceId/tasks/:taskId",
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const user = req.authUser!;
      const space = db.spaces.find((s) => s.id === req.params.spaceId);
      if (!space) {
        res.status(404).json({ error: "Espace introuvable." });
        return;
      }
      const access = getCallerAccess(space, user.id);
      if (!access) {
        res.status(403).json({ error: "Accès refusé à cet espace." });
        return;
      }
      const task = space.tasks.find((t) => t.id === req.params.taskId);
      if (!task) {
        res.status(404).json({ error: "Tâche introuvable." });
        return;
      }

      const canFullEdit = access.isOwner || access.permissions.editTasks;
      const canPartialAssignedEdit =
        access.permissions.updateAssignedTasks && task.assigneeUserId === user.id;

      if (!canFullEdit && !canPartialAssignedEdit) {
        res.status(403).json({
          error:
            "Permission refusée : vous ne pouvez pas modifier cette tâche.",
        });
        return;
      }

      // If caller only has updateAssignedTasks (not editTasks), block structural changes
      if (!canFullEdit) {
        const structuralKeys = [
          "title",
          "description",
          "dueDate",
          "category",
          "priority",
          "assigneeUserId",
        ];
        const attemptedRestricted = structuralKeys.some(
          (k) => req.body?.[k] !== undefined
        );
        if (attemptedRestricted) {
          res.status(403).json({
            error:
              "Vous pouvez uniquement mettre à jour votre avancement et vos sous-tâches sur cette mission assignée.",
          });
          return;
        }
      }

      const prevCompleted = task.completed;
      const prevAssignee = task.assigneeUserId;

      if (canFullEdit) {
        if (
          typeof req.body?.title === "string" &&
          cleanStr(req.body.title, 120)
        ) {
          task.title = cleanStr(req.body.title, 120);
        }
        if (typeof req.body?.description === "string") {
          task.description = cleanStr(req.body.description, 600) || undefined;
        }
        if (typeof req.body?.dueDate === "string") {
          task.dueDate = cleanStr(req.body.dueDate, 20) || task.dueDate;
        }
        if (typeof req.body?.category === "string") {
          task.category = cleanStr(req.body.category, 40) || task.category;
        }
        if (
          typeof req.body?.priority === "string" &&
          ["low", "medium", "high"].includes(req.body.priority)
        ) {
          task.priority = req.body.priority as TaskPriority;
        }
        if (req.body?.assigneeUserId !== undefined) {
          const nextAssigneeId = cleanStr(req.body.assigneeUserId, 128);
          if (!nextAssigneeId) {
            task.assigneeUserId = undefined;
            task.assigneeName = undefined;
            task.assignmentAccepted = undefined;
          } else {
            const matched = space.members.find(
              (m) => m.userId === nextAssigneeId && m.status === "active"
            );
            if (matched) {
              task.assigneeUserId = matched.userId;
              task.assigneeName = matched.name;
              if (matched.userId !== prevAssignee) {
                task.assignmentAccepted = undefined;
              }
            }
          }
        }
        if (Array.isArray(req.body?.attachments)) {
          task.attachments = req.body.attachments
            .slice(0, 10)
            .map((att: unknown) => {
              const obj = att as { id?: unknown; name?: unknown; url?: unknown };
              const attName = cleanStr(obj?.name, 100);
              const attUrl = sanitizeSafeLink(obj?.url);
              if (!attName) return null;
              return {
                id: isValidEntityId(obj?.id)
                  ? obj.id
                  : `att-${crypto.randomBytes(4).toString("hex")}`,
                name: attName,
                url: attUrl,
              };
            })
            .filter(
              (a: StoredTaskAttachment | null): a is StoredTaskAttachment =>
                Boolean(a)
            );
        }
      }

      if (typeof req.body?.assignmentAccepted === "boolean") {
        task.assignmentAccepted = req.body.assignmentAccepted;
        if (req.body.assignmentAccepted && task.status === "todo") {
          task.status = "in_progress";
        }
      }

      if (Array.isArray(req.body?.subtasks)) {
        task.subtasks = req.body.subtasks
          .slice(0, 20)
          .map((st: unknown) => {
            const obj = st as { id?: unknown; title?: unknown; done?: unknown };
            const stTitle = cleanStr(obj?.title, 120);
            if (!stTitle) return null;
            return {
              id: isValidEntityId(obj?.id)
                ? obj.id
                : `sub-${crypto.randomBytes(4).toString("hex")}`,
              title: stTitle,
              done: Boolean(obj?.done),
            };
          })
          .filter(
            (s: StoredTaskSubtask | null): s is StoredTaskSubtask => Boolean(s)
          );
      }

      if (
        typeof req.body?.status === "string" &&
        ["todo", "in_progress", "waiting", "done"].includes(req.body.status)
      ) {
        task.status = req.body.status as TaskStatus;
        task.completed = task.status === "done";
      }

      if (typeof req.body?.completed === "boolean") {
        task.completed = req.body.completed;
        if (task.completed) {
          task.status = "done";
        } else if (task.status === "done") {
          task.status = "todo";
        }
      }

      if (
        typeof req.body?.progress === "number" &&
        Number.isFinite(req.body.progress)
      ) {
        task.progress = Math.max(0, Math.min(100, Math.round(req.body.progress)));
      } else {
        task.progress = computeTaskProgress(task);
      }

      task.updatedBy = user.name;
      task.updatedAt = new Date().toISOString();
      if (!prevCompleted && task.completed) {
        task.completedBy = user.name;
        task.completedAt = task.updatedAt;
      } else if (!task.completed) {
        task.completedBy = undefined;
        task.completedAt = undefined;
      }

      const newlyAssigned =
        task.assigneeUserId &&
        task.assigneeUserId !== prevAssignee &&
        task.assigneeUserId !== user.id;

      if (newlyAssigned) {
        addActivityAndNotifications({
          space,
          category: "tasks",
          notifCategory: "tasks",
          actorId: user.id,
          actorName: user.name,
          actorAvatar: access.isOwner
            ? "bride"
            : access.member?.avatarVariant || "friend",
          headline: `${user.name} vous a assigné la mission « ${task.title} »`,
          detail: `Échéance : ${task.dueDate}`,
          directRecipientUserId: task.assigneeUserId,
          targetType: "task",
          targetId: task.id,
        });
      }

      const completedNow = !prevCompleted && task.completed;
      addActivityAndNotifications({
        space,
        category: "tasks",
        notifCategory: "tasks",
        actorId: user.id,
        actorName: user.name,
        actorAvatar: access.isOwner
          ? "bride"
          : access.member?.avatarVariant || "friend",
        headline: completedNow
          ? `${access.isOwner ? "Vous avez" : `${user.name} a`} complété une tâche`
          : `${access.isOwner ? "Vous avez" : `${user.name} a`} mis à jour une mission`,
        detail: task.title,
        notifyMemberPermission: "viewTasks",
        targetType: "task",
        targetId: task.id,
      });

      persistDatabase();
      notifySpaceSubscribers(space.id);
      res.json({ snapshot: buildFilteredSnapshot(space, user.id) });
    }
  );

  router.delete(
    "/spaces/:spaceId/tasks/:taskId",
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const user = req.authUser!;
      const space = db.spaces.find((s) => s.id === req.params.spaceId);
      if (!space) {
        res.status(404).json({ error: "Espace introuvable." });
        return;
      }
      const access = getCallerAccess(space, user.id);
      if (!access || (!access.isOwner && !access.permissions.deleteTasks)) {
        res.status(403).json({
          error:
            "Permission refusée : vous ne pouvez pas supprimer de tâches.",
        });
        return;
      }
      const target = space.tasks.find((t) => t.id === req.params.taskId);
      if (!target) {
        res.status(404).json({ error: "Tâche introuvable." });
        return;
      }
      space.tasks = space.tasks.filter((t) => t.id !== req.params.taskId);
      if (Array.isArray(space.comments)) {
        space.comments = space.comments.filter(
          (c) => !(c.targetType === "task" && c.targetId === target.id)
        );
      }
      addActivityAndNotifications({
        space,
        category: "tasks",
        notifCategory: "tasks",
        actorId: user.id,
        actorName: user.name,
        actorAvatar: access.isOwner
          ? "bride"
          : access.member?.avatarVariant || "friend",
        headline: `${access.isOwner ? "Vous avez" : `${user.name} a`} supprimé une tâche`,
        detail: target.title,
        notifyMemberPermission: "viewTasks",
      });
      persistDatabase();
      notifySpaceSubscribers(space.id);
      res.json({ snapshot: buildFilteredSnapshot(space, user.id) });
    }
  );

  // Shared Trousseau CRUD & Selective Visibility
  router.post(
    "/spaces/:spaceId/trousseau",
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const user = req.authUser!;
      const space = db.spaces.find((s) => s.id === req.params.spaceId);
      if (!space) {
        res.status(404).json({ error: "Espace introuvable." });
        return;
      }
      const access = getCallerAccess(space, user.id);
      if (!access || (!access.isOwner && !access.permissions.addTrousseau)) {
        res.status(403).json({
          error:
            "Permission refusée : vous ne pouvez pas ajouter d'article au trousseau.",
        });
        return;
      }

      const name = cleanStr(req.body?.name, 120);
      if (!name) {
        res.status(400).json({ error: "Le nom de l'article est requis." });
        return;
      }

      const visibleMemberIds =
        access.isOwner && Array.isArray(req.body?.visibleMemberIds)
          ? req.body.visibleMemberIds.filter(
              (id: unknown): id is string => typeof id === "string"
            )
          : [];

      const item: StoredTrousseauItem = {
        id: `ctro-${crypto.randomBytes(5).toString("hex")}`,
        name,
        categoryLabel:
          cleanStr(req.body?.categoryLabel, 60) || "Robes et tenues",
        quantity: Math.max(1, Math.min(99, Number(req.body?.quantity) || 1)),
        priceDA: Math.max(0, Number(req.body?.priceDA) || 0),
        purchased: Boolean(req.body?.purchased),
        description: cleanStr(req.body?.description, 400) || undefined,
        imageUrl: sanitizeMediaUrl(req.body?.imageUrl),
        notes: cleanStr(req.body?.notes, 200) || undefined,
        visibleToMembers:
          access.isOwner && typeof req.body?.visibleToMembers === "boolean"
            ? req.body.visibleToMembers
            : true,
        visibleMemberIds,
        showPriceToMembers:
          access.isOwner && typeof req.body?.showPriceToMembers === "boolean"
            ? req.body.showPriceToMembers
            : true,
        showStatusToMembers:
          access.isOwner && typeof req.body?.showStatusToMembers === "boolean"
            ? req.body.showStatusToMembers
            : true,
        allowComments:
          access.isOwner && typeof req.body?.allowComments === "boolean"
            ? req.body.allowComments
            : true,
        allowSuggestions:
          access.isOwner && typeof req.body?.allowSuggestions === "boolean"
            ? req.body.allowSuggestions
            : true,
        allowEditing:
          access.isOwner && typeof req.body?.allowEditing === "boolean"
            ? req.body.allowEditing
            : true,
        reviews: [],
        createdBy: user.name,
        createdAt: new Date().toISOString(),
      };
      space.trousseau.unshift(item);

      if (item.visibleToMembers !== false) {
        addActivityAndNotifications({
          space,
          category: "trousseau",
          notifCategory: "trousseau",
          actorId: user.id,
          actorName: user.name,
          actorAvatar: access.isOwner
            ? "bride"
            : access.member?.avatarVariant || "friend",
          headline: `${access.isOwner ? "Vous avez" : `${user.name} a`} ajouté un article`,
          detail: name,
          ...(visibleMemberIds.length > 0
            ? { directRecipientUserIds: visibleMemberIds }
            : { notifyMemberPermission: "viewTrousseau" as PermissionKey }),
          targetType: "trousseau",
          targetId: item.id,
        });
      }
      persistDatabase();
      notifySpaceSubscribers(space.id);
      res.status(201).json({ snapshot: buildFilteredSnapshot(space, user.id) });
    }
  );

  router.patch(
    "/spaces/:spaceId/trousseau/:itemId",
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const user = req.authUser!;
      const space = db.spaces.find((s) => s.id === req.params.spaceId);
      if (!space) {
        res.status(404).json({ error: "Espace introuvable." });
        return;
      }
      const access = getCallerAccess(space, user.id);
      if (!access || (!access.isOwner && !access.permissions.editTrousseau)) {
        res.status(403).json({
          error:
            "Permission refusée : vous ne pouvez pas modifier les articles du trousseau.",
        });
        return;
      }
      const item = space.trousseau.find((i) => i.id === req.params.itemId);
      if (!item) {
        res.status(404).json({ error: "Article introuvable." });
        return;
      }
      if (!access.isOwner) {
        if (
          !canCallerSeeTrousseauItem(
            space,
            false,
            user.id,
            access.permissions,
            item
          )
        ) {
          res.status(403).json({ error: "Article non partagé avec votre compte." });
          return;
        }
        if (item.allowEditing === false) {
          res.status(403).json({
            error: "La mariée a verrouillé la modification de cet article.",
          });
          return;
        }
      }

      if (typeof req.body?.name === "string" && cleanStr(req.body.name, 120)) {
        item.name = cleanStr(req.body.name, 120);
      }
      if (typeof req.body?.categoryLabel === "string") {
        item.categoryLabel =
          cleanStr(req.body.categoryLabel, 60) || item.categoryLabel;
      }
      if (
        typeof req.body?.quantity === "number" &&
        Number.isFinite(req.body.quantity)
      ) {
        item.quantity = Math.max(1, Math.min(99, Math.round(req.body.quantity)));
      }
      if (
        typeof req.body?.priceDA === "number" &&
        Number.isFinite(req.body.priceDA)
      ) {
        item.priceDA = Math.max(0, Math.round(req.body.priceDA));
      }
      if (typeof req.body?.purchased === "boolean") {
        item.purchased = req.body.purchased;
      }
      if (typeof req.body?.description === "string") {
        item.description = cleanStr(req.body.description, 400) || undefined;
      }
      if (req.body?.imageUrl !== undefined) {
        item.imageUrl = sanitizeMediaUrl(req.body.imageUrl) || item.imageUrl;
      }
      if (typeof req.body?.notes === "string") {
        item.notes = cleanStr(req.body.notes, 200) || undefined;
      }

      // Visibility & collaboration flags can ONLY be changed by the Bride (Owner)
      if (access.isOwner) {
        if (typeof req.body?.visibleToMembers === "boolean") {
          item.visibleToMembers = req.body.visibleToMembers;
        }
        if (Array.isArray(req.body?.visibleMemberIds)) {
          item.visibleMemberIds = req.body.visibleMemberIds.filter(
            (id: unknown): id is string => typeof id === "string"
          );
        }
        if (typeof req.body?.showPriceToMembers === "boolean") {
          item.showPriceToMembers = req.body.showPriceToMembers;
        }
        if (typeof req.body?.showStatusToMembers === "boolean") {
          item.showStatusToMembers = req.body.showStatusToMembers;
        }
        if (typeof req.body?.allowComments === "boolean") {
          item.allowComments = req.body.allowComments;
        }
        if (typeof req.body?.allowSuggestions === "boolean") {
          item.allowSuggestions = req.body.allowSuggestions;
        }
        if (typeof req.body?.allowEditing === "boolean") {
          item.allowEditing = req.body.allowEditing;
        }
      }

      if (item.visibleToMembers !== false) {
        addActivityAndNotifications({
          space,
          category: "trousseau",
          notifCategory: "trousseau",
          actorId: user.id,
          actorName: user.name,
          actorAvatar: access.isOwner
            ? "bride"
            : access.member?.avatarVariant || "friend",
          headline: `${access.isOwner ? "Vous avez" : `${user.name} a`} mis à jour un article`,
          detail: item.name,
          notifyMemberPermission: "viewTrousseau",
          targetType: "trousseau",
          targetId: item.id,
        });
      }
      persistDatabase();
      notifySpaceSubscribers(space.id);
      res.json({ snapshot: buildFilteredSnapshot(space, user.id) });
    }
  );

  router.delete(
    "/spaces/:spaceId/trousseau/:itemId",
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const user = req.authUser!;
      const space = db.spaces.find((s) => s.id === req.params.spaceId);
      if (!space) {
        res.status(404).json({ error: "Espace introuvable." });
        return;
      }
      const access = getCallerAccess(space, user.id);
      if (!access || (!access.isOwner && !access.permissions.deleteTrousseau)) {
        res.status(403).json({
          error:
            "Permission refusée : vous ne pouvez pas supprimer d'article du trousseau.",
        });
        return;
      }
      const target = space.trousseau.find((i) => i.id === req.params.itemId);
      if (!target) {
        res.status(404).json({ error: "Article introuvable." });
        return;
      }
      space.trousseau = space.trousseau.filter((i) => i.id !== req.params.itemId);
      if (Array.isArray(space.comments)) {
        space.comments = space.comments.filter(
          (c) => !(c.targetType === "trousseau" && c.targetId === target.id)
        );
      }
      addActivityAndNotifications({
        space,
        category: "trousseau",
        notifCategory: "trousseau",
        actorId: user.id,
        actorName: user.name,
        actorAvatar: access.isOwner
          ? "bride"
          : access.member?.avatarVariant || "friend",
        headline: `${access.isOwner ? "Vous avez" : `${user.name} a`} retiré un article`,
        detail: target.name,
        notifyMemberPermission: "viewTrousseau",
      });
      persistDatabase();
      notifySpaceSubscribers(space.id);
      res.json({ snapshot: buildFilteredSnapshot(space, user.id) });
    }
  );

  // Shared Planning CRUD & Selective Events + Suggestions
  router.post(
    "/spaces/:spaceId/planning",
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const user = req.authUser!;
      const space = db.spaces.find((s) => s.id === req.params.spaceId);
      if (!space) {
        res.status(404).json({ error: "Espace introuvable." });
        return;
      }
      const access = getCallerAccess(space, user.id);
      if (!access || (!access.isOwner && !access.permissions.editPlanning)) {
        res.status(403).json({
          error:
            "Permission refusée : vous ne pouvez pas modifier le planning.",
        });
        return;
      }

      const title = cleanStr(req.body?.title, 120);
      if (!title) {
        res.status(400).json({ error: "Le titre de l'événement est requis." });
        return;
      }

      const visibleMemberIds =
        access.isOwner && Array.isArray(req.body?.visibleMemberIds)
          ? req.body.visibleMemberIds.filter(
              (id: unknown): id is string => typeof id === "string"
            )
          : [];

      const ev: StoredEvent = {
        id: `cevt-${crypto.randomBytes(5).toString("hex")}`,
        title,
        date: cleanStr(req.body?.date, 20) || "2026-06-25",
        time: cleanStr(req.body?.time, 10) || "15:00",
        location: cleanStr(req.body?.location, 100) || "Alger",
        notes: cleanStr(req.body?.notes, 200) || undefined,
        visibleToMembers:
          access.isOwner && typeof req.body?.visibleToMembers === "boolean"
            ? req.body.visibleToMembers
            : true,
        visibleMemberIds,
        createdBy: user.name,
        createdAt: new Date().toISOString(),
      };
      space.planning.unshift(ev);

      if (ev.visibleToMembers !== false) {
        addActivityAndNotifications({
          space,
          category: "planning",
          notifCategory: "planning",
          actorId: user.id,
          actorName: user.name,
          actorAvatar: access.isOwner
            ? "bride"
            : access.member?.avatarVariant || "friend",
          headline: `${access.isOwner ? "Vous avez" : `${user.name} a`} ajouté un événement`,
          detail: title,
          ...(visibleMemberIds.length > 0
            ? { directRecipientUserIds: visibleMemberIds }
            : { notifyMemberPermission: "viewPlanning" as PermissionKey }),
          targetType: "event",
          targetId: ev.id,
        });
      }
      persistDatabase();
      notifySpaceSubscribers(space.id);
      res.status(201).json({ snapshot: buildFilteredSnapshot(space, user.id) });
    }
  );

  router.patch(
    "/spaces/:spaceId/planning/:eventId",
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const user = req.authUser!;
      const space = db.spaces.find((s) => s.id === req.params.spaceId);
      if (!space) {
        res.status(404).json({ error: "Espace introuvable." });
        return;
      }
      const access = getCallerAccess(space, user.id);
      if (!access || (!access.isOwner && !access.permissions.editPlanning)) {
        res.status(403).json({
          error:
            "Permission refusée : vous ne pouvez pas modifier le planning.",
        });
        return;
      }

      const ev = space.planning.find((e) => e.id === req.params.eventId);
      if (!ev) {
        res.status(404).json({ error: "Événement introuvable." });
        return;
      }

      if (typeof req.body?.title === "string" && cleanStr(req.body.title, 120)) {
        ev.title = cleanStr(req.body.title, 120);
      }
      if (typeof req.body?.date === "string") {
        ev.date = cleanStr(req.body.date, 20) || ev.date;
      }
      if (typeof req.body?.time === "string") {
        ev.time = cleanStr(req.body.time, 10) || ev.time;
      }
      if (typeof req.body?.location === "string") {
        ev.location = cleanStr(req.body.location, 100) || ev.location;
      }
      if (typeof req.body?.notes === "string") {
        ev.notes = cleanStr(req.body.notes, 200) || undefined;
      }

      if (access.isOwner) {
        if (typeof req.body?.visibleToMembers === "boolean") {
          ev.visibleToMembers = req.body.visibleToMembers;
        }
        if (Array.isArray(req.body?.visibleMemberIds)) {
          ev.visibleMemberIds = req.body.visibleMemberIds.filter(
            (id: unknown): id is string => typeof id === "string"
          );
        }
      }

      addActivityAndNotifications({
        space,
        category: "planning",
        notifCategory: "planning",
        actorId: user.id,
        actorName: user.name,
        actorAvatar: access.isOwner
          ? "bride"
          : access.member?.avatarVariant || "friend",
        headline: `${access.isOwner ? "Vous avez" : `${user.name} a`} modifié le planning`,
        detail: ev.title,
        notifyMemberPermission: "viewPlanning",
        targetType: "event",
        targetId: ev.id,
      });
      persistDatabase();
      notifySpaceSubscribers(space.id);
      res.json({ snapshot: buildFilteredSnapshot(space, user.id) });
    }
  );

  router.delete(
    "/spaces/:spaceId/planning/:eventId",
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const user = req.authUser!;
      const space = db.spaces.find((s) => s.id === req.params.spaceId);
      if (!space) {
        res.status(404).json({ error: "Espace introuvable." });
        return;
      }
      const access = getCallerAccess(space, user.id);
      if (!access || (!access.isOwner && !access.permissions.editPlanning)) {
        res.status(403).json({
          error:
            "Permission refusée : vous ne pouvez pas supprimer d'événement du planning.",
        });
        return;
      }
      const target = space.planning.find((e) => e.id === req.params.eventId);
      if (!target) {
        res.status(404).json({ error: "Événement introuvable." });
        return;
      }
      space.planning = space.planning.filter((e) => e.id !== req.params.eventId);
      if (Array.isArray(space.comments)) {
        space.comments = space.comments.filter(
          (c) => !(c.targetType === "event" && c.targetId === target.id)
        );
      }
      addActivityAndNotifications({
        space,
        category: "planning",
        notifCategory: "planning",
        actorId: user.id,
        actorName: user.name,
        actorAvatar: access.isOwner
          ? "bride"
          : access.member?.avatarVariant || "friend",
        headline: `${access.isOwner ? "Vous avez" : `${user.name} a`} supprimé un événement`,
        detail: target.title,
        notifyMemberPermission: "viewPlanning",
      });
      persistDatabase();
      notifySpaceSubscribers(space.id);
      res.json({ snapshot: buildFilteredSnapshot(space, user.id) });
    }
  );

  // Suggest planning event change (Member with viewPlanning + suggestPlanning)
  router.post(
    "/spaces/:spaceId/events/:eventId/suggestions",
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const user = req.authUser!;
      const space = db.spaces.find((s) => s.id === req.params.spaceId);
      if (!space) {
        res.status(404).json({ error: "Espace introuvable." });
        return;
      }
      const access = getCallerAccess(space, user.id);
      if (
        !access ||
        (!access.isOwner &&
          (!access.permissions.viewPlanning ||
            !access.permissions.suggestPlanning))
      ) {
        res.status(403).json({
          error:
            "Permission refusée : vous ne pouvez pas proposer de modification au planning.",
        });
        return;
      }
      const ev = space.planning.find((e) => e.id === req.params.eventId);
      if (
        !ev ||
        !canCallerSeeEvent(access.isOwner, user.id, access.permissions, ev)
      ) {
        res.status(404).json({ error: "Événement introuvable ou non partagé." });
        return;
      }

      const reason = cleanStr(req.body?.reason, 300);
      if (!reason) {
        res.status(400).json({ error: "Expliquez la modification proposée." });
        return;
      }
      if (!Array.isArray(space.eventSuggestions)) {
        space.eventSuggestions = [];
      }

      const suggestion: StoredEventSuggestion = {
        id: `evsug-${crypto.randomBytes(5).toString("hex")}`,
        spaceId: space.id,
        eventId: ev.id,
        eventTitle: ev.title,
        authorId: user.id,
        authorName: user.name,
        authorAvatar: access.isOwner
          ? "bride"
          : access.member?.avatarVariant || "friend",
        proposedDate: cleanStr(req.body?.proposedDate, 20) || undefined,
        proposedTime: cleanStr(req.body?.proposedTime, 10) || undefined,
        proposedLocation: cleanStr(req.body?.proposedLocation, 100) || undefined,
        reason,
        status: "pending",
        createdAt: new Date().toISOString(),
      };
      space.eventSuggestions.unshift(suggestion);

      addActivityAndNotifications({
        space,
        category: "planning",
        notifCategory: "planning",
        actorId: user.id,
        actorName: user.name,
        actorAvatar: access.isOwner
          ? "bride"
          : access.member?.avatarVariant || "friend",
        headline: `${user.name} propose un ajustement pour « ${ev.title} »`,
        detail: reason,
        ownerOnlyNotification: true,
        targetType: "event",
        targetId: ev.id,
      });
      persistDatabase();
      notifySpaceSubscribers(space.id);
      res.status(201).json({ snapshot: buildFilteredSnapshot(space, user.id) });
    }
  );

  router.post(
    "/spaces/:spaceId/events/suggestions/:sugId/respond",
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const user = req.authUser!;
      const space = db.spaces.find((s) => s.id === req.params.spaceId);
      if (!space) {
        res.status(404).json({ error: "Espace introuvable." });
        return;
      }
      if (space.ownerId !== user.id) {
        res.status(403).json({
          error:
            "Accès refusé : seule la mariée peut valider une suggestion de planning.",
        });
        return;
      }
      const list = Array.isArray(space.eventSuggestions)
        ? space.eventSuggestions
        : [];
      const sug = list.find((s) => s.id === req.params.sugId);
      if (!sug) {
        res.status(404).json({ error: "Suggestion introuvable." });
        return;
      }

      const decision =
        req.body?.decision === "accepted" ? "accepted" : "rejected";
      const reply = cleanStr(req.body?.reply, 300) || undefined;
      sug.status = decision;
      sug.brideReply = reply;
      sug.reviewedAt = new Date().toISOString();

      if (decision === "accepted") {
        const ev = space.planning.find((e) => e.id === sug.eventId);
        if (ev) {
          if (sug.proposedDate) ev.date = sug.proposedDate;
          if (sug.proposedTime) ev.time = sug.proposedTime;
          if (sug.proposedLocation) ev.location = sug.proposedLocation;
        }
      }

      addActivityAndNotifications({
        space,
        category: "planning",
        notifCategory: "planning",
        actorId: user.id,
        actorName: user.name,
        actorAvatar: "bride",
        headline:
          decision === "accepted"
            ? `${user.name} a validé votre suggestion sur « ${sug.eventTitle} »`
            : `${user.name} a décliné votre suggestion sur « ${sug.eventTitle} »`,
        detail: reply || sug.reason,
        directRecipientUserId: sug.authorId,
        targetType: "event",
        targetId: sug.eventId,
      });

      persistDatabase();
      notifySpaceSubscribers(space.id);
      res.json({ snapshot: buildFilteredSnapshot(space, user.id) });
    }
  );

  // Member/Owner review & opinion on a shared Trousseau article
  router.post(
    "/spaces/:spaceId/trousseau/:itemId/reviews",
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const user = req.authUser!;
      const space = db.spaces.find((s) => s.id === req.params.spaceId);
      if (!space) {
        res.status(404).json({ error: "Espace introuvable." });
        return;
      }
      const access = getCallerAccess(space, user.id);
      if (
        !access ||
        (!access.isOwner &&
          (!access.permissions.viewTrousseau ||
            !access.permissions.commentTrousseau))
      ) {
        res.status(403).json({
          error:
            "Permission refusée : vous n'êtes pas autorisée à commenter ou noter cet article.",
        });
        return;
      }
      const item = space.trousseau.find((i) => i.id === req.params.itemId);
      if (
        !item ||
        !canCallerSeeTrousseauItem(
          space,
          access.isOwner,
          user.id,
          access.permissions,
          item
        )
      ) {
        res.status(404).json({ error: "Article introuvable ou non partagé." });
        return;
      }
      if (!access.isOwner && item.allowComments === false) {
        res.status(403).json({
          error: "Les avis sont désactivés par la mariée pour cet article.",
        });
        return;
      }

      const rawReaction = req.body?.reaction;
      const reaction: TrousseauReactionType = [
        "adore",
        "like",
        "neutral",
        "dislike",
      ].includes(rawReaction)
        ? rawReaction
        : "like";
      const comment = cleanStr(req.body?.comment, 400) || undefined;
      const photoUrl = sanitizeMediaUrl(req.body?.photoUrl);

      if (!Array.isArray(item.reviews)) {
        item.reviews = [];
      }

      const reactionLabelMap: Record<TrousseauReactionType, string> = {
        adore: "J'adore ❤️",
        like: "J'aime bien ⭐",
        neutral: "Moyen 🙂",
        dislike: "Je n'aime pas ❌",
      };

      const review: StoredTrousseauReview = {
        id: `rev-${crypto.randomBytes(5).toString("hex")}`,
        itemId: item.id,
        userId: user.id,
        authorName: user.name,
        authorAvatar: access.isOwner
          ? "bride"
          : access.member?.avatarVariant || "friend",
        reaction,
        comment,
        photoUrl,
        createdAt: new Date().toISOString(),
      };
      item.reviews.unshift(review);

      addActivityAndNotifications({
        space,
        category: "trousseau",
        notifCategory: "review",
        actorId: user.id,
        actorName: user.name,
        actorAvatar: access.isOwner
          ? "bride"
          : access.member?.avatarVariant || "friend",
        headline: `${user.name} a donné son avis sur « ${item.name} »`,
        detail: comment
          ? `${reactionLabelMap[reaction]} · ${comment}`
          : reactionLabelMap[reaction],
        notifyMemberPermission: "viewTrousseau",
        targetType: "trousseau",
        targetId: item.id,
      });
      persistDatabase();
      notifySpaceSubscribers(space.id);
      res.status(201).json({ snapshot: buildFilteredSnapshot(space, user.id) });
    }
  );

  // Member proposes a new article or modification to an existing shared item
  router.post(
    "/spaces/:spaceId/suggestions",
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const user = req.authUser!;
      const space = db.spaces.find((s) => s.id === req.params.spaceId);
      if (!space) {
        res.status(404).json({ error: "Espace introuvable." });
        return;
      }
      const access = getCallerAccess(space, user.id);
      if (!access || (!access.isOwner && !access.permissions.suggestTrousseau)) {
        res.status(403).json({
          error:
            "Permission refusée : vous ne pouvez pas envoyer de suggestion au trousseau.",
        });
        return;
      }

      const targetItemId = cleanStr(req.body?.targetItemId, 128) || undefined;
      let targetItemName: string | undefined;
      if (targetItemId) {
        const target = space.trousseau.find((i) => i.id === targetItemId);
        if (
          !target ||
          !canCallerSeeTrousseauItem(
            space,
            access.isOwner,
            user.id,
            access.permissions,
            target
          )
        ) {
          res.status(404).json({ error: "Article cible introuvable." });
          return;
        }
        if (!access.isOwner && target.allowSuggestions === false) {
          res.status(403).json({
            error:
              "Les suggestions de modification sont désactivées pour cet article.",
          });
          return;
        }
        targetItemName = target.name;
      }

      const name = cleanStr(req.body?.name, 120) || targetItemName || "";
      if (!name) {
        res
          .status(400)
          .json({ error: "Le nom de l'article proposé est requis." });
        return;
      }

      if (!Array.isArray(space.suggestions)) {
        space.suggestions = [];
      }

      const suggestion: StoredTrousseauSuggestion = {
        id: `sug-${crypto.randomBytes(5).toString("hex")}`,
        spaceId: space.id,
        authorId: user.id,
        authorName: user.name,
        authorAvatar: access.isOwner
          ? "bride"
          : access.member?.avatarVariant || "friend",
        targetItemId,
        targetItemName,
        name,
        categoryLabel:
          cleanStr(req.body?.categoryLabel, 60) || "Robes et tenues",
        description: cleanStr(req.body?.description, 400) || name,
        messageToBride: cleanStr(req.body?.messageToBride, 300) || undefined,
        imageUrl: sanitizeMediaUrl(req.body?.imageUrl),
        status: "pending",
        createdAt: new Date().toISOString(),
      };
      space.suggestions.unshift(suggestion);

      addActivityAndNotifications({
        space,
        category: "trousseau",
        notifCategory: "suggestion",
        actorId: user.id,
        actorName: user.name,
        actorAvatar: access.isOwner
          ? "bride"
          : access.member?.avatarVariant || "friend",
        headline: targetItemId
          ? `${user.name} propose une modification sur « ${targetItemName} »`
          : `${user.name} a proposé un article : « ${name} »`,
        detail: `${suggestion.categoryLabel} · En attente de validation`,
        ownerOnlyNotification: true,
        targetType: "suggestion",
        targetId: suggestion.id,
      });
      persistDatabase();
      notifySpaceSubscribers(space.id);
      res.status(201).json({ snapshot: buildFilteredSnapshot(space, user.id) });
    }
  );

  router.post(
    "/spaces/:spaceId/suggestions/:sugId/respond",
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const user = req.authUser!;
      const space = db.spaces.find((s) => s.id === req.params.spaceId);
      if (!space) {
        res.status(404).json({ error: "Espace introuvable." });
        return;
      }
      if (space.ownerId !== user.id) {
        res.status(403).json({
          error:
            "Accès refusé : seule la mariée peut accepter ou refuser une suggestion.",
        });
        return;
      }

      if (!Array.isArray(space.suggestions)) {
        space.suggestions = [];
      }
      const suggestion = space.suggestions.find((s) => s.id === req.params.sugId);
      if (!suggestion) {
        res.status(404).json({ error: "Suggestion introuvable." });
        return;
      }

      const decision =
        req.body?.decision === "accepted" ? "accepted" : "rejected";
      const reply = cleanStr(req.body?.reply, 300) || undefined;
      suggestion.status = decision;
      suggestion.brideReply = reply;
      suggestion.reviewedAt = new Date().toISOString();

      if (decision === "accepted") {
        const existingTarget = suggestion.targetItemId
          ? space.trousseau.find((i) => i.id === suggestion.targetItemId)
          : undefined;
        if (existingTarget) {
          existingTarget.name = suggestion.name || existingTarget.name;
          existingTarget.categoryLabel =
            suggestion.categoryLabel || existingTarget.categoryLabel;
          if (suggestion.description) {
            existingTarget.description = suggestion.description;
          }
          if (suggestion.imageUrl) {
            existingTarget.imageUrl = suggestion.imageUrl;
          }
          if (suggestion.messageToBride) {
            existingTarget.notes = suggestion.messageToBride;
          }
        } else {
          space.trousseau.unshift({
            id: `ctro-${crypto.randomBytes(5).toString("hex")}`,
            name: suggestion.name,
            categoryLabel: suggestion.categoryLabel,
            quantity: 1,
            priceDA: 0,
            purchased: false,
            description: suggestion.description,
            imageUrl: suggestion.imageUrl,
            notes:
              suggestion.messageToBride ||
              `Suggéré par ${suggestion.authorName}`,
            visibleToMembers: true,
            visibleMemberIds: [],
            showPriceToMembers: true,
            showStatusToMembers: true,
            allowComments: true,
            allowSuggestions: true,
            allowEditing: true,
            reviews: [],
            createdBy: suggestion.authorName,
            createdAt: new Date().toISOString(),
          });
        }
      }

      addActivityAndNotifications({
        space,
        category: "trousseau",
        notifCategory: "suggestion",
        actorId: user.id,
        actorName: user.name,
        actorAvatar: "bride",
        headline:
          decision === "accepted"
            ? `${user.name} a accepté votre suggestion « ${suggestion.name} »`
            : `${user.name} a refusé votre suggestion « ${suggestion.name} »`,
        detail:
          reply ||
          (decision === "accepted"
            ? "Le trousseau partagé a été mis à jour !"
            : "Consultez la réponse de la mariée."),
        directRecipientUserId: suggestion.authorId,
        targetType: "suggestion",
        targetId: suggestion.id,
      });

      persistDatabase();
      notifySpaceSubscribers(space.id);
      res.json({ snapshot: buildFilteredSnapshot(space, user.id) });
    }
  );

  router.delete(
    "/spaces/:spaceId/suggestions/:sugId",
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const user = req.authUser!;
      const space = db.spaces.find((s) => s.id === req.params.spaceId);
      if (!space) {
        res.status(404).json({ error: "Espace introuvable." });
        return;
      }
      const access = getCallerAccess(space, user.id);
      if (!access) {
        res.status(403).json({ error: "Accès refusé." });
        return;
      }
      const suggestions = Array.isArray(space.suggestions)
        ? space.suggestions
        : [];
      const target = suggestions.find((s) => s.id === req.params.sugId);
      if (!target) {
        res.status(404).json({ error: "Suggestion introuvable." });
        return;
      }
      if (
        !access.isOwner &&
        (target.authorId !== user.id || target.status !== "pending")
      ) {
        res.status(403).json({
          error:
            "Vous ne pouvez supprimer que vos propres suggestions en attente.",
        });
        return;
      }
      space.suggestions = suggestions.filter((s) => s.id !== req.params.sugId);
      persistDatabase();
      notifySpaceSubscribers(space.id);
      res.json({ snapshot: buildFilteredSnapshot(space, user.id) });
    }
  );

  // Shared Ideas & Common Inspirations
  router.post(
    "/spaces/:spaceId/ideas",
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const user = req.authUser!;
      const space = db.spaces.find((s) => s.id === req.params.spaceId);
      if (!space) {
        res.status(404).json({ error: "Espace introuvable." });
        return;
      }
      const access = getCallerAccess(space, user.id);
      if (
        !access ||
        (!access.isOwner &&
          (!access.permissions.viewSharedIdeas ||
            !access.permissions.addSharedIdeas))
      ) {
        res.status(403).json({
          error:
            "Permission refusée : vous n'êtes pas autorisée à publier d'idées communes.",
        });
        return;
      }

      const rawTitle = cleanStr(req.body?.title, 120);
      const description = cleanStr(req.body?.description, 400);
      const category = cleanStr(req.body?.category, 50) || "Tenues";
      const imageUrl = sanitizeMediaUrl(req.body?.imageUrl);
      const title =
        rawTitle || description.slice(0, 64) || `Inspiration ${category}`;

      if (!title && !description && !imageUrl) {
        res.status(400).json({ error: "Ajoutez une photo ou une description." });
        return;
      }

      const idea: StoredIdea = {
        id: `idea-${crypto.randomBytes(5).toString("hex")}`,
        title,
        category,
        description: description || title,
        imageUrl,
        likes: [],
        sharesCount: 0,
        authorId: user.id,
        authorName: user.name,
        createdAt: new Date().toISOString(),
        comments: [],
      };
      space.ideas.unshift(idea);

      addActivityAndNotifications({
        space,
        category: "ideas",
        notifCategory: "ideas",
        actorId: user.id,
        actorName: user.name,
        actorAvatar: access.isOwner
          ? "bride"
          : access.member?.avatarVariant || "friend",
        headline: `${access.isOwner ? "Vous avez" : `${user.name} a`} partagé une inspiration`,
        detail: title,
        notifyMemberPermission: "viewSharedIdeas",
        targetType: "idea",
        targetId: idea.id,
      });
      persistDatabase();
      notifySpaceSubscribers(space.id);
      res.status(201).json({ snapshot: buildFilteredSnapshot(space, user.id) });
    }
  );

  router.post(
    "/spaces/:spaceId/ideas/:ideaId/like",
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const user = req.authUser!;
      const space = db.spaces.find((s) => s.id === req.params.spaceId);
      if (!space) {
        res.status(404).json({ error: "Espace introuvable." });
        return;
      }
      const access = getCallerAccess(space, user.id);
      if (!access || (!access.isOwner && !access.permissions.viewSharedIdeas)) {
        res.status(403).json({ error: "Permission refusée." });
        return;
      }
      const idea = space.ideas.find((i) => i.id === req.params.ideaId);
      if (!idea) {
        res.status(404).json({ error: "Publication introuvable." });
        return;
      }
      if (!Array.isArray(idea.likes)) idea.likes = [];
      const idx = idea.likes.indexOf(user.id);
      if (idx === -1) {
        idea.likes.push(user.id);
        if (idea.authorId !== user.id) {
          addActivityAndNotifications({
            space,
            category: "ideas",
            notifCategory: "ideas",
            actorId: user.id,
            actorName: user.name,
            actorAvatar: access.isOwner
              ? "bride"
              : access.member?.avatarVariant || "friend",
            headline: `${user.name} a aimé votre publication`,
            detail: idea.title,
            directRecipientUserId: idea.authorId,
            targetType: "idea",
            targetId: idea.id,
          });
        }
      } else {
        idea.likes.splice(idx, 1);
      }
      persistDatabase();
      notifySpaceSubscribers(space.id);
      res.json({ snapshot: buildFilteredSnapshot(space, user.id) });
    }
  );

  router.post(
    "/spaces/:spaceId/ideas/:ideaId/share",
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const user = req.authUser!;
      const space = db.spaces.find((s) => s.id === req.params.spaceId);
      if (!space) {
        res.status(404).json({ error: "Espace introuvable." });
        return;
      }
      const access = getCallerAccess(space, user.id);
      if (!access || (!access.isOwner && !access.permissions.viewSharedIdeas)) {
        res.status(403).json({ error: "Permission refusée." });
        return;
      }
      const idea = space.ideas.find((i) => i.id === req.params.ideaId);
      if (!idea) {
        res.status(404).json({ error: "Publication introuvable." });
        return;
      }
      idea.sharesCount = (idea.sharesCount || 0) + 1;
      addActivityAndNotifications({
        space,
        category: "ideas",
        notifCategory: "ideas",
        actorId: user.id,
        actorName: user.name,
        actorAvatar: access.isOwner
          ? "bride"
          : access.member?.avatarVariant || "friend",
        headline: `${user.name} a mis en avant « ${idea.title} »`,
        detail: idea.description,
        notifyMemberPermission: "viewSharedIdeas",
        targetType: "idea",
        targetId: idea.id,
      });
      persistDatabase();
      notifySpaceSubscribers(space.id);
      res.json({ snapshot: buildFilteredSnapshot(space, user.id) });
    }
  );

  router.post(
    "/spaces/:spaceId/ideas/:ideaId/comments",
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const user = req.authUser!;
      const space = db.spaces.find((s) => s.id === req.params.spaceId);
      if (!space) {
        res.status(404).json({ error: "Espace introuvable." });
        return;
      }
      const access = getCallerAccess(space, user.id);
      if (
        !access ||
        (!access.isOwner &&
          (!access.permissions.viewSharedIdeas ||
            !access.permissions.commentIdeas))
      ) {
        res.status(403).json({
          error: "Permission refusée pour commenter les idées communes.",
        });
        return;
      }

      const idea = space.ideas.find((i) => i.id === req.params.ideaId);
      if (!idea) {
        res.status(404).json({ error: "Idée introuvable." });
        return;
      }
      const text = cleanStr(req.body?.text, 300);
      if (!text) {
        res.status(400).json({ error: "Le commentaire est vide." });
        return;
      }

      const cmtId = `cmt-${crypto.randomBytes(5).toString("hex")}`;
      const nowIso = new Date().toISOString();
      idea.comments.push({
        id: cmtId,
        authorId: user.id,
        authorName: user.name,
        text,
        createdAt: nowIso,
      });
      if (!Array.isArray(space.comments)) space.comments = [];
      space.comments.push({
        id: cmtId,
        spaceId: space.id,
        targetType: "idea",
        targetId: idea.id,
        authorId: user.id,
        authorName: user.name,
        authorAvatar: access.isOwner
          ? "bride"
          : access.member?.avatarVariant || "friend",
        text,
        createdAt: nowIso,
      });

      addActivityAndNotifications({
        space,
        category: "ideas",
        notifCategory: "comment",
        actorId: user.id,
        actorName: user.name,
        actorAvatar: access.isOwner
          ? "bride"
          : access.member?.avatarVariant || "friend",
        headline: `${user.name} a commenté « ${idea.title} »`,
        detail: text,
        notifyMemberPermission: "viewSharedIdeas",
        targetType: "idea",
        targetId: idea.id,
      });
      persistDatabase();
      notifySpaceSubscribers(space.id);
      res.status(201).json({ snapshot: buildFilteredSnapshot(space, user.id) });
    }
  );

  // =========================================================================
  // CONTEXTUAL COMMENTS & THREADED DISCUSSIONS
  // =========================================================================
  router.post(
    "/spaces/:spaceId/comments",
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const user = req.authUser!;
      const space = db.spaces.find((s) => s.id === req.params.spaceId);
      if (!space) {
        res.status(404).json({ error: "Espace introuvable." });
        return;
      }
      const access = getCallerAccess(space, user.id);
      if (!access) {
        res.status(403).json({ error: "Accès refusé à cet espace." });
        return;
      }

      const rawType = req.body?.targetType;
      const targetType: CommentTargetType = [
        "task",
        "trousseau",
        "event",
        "idea",
        "poll",
        "general",
      ].includes(rawType)
        ? rawType
        : "general";
      const targetId = cleanStr(req.body?.targetId, 128) || "general";
      const parentId = cleanStr(req.body?.parentId, 128) || undefined;
      const text = cleanStr(req.body?.text, 500);

      if (!text) {
        res.status(400).json({ error: "Le commentaire ne peut pas être vide." });
        return;
      }

      let targetLabel = "Discussion générale";
      let notifyPerm: PermissionKey | undefined = "participateDiscussions";

      if (targetType === "task") {
        const task = space.tasks.find((t) => t.id === targetId);
        if (
          !task ||
          !canCallerSeeTask(access.isOwner, user.id, access.permissions, task)
        ) {
          res.status(404).json({ error: "Mission introuvable ou non partagée." });
          return;
        }
        if (!access.isOwner && !access.permissions.commentTasks) {
          res.status(403).json({
            error: "Permission refusée : vous ne pouvez pas commenter les missions.",
          });
          return;
        }
        targetLabel = task.title;
        notifyPerm = "viewTasks";
      } else if (targetType === "trousseau") {
        const item = space.trousseau.find((i) => i.id === targetId);
        if (
          !item ||
          !canCallerSeeTrousseauItem(
            space,
            access.isOwner,
            user.id,
            access.permissions,
            item
          )
        ) {
          res.status(404).json({ error: "Article introuvable ou non partagé." });
          return;
        }
        if (
          !access.isOwner &&
          (!access.permissions.commentTrousseau || item.allowComments === false)
        ) {
          res.status(403).json({
            error:
              "Permission refusée : les commentaires ne sont pas autorisés sur cet article.",
          });
          return;
        }
        targetLabel = item.name;
        notifyPerm = "viewTrousseau";
      } else if (targetType === "event") {
        const ev = space.planning.find((e) => e.id === targetId);
        if (
          !ev ||
          !canCallerSeeEvent(access.isOwner, user.id, access.permissions, ev)
        ) {
          res.status(404).json({ error: "Événement introuvable ou non partagé." });
          return;
        }
        if (!access.isOwner && !access.permissions.commentPlanning) {
          res.status(403).json({
            error:
              "Permission refusée : vous ne pouvez pas commenter le planning.",
          });
          return;
        }
        targetLabel = ev.title;
        notifyPerm = "viewPlanning";
      } else if (targetType === "idea") {
        const idea = space.ideas.find((i) => i.id === targetId);
        if (!idea || (!access.isOwner && !access.permissions.viewSharedIdeas)) {
          res.status(404).json({ error: "Inspiration introuvable ou non partagée." });
          return;
        }
        if (!access.isOwner && !access.permissions.commentIdeas) {
          res.status(403).json({
            error:
              "Permission refusée : vous ne pouvez pas commenter les inspirations.",
          });
          return;
        }
        targetLabel = idea.title;
        notifyPerm = "viewSharedIdeas";
      } else if (targetType === "poll") {
        const poll = (space.polls || []).find((p) => p.id === targetId);
        if (!poll || !canCallerSeePoll(access.isOwner, user.id, poll)) {
          res.status(404).json({ error: "Sondage introuvable ou non partagé." });
          return;
        }
        if (
          !access.isOwner &&
          !access.permissions.participateDiscussions &&
          !access.permissions.votePolls
        ) {
          res.status(403).json({
            error: "Permission refusée pour commenter ce sondage.",
          });
          return;
        }
        targetLabel = poll.question;
        notifyPerm = "votePolls";
      } else {
        if (!access.isOwner && !access.permissions.participateDiscussions) {
          res.status(403).json({
            error:
              "Permission refusée : vous ne pouvez pas participer aux discussions.",
          });
          return;
        }
      }

      if (!Array.isArray(space.comments)) {
        space.comments = [];
      }

      let parentComment: StoredComment | undefined;
      if (parentId) {
        parentComment = space.comments.find(
          (c) =>
            c.id === parentId &&
            c.targetType === targetType &&
            c.targetId === targetId
        );
        if (!parentComment) {
          res.status(404).json({ error: "Commentaire parent introuvable." });
          return;
        }
      }

      const comment: StoredComment = {
        id: `cmt-${crypto.randomBytes(5).toString("hex")}`,
        spaceId: space.id,
        targetType,
        targetId,
        parentId,
        authorId: user.id,
        authorName: user.name,
        authorAvatar: access.isOwner
          ? "bride"
          : access.member?.avatarVariant || "friend",
        text,
        createdAt: new Date().toISOString(),
      };
      space.comments.push(comment);

      // Keep legacy idea.comments aligned for idea top-level comments
      if (targetType === "idea" && !parentId) {
        const idea = space.ideas.find((i) => i.id === targetId);
        if (idea) {
          idea.comments.push({
            id: comment.id,
            authorId: user.id,
            authorName: user.name,
            text,
            createdAt: comment.createdAt,
          });
        }
      }

      const activityCategory: StoredActivity["category"] =
        targetType === "task"
          ? "tasks"
          : targetType === "trousseau"
            ? "trousseau"
            : targetType === "event"
              ? "planning"
              : targetType === "idea"
                ? "ideas"
                : targetType === "poll"
                  ? "polls"
                  : "discussions";

      addActivityAndNotifications({
        space,
        category: activityCategory,
        notifCategory: parentComment ? "reply" : "comment",
        actorId: user.id,
        actorName: user.name,
        actorAvatar: comment.authorAvatar,
        headline: parentComment
          ? `${user.name} a répondu à ${parentComment.authorName}`
          : `${user.name} a commenté « ${targetLabel} »`,
        detail: text,
        ...(parentComment && parentComment.authorId !== user.id
          ? { directRecipientUserId: parentComment.authorId }
          : { notifyMemberPermission: notifyPerm }),
        targetType,
        targetId,
      });

      persistDatabase();
      notifySpaceSubscribers(space.id);
      res.status(201).json({
        comment,
        snapshot: buildFilteredSnapshot(space, user.id),
      });
    }
  );

  router.patch(
    "/spaces/:spaceId/comments/:commentId",
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const user = req.authUser!;
      const space = db.spaces.find((s) => s.id === req.params.spaceId);
      if (!space) {
        res.status(404).json({ error: "Espace introuvable." });
        return;
      }
      const access = getCallerAccess(space, user.id);
      if (!access) {
        res.status(403).json({ error: "Accès refusé." });
        return;
      }
      const comments = Array.isArray(space.comments) ? space.comments : [];
      const comment = comments.find((c) => c.id === req.params.commentId);
      if (!comment) {
        res.status(404).json({ error: "Commentaire introuvable." });
        return;
      }
      if (comment.authorId !== user.id) {
        res.status(403).json({
          error: "Vous ne pouvez modifier que vos propres commentaires.",
        });
        return;
      }
      const text = cleanStr(req.body?.text, 500);
      if (!text) {
        res.status(400).json({ error: "Le commentaire ne peut pas être vide." });
        return;
      }
      comment.text = text;
      comment.editedAt = new Date().toISOString();

      if (comment.targetType === "idea") {
        const idea = space.ideas.find((i) => i.id === comment.targetId);
        const leg = idea?.comments.find((c) => c.id === comment.id);
        if (leg) leg.text = text;
      }

      persistDatabase();
      notifySpaceSubscribers(space.id);
      res.json({ snapshot: buildFilteredSnapshot(space, user.id) });
    }
  );

  router.delete(
    "/spaces/:spaceId/comments/:commentId",
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const user = req.authUser!;
      const space = db.spaces.find((s) => s.id === req.params.spaceId);
      if (!space) {
        res.status(404).json({ error: "Espace introuvable." });
        return;
      }
      const access = getCallerAccess(space, user.id);
      if (!access) {
        res.status(403).json({ error: "Accès refusé." });
        return;
      }
      const comments = Array.isArray(space.comments) ? space.comments : [];
      const comment = comments.find((c) => c.id === req.params.commentId);
      if (!comment) {
        res.status(404).json({ error: "Commentaire introuvable." });
        return;
      }
      if (!access.isOwner && comment.authorId !== user.id) {
        res.status(403).json({
          error:
            "Seule l'autrice du commentaire ou la mariée peut le supprimer.",
        });
        return;
      }
      space.comments = comments.filter(
        (c) => c.id !== comment.id && c.parentId !== comment.id
      );
      if (comment.targetType === "idea") {
        const idea = space.ideas.find((i) => i.id === comment.targetId);
        if (idea) {
          idea.comments = idea.comments.filter((c) => c.id !== comment.id);
        }
      }

      persistDatabase();
      notifySpaceSubscribers(space.id);
      res.json({ snapshot: buildFilteredSnapshot(space, user.id) });
    }
  );

  // =========================================================================
  // POLLS & VOTES (Sondages)
  // =========================================================================
  router.post(
    "/spaces/:spaceId/polls",
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const user = req.authUser!;
      const space = db.spaces.find((s) => s.id === req.params.spaceId);
      if (!space) {
        res.status(404).json({ error: "Espace introuvable." });
        return;
      }
      if (space.ownerId !== user.id) {
        res.status(403).json({
          error: "Accès refusé : seule la mariée peut créer un sondage.",
        });
        return;
      }

      const question = cleanStr(req.body?.question, 200);
      if (!question) {
        res.status(400).json({ error: "La question du sondage est requise." });
        return;
      }

      const rawOptions = Array.isArray(req.body?.options)
        ? req.body.options
        : [];
      const cleanOptions: StoredPollOption[] = rawOptions
        .slice(0, 8)
        .map((opt: unknown) => {
          const label =
            typeof opt === "string"
              ? cleanStr(opt, 100)
              : cleanStr((opt as { label?: unknown })?.label, 100);
          if (!label) return null;
          return {
            id: `opt-${crypto.randomBytes(4).toString("hex")}`,
            label,
            voterIds: [],
          };
        })
        .filter((o: StoredPollOption | null): o is StoredPollOption => Boolean(o));

      if (cleanOptions.length < 2) {
        res
          .status(400)
          .json({ error: "Ajoutez au moins deux options au sondage." });
        return;
      }

      const invitedMemberIds = Array.isArray(req.body?.invitedMemberIds)
        ? req.body.invitedMemberIds.filter(
            (id: unknown): id is string => typeof id === "string"
          )
        : [];

      const poll: StoredPoll = {
        id: `poll-${crypto.randomBytes(5).toString("hex")}`,
        spaceId: space.id,
        question,
        description: cleanStr(req.body?.description, 300) || undefined,
        options: cleanOptions,
        allowMultipleVotes: Boolean(req.body?.allowMultipleVotes),
        invitedMemberIds,
        closed: false,
        createdById: user.id,
        createdByName: user.name,
        createdAt: new Date().toISOString(),
      };
      if (!Array.isArray(space.polls)) space.polls = [];
      space.polls.unshift(poll);

      addActivityAndNotifications({
        space,
        category: "polls",
        notifCategory: "poll",
        actorId: user.id,
        actorName: user.name,
        actorAvatar: "bride",
        headline: `${user.name} a lancé un sondage`,
        detail: question,
        ...(invitedMemberIds.length > 0
          ? { directRecipientUserIds: invitedMemberIds }
          : { notifyMemberPermission: "votePolls" as PermissionKey }),
        targetType: "poll",
        targetId: poll.id,
      });

      persistDatabase();
      notifySpaceSubscribers(space.id);
      res.status(201).json({ snapshot: buildFilteredSnapshot(space, user.id) });
    }
  );

  router.post(
    "/spaces/:spaceId/polls/:pollId/vote",
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const user = req.authUser!;
      const space = db.spaces.find((s) => s.id === req.params.spaceId);
      if (!space) {
        res.status(404).json({ error: "Espace introuvable." });
        return;
      }
      const access = getCallerAccess(space, user.id);
      if (!access || (!access.isOwner && !access.permissions.votePolls)) {
        res.status(403).json({
          error: "Permission refusée : vous ne pouvez pas voter aux sondages.",
        });
        return;
      }

      const poll = (space.polls || []).find((p) => p.id === req.params.pollId);
      if (!poll) {
        res.status(404).json({ error: "Sondage introuvable." });
        return;
      }
      if (!canCallerSeePoll(access.isOwner, user.id, poll)) {
        res.status(403).json({
          error: "Vous n'êtes pas invitée à participer à ce sondage.",
        });
        return;
      }
      if (poll.closed) {
        res.status(409).json({ error: "Ce sondage est clôturé." });
        return;
      }

      const requestedIds: string[] = Array.isArray(req.body?.optionIds)
        ? req.body.optionIds.filter(
            (id: unknown): id is string => typeof id === "string"
          )
        : typeof req.body?.optionId === "string"
          ? [req.body.optionId]
          : [];

      const uniqueRequestedIds = Array.from(new Set(requestedIds)).filter((id) =>
        poll.options.some((o) => o.id === id)
      );
      if (uniqueRequestedIds.length === 0) {
        res
          .status(400)
          .json({ error: "Veuillez sélectionner au moins une option valide." });
        return;
      }

      if (!poll.allowMultipleVotes) {
        if (uniqueRequestedIds.length > 1) {
          res.status(400).json({
            error: "Ce sondage n'autorise qu'un seul choix.",
          });
          return;
        }
        const alreadyVoted = poll.options.some((o) =>
          o.voterIds.includes(user.id)
        );
        if (alreadyVoted) {
          res.status(409).json({
            error: "Vous avez déjà voté pour ce sondage.",
          });
          return;
        }
      } else {
        const duplicate = uniqueRequestedIds.some((oid) =>
          poll.options
            .find((o) => o.id === oid)
            ?.voterIds.includes(user.id)
        );
        if (duplicate) {
          res.status(409).json({
            error: "Vous avez déjà voté pour cette option.",
          });
          return;
        }
      }

      const chosenLabels: string[] = [];
      for (const oid of uniqueRequestedIds) {
        const opt = poll.options.find((o) => o.id === oid);
        if (opt) {
          opt.voterIds.push(user.id);
          chosenLabels.push(opt.label);
        }
      }

      addActivityAndNotifications({
        space,
        category: "polls",
        notifCategory: "poll",
        actorId: user.id,
        actorName: user.name,
        actorAvatar: access.isOwner
          ? "bride"
          : access.member?.avatarVariant || "friend",
        headline: `${user.name} a voté dans « ${poll.question} »`,
        detail: chosenLabels.join(", "),
        ownerOnlyNotification: true,
        targetType: "poll",
        targetId: poll.id,
      });

      persistDatabase();
      notifySpaceSubscribers(space.id);
      res.json({ snapshot: buildFilteredSnapshot(space, user.id) });
    }
  );

  router.post(
    "/spaces/:spaceId/polls/:pollId/close",
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const user = req.authUser!;
      const space = db.spaces.find((s) => s.id === req.params.spaceId);
      if (!space) {
        res.status(404).json({ error: "Espace introuvable." });
        return;
      }
      if (space.ownerId !== user.id) {
        res.status(403).json({
          error: "Accès refusé : seule la mariée peut clôturer un sondage.",
        });
        return;
      }
      const poll = (space.polls || []).find((p) => p.id === req.params.pollId);
      if (!poll) {
        res.status(404).json({ error: "Sondage introuvable." });
        return;
      }
      poll.closed = true;
      poll.closedAt = new Date().toISOString();
      persistDatabase();
      notifySpaceSubscribers(space.id);
      res.json({ snapshot: buildFilteredSnapshot(space, user.id) });
    }
  );

  router.delete(
    "/spaces/:spaceId/polls/:pollId",
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const user = req.authUser!;
      const space = db.spaces.find((s) => s.id === req.params.spaceId);
      if (!space) {
        res.status(404).json({ error: "Espace introuvable." });
        return;
      }
      if (space.ownerId !== user.id) {
        res.status(403).json({
          error: "Accès refusé : seule la mariée peut supprimer un sondage.",
        });
        return;
      }
      const poll = (space.polls || []).find((p) => p.id === req.params.pollId);
      if (!poll) {
        res.status(404).json({ error: "Sondage introuvable." });
        return;
      }
      space.polls = (space.polls || []).filter((p) => p.id !== poll.id);
      if (Array.isArray(space.comments)) {
        space.comments = space.comments.filter(
          (c) => !(c.targetType === "poll" && c.targetId === poll.id)
        );
      }
      persistDatabase();
      notifySpaceSubscribers(space.id);
      res.json({ snapshot: buildFilteredSnapshot(space, user.id) });
    }
  );

  // Notifications read actions (strictly scoped to caller's recipientUserId)
  router.post(
    "/spaces/:spaceId/notifications/read-all",
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const user = req.authUser!;
      const space = db.spaces.find((s) => s.id === req.params.spaceId);
      if (!space || !getCallerAccess(space, user.id)) {
        res.status(403).json({ error: "Accès refusé." });
        return;
      }
      for (const n of db.notifications) {
        if (n.recipientUserId === user.id && n.spaceId === space.id) {
          n.read = true;
        }
      }
      persistDatabase();
      res.json({ snapshot: buildFilteredSnapshot(space, user.id) });
    }
  );

  router.post(
    "/spaces/:spaceId/notifications/:notifId/toggle",
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const user = req.authUser!;
      const space = db.spaces.find((s) => s.id === req.params.spaceId);
      if (!space || !getCallerAccess(space, user.id)) {
        res.status(403).json({ error: "Accès refusé." });
        return;
      }
      const notif = db.notifications.find(
        (n) =>
          n.id === req.params.notifId &&
          n.recipientUserId === user.id &&
          n.spaceId === space.id
      );
      if (!notif) {
        res.status(404).json({ error: "Notification introuvable." });
        return;
      }
      notif.read = !notif.read;
      persistDatabase();
      res.json({ snapshot: buildFilteredSnapshot(space, user.id) });
    }
  );

  return router;
}
