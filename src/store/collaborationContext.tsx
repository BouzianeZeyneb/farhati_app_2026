import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { CollaborationReactContext } from "./collaborationReactContext";
import type {
  CollabPermissions,
  CollabSettings,
  CollabSpaceSnapshot,
  CollabSpaceSummary,
  CollabTaskAttachment,
  CollabTaskSubtask,
  CollabUser,
  CommentTargetType,
  CreatedInviteResult,
  InvitePresetRole,
  InvitePreview,
  PasswordResetPreview,
  ProfileType,
  SyncStatus,
  TaskPriority,
  TaskStatus,
  TrousseauReactionType,
  VerificationChallenge,
} from "../types/collaboration";
import { apiUrl } from "../utils/apiConfig";
import { useFarhatiStore } from "./farhatiStore";

export type SelectedProfileChoice = "bride" | "member" | null;

export interface MemberTargetRequest {
  tab?: "trousseau" | "collaboration" | "plus";
  subView?: string;
  categoryId?: string;
  itemId?: string;
  taskId?: string;
  eventId?: string;
  ideaId?: string;
  pollId?: string;
  suggestionId?: string;
}

export interface CollaborationContextValue {
  user: CollabUser | null;
  sessionRestoring: boolean;
  selectedProfileType: SelectedProfileChoice;
  setSelectedProfileType: (choice: SelectedProfileChoice) => void;
  pendingVerification: VerificationChallenge | null;
  pendingPasswordReset: PasswordResetPreview | null;
  passwordResetCompleted: boolean;
  setPasswordResetCompleted: (done: boolean) => void;
  clearPasswordReset: () => void;
  spaces: CollabSpaceSummary[];
  activeSpaceId: string | null;
  snapshot: CollabSpaceSnapshot | null;
  pendingInviteToken: string | null;
  invitePreview: InvitePreview | null;
  loading: boolean;
  error: string | null;
  syncStatus: SyncStatus;
  syncError: string | null;
  lastSyncedAt: string | null;
  isOfflineMode: boolean;
  clearError: () => void;
  selectSpace: (spaceId: string) => Promise<void>;
  refreshActiveSpace: () => Promise<void>;
  retrySync: () => Promise<void>;
  registerAccount: (input: {
    firstName?: string;
    lastName?: string;
    name: string;
    email?: string;
    phone?: string;
    emailOrPhone?: string;
    password: string;
    weddingDate?: string;
    accountType?: "bride" | "member";
    profileType?: ProfileType;
    rememberMe?: boolean;
  }) => Promise<boolean>;
  loginAccount: (input: {
    identifier?: string;
    emailOrPhone?: string;
    password: string;
    rememberMe?: boolean;
  }) => Promise<{ ok: boolean; user?: CollabUser; spaces?: CollabSpaceSummary[] }>;
  verifyCode: (
    channel: "email" | "sms",
    code: string,
    prepareSms?: boolean
  ) => Promise<{
    ok: boolean;
    nextChannel?: "email" | "sms";
    user?: CollabUser;
  }>;
  resendCode: (channel: "email" | "sms") => Promise<boolean>;
  forgotPassword: (identifier: string) => Promise<boolean>;
  resetPassword: (input: {
    tokenOrCode: string;
    identifier?: string;
    newPassword: string;
  }) => Promise<boolean>;
  logoutCollab: () => void;
  initBrideSpace: () => Promise<boolean>;
  inspectInviteToken: (rawInput: string) => Promise<InvitePreview | null>;
  clearPendingInvite: () => void;
  acceptPendingInvite: (tokenOverride?: string) => Promise<boolean>;
  declinePendingInvite: (tokenOverride?: string) => Promise<boolean>;
  createInvitation: (input: {
    inviteeLabel: string;
    inviteeContact?: string;
    relation: string;
    channel: "link" | "whatsapp" | "email" | "sms";
    presetRole: InvitePresetRole;
    permissions?: Partial<CollabPermissions>;
  }) => Promise<CreatedInviteResult | null>;
  resendInvitation: (invId: string) => Promise<CreatedInviteResult | null>;
  revokeInvitation: (invId: string) => Promise<boolean>;
  respondJoinRequest: (
    reqId: string,
    decision: "approve" | "reject"
  ) => Promise<boolean>;
  updateMemberPermissions: (
    memberId: string,
    role: InvitePresetRole,
    permissions: CollabPermissions
  ) => Promise<boolean>;
  setMemberStatus: (
    memberId: string,
    status: "active" | "suspended"
  ) => Promise<boolean>;
  removeMember: (memberId: string) => Promise<boolean>;
  updateSettings: (patch: Partial<CollabSettings>) => Promise<boolean>;
  updateHiddenTrousseauCategories: (hiddenCategories: string[]) => Promise<boolean>;
  leaveActiveSpace: () => Promise<boolean>;
  addTask: (input: {
    title: string;
    description?: string;
    dueDate: string;
    category: string;
    priority?: TaskPriority;
    status?: TaskStatus;
    assigneeUserId?: string;
    subtasks?: CollabTaskSubtask[];
    attachments?: CollabTaskAttachment[];
  }) => Promise<boolean>;
  toggleTask: (taskId: string, completed: boolean) => Promise<boolean>;
  updateTask: (
    taskId: string,
    patch: {
      title?: string;
      description?: string;
      dueDate?: string;
      category?: string;
      priority?: TaskPriority;
      status?: TaskStatus;
      completed?: boolean;
      assigneeUserId?: string;
      assignmentAccepted?: boolean;
      subtasks?: CollabTaskSubtask[];
      progress?: number;
      attachments?: CollabTaskAttachment[];
    }
  ) => Promise<boolean>;
  deleteTask: (taskId: string) => Promise<boolean>;
  addTrousseauItem: (input: {
    name: string;
    categoryLabel: string;
    quantity: number;
    priceDA: number;
    description?: string;
    imageUrl?: string;
    notes?: string;
    visibleToMembers?: boolean;
    visibleMemberIds?: string[];
    showPriceToMembers?: boolean;
    showStatusToMembers?: boolean;
    allowComments?: boolean;
    allowSuggestions?: boolean;
    allowEditing?: boolean;
  }) => Promise<boolean>;
  updateTrousseauItem: (
    itemId: string,
    patch: {
      name?: string;
      categoryLabel?: string;
      quantity?: number;
      priceDA?: number;
      purchased?: boolean;
      description?: string;
      imageUrl?: string;
      notes?: string;
      visibleToMembers?: boolean;
      visibleMemberIds?: string[];
      showPriceToMembers?: boolean;
      showStatusToMembers?: boolean;
      allowComments?: boolean;
      allowSuggestions?: boolean;
      allowEditing?: boolean;
    }
  ) => Promise<boolean>;
  deleteTrousseauItem: (itemId: string) => Promise<boolean>;
  addPlanningEvent: (input: {
    title: string;
    date: string;
    time: string;
    location: string;
    notes?: string;
    visibleToMembers?: boolean;
    visibleMemberIds?: string[];
  }) => Promise<boolean>;
  updatePlanningEvent: (
    eventId: string,
    patch: {
      title?: string;
      date?: string;
      time?: string;
      location?: string;
      notes?: string;
      visibleToMembers?: boolean;
      visibleMemberIds?: string[];
    }
  ) => Promise<boolean>;
  deletePlanningEvent: (eventId: string) => Promise<boolean>;
  suggestEventChange: (
    eventId: string,
    input: {
      proposedDate?: string;
      proposedTime?: string;
      proposedLocation?: string;
      reason: string;
    }
  ) => Promise<boolean>;
  respondEventSuggestion: (
    sugId: string,
    decision: "accepted" | "rejected",
    reply?: string
  ) => Promise<boolean>;
  addSharedIdea: (input: {
    title?: string;
    category: string;
    description: string;
    imageUrl?: string;
  }) => Promise<boolean>;
  addIdeaComment: (ideaId: string, text: string) => Promise<boolean>;
  toggleIdeaLike: (ideaId: string) => Promise<boolean>;
  shareIdea: (ideaId: string) => Promise<boolean>;
  addTrousseauReview: (
    itemId: string,
    input: { reaction: TrousseauReactionType; comment?: string; photoUrl?: string }
  ) => Promise<boolean>;
  createTrousseauSuggestion: (input: {
    targetItemId?: string;
    name: string;
    categoryLabel: string;
    description: string;
    messageToBride?: string;
    imageUrl?: string;
  }) => Promise<boolean>;
  respondTrousseauSuggestion: (
    sugId: string,
    decision: "accepted" | "rejected",
    reply?: string
  ) => Promise<boolean>;
  deleteTrousseauSuggestion: (sugId: string) => Promise<boolean>;
  addComment: (input: {
    targetType: CommentTargetType;
    targetId: string;
    text: string;
    parentId?: string;
  }) => Promise<boolean>;
  updateComment: (commentId: string, text: string) => Promise<boolean>;
  deleteComment: (commentId: string) => Promise<boolean>;
  createPoll: (input: {
    question: string;
    description?: string;
    options: string[];
    allowMultipleVotes: boolean;
    invitedMemberIds?: string[];
  }) => Promise<boolean>;
  votePoll: (pollId: string, optionIds: string[]) => Promise<boolean>;
  closePoll: (pollId: string) => Promise<boolean>;
  deletePoll: (pollId: string) => Promise<boolean>;
  updateProfile: (input: {
    firstName?: string;
    lastName?: string;
    name?: string;
    email?: string;
    phone?: string;
  }) => Promise<boolean>;
  toggleFavorite: (kind: "item" | "idea", targetId: string) => Promise<boolean>;
  markAllNotificationsRead: () => Promise<boolean>;
  toggleNotificationRead: (notifId: string) => Promise<boolean>;
  memberTarget: MemberTargetRequest | null;
  setMemberTarget: (target: MemberTargetRequest | null) => void;
}

function extractInviteTokenFromLocation(): string | null {
  try {
    const searchParams = new URLSearchParams(window.location.search);
    const fromSearch = searchParams.get("invite");
    if (fromSearch && /^[a-zA-Z0-9_-]{4,128}$/.test(fromSearch)) {
      return fromSearch;
    }
    const hash = window.location.hash || "";
    const qIndex = hash.indexOf("?");
    if (qIndex !== -1) {
      const hashParams = new URLSearchParams(hash.slice(qIndex + 1));
      const fromHash = hashParams.get("invite");
      if (fromHash && /^[a-zA-Z0-9_-]{4,128}$/.test(fromHash)) {
        return fromHash;
      }
    }
  } catch {
    // Ignore malformed URL errors
  }
  return null;
}

// Collaboration context is kept stable across provider refreshes.
export function extractTokenFromInput(rawInput: string): string {
  const trimmed = rawInput.trim();
  if (!trimmed) return "";
  try {
    if (trimmed.includes("invite=")) {
      const idx = trimmed.indexOf("invite=");
      const tail = trimmed.slice(idx + 7);
      const tokenPart = tail.split(/[&#\s]/)[0] || "";
      return decodeURIComponent(tokenPart).trim();
    }
  } catch {
    // Fallback to raw trimmed string
  }
  return trimmed;
}

export function normalizeCollabUser(raw: unknown): CollabUser | null {
  if (!raw || typeof raw !== "object") return null;
  const candidate = raw as Partial<CollabUser>;
  if (typeof candidate.id !== "string" || !candidate.id.trim()) {
    return null;
  }
  const profileType: ProfileType =
    candidate.profileType === "MEMBRE" ? "MEMBRE" : "MARIÉE";
  const email = typeof candidate.email === "string" ? candidate.email : undefined;
  const phone = typeof candidate.phone === "string" ? candidate.phone : undefined;
  const emailOrPhone =
    typeof candidate.emailOrPhone === "string"
      ? candidate.emailOrPhone
      : email || phone || "";
  return {
    id: candidate.id,
    name: typeof candidate.name === "string" ? candidate.name : "",
    firstName:
      typeof candidate.firstName === "string" ? candidate.firstName : undefined,
    lastName:
      typeof candidate.lastName === "string" ? candidate.lastName : undefined,
    email,
    phone,
    emailOrPhone,
    profileType,
    accountStatus: candidate.accountStatus,
    emailVerified: candidate.emailVerified,
    phoneVerified: candidate.phoneVerified,
    weddingDate:
      typeof candidate.weddingDate === "string"
        ? candidate.weddingDate
        : undefined,
    favorites: candidate.favorites,
  };
}

function normalizeCollabSpaces(raw: unknown): CollabSpaceSummary[] {
  return Array.isArray(raw) ? (raw as CollabSpaceSummary[]) : [];
}

export function CollaborationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const {
    data: farhatiData,
    updateProfile: updateFarhatiProfile,
    logout: logoutFarhatiStore,
    setCollaboratorIds,
  } = useFarhatiStore();

  // Auth token kept strictly in React memory; persistent sessions use HttpOnly server cookie
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<CollabUser | null>(null);
  const [sessionRestoring, setSessionRestoring] = useState(true);
  const [selectedProfileType, setSelectedProfileType] =
    useState<SelectedProfileChoice>(() =>
      extractInviteTokenFromLocation() ? "member" : null
    );
  const [pendingVerification, setPendingVerification] =
    useState<VerificationChallenge | null>(null);
  const [pendingPasswordReset, setPendingPasswordReset] =
    useState<PasswordResetPreview | null>(null);
  const [passwordResetCompleted, setPasswordResetCompleted] = useState(false);
  const [spaces, setSpaces] = useState<CollabSpaceSummary[]>([]);
  const [activeSpaceId, setActiveSpaceId] = useState<string | null>(null);
  const [snapshot, setSnapshot] = useState<CollabSpaceSnapshot | null>(null);
  useEffect(() => {
    setCollaboratorIds(snapshot?.members.map((member) => member.id) || []);
  }, [snapshot, setCollaboratorIds]);
  const [pendingInviteToken, setPendingInviteToken] = useState<string | null>(
    () => extractInviteTokenFromLocation()
  );
  const [invitePreview, setInvitePreview] = useState<InvitePreview | null>(
    null
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>("idle");
  const [syncError, setSyncError] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [isOfflineMode, setIsOfflineMode] = useState(false);
  const [memberTarget, setMemberTarget] = useState<MemberTargetRequest | null>(null);

  const tokenRef = useRef<string | null>(null);
  tokenRef.current = token;
  const userRef = useRef<CollabUser | null>(null);
  userRef.current = user;
  const authEpochRef = useRef(0);

  const saveLocalCache = useCallback(
    (
      userId: string,
      spaceId: string,
      snap: CollabSpaceSnapshot,
      nextSpaces?: CollabSpaceSummary[]
    ) => {
      try {
        const key = `farhati_collab_cache_${userId}`;
        const existingRaw = window.localStorage.getItem(key);
        const parsed = existingRaw
          ? (JSON.parse(existingRaw) as {
              spaces?: CollabSpaceSummary[];
              snapshots?: Record<string, CollabSpaceSnapshot>;
              cachedAt?: string;
            })
          : {};
        const snapshots = { ...(parsed.snapshots || {}), [spaceId]: snap };
        window.localStorage.setItem(
          key,
          JSON.stringify({
            spaces: nextSpaces || parsed.spaces || [],
            snapshots,
            cachedAt: new Date().toISOString(),
          })
        );
      } catch {
        // Ignore storage quota errors
      }
    },
    []
  );

  const readLocalCache = useCallback(
    (userId: string, spaceId?: string | null) => {
      try {
        const raw = window.localStorage.getItem(`farhati_collab_cache_${userId}`);
        if (!raw) return null;
        const parsed = JSON.parse(raw) as {
          spaces?: CollabSpaceSummary[];
          snapshots?: Record<string, CollabSpaceSnapshot>;
          cachedAt?: string;
        };
        const targetId = spaceId || parsed.spaces?.[0]?.id;
        return {
          spaces: parsed.spaces || [],
          snapshot: targetId ? parsed.snapshots?.[targetId] || null : null,
          cachedAt: parsed.cachedAt || null,
        };
      } catch {
        return null;
      }
    },
    []
  );

  const markSynced = useCallback(
    (
      snap: CollabSpaceSnapshot,
      nextSpaces?: CollabSpaceSummary[],
      userIdOverride?: string
    ) => {
      const nowIso = new Date().toISOString();
      setSyncStatus("synced");
      setSyncError(null);
      setIsOfflineMode(false);
      setLastSyncedAt(nowIso);
      const uid = userIdOverride || userRef.current?.id;
      if (uid) {
        saveLocalCache(uid, snap.space.id, snap, nextSpaces);
      }
    },
    [saveLocalCache]
  );

  const clearError = useCallback(() => setError(null), []);
  const clearPasswordReset = useCallback(() => {
    setPendingPasswordReset(null);
    setPasswordResetCompleted(false);
  }, []);

  const apiFetch = useCallback(
    async <T,>(
      url: string,
      options: RequestInit = {},
      overrideToken?: string | null,
      fetchOpts?: { silentAuth?: boolean; trackSync?: boolean }
    ): Promise<T> => {
      const trackSync = fetchOpts?.trackSync !== false;
      if (typeof navigator !== "undefined" && !navigator.onLine) {
        const offlineMsg =
          "Vous êtes hors ligne. Vérifiez votre connexion Internet.";
        if (trackSync) {
          setSyncStatus("offline");
          setSyncError(offlineMsg);
        }
        throw new Error(offlineMsg);
      }

      const activeTok =
        overrideToken !== undefined ? overrideToken : tokenRef.current;
      const headers = new Headers(options.headers);
      if (!headers.has("Content-Type") && options.body) {
        headers.set("Content-Type", "application/json");
      }
      headers.set("X-Requested-With", "farhati-app");
      if (activeTok) {
        headers.set("Authorization", `Bearer ${activeTok}`);
      }

      let res: Response;
      try {
        res = await fetch(apiUrl(url), {
          ...options,
          headers,
          credentials: "include",
        });
      } catch {
        const unavailMsg =
          "Le service FARHATI est indisponible. Vérifiez votre connexion.";
        if (trackSync) {
          setSyncStatus("unavailable");
          setSyncError(unavailMsg);
        }
        throw new Error(unavailMsg);
      }

      if (res.status === 502 || res.status === 503 || res.status === 504) {
        const unavailMsg =
          "Le service FARHATI est indisponible. Vérifiez votre connexion.";
        if (trackSync) {
          setSyncStatus("unavailable");
          setSyncError(unavailMsg);
        }
        throw new Error(unavailMsg);
      }

      const rawText = await res.text().catch(() => "");
      let data: Record<string, unknown> = {};
      if (rawText.trim()) {
        try {
          const parsed: unknown = JSON.parse(rawText);
          if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
            data = parsed as Record<string, unknown>;
          }
        } catch {
          if (res.ok) {
            const invalidMsg =
              "Le service FARHATI est indisponible ou a renvoyé une réponse invalide.";
            if (trackSync) {
              setSyncStatus("unavailable");
              setSyncError(invalidMsg);
            }
            throw new Error(invalidMsg);
          }
        }
      }

      if (!res.ok) {
        if (
          res.status === 401 &&
          !fetchOpts?.silentAuth &&
          !url.includes("/auth/login") &&
          !url.includes("/auth/register")
        ) {
          setToken(null);
          setUser(null);
          setSnapshot(null);
          setActiveSpaceId(null);
          if (trackSync) {
            setSyncStatus("sync_error");
            setSyncError("Session expirée, veuillez vous reconnecter.");
          }
        } else if (trackSync && res.status >= 500) {
          setSyncStatus("sync_error");
          setSyncError(
            typeof data?.error === "string"
              ? data.error
              : "Erreur de synchronisation avec le serveur."
          );
        }
        const msg =
          typeof data?.error === "string"
            ? data.error
            : `Erreur serveur (${res.status})`;
        throw new Error(msg);
      }
      return data as T;
    },
    []
  );

  const inspectInviteToken = useCallback(
    async (rawInput: string): Promise<InvitePreview | null> => {
      const cleanTok = extractTokenFromInput(rawInput);
      if (!cleanTok || !/^[a-zA-Z0-9_-]{4,128}$/.test(cleanTok)) {
        setError("Lien ou code d'invitation invalide.");
        return null;
      }
      setLoading(true);
      setError(null);
      try {
        const preview = await apiFetch<InvitePreview>(
          `/api/collab/invitations/preview/${encodeURIComponent(cleanTok)}`,
          {},
          null
        );
        setPendingInviteToken(cleanTok);
        setInvitePreview(preview);
        return preview;
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Impossible de vérifier l'invitation."
        );
        return null;
      } finally {
        setLoading(false);
      }
    },
    [apiFetch]
  );

  // Sync invitation preview if URL contains ?invite=...
  useEffect(() => {
    const onHash = () => {
      const tok = extractInviteTokenFromLocation();
      if (tok) {
        void inspectInviteToken(tok);
      }
    };
    if (pendingInviteToken && !invitePreview) {
      void inspectInviteToken(pendingInviteToken);
    }
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [pendingInviteToken, invitePreview, inspectInviteToken]);

  const loadSnapshot = useCallback(
    async (
      spaceId: string,
      overrideToken?: string | null,
      userIdOverride?: string,
      spacesOverride?: CollabSpaceSummary[]
    ) => {
      setSyncStatus("loading");
      setSyncError(null);
      try {
        const snap = await apiFetch<CollabSpaceSnapshot>(
          `/api/collab/spaces/${encodeURIComponent(spaceId)}`,
          {},
          overrideToken
        );
        setActiveSpaceId(spaceId);
        setSnapshot(snap);
        markSynced(snap, spacesOverride, userIdOverride);
        return snap;
      } catch (err) {
        const uid = userIdOverride || userRef.current?.id;
        const offline = typeof navigator !== "undefined" && !navigator.onLine;
        const msg =
          err instanceof Error
            ? err.message
            : "Le service FARHATI est indisponible. Vérifiez votre connexion.";
        if (uid && (offline || msg.includes("indisponible") || msg.includes("hors ligne"))) {
          const cached = readLocalCache(uid, spaceId);
          if (cached?.snapshot) {
            setActiveSpaceId(cached.snapshot.space.id);
            setSnapshot(cached.snapshot);
            if (cached.spaces.length > 0) setSpaces(cached.spaces);
            setIsOfflineMode(true);
            setSyncStatus(offline ? "offline" : "unavailable");
            setSyncError(msg);
            if (cached.cachedAt) setLastSyncedAt(cached.cachedAt);
            return cached.snapshot;
          }
        }
        setSyncStatus(offline ? "offline" : msg.includes("indisponible") ? "unavailable" : "sync_error");
        setSyncError(msg);
        throw err;
      }
    },
    [apiFetch, markSynced, readLocalCache]
  );

  // Restore session from HttpOnly cookie on initial mount when "Se souvenir de moi" was active
  useEffect(() => {
    const startEpoch = authEpochRef.current;
    let cancelled = false;
    const restoreSession = async () => {
      try {
        const me = await apiFetch<{
          token: string;
          user: CollabUser;
          spaces: CollabSpaceSummary[];
        }>("/api/collab/auth/me", {}, null, { silentAuth: true, trackSync: false });
        if (cancelled || authEpochRef.current !== startEpoch) return;
        const normalizedUser = normalizeCollabUser(me?.user);
        if (!me?.token || !normalizedUser) return;
        const nextSpaces = normalizeCollabSpaces(me.spaces);
        setToken(me.token);
        setUser(normalizedUser);
        setSpaces(nextSpaces);
        setSelectedProfileType(
          normalizedUser.profileType === "MEMBRE" ? "member" : "bride"
        );
        if (normalizedUser.profileType === "MARIÉE") {
          updateFarhatiProfile({
            brideName: normalizedUser.name,
            weddingDate:
              normalizedUser.weddingDate || farhatiData.profil.weddingDate,
          });
        }
        if (nextSpaces[0]) {
          await loadSnapshot(
            nextSpaces[0].id,
            me.token,
            normalizedUser.id,
            nextSpaces
          );
        } else {
          setSyncStatus("connected");
          setSyncError(null);
        }
      } catch {
        // No active session cookie — stay unauthenticated cleanly
      } finally {
        if (!cancelled) {
          setSessionRestoring(false);
        }
      }
    };
    void restoreSession();
    return () => {
      cancelled = true;
    };
    // Run once on mount only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectSpace = useCallback(
    async (spaceId: string) => {
      setLoading(true);
      setError(null);
      try {
        await loadSnapshot(spaceId);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Impossible de charger l'espace."
        );
      } finally {
        setLoading(false);
      }
    },
    [loadSnapshot]
  );

  const refreshActiveSpace = useCallback(async () => {
    if (!tokenRef.current) return;
    setSyncStatus((prev) => (prev === "synced" ? prev : "loading"));
    try {
      if (!activeSpaceId) {
        const meRes = await apiFetch<{
          user: CollabUser;
          spaces: CollabSpaceSummary[];
        }>("/api/collab/auth/me");
        const normalizedUser = normalizeCollabUser(meRes?.user);
        if (!normalizedUser) return;
        const nextSpaces = normalizeCollabSpaces(meRes.spaces);
        setUser(normalizedUser);
        setSpaces(nextSpaces);
        if (nextSpaces[0]) {
          await loadSnapshot(
            nextSpaces[0].id,
            tokenRef.current,
            normalizedUser.id,
            nextSpaces
          );
        } else {
          setSyncStatus("connected");
          setSyncError(null);
          setIsOfflineMode(false);
        }
        return;
      }

      const [meRes, snap] = await Promise.all([
        apiFetch<{ user: CollabUser; spaces: CollabSpaceSummary[] }>(
          "/api/collab/auth/me"
        ),
        apiFetch<CollabSpaceSnapshot>(
          `/api/collab/spaces/${encodeURIComponent(activeSpaceId)}`
        ),
      ]);
      const normalizedUser = normalizeCollabUser(meRes?.user);
      const nextSpaces = normalizeCollabSpaces(meRes?.spaces);
      if (normalizedUser) {
        setUser(normalizedUser);
      }
      setSpaces(nextSpaces);
      setSnapshot(snap);
      markSynced(snap, nextSpaces, normalizedUser?.id);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Erreur de synchronisation avec FARHATI.";
      if (msg.includes("refusé")) {
        setSnapshot(null);
        setActiveSpaceId(null);
        setError(msg);
        setSyncStatus("sync_error");
        setSyncError(msg);
      } else {
        const offline = typeof navigator !== "undefined" && !navigator.onLine;
        setSyncStatus(
          offline
            ? "offline"
            : msg.includes("indisponible")
              ? "unavailable"
              : "sync_error"
        );
        setSyncError(msg);
        if (snapshot && (offline || msg.includes("indisponible"))) {
          setIsOfflineMode(true);
        }
      }
    }
  }, [activeSpaceId, apiFetch, loadSnapshot, markSynced, snapshot]);

  const retrySync = useCallback(async () => {
    setError(null);
    setSyncError(null);
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setSyncStatus("offline");
      setSyncError("Vous êtes hors ligne. Vérifiez votre connexion Internet.");
      return;
    }
    setSyncStatus("loading");
    try {
      await apiFetch<{ ok: boolean }>("/api/collab/health", {}, null);
      if (tokenRef.current) {
        await refreshActiveSpace();
      } else {
        setSyncStatus("connected");
        setSyncError(null);
        setIsOfflineMode(false);
      }
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Le service FARHATI est indisponible. Vérifiez votre connexion.";
      setSyncStatus(msg.includes("hors ligne") ? "offline" : "unavailable");
      setSyncError(msg);
    }
  }, [apiFetch, refreshActiveSpace]);

  useEffect(() => {
    const onOffline = () => {
      setSyncStatus("offline");
      setSyncError("Vous êtes hors ligne. Vérifiez votre connexion Internet.");
      if (snapshot) {
        setIsOfflineMode(true);
      }
    };
    const onOnline = () => {
      void retrySync();
    };
    window.addEventListener("offline", onOffline);
    window.addEventListener("online", onOnline);
    return () => {
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("online", onOnline);
    };
  }, [retrySync, snapshot]);

  // Live SSE sync stream for the active workspace (Bearer token sent via header)
  useEffect(() => {
    if (!token || !activeSpaceId) return;
    const controller = new AbortController();
    let closed = false;

    const connectStream = async () => {
      try {
        const res = await fetch(
          apiUrl(`/api/collab/spaces/${encodeURIComponent(activeSpaceId)}/stream`),
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            signal: controller.signal,
          }
        );
        if (!res.ok || !res.body) {
          if (!closed && res.status >= 500) {
            setSyncStatus("unavailable");
            setSyncError("Le service FARHATI est indisponible. Vérifiez votre connexion.");
          }
          return;
        }
        setSyncStatus((prev) => (prev === "synced" ? "synced" : "connected"));
        setSyncError(null);
        setIsOfflineMode(false);
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        while (!closed) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const frames = buffer.split("\n\n");
          buffer = frames.pop() || "";
          for (const frame of frames) {
            if (frame.includes("event: revoked")) {
              setSnapshot(null);
              setActiveSpaceId(null);
              setSyncStatus("sync_error");
              const revokeMsg =
                "Votre accès à cet espace partagé a été suspendu ou révoqué par la mariée.";
              setSyncError(revokeMsg);
              setError(revokeMsg);
              const meRes = await apiFetch<{
                user: CollabUser;
                spaces: CollabSpaceSummary[];
              }>("/api/collab/auth/me").catch(() => null);
              if (meRes) setSpaces(meRes.spaces);
            } else if (frame.includes("event: sync")) {
              void refreshActiveSpace();
            }
          }
        }
      } catch {
        if (!closed && typeof navigator !== "undefined" && !navigator.onLine) {
          setSyncStatus("offline");
          setSyncError("Vous êtes hors ligne. Vérifiez votre connexion Internet.");
        }
      }
    };

    void connectStream();
    return () => {
      closed = true;
      controller.abort();
    };
  }, [token, activeSpaceId, apiFetch, refreshActiveSpace]);

  const registerAccount = useCallback(
    async (input: {
      firstName?: string;
      lastName?: string;
      name: string;
      email?: string;
      phone?: string;
      emailOrPhone?: string;
      password: string;
      weddingDate?: string;
      accountType?: "bride" | "member";
      profileType?: ProfileType;
      rememberMe?: boolean;
    }) => {
      authEpochRef.current += 1;
      setLoading(true);
      setError(null);
      const effectiveProfileType: ProfileType =
        input.profileType ||
        (input.accountType === "member" || selectedProfileType === "member"
          ? "MEMBRE"
          : "MARIÉE");
      const isBride = effectiveProfileType === "MARIÉE";
      try {
        const res = await apiFetch<{
          token: string;
          user: CollabUser;
          spaces: CollabSpaceSummary[];
          verification?: VerificationChallenge;
        }>(
          "/api/collab/auth/register",
          {
            method: "POST",
            body: JSON.stringify({
              firstName: input.firstName,
              lastName: input.lastName,
              name: input.name,
              email: input.email,
              phone: input.phone,
              emailOrPhone: input.emailOrPhone || input.email || input.phone,
              password: input.password,
              weddingDate: isBride ? input.weddingDate : undefined,
              profileType: effectiveProfileType,
              rememberMe: input.rememberMe !== false,
            }),
          },
          null
        );
        const normalizedUser = normalizeCollabUser(res?.user);
        if (!res?.token || !normalizedUser) {
          throw new Error(
            "Réponse d'inscription invalide du serveur. Veuillez réessayer."
          );
        }
        const nextSpaces = normalizeCollabSpaces(res.spaces);
        const userIsBride = normalizedUser.profileType !== "MEMBRE";

        setToken(res.token);
        setUser(normalizedUser);
        setSpaces(nextSpaces);
        setPendingVerification(res.verification || null);
        setPasswordResetCompleted(false);
        setSelectedProfileType(userIsBride ? "bride" : "member");

        if (userIsBride) {
          updateFarhatiProfile({
            brideName: normalizedUser.name,
            weddingDate:
              normalizedUser.weddingDate ||
              input.weddingDate ||
              farhatiData.profil.weddingDate,
          });
        }

        if (userIsBride && nextSpaces[0]) {
          // Seed shared workspace with existing bride items from Farhati store
          try {
            const initRes = await apiFetch<{
              snapshot: CollabSpaceSnapshot;
              spaces: CollabSpaceSummary[];
            }>(
              "/api/collab/spaces/init",
              {
                method: "POST",
                body: JSON.stringify({
                  weddingDate: input.weddingDate || farhatiData.profil.weddingDate,
                  tasks: farhatiData.taches.map((t) => ({
                    title: t.title,
                    dueDate: t.dueDate,
                    category: t.category,
                    completed: t.completed,
                  })),
                  trousseau: farhatiData.trousseau.slice(0, 20).map((item) => ({
                    name: item.name,
                    categoryLabel: item.category,
                    quantity: item.quantity,
                    priceDA: item.priceDA,
                    purchased: item.purchased,
                    notes: item.notes,
                  })),
                  planning: farhatiData.evenements.map((ev) => ({
                    title: ev.title,
                    date: ev.date,
                    time: ev.time,
                    location: ev.location,
                    notes: ev.notes,
                  })),
                }),
              },
              res.token
            );
            const initSpaces = normalizeCollabSpaces(initRes?.spaces);
            const finalSpaces = initSpaces.length > 0 ? initSpaces : nextSpaces;
            if (initRes?.snapshot) {
              setSnapshot(initRes.snapshot);
              setSpaces(finalSpaces);
              setActiveSpaceId(initRes.snapshot.space.id);
              markSynced(initRes.snapshot, finalSpaces, normalizedUser.id);
            }
          } catch {
            await loadSnapshot(
              nextSpaces[0].id,
              res.token,
              normalizedUser.id,
              nextSpaces
            ).catch(() => undefined);
          }
        } else if (nextSpaces[0]) {
          await loadSnapshot(
            nextSpaces[0].id,
            res.token,
            normalizedUser.id,
            nextSpaces
          ).catch(() => undefined);
        } else {
          setSnapshot(null);
          setActiveSpaceId(null);
          setSyncStatus("connected");
          setSyncError(null);
          setIsOfflineMode(false);
        }
        return true;
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Échec de la création du compte."
        );
        return false;
      } finally {
        setLoading(false);
      }
    },
    [
      apiFetch,
      farhatiData,
      loadSnapshot,
      markSynced,
      selectedProfileType,
      updateFarhatiProfile,
    ]
  );

  const loginAccount = useCallback(
    async (input: {
      identifier?: string;
      emailOrPhone?: string;
      password: string;
      rememberMe?: boolean;
    }): Promise<{
      ok: boolean;
      user?: CollabUser;
      spaces?: CollabSpaceSummary[];
    }> => {
      authEpochRef.current += 1;
      setLoading(true);
      setError(null);
      try {
        const res = await apiFetch<{
          token: string;
          user: CollabUser;
          spaces: CollabSpaceSummary[];
        }>(
          "/api/collab/auth/login",
          {
            method: "POST",
            body: JSON.stringify({
              identifier: input.identifier || input.emailOrPhone,
              emailOrPhone: input.emailOrPhone || input.identifier,
              password: input.password,
              rememberMe: input.rememberMe !== false,
            }),
          },
          null
        );
        const normalizedUser = normalizeCollabUser(res?.user);
        if (!res?.token || !normalizedUser) {
          throw new Error(
            "Réponse de connexion invalide du serveur. Veuillez réessayer."
          );
        }
        const nextSpaces = normalizeCollabSpaces(res.spaces);
        setToken(res.token);
        setUser(normalizedUser);
        setSpaces(nextSpaces);
        setPendingVerification(null);
        setPendingPasswordReset(null);
        setPasswordResetCompleted(false);
        setSelectedProfileType(
          normalizedUser.profileType === "MEMBRE" ? "member" : "bride"
        );
        if (normalizedUser.profileType === "MARIÉE") {
          updateFarhatiProfile({
            brideName: normalizedUser.name,
            weddingDate:
              normalizedUser.weddingDate || farhatiData.profil.weddingDate,
          });
        }
        if (nextSpaces[0]) {
          await loadSnapshot(
            nextSpaces[0].id,
            res.token,
            normalizedUser.id,
            nextSpaces
          ).catch(() => undefined);
        } else {
          setSnapshot(null);
          setActiveSpaceId(null);
          setSyncStatus("connected");
          setSyncError(null);
          setIsOfflineMode(false);
        }
        return { ok: true, user: normalizedUser, spaces: nextSpaces };
      } catch (err) {
        setError(err instanceof Error ? err.message : "Échec de connexion.");
        return { ok: false };
      } finally {
        setLoading(false);
      }
    },
    [apiFetch, farhatiData.profil.weddingDate, loadSnapshot, updateFarhatiProfile]
  );

  const verifyCode = useCallback(
    async (
      channel: "email" | "sms",
      code: string,
      prepareSms = true
    ): Promise<{
      ok: boolean;
      nextChannel?: "email" | "sms";
      user?: CollabUser;
    }> => {
      setLoading(true);
      setError(null);
      try {
        const res = await apiFetch<{
          ok: boolean;
          user: CollabUser;
          spaces: CollabSpaceSummary[];
          nextVerification?: VerificationChallenge;
        }>("/api/collab/auth/verify-code", {
          method: "POST",
          body: JSON.stringify({ channel, code, prepareSms }),
        });
        const normalizedUser = normalizeCollabUser(res?.user);
        if (normalizedUser) {
          setUser(normalizedUser);
        }
        if (Array.isArray(res?.spaces)) {
          setSpaces(res.spaces);
        }
        if (res?.nextVerification) {
          setPendingVerification(res.nextVerification);
          return {
            ok: true,
            nextChannel: res.nextVerification.channel,
            user: normalizedUser || undefined,
          };
        }
        setPendingVerification(null);
        return { ok: true, user: normalizedUser || undefined };
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Code de vérification invalide."
        );
        return { ok: false };
      } finally {
        setLoading(false);
      }
    },
    [apiFetch]
  );

  const resendCode = useCallback(
    async (channel: "email" | "sms"): Promise<boolean> => {
      setLoading(true);
      setError(null);
      try {
        const res = await apiFetch<{
          ok: boolean;
          verification: VerificationChallenge;
        }>("/api/collab/auth/resend-code", {
          method: "POST",
          body: JSON.stringify({ channel }),
        });
        setPendingVerification(res.verification);
        return true;
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Impossible de renvoyer le code."
        );
        return false;
      } finally {
        setLoading(false);
      }
    },
    [apiFetch]
  );

  const forgotPassword = useCallback(
    async (identifier: string): Promise<boolean> => {
      setLoading(true);
      setError(null);
      try {
        const res = await apiFetch<{
          ok: boolean;
          previewResetToken?: string;
          previewResetCode?: string;
        }>(
          "/api/collab/auth/forgot-password",
          {
            method: "POST",
            body: JSON.stringify({ identifier }),
          },
          null
        );
        setPendingPasswordReset({
          identifier: identifier.trim(),
          previewResetToken: res.previewResetToken,
          previewResetCode: res.previewResetCode,
        });
        setPasswordResetCompleted(false);
        return true;
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Impossible d'envoyer le lien de réinitialisation."
        );
        return false;
      } finally {
        setLoading(false);
      }
    },
    [apiFetch]
  );

  const resetPassword = useCallback(
    async (input: {
      tokenOrCode: string;
      identifier?: string;
      newPassword: string;
    }): Promise<boolean> => {
      setLoading(true);
      setError(null);
      try {
        await apiFetch<{ ok: boolean }>(
          "/api/collab/auth/reset-password",
          {
            method: "POST",
            body: JSON.stringify(input),
          },
          null
        );
        setPendingPasswordReset(null);
        setPasswordResetCompleted(true);
        return true;
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Impossible de réinitialiser le mot de passe."
        );
        return false;
      } finally {
        setLoading(false);
      }
    },
    [apiFetch]
  );

  const logoutCollab = useCallback(() => {
    authEpochRef.current += 1;
    void apiFetch("/api/collab/auth/logout", { method: "POST" }, null, {
      trackSync: false,
    }).catch(() => undefined);
    setToken(null);
    setUser(null);
    setSpaces([]);
    setActiveSpaceId(null);
    setSnapshot(null);
    setPendingVerification(null);
    setPendingPasswordReset(null);
    setPasswordResetCompleted(false);
    setError(null);
    setSyncStatus("idle");
    setSyncError(null);
    setIsOfflineMode(false);
    setLastSyncedAt(null);
    setMemberTarget(null);
    logoutFarhatiStore();
  }, [apiFetch, logoutFarhatiStore]);

  const initBrideSpace = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<{
        snapshot: CollabSpaceSnapshot;
        spaces: CollabSpaceSummary[];
      }>("/api/collab/spaces/init", {
        method: "POST",
        body: JSON.stringify({
          weddingDate: farhatiData.profil.weddingDate || user?.weddingDate,
          tasks: farhatiData.taches.map((t) => ({
            title: t.title,
            dueDate: t.dueDate,
            category: t.category,
            completed: t.completed,
          })),
          trousseau: farhatiData.trousseau.slice(0, 20).map((item) => ({
            name: item.name,
            categoryLabel: item.category,
            quantity: item.quantity,
            priceDA: item.priceDA,
            purchased: item.purchased,
            notes: item.notes,
          })),
          planning: farhatiData.evenements.map((ev) => ({
            title: ev.title,
            date: ev.date,
            time: ev.time,
            location: ev.location,
            notes: ev.notes,
          })),
        }),
      });
      const nextSpaces = normalizeCollabSpaces(res?.spaces);
      if (res?.snapshot) {
        setSnapshot(res.snapshot);
        setActiveSpaceId(res.snapshot.space.id);
        markSynced(res.snapshot, nextSpaces);
      }
      setSpaces(nextSpaces);
      return true;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible d'initialiser votre espace."
      );
      return false;
    } finally {
      setLoading(false);
    }
  }, [apiFetch, farhatiData, markSynced, user?.weddingDate]);

  const clearPendingInvite = useCallback(() => {
    setPendingInviteToken(null);
    setInvitePreview(null);
  }, []);

  const acceptPendingInvite = useCallback(
    async (tokenOverride?: string) => {
      const tok = tokenOverride || pendingInviteToken;
      if (!tok) return false;
      setLoading(true);
      setError(null);
      try {
        const res = await apiFetch<{
          snapshot: CollabSpaceSnapshot;
          spaces: CollabSpaceSummary[];
        }>("/api/collab/invitations/accept", {
          method: "POST",
          body: JSON.stringify({ token: tok }),
        });
        const nextSpaces = normalizeCollabSpaces(res?.spaces);
        if (res?.snapshot) {
          setSnapshot(res.snapshot);
          setActiveSpaceId(res.snapshot.space.id);
          markSynced(res.snapshot, nextSpaces);
        }
        setSpaces(nextSpaces);
        setPendingInviteToken(null);
        setInvitePreview(null);
        return true;
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Impossible d'accepter l'invitation."
        );
        return false;
      } finally {
        setLoading(false);
      }
    },
    [apiFetch, markSynced, pendingInviteToken]
  );

  const declinePendingInvite = useCallback(
    async (tokenOverride?: string) => {
      const tok = tokenOverride || pendingInviteToken;
      if (!tok) return false;
      setLoading(true);
      setError(null);
      try {
        await apiFetch("/api/collab/invitations/decline", {
          method: "POST",
          body: JSON.stringify({ token: tok }),
        });
        setPendingInviteToken(null);
        setInvitePreview(null);
        return true;
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Impossible de refuser l'invitation."
        );
        return false;
      } finally {
        setLoading(false);
      }
    },
    [apiFetch, pendingInviteToken]
  );

  const mutateActiveSpace = useCallback(
    async (path: string, method: string, body?: unknown): Promise<boolean> => {
      if (!activeSpaceId) return false;
      setError(null);
      try {
        const res = await apiFetch<{
          snapshot?: CollabSpaceSnapshot;
          spaces?: CollabSpaceSummary[];
        }>(`/api/collab/spaces/${encodeURIComponent(activeSpaceId)}${path}`, {
          method,
          body: body !== undefined ? JSON.stringify(body) : undefined,
        });
        if (res.snapshot) {
          setSnapshot(res.snapshot);
          markSynced(res.snapshot, res.spaces);
        }
        if (Array.isArray(res?.spaces)) {
          setSpaces(res.spaces);
        }
        return true;
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Action non autorisée ou échouée."
        );
        return false;
      }
    },
    [activeSpaceId, apiFetch, markSynced]
  );

  const createInvitation = useCallback(
    async (input: {
      inviteeLabel: string;
      inviteeContact?: string;
      relation: string;
      channel: "link" | "whatsapp" | "email" | "sms";
      presetRole: InvitePresetRole;
      permissions?: Partial<CollabPermissions>;
    }): Promise<CreatedInviteResult | null> => {
      if (!activeSpaceId) return null;
      setError(null);
      try {
        const res = await apiFetch<{
          invitation: { token: string; code?: string; expiresAt: string };
          snapshot: CollabSpaceSnapshot;
        }>(`/api/collab/spaces/${encodeURIComponent(activeSpaceId)}/invitations`, {
          method: "POST",
          body: JSON.stringify(input),
        });
        setSnapshot(res.snapshot);
        markSynced(res.snapshot);
        return {
          token: res.invitation.token,
          code: res.invitation.code,
          expiresAt: res.invitation.expiresAt,
        };
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Seule la mariée peut créer une invitation."
        );
        return null;
      }
    },
    [activeSpaceId, apiFetch, markSynced]
  );

  const resendInvitation = useCallback(
    async (invId: string): Promise<CreatedInviteResult | null> => {
      if (!activeSpaceId) return null;
      setError(null);
      try {
        const res = await apiFetch<{
          invitation: { token: string; code?: string; expiresAt: string };
          snapshot: CollabSpaceSnapshot;
        }>(
          `/api/collab/spaces/${encodeURIComponent(activeSpaceId)}/invitations/${encodeURIComponent(invId)}/resend`,
          { method: "POST" }
        );
        setSnapshot(res.snapshot);
        markSynced(res.snapshot);
        return {
          token: res.invitation.token,
          code: res.invitation.code,
          expiresAt: res.invitation.expiresAt,
        };
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Impossible de renvoyer l'invitation."
        );
        return null;
      }
    },
    [activeSpaceId, apiFetch, markSynced]
  );

  const revokeInvitation = useCallback(
    (invId: string) =>
      mutateActiveSpace(
        `/invitations/${encodeURIComponent(invId)}/revoke`,
        "POST"
      ),
    [mutateActiveSpace]
  );

  const respondJoinRequest = useCallback(
    (reqId: string, decision: "approve" | "reject") =>
      mutateActiveSpace(`/requests/${encodeURIComponent(reqId)}/respond`, "POST", {
        decision,
      }),
    [mutateActiveSpace]
  );

  const updateMemberPermissions = useCallback(
    (
      memberId: string,
      role: InvitePresetRole,
      permissions: CollabPermissions
    ) =>
      mutateActiveSpace(
        `/members/${encodeURIComponent(memberId)}/permissions`,
        "PUT",
        { role, permissions }
      ),
    [mutateActiveSpace]
  );

  const setMemberStatus = useCallback(
    (memberId: string, status: "active" | "suspended") =>
      mutateActiveSpace(
        `/members/${encodeURIComponent(memberId)}/status`,
        "PATCH",
        { status }
      ),
    [mutateActiveSpace]
  );

  const removeMember = useCallback(
    (memberId: string) =>
      mutateActiveSpace(`/members/${encodeURIComponent(memberId)}`, "DELETE"),
    [mutateActiveSpace]
  );

  const updateSettings = useCallback(
    (patch: Partial<CollabSettings>) =>
      mutateActiveSpace("/settings", "PUT", patch),
    [mutateActiveSpace]
  );

  const updateHiddenTrousseauCategories = useCallback(
    (hiddenCategories: string[]) =>
      mutateActiveSpace("/trousseau-categories", "PUT", { hiddenCategories }),
    [mutateActiveSpace]
  );

  const leaveActiveSpace = useCallback(async () => {
    if (!activeSpaceId) return false;
    setError(null);
    try {
      const res = await apiFetch<{ spaces: CollabSpaceSummary[] }>(
        `/api/collab/spaces/${encodeURIComponent(activeSpaceId)}/leave`,
        { method: "POST" }
      );
      const nextSpaces = normalizeCollabSpaces(res?.spaces);
      setSpaces(nextSpaces);
      if (nextSpaces[0]) {
        await loadSnapshot(nextSpaces[0].id);
      } else {
        setActiveSpaceId(null);
        setSnapshot(null);
      }
      return true;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible de quitter cet espace."
      );
      return false;
    }
  }, [activeSpaceId, apiFetch, loadSnapshot]);

  const addTask = useCallback(
    (input: {
      title: string;
      description?: string;
      dueDate: string;
      category: string;
      priority?: TaskPriority;
      status?: TaskStatus;
      assigneeUserId?: string;
      subtasks?: CollabTaskSubtask[];
      attachments?: CollabTaskAttachment[];
    }) => mutateActiveSpace("/tasks", "POST", input),
    [mutateActiveSpace]
  );

  const toggleTask = useCallback(
    (taskId: string, completed: boolean) =>
      mutateActiveSpace(`/tasks/${encodeURIComponent(taskId)}`, "PATCH", {
        completed,
      }),
    [mutateActiveSpace]
  );

  const updateTask = useCallback(
    (
      taskId: string,
      patch: {
        title?: string;
        description?: string;
        dueDate?: string;
        category?: string;
        priority?: TaskPriority;
        status?: TaskStatus;
        completed?: boolean;
        assigneeUserId?: string;
        assignmentAccepted?: boolean;
        subtasks?: CollabTaskSubtask[];
        progress?: number;
        attachments?: CollabTaskAttachment[];
      }
    ) =>
      mutateActiveSpace(`/tasks/${encodeURIComponent(taskId)}`, "PATCH", patch),
    [mutateActiveSpace]
  );

  const deleteTask = useCallback(
    (taskId: string) =>
      mutateActiveSpace(`/tasks/${encodeURIComponent(taskId)}`, "DELETE"),
    [mutateActiveSpace]
  );

  const addTrousseauItem = useCallback(
    (input: {
      name: string;
      categoryLabel: string;
      quantity: number;
      priceDA: number;
      description?: string;
      imageUrl?: string;
      notes?: string;
      visibleToMembers?: boolean;
      visibleMemberIds?: string[];
      showPriceToMembers?: boolean;
      showStatusToMembers?: boolean;
      allowComments?: boolean;
      allowSuggestions?: boolean;
      allowEditing?: boolean;
    }) => mutateActiveSpace("/trousseau", "POST", input),
    [mutateActiveSpace]
  );

  const updateTrousseauItem = useCallback(
    (
      itemId: string,
      patch: {
        name?: string;
        categoryLabel?: string;
        quantity?: number;
        priceDA?: number;
        purchased?: boolean;
        description?: string;
        imageUrl?: string;
        notes?: string;
        visibleToMembers?: boolean;
        visibleMemberIds?: string[];
        showPriceToMembers?: boolean;
        showStatusToMembers?: boolean;
        allowComments?: boolean;
        allowSuggestions?: boolean;
        allowEditing?: boolean;
      }
    ) =>
      mutateActiveSpace(
        `/trousseau/${encodeURIComponent(itemId)}`,
        "PATCH",
        patch
      ),
    [mutateActiveSpace]
  );

  const deleteTrousseauItem = useCallback(
    (itemId: string) =>
      mutateActiveSpace(`/trousseau/${encodeURIComponent(itemId)}`, "DELETE"),
    [mutateActiveSpace]
  );

  const addPlanningEvent = useCallback(
    (input: {
      title: string;
      date: string;
      time: string;
      location: string;
      notes?: string;
      visibleToMembers?: boolean;
      visibleMemberIds?: string[];
    }) => mutateActiveSpace("/planning", "POST", input),
    [mutateActiveSpace]
  );

  const updatePlanningEvent = useCallback(
    (
      eventId: string,
      patch: {
        title?: string;
        date?: string;
        time?: string;
        location?: string;
        notes?: string;
        visibleToMembers?: boolean;
        visibleMemberIds?: string[];
      }
    ) =>
      mutateActiveSpace(
        `/planning/${encodeURIComponent(eventId)}`,
        "PATCH",
        patch
      ),
    [mutateActiveSpace]
  );

  const deletePlanningEvent = useCallback(
    (eventId: string) =>
      mutateActiveSpace(`/planning/${encodeURIComponent(eventId)}`, "DELETE"),
    [mutateActiveSpace]
  );

  const suggestEventChange = useCallback(
    (
      eventId: string,
      input: {
        proposedDate?: string;
        proposedTime?: string;
        proposedLocation?: string;
        reason: string;
      }
    ) =>
      mutateActiveSpace(
        `/events/${encodeURIComponent(eventId)}/suggestions`,
        "POST",
        input
      ),
    [mutateActiveSpace]
  );

  const respondEventSuggestion = useCallback(
    (sugId: string, decision: "accepted" | "rejected", reply?: string) =>
      mutateActiveSpace(
        `/events/suggestions/${encodeURIComponent(sugId)}/respond`,
        "POST",
        { decision, reply }
      ),
    [mutateActiveSpace]
  );

  const addSharedIdea = useCallback(
    (input: {
      title?: string;
      category: string;
      description: string;
      imageUrl?: string;
    }) => mutateActiveSpace("/ideas", "POST", input),
    [mutateActiveSpace]
  );

  const addIdeaComment = useCallback(
    (ideaId: string, text: string) =>
      mutateActiveSpace(`/ideas/${encodeURIComponent(ideaId)}/comments`, "POST", {
        text,
      }),
    [mutateActiveSpace]
  );

  const toggleIdeaLike = useCallback(
    (ideaId: string) =>
      mutateActiveSpace(`/ideas/${encodeURIComponent(ideaId)}/like`, "POST"),
    [mutateActiveSpace]
  );

  const shareIdea = useCallback(
    (ideaId: string) =>
      mutateActiveSpace(`/ideas/${encodeURIComponent(ideaId)}/share`, "POST"),
    [mutateActiveSpace]
  );

  const addTrousseauReview = useCallback(
    (
      itemId: string,
      input: { reaction: TrousseauReactionType; comment?: string; photoUrl?: string }
    ) =>
      mutateActiveSpace(
        `/trousseau/${encodeURIComponent(itemId)}/reviews`,
        "POST",
        input
      ),
    [mutateActiveSpace]
  );

  const createTrousseauSuggestion = useCallback(
    (input: {
      targetItemId?: string;
      name: string;
      categoryLabel: string;
      description: string;
      messageToBride?: string;
      imageUrl?: string;
    }) => mutateActiveSpace("/suggestions", "POST", input),
    [mutateActiveSpace]
  );

  const respondTrousseauSuggestion = useCallback(
    (sugId: string, decision: "accepted" | "rejected", reply?: string) =>
      mutateActiveSpace(
        `/suggestions/${encodeURIComponent(sugId)}/respond`,
        "POST",
        { decision, reply }
      ),
    [mutateActiveSpace]
  );

  const deleteTrousseauSuggestion = useCallback(
    (sugId: string) =>
      mutateActiveSpace(`/suggestions/${encodeURIComponent(sugId)}`, "DELETE"),
    [mutateActiveSpace]
  );

  const addComment = useCallback(
    (input: {
      targetType: CommentTargetType;
      targetId: string;
      text: string;
      parentId?: string;
    }) => mutateActiveSpace("/comments", "POST", input),
    [mutateActiveSpace]
  );

  const updateComment = useCallback(
    (commentId: string, text: string) =>
      mutateActiveSpace(
        `/comments/${encodeURIComponent(commentId)}`,
        "PATCH",
        { text }
      ),
    [mutateActiveSpace]
  );

  const deleteComment = useCallback(
    (commentId: string) =>
      mutateActiveSpace(
        `/comments/${encodeURIComponent(commentId)}`,
        "DELETE"
      ),
    [mutateActiveSpace]
  );

  const createPoll = useCallback(
    (input: {
      question: string;
      description?: string;
      options: string[];
      allowMultipleVotes: boolean;
      invitedMemberIds?: string[];
    }) => mutateActiveSpace("/polls", "POST", input),
    [mutateActiveSpace]
  );

  const votePoll = useCallback(
    (pollId: string, optionIds: string[]) =>
      mutateActiveSpace(
        `/polls/${encodeURIComponent(pollId)}/vote`,
        "POST",
        { optionIds }
      ),
    [mutateActiveSpace]
  );

  const closePoll = useCallback(
    (pollId: string) =>
      mutateActiveSpace(`/polls/${encodeURIComponent(pollId)}/close`, "POST"),
    [mutateActiveSpace]
  );

  const deletePoll = useCallback(
    (pollId: string) =>
      mutateActiveSpace(`/polls/${encodeURIComponent(pollId)}`, "DELETE"),
    [mutateActiveSpace]
  );

  const updateProfile = useCallback(
    async (input: {
      firstName?: string;
      lastName?: string;
      name?: string;
      email?: string;
      phone?: string;
    }) => {
      setError(null);
      try {
        const res = await apiFetch<{
          user: CollabUser;
          spaces: CollabSpaceSummary[];
        }>("/api/collab/auth/profile", {
          method: "PATCH",
          body: JSON.stringify(input),
        });
        const normalizedUser = normalizeCollabUser(res?.user);
        if (normalizedUser) {
          setUser(normalizedUser);
        }
        const nextSpaces = normalizeCollabSpaces(res?.spaces);
        setSpaces(nextSpaces);
        if (activeSpaceId && normalizedUser) {
          await loadSnapshot(
            activeSpaceId,
            tokenRef.current,
            normalizedUser.id,
            nextSpaces
          );
        }
        return true;
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Impossible de mettre à jour le profil."
        );
        return false;
      }
    },
    [activeSpaceId, apiFetch, loadSnapshot]
  );

  const toggleFavorite = useCallback(
    async (kind: "item" | "idea", targetId: string) => {
      setError(null);
      try {
        const res = await apiFetch<{
          added: boolean;
          user: CollabUser;
        }>("/api/collab/favorites/toggle", {
          method: "POST",
          body: JSON.stringify({ kind, targetId }),
        });
        const normalizedUser = normalizeCollabUser(res?.user);
        if (normalizedUser) {
          setUser(normalizedUser);
        }
        return true;
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Impossible de mettre à jour vos favoris."
        );
        return false;
      }
    },
    [apiFetch]
  );

  const markAllNotificationsRead = useCallback(
    () => mutateActiveSpace("/notifications/read-all", "POST"),
    [mutateActiveSpace]
  );

  const toggleNotificationRead = useCallback(
    (notifId: string) =>
      mutateActiveSpace(
        `/notifications/${encodeURIComponent(notifId)}/toggle`,
        "POST"
      ),
    [mutateActiveSpace]
  );

  const value = useMemo<CollaborationContextValue>(
    () => ({
      user,
      sessionRestoring,
      selectedProfileType,
      setSelectedProfileType,
      pendingVerification,
      pendingPasswordReset,
      passwordResetCompleted,
      setPasswordResetCompleted,
      clearPasswordReset,
      spaces,
      activeSpaceId,
      snapshot,
      pendingInviteToken,
      invitePreview,
      loading,
      error,
      syncStatus,
      syncError,
      lastSyncedAt,
      isOfflineMode,
      clearError,
      selectSpace,
      refreshActiveSpace,
      retrySync,
      registerAccount,
      loginAccount,
      verifyCode,
      resendCode,
      forgotPassword,
      resetPassword,
      logoutCollab,
      initBrideSpace,
      inspectInviteToken,
      clearPendingInvite,
      acceptPendingInvite,
      declinePendingInvite,
      createInvitation,
      resendInvitation,
      revokeInvitation,
      respondJoinRequest,
      updateMemberPermissions,
      setMemberStatus,
      removeMember,
      updateSettings,
      updateHiddenTrousseauCategories,
      leaveActiveSpace,
      addTask,
      toggleTask,
      updateTask,
      deleteTask,
      addTrousseauItem,
      updateTrousseauItem,
      deleteTrousseauItem,
      addPlanningEvent,
      updatePlanningEvent,
      deletePlanningEvent,
      suggestEventChange,
      respondEventSuggestion,
      addSharedIdea,
      addIdeaComment,
      toggleIdeaLike,
      shareIdea,
      addTrousseauReview,
      createTrousseauSuggestion,
      respondTrousseauSuggestion,
      deleteTrousseauSuggestion,
      addComment,
      updateComment,
      deleteComment,
      createPoll,
      votePoll,
      closePoll,
      deletePoll,
      updateProfile,
      toggleFavorite,
      markAllNotificationsRead,
      toggleNotificationRead,
      memberTarget,
      setMemberTarget,
    }),
    [
      user,
      sessionRestoring,
      selectedProfileType,
      pendingVerification,
      pendingPasswordReset,
      passwordResetCompleted,
      clearPasswordReset,
      spaces,
      activeSpaceId,
      snapshot,
      pendingInviteToken,
      invitePreview,
      loading,
      error,
      syncStatus,
      syncError,
      lastSyncedAt,
      isOfflineMode,
      clearError,
      selectSpace,
      refreshActiveSpace,
      retrySync,
      registerAccount,
      loginAccount,
      verifyCode,
      resendCode,
      forgotPassword,
      resetPassword,
      logoutCollab,
      initBrideSpace,
      inspectInviteToken,
      clearPendingInvite,
      acceptPendingInvite,
      declinePendingInvite,
      createInvitation,
      resendInvitation,
      revokeInvitation,
      respondJoinRequest,
      updateMemberPermissions,
      setMemberStatus,
      removeMember,
      updateSettings,
      updateHiddenTrousseauCategories,
      leaveActiveSpace,
      addTask,
      toggleTask,
      updateTask,
      deleteTask,
      addTrousseauItem,
      updateTrousseauItem,
      deleteTrousseauItem,
      addPlanningEvent,
      updatePlanningEvent,
      deletePlanningEvent,
      suggestEventChange,
      respondEventSuggestion,
      addSharedIdea,
      addIdeaComment,
      toggleIdeaLike,
      shareIdea,
      addTrousseauReview,
      createTrousseauSuggestion,
      respondTrousseauSuggestion,
      deleteTrousseauSuggestion,
      addComment,
      updateComment,
      deleteComment,
      createPoll,
      votePoll,
      closePoll,
      deletePoll,
      updateProfile,
      toggleFavorite,
      markAllNotificationsRead,
      toggleNotificationRead,
      memberTarget,
    ]
  );

  return (
    <CollaborationReactContext.Provider value={value}>
      {children}
    </CollaborationReactContext.Provider>
  );
}

export function useCollaboration(): CollaborationContextValue {
  const ctx = React.useContext(CollaborationReactContext);
  if (!ctx) {
    throw new Error(
      "useCollaboration doit être utilisé à l'intérieur de CollaborationProvider"
    );
  }
  return ctx;
}
