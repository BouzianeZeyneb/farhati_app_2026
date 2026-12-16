import React, { useState } from "react";
import {
  BarChart3,
  Bell,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock,
  Heart,
  Lightbulb,
  Lock,
  LogOut,
  MessageSquare,
  Shield,
  ShoppingBag,
  UserCheck,
  UserPlus,
} from "lucide-react";
import { Modal } from "../../components/Modal";
import {
  FarhatiBlushHeader,
  FarhatiBlushSurface,
} from "../../components/FarhatiBlushUI";
import { CollabAvatar } from "../../components/CollaborationArtwork";
import { useCollaboration } from "../../store/collaborationContext";
import type {
  CollabActivityFilter,
  CollabActivityItem,
  CollabNotification,
  InvitePresetRole,
} from "../../types/collaboration";

function formatRelativeFr(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const now = new Date();
  const timeStr = date.toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  });
  const sameDay = date.toDateString() === now.toDateString();
  if (sameDay) return `Aujourd'hui à ${timeStr}`;

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) {
    return `Hier à ${timeStr}`;
  }

  return `${date.toLocaleDateString("fr-FR")} • ${timeStr}`;
}

function formatAuditDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const d = date.toLocaleDateString("fr-FR");
  const t = date.toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${d} • ${t}`;
}

function ActivityBadgeIcon({
  category,
}: {
  category: CollabActivityItem["category"];
}) {
  if (category === "tasks") {
    return (
      <span className="w-8 h-8 rounded-full bg-[#E9F1E5] text-[#4C6849] flex items-center justify-center shrink-0">
        <CheckCircle2 className="w-4 h-4" />
      </span>
    );
  }
  if (category === "trousseau") {
    return (
      <span className="w-8 h-8 rounded-full bg-[#E9F1E5] text-[#4C6849] flex items-center justify-center shrink-0">
        <ShoppingBag className="w-4 h-4" />
      </span>
    );
  }
  if (category === "planning") {
    return (
      <span className="w-8 h-8 rounded-full bg-[#EFECE5] text-[#5B6859] flex items-center justify-center shrink-0">
        <CalendarDays className="w-4 h-4" />
      </span>
    );
  }
  if (category === "ideas") {
    return (
      <span className="w-8 h-8 rounded-full bg-[#FBECEE] text-[#B8636E] flex items-center justify-center shrink-0">
        <Heart className="w-4 h-4" />
      </span>
    );
  }
  if (category === "polls") {
    return (
      <span className="w-8 h-8 rounded-full bg-[#FBF4E4] text-[#8F6F30] flex items-center justify-center shrink-0">
        <BarChart3 className="w-4 h-4" />
      </span>
    );
  }
  if (category === "discussions") {
    return (
      <span className="w-8 h-8 rounded-full bg-[#EEF3EC] text-[#334A34] flex items-center justify-center shrink-0">
        <MessageSquare className="w-4 h-4" />
      </span>
    );
  }
  return (
    <span className="w-8 h-8 rounded-full bg-[#EEF3EC] text-[#334A34] flex items-center justify-center shrink-0">
      <UserCheck className="w-4 h-4" />
    </span>
  );
}

/* =========================================================================
   Screen E: Activités partagées
   ========================================================================= */
export function CollabActivitiesView({ onBack }: { onBack: () => void }) {
  const { snapshot } = useCollaboration();
  const [filter, setFilter] = useState<CollabActivityFilter>("all");

  if (!snapshot) return null;

  const filtered = snapshot.activities.filter((act) => {
    if (filter === "all") return true;
    return act.category === filter;
  });

  const filters: Array<{ id: CollabActivityFilter; label: string }> = [
    { id: "all", label: "Tout" },
    { id: "tasks", label: "Tâches" },
    { id: "trousseau", label: "Achats" },
    { id: "planning", label: "Planning" },
    { id: "ideas", label: "Idées" },
    { id: "polls", label: "Sondages" },
    { id: "discussions", label: "Discussions" },
  ];

  return (
    <FarhatiBlushSurface>
      <div className="space-y-4">
        <FarhatiBlushHeader title="Activités partagées" onBack={onBack} />

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`min-h-[36px] px-4 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                filter === f.id
                  ? "bg-[var(--farhati-forest)] text-white shadow-xs"
                  : "bg-[var(--farhati-blush-card-soft)] border border-[var(--farhati-blush-border)] text-[var(--farhati-ink-muted)]"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="farhati-blush-card divide-y divide-[#F1DCDC] overflow-hidden">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-xs text-[var(--farhati-ink-muted)]">
              Aucune activité partagée pour ce filtre pour le moment.
            </div>
          ) : (
            filtered.map((act) => (
              <div
                key={act.id}
                className="px-4 py-3.5 flex items-start gap-3"
              >
                <CollabAvatar variant={act.actorAvatar} size="sm" />
                <ActivityBadgeIcon category={act.category} />
                <div className="min-w-0 flex-1">
                  <div className="text-[13.5px] font-semibold text-[var(--farhati-ink)] leading-snug">
                    {act.headline}
                  </div>
                  <div className="text-[12.5px] text-[var(--farhati-ink-muted)] truncate">
                    {act.detail}
                  </div>
                  <div className="text-[11px] text-[var(--farhati-sage)] mt-0.5">
                    {formatRelativeFr(act.timestamp)}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </FarhatiBlushSurface>
  );
}

/* =========================================================================
   Screen F: Historique (Strictly Owner ONLY)
   ========================================================================= */
export function CollabHistoryView({ onBack }: { onBack: () => void }) {
  const { snapshot } = useCollaboration();

  if (!snapshot || !snapshot.space.isOwner) {
    return (
      <div className="p-6 text-center space-y-3">
        <p className="text-sm text-[#9B3B46] font-medium">
          Accès refusé : l&apos;historique complet des activités est réservé à la mariée.
        </p>
        <button
          type="button"
          onClick={onBack}
          className="px-5 py-2.5 rounded-full bg-[#334A34] text-white text-xs font-semibold cursor-pointer"
        >
          Retour
        </button>
      </div>
    );
  }

  return (
    <FarhatiBlushSurface>
      <div className="space-y-4">
        <FarhatiBlushHeader
          title="Historique"
          onBack={onBack}
          rightSlot={
            <span className="w-10 h-10 rounded-full bg-white/80 border border-[var(--farhati-blush-border)] flex items-center justify-center text-[var(--farhati-forest)] shadow-xs">
              <Clock className="w-4 h-4" />
            </span>
          }
        />

        <div className="farhati-blush-card divide-y divide-[#F1DCDC] overflow-hidden">
          {snapshot.history.length === 0 ? (
            <div className="p-8 text-center text-xs text-[var(--farhati-ink-muted)]">
              Aucune action enregistrée dans l&apos;historique pour l&apos;instant.
            </div>
          ) : (
            snapshot.history.map((entry) => (
              <div
                key={entry.id}
                className="px-4 py-3.5 flex items-start gap-3"
              >
                <CollabAvatar variant={entry.actorAvatar} size="sm" />
                <ActivityBadgeIcon category={entry.category} />
                <div className="min-w-0 flex-1">
                  <div className="text-[13.5px] font-semibold text-[var(--farhati-ink)] leading-snug">
                    {entry.headline}
                  </div>
                  <div className="text-[12.5px] text-[var(--farhati-ink-muted)]">
                    {entry.detail}
                  </div>
                  <div className="text-[11px] text-[var(--farhati-sage)] mt-0.5 tabular-nums">
                    {formatAuditDateTime(entry.timestamp)}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </FarhatiBlushSurface>
  );
}

/* =========================================================================
   Screen G: Notifications
   ========================================================================= */
export function CollabNotificationsView({
  onBack,
  onNavigateTarget,
}: {
  onBack: () => void;
  onNavigateTarget?: (notif: CollabNotification) => void;
}) {
  const { snapshot, markAllNotificationsRead, toggleNotificationRead } =
    useCollaboration();

  if (!snapshot) return null;

  const iconFor = (cat: string) => {
    if (cat === "trousseau") return <ShoppingBag className="w-4 h-4 text-[#4C6849]" />;
    if (cat === "tasks") return <CheckCircle2 className="w-4 h-4 text-[#4C6849]" />;
    if (cat === "planning") return <CalendarDays className="w-4 h-4 text-[#4C6849]" />;
    if (cat === "ideas" || cat === "review") return <Heart className="w-4 h-4 text-[#B8636E]" />;
    if (cat === "suggestion") return <Lightbulb className="w-4 h-4 text-[#9A7426]" />;
    if (cat === "poll") return <BarChart3 className="w-4 h-4 text-[#8F6F30]" />;
    if (cat === "comment" || cat === "reply")
      return <MessageSquare className="w-4 h-4 text-[#334A34]" />;
    return <UserCheck className="w-4 h-4 text-[#334A34]" />;
  };

  const handleNotificationClick = (notif: CollabNotification) => {
    if (onNavigateTarget && notif.targetType) {
      if (!notif.read) {
        void toggleNotificationRead(notif.id);
      }
      onNavigateTarget(notif);
      return;
    }
    void toggleNotificationRead(notif.id);
  };

  return (
    <FarhatiBlushSurface className="flex flex-col justify-between">
      <div className="space-y-4">
        <FarhatiBlushHeader
          title="Notifications"
          onBack={onBack}
          rightSlot={
            <span className="w-10 h-10 rounded-full bg-white/80 border border-[var(--farhati-blush-border)] flex items-center justify-center text-[var(--farhati-forest)] shadow-xs">
              <Bell className="w-4 h-4" />
            </span>
          }
        />

        <div className="farhati-blush-card divide-y divide-[#F1DCDC] overflow-hidden">
          {snapshot.notifications.length === 0 ? (
            <div className="p-8 text-center text-xs text-[var(--farhati-ink-muted)]">
              Aucune notification de collaboration pour le moment.
            </div>
          ) : (
            snapshot.notifications.map((n) => (
              <div
                key={n.id}
                className={`px-4 py-3.5 flex items-center justify-between gap-3 transition-colors ${
                  n.read ? "bg-transparent" : "bg-[#FFF5F5]/90"
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleNotificationClick(n)}
                  className="flex items-center gap-3 min-w-0 flex-1 text-start cursor-pointer"
                >
                  <span className="w-9 h-9 rounded-full bg-[var(--farhati-sage-soft)] flex items-center justify-center shrink-0">
                    {iconFor(n.category)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] font-semibold text-[var(--farhati-ink)] leading-snug">
                      {n.title}
                    </div>
                    <div className="text-[11.5px] text-[var(--farhati-ink-muted)] truncate">
                      {n.detail}
                    </div>
                    <div className="text-[10.5px] text-[var(--farhati-sage)] mt-0.5">
                      {formatRelativeFr(n.timestamp)}
                    </div>
                  </div>
                </button>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => void toggleNotificationRead(n.id)}
                    aria-label={n.read ? "Marquer comme non lue" : "Marquer comme lue"}
                    className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[#F5E4E3] cursor-pointer"
                  >
                    <span
                      className={`w-2.5 h-2.5 rounded-full ${
                        n.read
                          ? "border border-[#8FA18B]"
                          : "bg-[var(--farhati-forest)]"
                      }`}
                    />
                  </button>
                  {onNavigateTarget && n.targetType && (
                    <ChevronRight className="w-4 h-4 text-[var(--farhati-sage)]" />
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {snapshot.notifications.length > 0 && (
        <div className="pt-4 flex justify-center">
          <button
            type="button"
            onClick={() => void markAllNotificationsRead()}
            className="farhati-btn-secondary min-h-[42px] px-6 text-xs font-semibold cursor-pointer"
          >
            Tout marquer comme lu
          </button>
        </div>
      )}
    </FarhatiBlushSurface>
  );
}

/* =========================================================================
   Screen H: Paramètres Collaboration (Strict Owner vs Member Separation)
   ========================================================================= */
export function CollabSettingsView({
  onBack,
  onOpenMembers,
  onOpenInvite,
}: {
  onBack: () => void;
  onOpenMembers: () => void;
  onOpenInvite: () => void;
}) {
  const { snapshot, updateSettings, leaveActiveSpace, logoutCollab } =
    useCollaboration();
  const [confirmLeaveOpen, setConfirmLeaveOpen] = useState(false);

  if (!snapshot) return null;

  const isOwner = snapshot.space.isOwner;
  const roleLabel: Record<InvitePresetRole, string> = {
    admin: "Administratrice (assistante)",
    member: "Membre (accès standard)",
    viewer: "Invitée (lecture seule)",
  };

  return (
    <FarhatiBlushSurface>
      <div className="space-y-4">
        <FarhatiBlushHeader title="Paramètres Collaboration" onBack={onBack} />

        <div className="text-[13.5px] font-bold text-[var(--farhati-ink)] px-1">
          Options de collaboration
        </div>

        {isOwner ? (
          <div className="space-y-2.5">
            {/* Default Invite Role (Owner ONLY) */}
            <div className="farhati-blush-card p-3.5 space-y-2">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-full bg-[var(--farhati-sage-soft)] text-[var(--farhati-forest)] flex items-center justify-center shrink-0">
                  <Shield className="w-4 h-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-[13.5px] font-semibold text-[var(--farhati-ink)]">
                    Rôle par défaut des invités
                  </div>
                  <div className="text-[11.5px] text-[var(--farhati-ink-muted)]">
                    {roleLabel[snapshot.settings.defaultInviteRole]}
                  </div>
                </div>
              </div>
              <select
                value={snapshot.settings.defaultInviteRole}
                onChange={(e) =>
                  void updateSettings({
                    defaultInviteRole: e.target.value as InvitePresetRole,
                  })
                }
                className="w-full min-h-[40px] px-3 rounded-xl bg-white/80 border border-[var(--farhati-blush-border)] text-xs font-medium text-[var(--farhati-ink)]"
              >
                <option value="member">Membre (accès standard)</option>
                <option value="admin">Administratrice (assistante)</option>
                <option value="viewer">Invitée (lecture seule)</option>
              </select>
            </div>

            {/* Notifications toggle (Owner ONLY) */}
            <div className="farhati-blush-card px-3.5 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-9 h-9 rounded-full bg-[var(--farhati-sage-soft)] text-[var(--farhati-forest)] flex items-center justify-center shrink-0">
                  <Bell className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <div className="text-[13.5px] font-semibold text-[var(--farhati-ink)]">
                    Recevoir des notifications
                  </div>
                  <div className="text-[11.5px] text-[var(--farhati-ink-muted)]">
                    Sur les activités de collaboration
                  </div>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={snapshot.settings.notificationsEnabled}
                onClick={() =>
                  void updateSettings({
                    notificationsEnabled:
                      !snapshot.settings.notificationsEnabled,
                  })
                }
                className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 ${
                  snapshot.settings.notificationsEnabled
                    ? "bg-[var(--farhati-forest)]"
                    : "bg-[#DFC9C7]"
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                    snapshot.settings.notificationsEnabled
                      ? "translate-x-5"
                      : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            {/* Shortcuts to Manage Invitations & Members (Owner ONLY) */}
            <button
              type="button"
              onClick={onOpenInvite}
              className="w-full farhati-blush-card px-3.5 py-3 flex items-center justify-between gap-3 text-start cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-full bg-[var(--farhati-sage-soft)] text-[var(--farhati-forest)] flex items-center justify-center shrink-0">
                  <UserPlus className="w-4 h-4" />
                </span>
                <div>
                  <div className="text-[13.5px] font-semibold text-[var(--farhati-ink)]">
                    Gérer les invitations
                  </div>
                  <div className="text-[11.5px] text-[var(--farhati-ink-muted)]">
                    {snapshot.invitations.length} invitation(s)
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[var(--farhati-sage)]" />
            </button>

            <button
              type="button"
              onClick={onOpenMembers}
              className="w-full farhati-blush-card px-3.5 py-3 flex items-center justify-between gap-3 text-start cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-full bg-[var(--farhati-sage-soft)] text-[var(--farhati-forest)] flex items-center justify-center shrink-0">
                  <Lightbulb className="w-4 h-4" />
                </span>
                <div>
                  <div className="text-[13.5px] font-semibold text-[var(--farhati-ink)]">
                    Membres &amp; permissions
                  </div>
                  <div className="text-[11.5px] text-[var(--farhati-ink-muted)]">
                    Suspendre ou retirer un membre
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[var(--farhati-sage)]" />
            </button>
          </div>
        ) : (
          /* Participant / Member Simplified Settings (NO owner settings!) */
          <div className="space-y-3">
            <div className="farhati-blush-card px-3.5 py-3 flex items-center gap-3">
              <span className="w-9 h-9 rounded-full bg-[var(--farhati-sage-soft)] text-[var(--farhati-forest)] flex items-center justify-center shrink-0">
                <UserCheck className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="text-[13.5px] font-semibold text-[var(--farhati-ink)]">
                  Quitter la collaboration
                </div>
                <div className="text-[11.5px] text-[var(--farhati-ink-muted)]">
                  Vous pouvez quitter cet espace partagé à tout moment.
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setConfirmLeaveOpen(true)}
              className="w-full min-h-[48px] rounded-[20px] bg-[#FCE8EA] hover:bg-[#F8DCE0] border border-[#ECC3C8] text-[#9B3B46] text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Quitter</span>
            </button>
          </div>
        )}

        <div className="rounded-[20px] bg-[var(--farhati-sage-soft)] border border-[#D4DFCF] px-4 py-3 flex items-center justify-center gap-2 text-center">
          <Lock className="w-4 h-4 text-[var(--farhati-forest)] shrink-0" />
          <span className="text-[12px] font-medium text-[var(--farhati-ink)]">
            {isOwner
              ? "Votre espace reste sécurisé et sous votre contrôle ♡"
              : "Vous participez selon les accès définis par la mariée ♡"}
          </span>
        </div>

        <button
          type="button"
          onClick={logoutCollab}
          className="w-full farhati-btn-secondary min-h-[44px] text-xs font-semibold cursor-pointer"
        >
          Changer de compte Collaboration
        </button>
      </div>

      <Modal
        open={confirmLeaveOpen}
        onClose={() => setConfirmLeaveOpen(false)}
        title="Quitter la collaboration ?"
      >
        <div className="space-y-4">
          <p className="text-xs text-[var(--farhati-ink-muted)] leading-relaxed">
            Vous n&apos;aurez plus accès aux listes partagées de{" "}
            <strong>{snapshot.space.ownerName}</strong> tant qu&apos;elle ne vous aura pas envoyé une nouvelle invitation.
          </p>
          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setConfirmLeaveOpen(false)}
              className="farhati-btn-secondary min-h-[40px] px-4 text-xs font-semibold cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="button"
              onClick={async () => {
                await leaveActiveSpace();
                setConfirmLeaveOpen(false);
              }}
              className="min-h-[40px] px-5 rounded-full bg-[#9B3B46] text-white text-xs font-semibold cursor-pointer"
            >
              Confirmer le départ
            </button>
          </div>
        </div>
      </Modal>
    </FarhatiBlushSurface>
  );
}
