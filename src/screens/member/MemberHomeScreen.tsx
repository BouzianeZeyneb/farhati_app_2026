import React from "react";
import {
  BarChart3,
  Bell,
  CalendarDays,
  ChevronRight,
  Heart,
  Lightbulb,
  MessageCircle,
  Plus,
  ShoppingBag,
  Sparkles,
  SquareCheckBig,
  Users,
} from "lucide-react";
import { CollabAvatar } from "../../components/CollaborationArtwork";
import {
  CollabSyncAlertBanner,
  CollabSyncPill,
} from "../../components/CollabSyncStatus";
import type { RouteScreenProps } from "../../routes";
import { useCollaboration } from "../../store/collaborationContext";
import {
  formatRelativeFrench,
  getIdeaImage,
  mapItemToMemberCategory,
  MEMBER_TROUSSEAU_CATEGORIES,
  MemberSurface,
} from "./memberHelpers";

export function MemberHomeScreen({ navigate }: RouteScreenProps) {
  const {
    user,
    spaces,
    snapshot,
    selectSpace,
    syncStatus,
    syncError,
    isOfflineMode,
    retrySync,
    setMemberTarget,
  } = useCollaboration();

  const firstName =
    user?.firstName ||
    (user?.name ? user.name.split(" ")[0] : "") ||
    "Chère proche";

  if (!snapshot) {
    return (
      <MemberSurface>
        <div className="pt-4 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-[#6A7468]">Espace Membre</p>
              <h1 className="font-display text-[26px] font-bold text-[#222D23]">
                Bonjour {firstName}
              </h1>
            </div>
            <CollabAvatar variant="sister" size="md" />
          </div>

          <div className="rounded-[24px] bg-[#FFFDF9]/96 border border-[#EADAD3] p-6 text-center space-y-4 shadow-xs">
            <div className="w-14 h-14 rounded-2xl bg-[#EEF3EC] text-[#334A34] flex items-center justify-center mx-auto">
              <Users className="w-7 h-7" />
            </div>
            <div className="space-y-1.5">
              <h2 className="font-display text-[22px] font-bold text-[#222D23]">
                Rejoignez l&apos;espace d&apos;une mariée
              </h2>
              <p className="text-xs text-[#5A6559] leading-relaxed max-w-[250px] mx-auto">
                Utilisez le code ou le lien d&apos;invitation reçu de la mariée pour consulter son trousseau partagé et partager vos inspirations.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate("rejoindre-espace")}
              className="farhati-btn-primary w-full h-[48px] text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Rejoindre un espace</span>
            </button>
          </div>
        </div>
      </MemberSurface>
    );
  }

  const unreadNotifs = snapshot.notifications.filter((n) => !n.read);
  const perms = snapshot.space.myPermissions;
  const canViewTrousseau = perms.viewTrousseau;
  const canViewIdeas = perms.viewSharedIdeas;
  const canViewTasks = perms.viewTasks || perms.viewAssignedTasks;
  const myAssignedTasks = snapshot.tasks.filter(
    (t) => t.assigneeUserId === user?.id
  );
  const pendingAssignedCount = myAssignedTasks.filter((t) => !t.completed).length;
  const openPolls = perms.votePolls
    ? snapshot.polls.filter((p) => !p.closed)
    : [];

  const categoryCounts = MEMBER_TROUSSEAU_CATEGORIES.map((cat) => {
    const count = snapshot.trousseau.filter(
      (item) => mapItemToMemberCategory(item).id === cat.id
    ).length;
    return { ...cat, count };
  });

  const latestIdeas = snapshot.ideas.slice(0, 2);
  const latestSuggestions = snapshot.suggestions.slice(0, 2);
  const recentActivities = snapshot.activities.slice(0, 3);
  const recentNotifs = snapshot.notifications.slice(0, 2);

  return (
    <MemberSurface>
      {/* Top Header: Bonjour [Prénom] + Notifications bell */}
      <header className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11.5px] font-medium text-[#7A9175]">
            Espace de collaboration
          </p>
          <h1 className="font-display text-[26px] font-bold text-[#222D23] leading-tight truncate">
            Bonjour {firstName}
          </h1>
        </div>

        <button
          type="button"
          onClick={() => {
            setMemberTarget({ tab: "collaboration", subView: "notifications" });
            navigate("collaboration");
          }}
          aria-label="Notifications"
          className="relative w-11 h-11 rounded-full bg-white/80 border border-[var(--farhati-blush-border)] flex items-center justify-center text-[var(--farhati-forest)] shadow-xs hover:bg-white shrink-0 cursor-pointer"
        >
          <Bell className="w-5 h-5" />
          {unreadNotifs.length > 0 && (
            <span className="absolute -top-0.5 -end-0.5 min-w-[19px] h-[19px] px-1 rounded-full bg-[#C95A66] text-white text-[10px] font-bold flex items-center justify-center shadow-xs">
              {unreadNotifs.length > 9 ? "9+" : unreadNotifs.length}
            </span>
          )}
        </button>
      </header>

      <div className="flex justify-start">
        <CollabSyncPill syncStatus={syncStatus} isOfflineMode={isOfflineMode} />
      </div>

      <CollabSyncAlertBanner
        syncStatus={syncStatus}
        syncError={syncError}
        isOfflineMode={isOfflineMode}
        onRetry={() => void retrySync()}
      />

      {/* Multi-space quick switcher if Member belongs to several spaces */}
      {spaces.length > 1 && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {spaces.map((sp) => (
            <button
              key={sp.id}
              type="button"
              onClick={() => void selectSpace(sp.id)}
              className={`min-h-[34px] px-3 rounded-full text-[11px] font-semibold border whitespace-nowrap cursor-pointer ${
                sp.id === snapshot.space.id
                  ? "bg-[var(--farhati-forest)] border-[var(--farhati-forest)] text-white shadow-xs"
                  : "bg-[var(--farhati-blush-card-soft)] border-[var(--farhati-blush-border)] text-[var(--farhati-ink-muted)]"
              }`}
            >
              Chez {sp.ownerName}
            </button>
          ))}
        </div>
      )}

      {/* Bride Card + Quick Actions (Trousseau & Collaboration) */}
      <section className="farhati-blush-card p-4 space-y-3.5">
        <div className="flex items-center gap-3.5">
          <CollabAvatar variant="bride" isOwner size="lg" />
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-semibold text-[#9E5963] uppercase tracking-wide">
              Espace actif · Membre
            </div>
            <h2 className="font-display text-[21px] font-bold text-[var(--farhati-ink)] truncate leading-snug">
              Espace de {snapshot.space.ownerName}
            </h2>
            <p className="text-[11.5px] text-[var(--farhati-ink-muted)] truncate">
              {snapshot.space.weddingDate
                ? `Mariage prévu le ${snapshot.space.weddingDate}`
                : "Vous participez à ses préparatifs ♡"}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => navigate("trousseau")}
            className="farhati-btn-primary min-h-[46px] text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Trousseau</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMemberTarget({ tab: "collaboration", subView: "inspirations" });
              navigate("collaboration");
            }}
            className="farhati-btn-secondary min-h-[46px] text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-[#9E5963]" />
            <span>Inspirations</span>
          </button>
        </div>

        {/* Summary Counters */}
        <div className="grid grid-cols-3 gap-2 pt-1 border-t border-[#F1DCDC] text-center">
          <button
            type="button"
            onClick={() => navigate("trousseau")}
            className="py-1.5 rounded-xl hover:bg-[#FFF5F5] cursor-pointer"
          >
            <div className="text-base font-bold text-[var(--farhati-ink)] tabular-nums">
              {canViewTrousseau ? snapshot.trousseau.length : 0}
            </div>
            <div className="text-[10.5px] text-[var(--farhati-ink-muted)] truncate">
              Articles partagés
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setMemberTarget({ tab: "collaboration", subView: "inspirations" });
              navigate("collaboration");
            }}
            className="py-1.5 rounded-xl hover:bg-[#FFF5F5] cursor-pointer"
          >
            <div className="text-base font-bold text-[var(--farhati-ink)] tabular-nums">
              {canViewIdeas ? snapshot.ideas.length : 0}
            </div>
            <div className="text-[10.5px] text-[var(--farhati-ink-muted)] truncate">
              Inspirations
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setMemberTarget({ tab: "collaboration", subView: "suggestions" });
              navigate("collaboration");
            }}
            className="py-1.5 rounded-xl hover:bg-[#FFF5F5] cursor-pointer"
          >
            <div className="text-base font-bold text-[var(--farhati-ink)] tabular-nums">
              {snapshot.suggestions.length}
            </div>
            <div className="text-[10.5px] text-[var(--farhati-ink-muted)] truncate">
              Mes suggestions
            </div>
          </button>
        </div>
      </section>

      {/* Quick Participation Shortcuts (Missions, Polls, Planning, Discussions) */}
      {(canViewTasks || perms.votePolls || perms.viewPlanning || perms.participateDiscussions) && (
        <section className="grid grid-cols-2 gap-2.5">
          {canViewTasks && (
            <button
              type="button"
              onClick={() => {
                setMemberTarget({ tab: "collaboration", subView: "shared-tasks" });
                navigate("collaboration");
              }}
              className="farhati-blush-card p-3 flex items-center gap-2.5 text-start cursor-pointer"
            >
              <span className="w-9 h-9 rounded-xl bg-[var(--farhati-sage-soft)] text-[var(--farhati-forest)] flex items-center justify-center shrink-0">
                <SquareCheckBig className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="text-xs font-bold text-[var(--farhati-ink)] truncate">
                  Mes missions
                </div>
                <div className="text-[10.5px] text-[var(--farhati-sage)] tabular-nums">
                  {pendingAssignedCount > 0
                    ? `${pendingAssignedCount} assignée${pendingAssignedCount > 1 ? "s" : ""}`
                    : `${snapshot.tasks.length} partagée${snapshot.tasks.length > 1 ? "s" : ""}`}
                </div>
              </div>
            </button>
          )}

          {perms.votePolls && (
            <button
              type="button"
              onClick={() => {
                setMemberTarget({ tab: "collaboration", subView: "polls" });
                navigate("collaboration");
              }}
              className="farhati-blush-card p-3 flex items-center gap-2.5 text-start cursor-pointer"
            >
              <span className="w-9 h-9 rounded-xl bg-[var(--farhati-champagne-soft)] text-[#8F6F30] flex items-center justify-center shrink-0">
                <BarChart3 className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="text-xs font-bold text-[var(--farhati-ink)] truncate">
                  Sondages
                </div>
                <div className="text-[10.5px] text-[var(--farhati-sage)] tabular-nums">
                  {openPolls.length} ouvert{openPolls.length > 1 ? "s" : ""}
                </div>
              </div>
            </button>
          )}

          {perms.viewPlanning && (
            <button
              type="button"
              onClick={() => {
                setMemberTarget({ tab: "collaboration", subView: "shared-planning" });
                navigate("collaboration");
              }}
              className="farhati-blush-card p-3 flex items-center gap-2.5 text-start cursor-pointer"
            >
              <span className="w-9 h-9 rounded-xl bg-[var(--farhati-sage-soft)] text-[var(--farhati-forest)] flex items-center justify-center shrink-0">
                <CalendarDays className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="text-xs font-bold text-[var(--farhati-ink)] truncate">
                  Planning
                </div>
                <div className="text-[10.5px] text-[var(--farhati-sage)] tabular-nums">
                  {snapshot.planning.length} événement
                  {snapshot.planning.length > 1 ? "s" : ""}
                </div>
              </div>
            </button>
          )}

          {perms.participateDiscussions && (
            <button
              type="button"
              onClick={() => {
                setMemberTarget({ tab: "collaboration", subView: "discussions" });
                navigate("collaboration");
              }}
              className="farhati-blush-card p-3 flex items-center gap-2.5 text-start cursor-pointer"
            >
              <span className="w-9 h-9 rounded-xl bg-[#FBECEE] text-[#9E5963] flex items-center justify-center shrink-0">
                <MessageCircle className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="text-xs font-bold text-[var(--farhati-ink)] truncate">
                  Discussions
                </div>
                <div className="text-[10.5px] text-[var(--farhati-sage)]">
                  Échanger avec l&apos;équipe
                </div>
              </div>
            </button>
          )}
        </section>
      )}

      {/* Son Trousseau Preview Strip */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-0.5">
          <h2 className="font-display text-[19px] font-bold text-[#222D23]">
            Son trousseau
          </h2>
          <button
            type="button"
            onClick={() => navigate("trousseau")}
            className="text-xs font-semibold text-[#334A34] inline-flex items-center gap-0.5 hover:underline cursor-pointer"
          >
            <span>Voir tout</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {!canViewTrousseau ? (
          <div className="farhati-blush-card p-4 text-xs text-[var(--farhati-ink-muted)] text-center">
            La mariée ne vous a pas encore partagé son trousseau.
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2.5">
            {categoryCounts.slice(0, 6).map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setMemberTarget({ tab: "trousseau", categoryId: cat.id });
                  navigate("trousseau");
                }}
                className="farhati-blush-card p-2 text-center transition-colors cursor-pointer"
              >
                <div className="aspect-square w-full rounded-[12px] overflow-hidden bg-[#FDF2F2]">
                  <img
                    src={cat.image}
                    alt={cat.shortLabel}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="mt-1.5 text-[11.5px] font-semibold text-[var(--farhati-ink)] truncate">
                  {cat.shortLabel}
                </div>
                <div className="text-[10.5px] text-[var(--farhati-sage)]">
                  ({cat.count})
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Dernières publications / inspirations */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-0.5">
          <h2 className="font-display text-[19px] font-bold text-[#222D23]">
            Dernières inspirations
          </h2>
          <button
            type="button"
            onClick={() => {
              setMemberTarget({ tab: "collaboration", subView: "inspirations" });
              navigate("collaboration");
            }}
            className="text-xs font-semibold text-[#334A34] inline-flex items-center gap-0.5 hover:underline cursor-pointer"
          >
            <span>Voir tout</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {!canViewIdeas ? (
          <div className="farhati-blush-card p-4 text-xs text-[var(--farhati-ink-muted)] text-center">
            Accès aux inspirations communes désactivé par la mariée.
          </div>
        ) : latestIdeas.length === 0 ? (
          <button
            type="button"
            onClick={() => {
              setMemberTarget({ tab: "collaboration", subView: "create-idea" });
              navigate("collaboration");
            }}
            className="w-full farhati-blush-card border-dashed p-4 text-xs font-medium text-[var(--farhati-ink-muted)] hover:border-[var(--farhati-forest)] cursor-pointer"
          >
            + Partager la première inspiration avec {snapshot.space.ownerName}
          </button>
        ) : (
          <div className="grid grid-cols-2 gap-2.5">
            {latestIdeas.map((idea) => (
              <button
                key={idea.id}
                type="button"
                onClick={() => {
                  setMemberTarget({
                    tab: "collaboration",
                    subView: "idea-detail",
                    ideaId: idea.id,
                  });
                  navigate("collaboration");
                }}
                className="farhati-blush-card overflow-hidden text-start hover:border-[var(--farhati-forest)]/40 transition-colors cursor-pointer"
              >
                <div className="aspect-[4/3] w-full bg-[#F7EFE7]">
                  <img
                    src={getIdeaImage(idea)}
                    alt={idea.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-2.5 space-y-1">
                  <div className="text-[12px] font-semibold text-[#222D23] truncate">
                    {idea.title}
                  </div>
                  <div className="flex items-center justify-between text-[10.5px] text-[#6A7468]">
                    <span className="truncate">{idea.authorName}</span>
                    <span className="inline-flex items-center gap-1 shrink-0">
                      <Heart className="w-3 h-3 text-[#C95A66]" />
                      {idea.likes?.length || 0}
                      <MessageCircle className="w-3 h-3 ms-1 text-[#7A9175]" />
                      {idea.comments.length}
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Mes suggestions + Proposer un article */}
      <section className="farhati-blush-card p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-[#C9A35A]" />
            <h2 className="text-sm font-bold text-[var(--farhati-ink)]">
              Dernières suggestions
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setMemberTarget({ tab: "collaboration", subView: "propose" });
              navigate("collaboration");
            }}
            className="min-h-[32px] px-3 rounded-full bg-[#EEF3EC] text-[#334A34] text-[11px] font-semibold cursor-pointer"
          >
            + Proposer
          </button>
        </div>

        {latestSuggestions.length === 0 ? (
          <p className="text-xs text-[#6A7468]">
            Aucune suggestion envoyée pour le moment. Proposez une idée d&apos;article à la mariée !
          </p>
        ) : (
          <div className="divide-y divide-[#F0E6DC]">
            {latestSuggestions.map((sug) => (
              <button
                key={sug.id}
                type="button"
                onClick={() => {
                  setMemberTarget({
                    tab: "collaboration",
                    subView: "suggestion-detail",
                    suggestionId: sug.id,
                  });
                  navigate("collaboration");
                }}
                className="w-full py-2 flex items-center justify-between gap-2 text-start cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#222D23] truncate">
                    {sug.name}
                  </div>
                  <div className="text-[11px] text-[#6A7468] truncate">
                    {sug.categoryLabel}
                  </div>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold shrink-0 ${
                    sug.status === "accepted"
                      ? "bg-[#EEF3EC] text-[#334A34]"
                      : sug.status === "rejected"
                        ? "bg-[#FDF1F2] text-[#9B3B46]"
                        : "bg-[#FBF4E4] text-[#8F6F30]"
                  }`}
                >
                  {sug.status === "accepted"
                    ? "Acceptée"
                    : sug.status === "rejected"
                      ? "Refusée"
                      : "En attente"}
                </span>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Activités récentes & Aperçu notifications */}
      {(recentActivities.length > 0 || recentNotifs.length > 0) && (
        <section className="farhati-blush-card p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#222D23]">
              Activité récente
            </h2>
            <button
              type="button"
              onClick={() => {
                setMemberTarget({ tab: "collaboration", subView: "notifications" });
                navigate("collaboration");
              }}
              className="text-[11px] font-semibold text-[#334A34] hover:underline cursor-pointer"
            >
              Notifications ({unreadNotifs.length})
            </button>
          </div>
          <div className="divide-y divide-[#F0E6DC]">
            {recentActivities.map((act) => (
              <div key={act.id} className="py-2 flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-medium text-[#222D23]">
                    {act.headline}
                  </div>
                  <div className="text-[11px] text-[#6A7468] truncate">
                    {act.detail}
                  </div>
                </div>
                <span className="text-[10px] text-[#7A9175] shrink-0">
                  {formatRelativeFrench(act.timestamp)}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </MemberSurface>
  );
}
