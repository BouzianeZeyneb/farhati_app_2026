import React, { useEffect, useState } from "react";
import {
  Activity,
  ArrowLeft,
  BarChart3,
  Bell,
  CalendarDays,
  ChevronRight,
  Clock,
  Crown,
  Heart,
  Mail,
  MessageCircle,
  Plus,
  Settings,
  ShieldCheck,
  ShoppingBag,
  SquareCheckBig,
  Users,
} from "lucide-react";
import { CollabHeaderIllustration } from "../components/CollaborationArtwork";
import {
  CollabSyncAlertBanner,
  CollabSyncPill,
} from "../components/CollabSyncStatus";
import {
  FarhatiBlushHeader,
  FarhatiBlushIconButton,
  FarhatiBlushSurface,
} from "../components/FarhatiBlushUI";
import type { RouteScreenProps } from "../routes";
import { useCollaboration } from "../store/collaborationContext";
import type { CollabNotification } from "../types/collaboration";
import { CollabAuthAndInviteView } from "./collaboration/CollabAuthAndInviteView";
import {
  CollabActivitiesView,
  CollabHistoryView,
  CollabNotificationsView,
  CollabSettingsView,
} from "./collaboration/CollabFeedAndSettingsView";
import {
  CollabInviteView,
  CollabMembersView,
  CollabPermissionsView,
} from "./collaboration/CollabMembersAndPermissionsView";
import {
  CollabDiscussionsView,
  CollabPollsView,
} from "./collaboration/CollabPollsAndDiscussionsView";
import {
  CollabSharedIdeasView,
  CollabSharedPlanningView,
  CollabSharedTasksView,
  CollabSharedTrousseauView,
} from "./collaboration/CollabSharedSpacesView";

type CollabSubRoute =
  | "home"
  | "members"
  | "invite"
  | "permissions"
  | "activities"
  | "history"
  | "notifications"
  | "settings"
  | "tasks"
  | "trousseau"
  | "planning"
  | "ideas"
  | "polls"
  | "discussions";

export function CollaborationScreen({ navigate }: RouteScreenProps) {
  const {
    user,
    spaces,
    snapshot,
    invitePreview,
    selectSpace,
    error,
    syncStatus,
    syncError,
    isOfflineMode,
    retrySync,
    clearError,
  } = useCollaboration();

  const [subRoute, setSubRoute] = useState<CollabSubRoute>("home");
  const [permissionMemberId, setPermissionMemberId] = useState<
    string | undefined
  >(undefined);
  const [targetTaskId, setTargetTaskId] = useState<string | undefined>(undefined);
  const [targetItemId, setTargetItemId] = useState<string | undefined>(undefined);
  const [targetTrousseauTab, setTargetTrousseauTab] = useState<
    "items" | "suggestions"
  >("items");
  const [targetEventId, setTargetEventId] = useState<string | undefined>(
    undefined
  );
  const [targetIdeaId, setTargetIdeaId] = useState<string | undefined>(undefined);
  const [targetPollId, setTargetPollId] = useState<string | undefined>(undefined);

  // Enforce strict role guard whenever subRoute or ownership changes
  const isOwner = Boolean(snapshot?.space.isOwner);
  useEffect(() => {
    if (
      !isOwner &&
      (subRoute === "members" ||
        subRoute === "invite" ||
        subRoute === "permissions" ||
        subRoute === "history")
    ) {
      setSubRoute("home");
    }
  }, [isOwner, subRoute]);

  const handleBackToPlus = () => {
    navigate("plus");
  };

  if (!user || !snapshot || invitePreview) {
    return <CollabAuthAndInviteView onBack={handleBackToPlus} />;
  }

  if (subRoute === "members" && isOwner) {
    return (
      <CollabMembersView
        onBack={() => setSubRoute("home")}
        onOpenInvite={() => setSubRoute("invite")}
        onOpenPermissions={(memberId) => {
          setPermissionMemberId(memberId);
          setSubRoute("permissions");
        }}
      />
    );
  }

  if (subRoute === "invite" && isOwner) {
    return (
      <CollabInviteView
        onBack={() => setSubRoute("home")}
        onOpenMembers={() => setSubRoute("members")}
      />
    );
  }

  if (subRoute === "permissions" && isOwner) {
    return (
      <CollabPermissionsView
        initialMemberId={permissionMemberId}
        onBack={() => setSubRoute("members")}
        onOpenInvite={() => setSubRoute("invite")}
      />
    );
  }

  if (subRoute === "activities") {
    return <CollabActivitiesView onBack={() => setSubRoute("home")} />;
  }

  if (subRoute === "history" && isOwner) {
    return <CollabHistoryView onBack={() => setSubRoute("home")} />;
  }

  if (subRoute === "notifications") {
    const handleNavigateNotificationTarget = (notif: CollabNotification) => {
      if (notif.targetType === "task") {
        setTargetTaskId(notif.targetId);
        setSubRoute("tasks");
        return;
      }
      if (notif.targetType === "trousseau") {
        setTargetItemId(notif.targetId);
        setTargetTrousseauTab("items");
        setSubRoute("trousseau");
        return;
      }
      if (notif.targetType === "suggestion") {
        setTargetItemId(undefined);
        setTargetTrousseauTab("suggestions");
        setSubRoute("trousseau");
        return;
      }
      if (notif.targetType === "event") {
        setTargetEventId(notif.targetId);
        setSubRoute("planning");
        return;
      }
      if (notif.targetType === "idea") {
        setTargetIdeaId(notif.targetId);
        setSubRoute("ideas");
        return;
      }
      if (notif.targetType === "poll") {
        setTargetPollId(notif.targetId);
        setSubRoute("polls");
        return;
      }
      if (notif.targetType === "general") {
        setSubRoute("discussions");
        return;
      }
      if (notif.targetType === "invite") {
        setSubRoute(isOwner ? "invite" : "home");
      }
    };

    return (
      <CollabNotificationsView
        onBack={() => setSubRoute("home")}
        onNavigateTarget={handleNavigateNotificationTarget}
      />
    );
  }

  if (subRoute === "settings") {
    return (
      <CollabSettingsView
        onBack={() => setSubRoute("home")}
        onOpenMembers={() => setSubRoute("members")}
        onOpenInvite={() => setSubRoute("invite")}
      />
    );
  }

  if (subRoute === "tasks") {
    return (
      <CollabSharedTasksView
        initialTaskId={targetTaskId}
        onBack={() => {
          setTargetTaskId(undefined);
          setSubRoute("home");
        }}
      />
    );
  }
  if (subRoute === "trousseau") {
    return (
      <CollabSharedTrousseauView
        initialItemId={targetItemId}
        initialTab={targetTrousseauTab}
        onBack={() => {
          setTargetItemId(undefined);
          setTargetTrousseauTab("items");
          setSubRoute("home");
        }}
      />
    );
  }
  if (subRoute === "planning") {
    return (
      <CollabSharedPlanningView
        initialEventId={targetEventId}
        onBack={() => {
          setTargetEventId(undefined);
          setSubRoute("home");
        }}
      />
    );
  }
  if (subRoute === "ideas") {
    return (
      <CollabSharedIdeasView
        initialIdeaId={targetIdeaId}
        onBack={() => {
          setTargetIdeaId(undefined);
          setSubRoute("home");
        }}
      />
    );
  }
  if (subRoute === "polls") {
    return (
      <CollabPollsView
        initialPollId={targetPollId}
        onBack={() => {
          setTargetPollId(undefined);
          setSubRoute("home");
        }}
      />
    );
  }
  if (subRoute === "discussions") {
    return <CollabDiscussionsView onBack={() => setSubRoute("home")} />;
  }

  const perms = snapshot.space.myPermissions;
  const unreadCount = snapshot.notifications.filter((n) => !n.read).length;
  const pendingInvitationsCount = snapshot.invitations.filter(
    (inv) => inv.status === "pending"
  ).length;
  const pendingRequestsCount = snapshot.joinRequests.filter(
    (r) => r.status === "pending"
  ).length;
  const teamCountNonOwner = Math.max(
    0,
    snapshot.members.filter(
      (m) => m.role !== "owner" && m.status === "active"
    ).length
  );
  const completedTasksCount = snapshot.tasks.filter((t) => t.completed).length;
  const activeTasksCount = snapshot.tasks.length - completedTasksCount;
  const openPollsCount = snapshot.polls.filter((p) => !p.closed).length;
  const generalCommentsCount = snapshot.comments.filter(
    (c) => c.targetType === "general"
  ).length;
  const pendingSuggestionsCount =
    snapshot.suggestions.filter((s) => s.status === "pending").length +
    snapshot.eventSuggestions.filter((s) => s.status === "pending").length;
  const recentActivities = snapshot.activities.slice(0, 2);

  const sharedSpaceCards: Array<{
    id: "tasks" | "trousseau" | "planning" | "ideas";
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    tone: string;
    allowed: boolean;
  }> = [
    {
      id: "tasks",
      label: "Tâches partagées",
      icon: SquareCheckBig,
      tone: "bg-[#EDF2EA] text-[#3B5439]",
      allowed: isOwner || perms.viewTasks || perms.viewAssignedTasks,
    },
    {
      id: "trousseau",
      label: "Trousseau partagé",
      icon: ShoppingBag,
      tone: "bg-[#EFEBE2] text-[#5B564C]",
      allowed: isOwner || perms.viewTrousseau,
    },
    {
      id: "planning",
      label: "Planning partagé",
      icon: CalendarDays,
      tone: "bg-[#EDF2EA] text-[#3B5439]",
      allowed: isOwner || perms.viewPlanning,
    },
    {
      id: "ideas",
      label: "Idées communes",
      icon: Heart,
      tone: "bg-[#FBECEE] text-[#B8636E]",
      allowed: isOwner || perms.viewSharedIdeas,
    },
  ];

  const visibleCards = isOwner
    ? sharedSpaceCards
    : sharedSpaceCards.filter((c) => c.allowed);

  return (
    <FarhatiBlushSurface className="pb-4">
      <div className="relative z-10 space-y-3.5">
        {/* Top Bar matching Accueil */}
        <FarhatiBlushHeader
          title="Collaboration"
          onBack={handleBackToPlus}
          backAriaLabel="Retour au menu Plus"
          rightSlot={
            <FarhatiBlushIconButton
              onClick={() => setSubRoute("settings")}
              ariaLabel="Paramètres Collaboration"
            >
              <Settings className="w-4 h-4" />
            </FarhatiBlushIconButton>
          }
        />

        <div className="flex justify-center">
          <CollabSyncPill syncStatus={syncStatus} isOfflineMode={isOfflineMode} />
        </div>

        <CollabSyncAlertBanner
          syncStatus={syncStatus}
          syncError={syncError}
          isOfflineMode={isOfflineMode}
          onRetry={() => void retrySync()}
        />

        {/* Workspace selector if user has multiple spaces */}
        {spaces.length > 1 && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {spaces.map((sp) => (
              <button
                key={sp.id}
                type="button"
                onClick={() => void selectSpace(sp.id)}
                className={`px-3 py-1 rounded-full text-[11px] font-semibold border whitespace-nowrap cursor-pointer ${
                  sp.id === snapshot.space.id
                    ? "bg-[var(--farhati-forest)] border-[var(--farhati-forest)] text-white"
                    : "bg-[var(--farhati-blush-card)] border-[var(--farhati-blush-border)] text-[var(--farhati-ink-muted)]"
                }`}
              >
                {sp.isOwner ? "Mon mariage" : `Chez ${sp.ownerName}`}
              </button>
            ))}
          </div>
        )}

        {error && (
          <div
            role="alert"
            onClick={clearError}
            className="rounded-2xl bg-[#FDF1F2] border border-[#E7B6BC] px-3.5 py-2 text-xs text-[#9B3B46] cursor-pointer"
          >
            {error}
          </div>
        )}

        {isOwner ? (
          /* ================================================================
             A.1 OWNER DASHBOARD (Mariée = Sole Owner & Manager)
             ================================================================ */
          <>
            <CollabHeaderIllustration />

            <div className="text-center space-y-1 px-2">
              <h2 className="font-display text-[23px] font-semibold text-[var(--farhati-ink)] leading-tight">
                Préparez votre mariage ensemble ♡
              </h2>
              <p className="text-[12.5px] text-[var(--farhati-ink-muted)] leading-snug max-w-[265px] mx-auto">
                Invitez vos proches et partagez vos préparatifs en toute sérénité.
              </p>
            </div>

            {/* Owner Space Identity Card */}
            <div className="farhati-blush-card px-4 py-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <Crown className="w-3.5 h-3.5 text-[var(--farhati-champagne)] shrink-0" />
                  <span className="text-[11px] font-semibold text-[#B5546A] uppercase tracking-wide">
                    Propriétaire
                  </span>
                </div>
                <div className="text-[14.5px] font-bold text-[var(--farhati-ink)] truncate mt-0.5">
                  {snapshot.space.title}
                </div>
                {snapshot.space.weddingDate && (
                  <div className="text-[11.5px] text-[var(--farhati-ink-muted)]">
                    Mariage prévu le {snapshot.space.weddingDate}
                  </div>
                )}
              </div>
              {pendingInvitationsCount > 0 && (
                <button
                  type="button"
                  onClick={() => setSubRoute("invite")}
                  className="px-2.5 py-1 rounded-full bg-[var(--farhati-champagne-soft)]/60 text-[#8F6F30] text-[11px] font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  <Mail className="w-3 h-3" />
                  <span>{pendingInvitationsCount} en attente</span>
                </button>
              )}
            </div>

            {/* Team count card */}
            <button
              type="button"
              onClick={() => setSubRoute("members")}
              className="w-full farhati-blush-card hover:border-[var(--farhati-champagne)] hover:bg-[#FFFDFD] px-4 py-3 flex items-center justify-between gap-3 text-start transition-all cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-full bg-[var(--farhati-sage-soft)]/55 border border-[var(--farhati-sage)]/20 text-[var(--farhati-forest)] flex items-center justify-center shrink-0">
                  <Users className="w-5 h-5" />
                </span>
                <div>
                  <div className="text-[14.5px] font-bold text-[var(--farhati-ink)]">
                    {teamCountNonOwner} membre{teamCountNonOwner > 1 ? "s" : ""}
                  </div>
                  <div className="text-[12px] text-[var(--farhati-ink-muted)]">
                    dans votre équipe
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[var(--farhati-sage)]" />
            </button>

            {/* Primary Forest Green CTA: Inviter un membre */}
            <button
              type="button"
              onClick={() => setSubRoute("invite")}
              className="farhati-btn-primary w-full min-h-[48px] text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Inviter un membre</span>
            </button>

            {/* Real Owner Collaboration Metrics */}
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setSubRoute("tasks")}
                className="farhati-blush-card p-2.5 text-center hover:border-[var(--farhati-champagne)] hover:bg-[#FFFDFD] transition-all cursor-pointer"
              >
                <div className="text-[16px] font-bold text-[var(--farhati-ink)] tabular-nums">
                  {activeTasksCount}
                  <span className="text-[11px] font-medium text-[var(--farhati-sage)]">
                    /{snapshot.tasks.length}
                  </span>
                </div>
                <div className="text-[10px] font-semibold text-[var(--farhati-ink-muted)] mt-0.5">
                  Missions actives
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setTargetTrousseauTab("suggestions");
                  setSubRoute("trousseau");
                }}
                className="farhati-blush-card p-2.5 text-center hover:border-[var(--farhati-champagne)] hover:bg-[#FFFDFD] transition-all cursor-pointer"
              >
                <div className="text-[16px] font-bold text-[var(--farhati-ink)] tabular-nums">
                  {pendingSuggestionsCount}
                </div>
                <div className="text-[10px] font-semibold text-[var(--farhati-ink-muted)] mt-0.5">
                  Suggestions
                </div>
              </button>

              <button
                type="button"
                onClick={() => setSubRoute("invite")}
                className="farhati-blush-card p-2.5 text-center hover:border-[var(--farhati-champagne)] hover:bg-[#FFFDFD] transition-all cursor-pointer"
              >
                <div className="text-[16px] font-bold text-[var(--farhati-ink)] tabular-nums">
                  {pendingInvitationsCount + pendingRequestsCount}
                </div>
                <div className="text-[10px] font-semibold text-[var(--farhati-ink-muted)] mt-0.5">
                  Invits &amp; demandes
                </div>
              </button>
            </div>

            {/* Vos espaces partagés */}
            <div className="space-y-2.5 pt-1">
              <h3 className="text-[14px] font-bold text-[var(--farhati-ink)] px-0.5">
                Vos espaces partagés
              </h3>

              <div className="grid grid-cols-4 gap-2">
                {visibleCards.map((card) => {
                  const Icon = card.icon;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => setSubRoute(card.id)}
                      className="farhati-blush-card hover:border-[var(--farhati-champagne)] hover:bg-[#FFFDFD] px-1.5 py-2.5 flex flex-col items-center justify-center gap-1.5 text-center transition-all cursor-pointer"
                    >
                      <span
                        className={`w-9 h-9 rounded-full border border-[var(--farhati-sage)]/20 flex items-center justify-center ${card.tone}`}
                      >
                        <Icon className="w-[17px] h-[17px]" />
                      </span>
                      <span className="text-[10.5px] font-semibold text-[var(--farhati-ink)] leading-tight">
                        {card.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => setSubRoute("polls")}
                  className="farhati-blush-card hover:border-[var(--farhati-champagne)] hover:bg-[#FFFDFD] px-3 py-2.5 flex items-center gap-2.5 text-start transition-all cursor-pointer"
                >
                  <span className="w-8 h-8 rounded-full bg-[var(--farhati-champagne-soft)]/55 border border-[var(--farhati-champagne)]/30 text-[var(--farhati-forest)] flex items-center justify-center shrink-0">
                    <BarChart3 className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-[12px] font-bold text-[var(--farhati-ink)] truncate">
                      Sondages &amp; votes
                    </div>
                    <div className="text-[10.5px] text-[var(--farhati-sage)] tabular-nums">
                      {openPollsCount} ouvert{openPollsCount > 1 ? "s" : ""}
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setSubRoute("discussions")}
                  className="farhati-blush-card hover:border-[var(--farhati-champagne)] hover:bg-[#FFFDFD] px-3 py-2.5 flex items-center gap-2.5 text-start transition-all cursor-pointer"
                >
                  <span className="w-8 h-8 rounded-full bg-[var(--farhati-sage-soft)]/55 border border-[var(--farhati-sage)]/20 text-[var(--farhati-forest)] flex items-center justify-center shrink-0">
                    <MessageCircle className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-[12px] font-bold text-[var(--farhati-ink)] truncate">
                      Discussions
                    </div>
                    <div className="text-[10.5px] text-[var(--farhati-sage)] tabular-nums">
                      {generalCommentsCount} message
                      {generalCommentsCount > 1 ? "s" : ""}
                    </div>
                  </div>
                </button>
              </div>
            </div>

            {/* Secondary Owner Actions Strip */}
            <div className="farhati-blush-card divide-y divide-[var(--farhati-blush-border)]/70 overflow-hidden">
              <button
                type="button"
                onClick={() => setSubRoute("activities")}
                className="w-full px-4 py-3 flex items-center justify-between gap-3 text-start hover:bg-[#FAF4EE] cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <Activity className="w-4 h-4 text-[#334A34]" />
                  <span className="text-[13px] font-semibold text-[#222D23]">
                    Activités partagées
                  </span>
                </div>
                <ChevronRight className="w-4 h-4 text-[#7A9175]" />
              </button>

              <button
                type="button"
                onClick={() => setSubRoute("history")}
                className="w-full px-4 py-3 flex items-center justify-between gap-3 text-start hover:bg-[#FAF4EE] cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <Clock className="w-4 h-4 text-[#334A34]" />
                  <span className="text-[13px] font-semibold text-[#222D23]">
                    Historique complet
                  </span>
                </div>
                <ChevronRight className="w-4 h-4 text-[#7A9175]" />
              </button>

              <button
                type="button"
                onClick={() => setSubRoute("notifications")}
                className="w-full px-4 py-3 flex items-center justify-between gap-3 text-start hover:bg-[#FAF4EE] cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <Bell className="w-4 h-4 text-[#334A34]" />
                  <span className="text-[13px] font-semibold text-[#222D23]">
                    Notifications
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {unreadCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-[#334A34] text-white text-[10px] font-bold">
                      {unreadCount}
                    </span>
                  )}
                  <ChevronRight className="w-4 h-4 text-[#7A9175]" />
                </div>
              </button>

              <button
                type="button"
                onClick={() => setSubRoute("permissions")}
                className="w-full px-4 py-3 flex items-center justify-between gap-3 text-start hover:bg-[#FAF4EE] cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <ShieldCheck className="w-4 h-4 text-[#334A34]" />
                  <span className="text-[13px] font-semibold text-[#222D23]">
                    Gérer les permissions
                  </span>
                </div>
                <ChevronRight className="w-4 h-4 text-[#7A9175]" />
              </button>
            </div>

            {recentActivities.length > 0 && (
              <div className="farhati-blush-card p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[var(--farhati-ink)]">
                    Activité récente
                  </span>
                  <button
                    type="button"
                    onClick={() => setSubRoute("activities")}
                    className="text-[11px] font-semibold text-[var(--farhati-forest)] hover:underline cursor-pointer"
                  >
                    Tout voir
                  </button>
                </div>
                <div className="divide-y divide-[var(--farhati-blush-border)]/70">
                  {recentActivities.map((act) => (
                    <div key={act.id} className="py-1.5 text-xs">
                      <div className="font-medium text-[var(--farhati-ink)]">
                        {act.headline}
                      </div>
                      <div className="text-[11px] text-[var(--farhati-ink-muted)] truncate">
                        {act.detail}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          /* ================================================================
             A.2 PARTICIPANT / MEMBER SIMPLIFIED DASHBOARD
             (No Invite, No Permissions, No Owner Settings, No Full History)
             ================================================================ */
          <>
            <div className="pt-2 flex flex-col items-center">
              <div className="w-12 h-12 rounded-2xl bg-[var(--farhati-sage-soft)]/55 border border-[var(--farhati-sage)]/25 text-[var(--farhati-forest)] flex items-center justify-center mb-3">
                <Users className="w-6 h-6" />
              </div>

              <div className="w-full farhati-blush-card px-4 py-4 text-center">
                <p className="text-[13px] text-[var(--farhati-ink-muted)]">
                  Vous participez à l&apos;espace de
                </p>
                <p className="font-display text-[21px] font-bold text-[var(--farhati-ink)] mt-0.5">
                  {snapshot.space.ownerName} ♡
                </p>
              </div>
            </div>

            <div className="space-y-2.5 pt-1">
              <h2 className="text-[14px] font-bold text-[var(--farhati-ink)] px-0.5">
                Espaces partagés
              </h2>

              {visibleCards.length === 0 ? (
                <div className="farhati-blush-card p-5 text-center text-xs text-[var(--farhati-ink-muted)]">
                  La mariée n&apos;a pas encore partagé d&apos;espace avec vous.
                </div>
              ) : (
                <div
                  className={`grid gap-2.5 ${
                    visibleCards.length <= 3 ? "grid-cols-3" : "grid-cols-2"
                  }`}
                >
                  {visibleCards.map((card) => {
                    const Icon = card.icon;
                    return (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => setSubRoute(card.id)}
                        className="farhati-blush-card hover:border-[var(--farhati-champagne)] hover:bg-[#FFFDFD] px-2.5 py-4 flex flex-col items-center justify-center gap-2 text-center transition-all cursor-pointer"
                      >
                        <span
                          className={`w-10 h-10 rounded-full border border-[var(--farhati-sage)]/20 flex items-center justify-center ${card.tone}`}
                        >
                          <Icon className="w-5 h-5" />
                        </span>
                        <span className="text-[12px] font-semibold text-[var(--farhati-ink)] leading-tight">
                          {card.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="farhati-blush-card divide-y divide-[var(--farhati-blush-border)]/70 overflow-hidden">
              {perms.votePolls && (
                <button
                  type="button"
                  onClick={() => setSubRoute("polls")}
                  className="w-full px-4 py-3 flex items-center justify-between gap-3 text-start hover:bg-[#FAF4EE] cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <BarChart3 className="w-4 h-4 text-[#8F6F30]" />
                    <span className="text-[13px] font-semibold text-[#222D23]">
                      Sondages &amp; votes ({openPollsCount})
                    </span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#7A9175]" />
                </button>
              )}

              {perms.participateDiscussions && (
                <button
                  type="button"
                  onClick={() => setSubRoute("discussions")}
                  className="w-full px-4 py-3 flex items-center justify-between gap-3 text-start hover:bg-[#FAF4EE] cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <MessageCircle className="w-4 h-4 text-[#334A34]" />
                    <span className="text-[13px] font-semibold text-[#222D23]">
                      Discussions d&apos;équipe
                    </span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#7A9175]" />
                </button>
              )}

              <button
                type="button"
                onClick={() => setSubRoute("activities")}
                className="w-full px-4 py-3 flex items-center justify-between gap-3 text-start hover:bg-[#FAF4EE] cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <Activity className="w-4 h-4 text-[#334A34]" />
                  <span className="text-[13px] font-semibold text-[#222D23]">
                    Activités partagées
                  </span>
                </div>
                <ChevronRight className="w-4 h-4 text-[#7A9175]" />
              </button>

              <button
                type="button"
                onClick={() => setSubRoute("notifications")}
                className="w-full px-4 py-3 flex items-center justify-between gap-3 text-start hover:bg-[#FAF4EE] cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <Bell className="w-4 h-4 text-[#334A34]" />
                  <span className="text-[13px] font-semibold text-[#222D23]">
                    Notifications
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {unreadCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-[#334A34] text-white text-[10px] font-bold tabular-nums">
                      {unreadCount}
                    </span>
                  )}
                  <ChevronRight className="w-4 h-4 text-[#7A9175]" />
                </div>
              </button>
            </div>
          </>
        )}
      </div>
    </FarhatiBlushSurface>
  );
}
