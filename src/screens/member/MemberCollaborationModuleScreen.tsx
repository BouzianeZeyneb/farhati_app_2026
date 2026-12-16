import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  BarChart3,
  Bell,
  Bookmark,
  CalendarDays,
  Camera,
  Check,
  CheckCheck,
  CheckCircle2,
  ChevronRight,
  Clock,
  Heart,
  Image as ImageIcon,
  Lightbulb,
  Lock,
  MapPin,
  MessageCircle,
  Plus,
  Send,
  Share2,
  Sparkles,
  SquareCheckBig,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { CollabAvatar } from "../../components/CollaborationArtwork";
import { CollabCommentsThread } from "../../components/CollabCommentsThread";
import type { RouteScreenProps } from "../../routes";
import { useCollaboration } from "../../store/collaborationContext";
import type {
  CollabNotification,
  CollabSharedIdea,
  CollabTrousseauSuggestion,
  SuggestionStatus,
  TaskStatus,
} from "../../types/collaboration";
import {
  CollabDiscussionsView,
  CollabPollsView,
} from "../collaboration/CollabPollsAndDiscussionsView";
import {
  CURATED_IDEA_PRESETS,
  formatRelativeFrench,
  getCategoryFallbackImage,
  getIdeaImage,
  MEMBER_TROUSSEAU_CATEGORIES,
  MemberPageHeader,
  MemberSurface,
  readImageFileAsDataUrl,
} from "./memberHelpers";

type MemberCollabSubView =
  | "hub"
  | "inspirations"
  | "create-idea"
  | "idea-detail"
  | "propose"
  | "suggestions"
  | "suggestion-detail"
  | "notifications"
  | "shared-planning"
  | "event-detail"
  | "shared-tasks"
  | "task-detail"
  | "polls"
  | "discussions";

const INSPIRATION_CATEGORIES = [
  "Tous",
  "Tenues",
  "Décoration",
  "Accessoires",
  "Beauté",
  "Maison",
];

type NotifFilter = "all" | "review" | "suggestion" | "comments" | "spaces";

export function MemberCollaborationModuleScreen({ navigate }: RouteScreenProps) {
  const {
    user,
    snapshot,
    memberTarget,
    setMemberTarget,
    addSharedIdea,
    toggleIdeaLike,
    shareIdea,
    toggleFavorite,
    createTrousseauSuggestion,
    deleteTrousseauSuggestion,
    markAllNotificationsRead,
    toggleNotificationRead,
    toggleTask,
    updateTask,
    suggestEventChange,
    error,
    clearError,
  } = useCollaboration();

  const [subView, setSubView] = useState<MemberCollabSubView>("hub");
  const [selectedCategory, setSelectedCategory] = useState("Tous");
  const [selectedIdeaId, setSelectedIdeaId] = useState<string | null>(null);
  const [selectedSuggestionId, setSelectedSuggestionId] = useState<string | null>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [selectedPollId, setSelectedPollId] = useState<string | null>(null);
  const [taskFilter, setTaskFilter] = useState<"mine" | "all">("all");
  const [suggestionTab, setSuggestionTab] = useState<SuggestionStatus>("pending");
  const [notifFilter, setNotifFilter] = useState<NotifFilter>("all");

  // Create idea state (Écran 11)
  const [ideaTitle, setIdeaTitle] = useState("");
  const [ideaDesc, setIdeaDesc] = useState("");
  const [ideaCat, setIdeaCat] = useState("Tenues");
  const [ideaImage, setIdeaImage] = useState<string | undefined>(undefined);
  const [submittingIdea, setSubmittingIdea] = useState(false);
  const ideaFileRef = useRef<HTMLInputElement | null>(null);

  // Idea detail share toast (Écran 12)
  const [shareToast, setShareToast] = useState<string | null>(null);

  // Propose article state (Écran 13)
  const [proposeTargetItemId, setProposeTargetItemId] = useState<string | null>(null);
  const [proposeTargetItemName, setProposeTargetItemName] = useState<string | null>(null);
  const [sugName, setSugName] = useState("");
  const [sugCategory, setSugCategory] = useState(MEMBER_TROUSSEAU_CATEGORIES[0].label);
  const [sugDesc, setSugDesc] = useState("");
  const [sugMessage, setSugMessage] = useState("");
  const [sugImage, setSugImage] = useState<string | undefined>(undefined);
  const [submittingSug, setSubmittingSug] = useState(false);
  const sugFileRef = useRef<HTMLInputElement | null>(null);

  // Event change suggestion state
  const [evSuggestOpen, setEvSuggestOpen] = useState(false);
  const [evDate, setEvDate] = useState("");
  const [evTime, setEvTime] = useState("");
  const [evLocation, setEvLocation] = useState("");
  const [evReason, setEvReason] = useState("");
  const [submittingEvSug, setSubmittingEvSug] = useState(false);

  useEffect(() => {
    if (!memberTarget || memberTarget.tab !== "collaboration") return;
    if (memberTarget.subView) {
      const targetView = memberTarget.subView as MemberCollabSubView;
      setSubView(targetView);
    }
    if (memberTarget.ideaId) setSelectedIdeaId(memberTarget.ideaId);
    if (memberTarget.suggestionId) setSelectedSuggestionId(memberTarget.suggestionId);
    if (memberTarget.taskId) {
      setSelectedTaskId(memberTarget.taskId);
      if (!memberTarget.subView) setSubView("task-detail");
    }
    if (memberTarget.eventId) {
      setSelectedEventId(memberTarget.eventId);
      if (!memberTarget.subView) setSubView("event-detail");
    }
    if (memberTarget.pollId) {
      setSelectedPollId(memberTarget.pollId);
      if (!memberTarget.subView) setSubView("polls");
    }
    if (memberTarget.subView === "propose" && memberTarget.itemId && snapshot) {
      const targetItem = snapshot.trousseau.find((i) => i.id === memberTarget.itemId);
      if (targetItem) {
        setProposeTargetItemId(targetItem.id);
        setProposeTargetItemName(targetItem.name);
        setSugName(targetItem.name);
        setSugCategory(targetItem.categoryLabel);
        setSugDesc(targetItem.description || "");
      }
    }
    setMemberTarget(null);
  }, [memberTarget, setMemberTarget, snapshot]);

  const favoriteIdeaIds = useMemo(
    () => new Set(user?.favorites?.ideaIds || []),
    [user?.favorites?.ideaIds]
  );

  if (!snapshot) {
    return (
      <MemberSurface>
        <MemberPageHeader title="Collaboration" />
        <div className="farhati-blush-card p-6 text-center space-y-3">
          <Users className="w-8 h-8 text-[#7A9175] mx-auto" />
          <p className="text-sm font-semibold text-[#222D23]">
            Aucun espace de collaboration rejoint
          </p>
          <p className="text-xs text-[#6A7468]">
            Entrez le code ou lien reçu de la mariée pour accéder à son espace.
          </p>
          <button
            type="button"
            onClick={() => navigate("rejoindre-espace")}
            className="farhati-btn-primary px-6 h-[44px] text-xs font-semibold cursor-pointer"
          >
            Rejoindre un espace
          </button>
        </div>
      </MemberSurface>
    );
  }

  const perms = snapshot.space.myPermissions;
  const unreadNotifsCount = snapshot.notifications.filter((n) => !n.read).length;
  const activeMembers = snapshot.members.filter((m) => m.status === "active");

  const handleUploadImage = async (
    file: File | undefined,
    onSuccess: (url: string) => void
  ) => {
    if (!file) return;
    try {
      const dataUrl = await readImageFileAsDataUrl(file);
      onSuccess(dataUrl);
    } catch {
      // Ignore invalid upload cleanly
    }
  };

  /* =========================================================================
     Sondages & Discussions (réutilisent les vues dédiées avec permissions membre)
     ========================================================================= */
  if (subView === "polls") {
    return (
      <CollabPollsView
        initialPollId={selectedPollId || undefined}
        onBack={() => {
          setSelectedPollId(null);
          setSubView("hub");
        }}
      />
    );
  }

  if (subView === "discussions") {
    return <CollabDiscussionsView onBack={() => setSubView("hub")} />;
  }

  /* =========================================================================
     ÉCRAN 11 – Créer une publication (Inspiration commune)
     ========================================================================= */
  if (subView === "create-idea") {
    if (!perms.addSharedIdeas) {
      return (
        <MemberSurface>
          <MemberPageHeader
            title="Nouvelle inspiration"
            onBack={() => setSubView("inspirations")}
          />
          <div className="farhati-blush-card p-6 text-center space-y-3">
            <Lock className="w-8 h-8 text-[#9B3B46] mx-auto" />
            <p className="text-sm font-bold text-[#222D23]">
              Publication non autorisée
            </p>
            <p className="text-xs text-[#5A6559]">
              {snapshot.space.ownerName} n&apos;a pas activé l&apos;ajout d&apos;inspirations pour votre compte.
            </p>
          </div>
        </MemberSurface>
      );
    }

    const handlePublishIdea = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!ideaDesc.trim() && !ideaTitle.trim()) return;
      clearError();
      setSubmittingIdea(true);
      const ok = await addSharedIdea({
        title: ideaTitle.trim() || ideaDesc.trim().slice(0, 60),
        category: ideaCat,
        description: ideaDesc.trim() || ideaTitle.trim(),
        imageUrl: ideaImage,
      });
      setSubmittingIdea(false);
      if (ok) {
        setIdeaTitle("");
        setIdeaDesc("");
        setIdeaImage(undefined);
        setSubView("inspirations");
      }
    };

    return (
      <MemberSurface>
        <MemberPageHeader
          title="Nouvelle inspiration"
          onBack={() => setSubView("inspirations")}
        />

        <form onSubmit={handlePublishIdea} className="space-y-4">
          <div className="rounded-[22px] bg-[#FFFDF9]/96 border border-[#EADAD3] p-4 space-y-3.5 shadow-xs">
            <input
              ref={ideaFileRef}
              type="file"
              accept="image/*"
              onChange={(e) => {
                void handleUploadImage(e.target.files?.[0], setIdeaImage);
                e.target.value = "";
              }}
              className="hidden"
            />

            {ideaImage ? (
              <div className="relative rounded-2xl overflow-hidden border border-[#DFD4C3]">
                <img
                  src={ideaImage}
                  alt="Aperçu de la publication"
                  referrerPolicy="no-referrer"
                  className="w-full h-44 object-cover"
                />
                <button
                  type="button"
                  onClick={() => setIdeaImage(undefined)}
                  aria-label="Retirer la photo"
                  className="absolute top-2 end-2 w-8 h-8 rounded-full bg-black/55 text-white flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => ideaFileRef.current?.click()}
                  className="w-full min-h-[96px] rounded-2xl border border-dashed border-[#CBBBA9] bg-[#FAF6EF] hover:bg-[#F3ECE0] flex flex-col items-center justify-center gap-1.5 text-xs font-semibold text-[#334A34] cursor-pointer"
                >
                  <Camera className="w-5 h-5" />
                  <span>Ajouter une photo d&apos;inspiration</span>
                </button>
                <div className="text-[11px] text-[#6A7468]">
                  Ou choisir une image FARHATI :
                </div>
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {CURATED_IDEA_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        setIdeaImage(preset.image);
                        setIdeaCat(preset.category);
                      }}
                      className="shrink-0 w-14 h-14 rounded-xl overflow-hidden border border-[#E2D6C3] hover:border-[#334A34] cursor-pointer"
                      title={preset.label}
                    >
                      <img
                        src={preset.image}
                        alt={preset.label}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="idea-title-input"
                className="block text-xs font-semibold text-[#5A6559] mb-1"
              >
                Titre (facultatif)
              </label>
              <input
                id="idea-title-input"
                type="text"
                value={ideaTitle}
                onChange={(e) => setIdeaTitle(e.target.value)}
                placeholder="Ex : Cette robe pourrait te plaire !"
                className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-xs text-[#222D23] focus:outline-none focus:border-[#334A34]"
              />
            </div>

            <div>
              <label
                htmlFor="idea-desc-input"
                className="block text-xs font-semibold text-[#5A6559] mb-1"
              >
                Description
              </label>
              <textarea
                id="idea-desc-input"
                required
                rows={3}
                value={ideaDesc}
                onChange={(e) => setIdeaDesc(e.target.value)}
                placeholder="Partagez votre idée, un conseil ou une inspiration..."
                className="w-full p-3 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-xs text-[#222D23] focus:outline-none focus:border-[#334A34]"
              />
            </div>

            <div>
              <div className="text-xs font-semibold text-[#5A6559] mb-1.5">
                Catégorie
              </div>
              <div className="flex flex-wrap gap-1.5">
                {INSPIRATION_CATEGORIES.filter((c) => c !== "Tous").map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setIdeaCat(cat)}
                    className={`min-h-[34px] px-3 rounded-full text-[11px] font-semibold border cursor-pointer ${
                      ideaCat === cat
                        ? "bg-[#334A34] border-[#334A34] text-white"
                        : "bg-[#FAF6EF] border-[#DFD4C3] text-[#4E5A4E]"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {error && (
            <div className="rounded-2xl bg-[#FDF1F2] border border-[#E7B6BC] px-3.5 py-2 text-xs text-[#9B3B46]">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submittingIdea || (!ideaDesc.trim() && !ideaTitle.trim())}
            className="farhati-btn-primary w-full h-[50px] text-[15px] font-medium inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <Check className="w-4 h-4" />
            <span>
              {submittingIdea ? "Publication..." : "Publier dans l'espace"}
            </span>
          </button>
        </form>
      </MemberSurface>
    );
  }

  /* =========================================================================
     ÉCRAN 12 – Détail d'une publication
     ========================================================================= */
  if (subView === "idea-detail") {
    const idea: CollabSharedIdea | null =
      snapshot.ideas.find((i) => i.id === selectedIdeaId) || null;

    if (!idea) {
      return (
        <MemberSurface>
          <MemberPageHeader
            title="Publication"
            onBack={() => setSubView("inspirations")}
          />
          <div className="rounded-[22px] bg-[#FFFDF9] border border-[#EADAD3] p-6 text-center text-xs text-[#6A7468]">
            Publication introuvable.
          </div>
        </MemberSurface>
      );
    }

    const isLiked = user ? (idea.likes || []).includes(user.id) : false;
    const isFav = favoriteIdeaIds.has(idea.id);

    const handleSharePost = async () => {
      const ok = await shareIdea(idea.id);
      if (ok) {
        setShareToast("Publication mise en avant dans l'espace !");
        window.setTimeout(() => setShareToast(null), 2600);
      }
    };

    return (
      <MemberSurface>
        <MemberPageHeader
          title="Détail de la publication"
          onBack={() => setSubView("inspirations")}
          rightSlot={
            <button
              type="button"
              onClick={() => void toggleFavorite("idea", idea.id)}
              aria-label="Enregistrer dans mes favoris"
              className={`w-11 h-11 rounded-full border flex items-center justify-center cursor-pointer ${
                isFav
                  ? "bg-[#EEF3EC] border-[#334A34] text-[#334A34]"
                  : "bg-[#FFFDF9] border-[#E7D8D0] text-[#5A6559]"
              }`}
            >
              <Bookmark className={`w-4 h-4 ${isFav ? "fill-current" : ""}`} />
            </button>
          }
        />

        <div className="rounded-[24px] bg-[#FFFDF9]/96 border border-[#EADAD3] overflow-hidden shadow-xs">
          <div className="aspect-[4/3] w-full bg-[#F7EFE7]">
            <img
              src={getIdeaImage(idea)}
              alt={idea.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <CollabAvatar
                  variant={
                    idea.authorId === snapshot.space.ownerId ? "bride" : "sister"
                  }
                  isOwner={idea.authorId === snapshot.space.ownerId}
                  size="sm"
                />
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#222D23] truncate">
                    {idea.authorName}
                  </div>
                  <div className="text-[10.5px] text-[#7A9175]">
                    {formatRelativeFrench(idea.createdAt)} · {idea.category}
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h2 className="font-display text-[21px] font-bold text-[#222D23] leading-snug">
                {idea.title}
              </h2>
              <p className="text-xs text-[#4E5A4E] leading-relaxed mt-1">
                {idea.description}
              </p>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[#F0E6DC]">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => void toggleIdeaLike(idea.id)}
                  className={`min-h-[38px] px-3 rounded-full border inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer ${
                    isLiked
                      ? "bg-[#FCEEEF] border-[#E7B6BC] text-[#C95A66]"
                      : "bg-[#FAF6EF] border-[#DFD4C3] text-[#4E5A4E]"
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${isLiked ? "fill-current" : ""}`} />
                  <span>{idea.likes?.length || 0}</span>
                </button>

                <span className="inline-flex items-center gap-1 text-xs text-[#5A6559]">
                  <MessageCircle className="w-4 h-4 text-[#7A9175]" />
                  <span>{idea.comments.length}</span>
                </span>

                <button
                  type="button"
                  onClick={() => void handleSharePost()}
                  className="min-h-[38px] px-3 rounded-full bg-[#FAF6EF] border border-[#DFD4C3] text-[#4E5A4E] inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>{idea.sharesCount || 0}</span>
                </button>
              </div>
            </div>

            {shareToast && (
              <div className="rounded-xl bg-[#EEF3EC] border border-[#CAD7C5] px-3 py-1.5 text-[11px] font-semibold text-[#334A34]">
                {shareToast}
              </div>
            )}
          </div>
        </div>

        {/* Threaded Comments */}
        <CollabCommentsThread
          targetType="idea"
          targetId={idea.id}
          canComment={perms.commentIdeas}
          title="Commentaires & échanges"
          emptyText="Aucun commentaire pour le moment. Laissez votre avis !"
        />
      </MemberSurface>
    );
  }

  /* =========================================================================
     ÉCRAN 10 – Inspirations communes (Fil partagé)
     ========================================================================= */
  if (subView === "inspirations") {
    const canViewIdeas = perms.viewSharedIdeas;
    const filteredIdeas = snapshot.ideas.filter((idea) => {
      if (selectedCategory === "Tous") return true;
      return idea.category.toLowerCase().includes(selectedCategory.toLowerCase());
    });

    return (
      <MemberSurface>
        <MemberPageHeader
          title="Inspirations communes"
          onBack={() => setSubView("hub")}
          rightSlot={
            canViewIdeas && perms.addSharedIdeas ? (
              <button
                type="button"
                onClick={() => setSubView("create-idea")}
                aria-label="Ajouter une inspiration"
                className="w-11 h-11 rounded-full bg-[#334A34] text-white flex items-center justify-center cursor-pointer"
              >
                <Plus className="w-5 h-5" />
              </button>
            ) : undefined
          }
        />

        {!canViewIdeas ? (
          <div className="farhati-blush-card p-6 text-center space-y-3">
            <Lock className="w-8 h-8 text-[#9B3B46] mx-auto" />
            <p className="text-sm font-bold text-[#222D23]">
              Inspirations désactivées
            </p>
            <p className="text-xs text-[#5A6559]">
              {snapshot.space.ownerName} n&apos;a pas encore activé l&apos;accès aux idées communes pour votre compte.
            </p>
          </div>
        ) : (
          <>
            {/* Filter chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {INSPIRATION_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`min-h-[36px] px-3.5 rounded-full text-xs font-semibold border whitespace-nowrap cursor-pointer ${
                    selectedCategory === cat
                      ? "bg-[#334A34] border-[#334A34] text-white"
                      : "bg-[#FFFDF9] border-[#E7D8D0] text-[#4E5A4E]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {filteredIdeas.length === 0 ? (
              <div className="farhati-blush-card p-6 text-center space-y-3">
                <Sparkles className="w-8 h-8 text-[#7A9175] mx-auto" />
                <p className="text-xs text-[#5A6559]">
                  Aucune publication dans cette catégorie pour le moment.
                </p>
                {perms.addSharedIdeas && (
                  <button
                    type="button"
                    onClick={() => setSubView("create-idea")}
                    className="farhati-btn-primary px-5 h-[44px] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Ajouter une inspiration</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-3.5 pb-14">
                {filteredIdeas.map((idea) => {
                  const isLiked = user ? (idea.likes || []).includes(user.id) : false;
                  const isFav = favoriteIdeaIds.has(idea.id);

                  return (
                    <article
                      key={idea.id}
                      className="rounded-[22px] bg-[#FFFDF9]/96 border border-[#EADAD3] overflow-hidden shadow-xs"
                    >
                      <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <CollabAvatar
                            variant={
                              idea.authorId === snapshot.space.ownerId
                                ? "bride"
                                : "sister"
                            }
                            isOwner={idea.authorId === snapshot.space.ownerId}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-[#222D23] truncate">
                              {idea.authorName}
                            </div>
                            <div className="text-[10.5px] text-[#7A9175]">
                              {formatRelativeFrench(idea.createdAt)} · {idea.category}
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => void toggleFavorite("idea", idea.id)}
                          aria-label="Favori"
                          className={`w-9 h-9 rounded-full flex items-center justify-center cursor-pointer ${
                            isFav ? "text-[#334A34]" : "text-[#9AA398]"
                          }`}
                        >
                          <Bookmark
                            className={`w-4 h-4 ${isFav ? "fill-current" : ""}`}
                          />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedIdeaId(idea.id);
                          setSubView("idea-detail");
                        }}
                        className="block w-full aspect-[16/10] bg-[#F7EFE7] cursor-pointer"
                      >
                        <img
                          src={getIdeaImage(idea)}
                          alt={idea.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </button>

                      <div className="p-3.5 space-y-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedIdeaId(idea.id);
                            setSubView("idea-detail");
                          }}
                          className="text-start w-full cursor-pointer"
                        >
                          <h2 className="text-sm font-bold text-[#222D23]">
                            {idea.title}
                          </h2>
                          <p className="text-xs text-[#4E5A4E] line-clamp-2 mt-0.5">
                            {idea.description}
                          </p>
                        </button>

                        <div className="flex items-center justify-between pt-1">
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => void toggleIdeaLike(idea.id)}
                              className={`min-h-[36px] px-2.5 rounded-full inline-flex items-center gap-1 text-xs font-semibold cursor-pointer ${
                                isLiked
                                  ? "text-[#C95A66] bg-[#FCEEEF]"
                                  : "text-[#5A6559] hover:bg-[#FAF5EE]"
                              }`}
                            >
                              <Heart
                                className={`w-4 h-4 ${isLiked ? "fill-current" : ""}`}
                              />
                              <span>{idea.likes?.length || 0}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setSelectedIdeaId(idea.id);
                                setSubView("idea-detail");
                              }}
                              className="min-h-[36px] px-2.5 rounded-full inline-flex items-center gap-1 text-xs font-semibold text-[#5A6559] hover:bg-[#FAF5EE] cursor-pointer"
                            >
                              <MessageCircle className="w-4 h-4" />
                              <span>{idea.comments.length}</span>
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              setSelectedIdeaId(idea.id);
                              setSubView("idea-detail");
                            }}
                            className="text-[11.5px] font-semibold text-[#334A34] hover:underline cursor-pointer"
                          >
                            Ouvrir &amp; commenter
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Floating + CTA */}
            {perms.addSharedIdeas && (
              <div className="fixed bottom-20 end-5 sm:absolute sm:bottom-5 sm:end-4 z-20">
                <button
                  type="button"
                  onClick={() => setSubView("create-idea")}
                  aria-label="Ajouter une inspiration"
                  className="w-13 h-13 rounded-full bg-[#334A34] hover:bg-[#273B28] text-white shadow-lg flex items-center justify-center cursor-pointer"
                >
                  <Plus className="w-6 h-6" />
                </button>
              </div>
            )}
          </>
        )}
      </MemberSurface>
    );
  }

  /* =========================================================================
     ÉCRAN 13 – Proposer un article ou une modification au Trousseau
     ========================================================================= */
  if (subView === "propose") {
    if (!perms.suggestTrousseau) {
      return (
        <MemberSurface>
          <MemberPageHeader
            title="Proposer un article"
            onBack={() => setSubView("hub")}
          />
          <div className="farhati-blush-card p-6 text-center space-y-3">
            <Lock className="w-8 h-8 text-[#9B3B46] mx-auto" />
            <p className="text-sm font-bold text-[#222D23]">
              Suggestions désactivées
            </p>
            <p className="text-xs text-[#5A6559]">
              {snapshot.space.ownerName} n&apos;a pas activé l&apos;envoi de suggestions au trousseau pour votre compte.
            </p>
          </div>
        </MemberSurface>
      );
    }

    const handleSubmitSuggestion = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!sugName.trim()) return;
      clearError();
      setSubmittingSug(true);
      const ok = await createTrousseauSuggestion({
        targetItemId: proposeTargetItemId || undefined,
        name: sugName.trim(),
        categoryLabel: sugCategory,
        description: sugDesc.trim() || sugName.trim(),
        messageToBride: sugMessage.trim() || undefined,
        imageUrl: sugImage,
      });
      setSubmittingSug(false);
      if (ok) {
        setProposeTargetItemId(null);
        setProposeTargetItemName(null);
        setSugName("");
        setSugDesc("");
        setSugMessage("");
        setSugImage(undefined);
        setSuggestionTab("pending");
        setSubView("suggestions");
      }
    };

    return (
      <MemberSurface>
        <MemberPageHeader
          title={
            proposeTargetItemId
              ? "Proposer une modification"
              : "Proposer un article"
          }
          onBack={() => {
            setProposeTargetItemId(null);
            setProposeTargetItemName(null);
            setSubView("hub");
          }}
        />

        {proposeTargetItemId && proposeTargetItemName && (
          <div className="rounded-[18px] bg-[#FBF4E4] border border-[#E6D4AD] px-3.5 py-2.5 flex items-center justify-between gap-2">
            <div className="text-[11.5px] text-[#6D531E] min-w-0 truncate">
              Modification pour l&apos;article :{" "}
              <strong>{proposeTargetItemName}</strong>
            </div>
            <button
              type="button"
              onClick={() => {
                setProposeTargetItemId(null);
                setProposeTargetItemName(null);
              }}
              className="text-[11px] font-semibold text-[#6D531E] underline shrink-0 cursor-pointer"
            >
              Nouvel article
            </button>
          </div>
        )}

        <div className="rounded-[20px] bg-[#EEF3EC]/90 border border-[#CFDDC8] p-3.5 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#FFFDF9] text-[#334A34] flex items-center justify-center shrink-0">
            <Lightbulb className="w-5 h-5" />
          </div>
          <p className="text-[11.5px] text-[#2F4430] leading-snug">
            Votre proposition sera transmise à <strong>{snapshot.space.ownerName}</strong>. Elle restera en attente jusqu&apos;à sa validation.
          </p>
        </div>

        <form onSubmit={handleSubmitSuggestion} className="space-y-4">
          <div className="rounded-[22px] bg-[#FFFDF9]/96 border border-[#EADAD3] p-4 space-y-3.5 shadow-xs">
            <input
              ref={sugFileRef}
              type="file"
              accept="image/*"
              onChange={(e) => {
                void handleUploadImage(e.target.files?.[0], setSugImage);
                e.target.value = "";
              }}
              className="hidden"
            />

            {sugImage ? (
              <div className="relative rounded-2xl overflow-hidden border border-[#DFD4C3]">
                <img
                  src={sugImage}
                  alt="Aperçu de l'article proposé"
                  referrerPolicy="no-referrer"
                  className="w-full h-40 object-cover"
                />
                <button
                  type="button"
                  onClick={() => setSugImage(undefined)}
                  aria-label="Retirer la photo"
                  className="absolute top-2 end-2 w-8 h-8 rounded-full bg-black/55 text-white flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => sugFileRef.current?.click()}
                className="w-full min-h-[84px] rounded-2xl border border-dashed border-[#CBBBA9] bg-[#FAF6EF] hover:bg-[#F3ECE0] flex flex-col items-center justify-center gap-1 text-xs font-semibold text-[#334A34] cursor-pointer"
              >
                <ImageIcon className="w-5 h-5" />
                <span>Ajouter une photo ou une capture</span>
              </button>
            )}

            <div>
              <label
                htmlFor="sug-name-input"
                className="block text-xs font-semibold text-[#5A6559] mb-1"
              >
                Nom de l&apos;article *
              </label>
              <input
                id="sug-name-input"
                type="text"
                required
                value={sugName}
                onChange={(e) => setSugName(e.target.value)}
                placeholder="Ex : Escarpins beige nacré"
                className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-xs text-[#222D23] focus:outline-none focus:border-[#334A34]"
              />
            </div>

            <div>
              <label
                htmlFor="sug-cat-select"
                className="block text-xs font-semibold text-[#5A6559] mb-1"
              >
                Catégorie
              </label>
              <select
                id="sug-cat-select"
                value={sugCategory}
                onChange={(e) => setSugCategory(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-xs text-[#222D23] focus:outline-none focus:border-[#334A34]"
              >
                {MEMBER_TROUSSEAU_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.label}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="sug-desc-input"
                className="block text-xs font-semibold text-[#5A6559] mb-1"
              >
                Description
              </label>
              <textarea
                id="sug-desc-input"
                rows={2}
                value={sugDesc}
                onChange={(e) => setSugDesc(e.target.value)}
                placeholder="Décrivez l'article ou la boutique..."
                className="w-full p-3 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-xs text-[#222D23] focus:outline-none focus:border-[#334A34]"
              />
            </div>

            <div>
              <label
                htmlFor="sug-msg-input"
                className="block text-xs font-semibold text-[#5A6559] mb-1"
              >
                Message pour la mariée (optionnel)
              </label>
              <input
                id="sug-msg-input"
                type="text"
                value={sugMessage}
                onChange={(e) => setSugMessage(e.target.value)}
                placeholder="Ex : Je pense que ce modèle irait parfaitement avec ta robe ♡"
                className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-xs text-[#222D23] focus:outline-none focus:border-[#334A34]"
              />
            </div>
          </div>

          {error && (
            <div className="rounded-2xl bg-[#FDF1F2] border border-[#E7B6BC] px-3.5 py-2 text-xs text-[#9B3B46]">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submittingSug || !sugName.trim()}
            className="farhati-btn-primary w-full h-[50px] text-[15px] font-medium inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <Send className="w-4 h-4" />
            <span>
              {submittingSug ? "Envoi en cours..." : "Envoyer la suggestion"}
            </span>
          </button>
        </form>
      </MemberSurface>
    );
  }

  /* =========================================================================
     ÉCRAN 15 – Détail d'une suggestion
     ========================================================================= */
  if (subView === "suggestion-detail") {
    const sug: CollabTrousseauSuggestion | null =
      snapshot.suggestions.find((s) => s.id === selectedSuggestionId) || null;

    if (!sug) {
      return (
        <MemberSurface>
          <MemberPageHeader
            title="Détail suggestion"
            onBack={() => setSubView("suggestions")}
          />
          <div className="rounded-[22px] bg-[#FFFDF9] border border-[#EADAD3] p-6 text-center text-xs text-[#6A7468]">
            Suggestion introuvable.
          </div>
        </MemberSurface>
      );
    }

    const statusBadge =
      sug.status === "accepted"
        ? {
            label: "Acceptée par la mariée",
            bg: "bg-[#EEF3EC] border-[#CAD7C5] text-[#334A34]",
          }
        : sug.status === "rejected"
          ? {
              label: "Refusée par la mariée",
              bg: "bg-[#FDF1F2] border-[#E7B6BC] text-[#9B3B46]",
            }
          : {
              label: "En attente de validation",
              bg: "bg-[#FBF4E4] border-[#E4CFA1] text-[#8F6F30]",
            };

    return (
      <MemberSurface>
        <MemberPageHeader
          title="Détail suggestion"
          onBack={() => setSubView("suggestions")}
        />

        <div className="rounded-[24px] bg-[#FFFDF9]/96 border border-[#EADAD3] overflow-hidden shadow-xs">
          <div className="aspect-[16/10] w-full bg-[#F7EFE7]">
            <img
              src={sug.imageUrl || getCategoryFallbackImage(sug.categoryLabel)}
              alt={sug.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="p-4 space-y-3">
            <span
              className={`inline-flex items-center px-3 py-1 rounded-full border text-[11px] font-semibold ${statusBadge.bg}`}
            >
              {statusBadge.label}
            </span>

            <div>
              <div className="text-[11px] font-semibold text-[#7A9175]">
                {sug.categoryLabel} · {formatRelativeFrench(sug.createdAt)}
              </div>
              <h2 className="font-display text-[22px] font-bold text-[#222D23] mt-0.5">
                {sug.name}
              </h2>
              <p className="text-xs text-[#4E5A4E] leading-relaxed mt-1">
                {sug.description}
              </p>
            </div>

            {sug.messageToBride && (
              <div className="rounded-2xl bg-[#FAF6EF] border border-[#EDE2D2] p-3 text-xs text-[#354235]">
                <div className="text-[10.5px] font-bold text-[#7A9175] mb-0.5">
                  Votre message à {snapshot.space.ownerName}
                </div>
                {sug.messageToBride}
              </div>
            )}

            {(sug.brideReply || sug.reviewedAt) && (
              <div className="rounded-2xl bg-[#FFFDF9] border border-[#E7D8D0] p-3.5 space-y-1">
                <div className="text-[11px] font-bold text-[#334A34]">
                  Réponse de {snapshot.space.ownerName}
                  {sug.reviewedAt ? ` · ${formatRelativeFrench(sug.reviewedAt)}` : ""}
                </div>
                <p className="text-xs text-[#222D23]">
                  {sug.brideReply ||
                    (sug.status === "accepted"
                      ? "Cette suggestion a été ajoutée au trousseau partagé !"
                      : "Votre suggestion n'a pas été retenue pour le trousseau.")}
                </p>
              </div>
            )}

            {sug.status === "pending" && (
              <button
                type="button"
                onClick={async () => {
                  const ok = await deleteTrousseauSuggestion(sug.id);
                  if (ok) setSubView("suggestions");
                }}
                className="w-full min-h-[42px] rounded-full bg-[#FDF1F2] border border-[#E7B6BC] text-[#9B3B46] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Retirer cette suggestion</span>
              </button>
            )}
          </div>
        </div>
      </MemberSurface>
    );
  }

  /* =========================================================================
     ÉCRAN 14 – Mes suggestions
     ========================================================================= */
  if (subView === "suggestions") {
    const pendingList = snapshot.suggestions.filter((s) => s.status === "pending");
    const acceptedList = snapshot.suggestions.filter((s) => s.status === "accepted");
    const rejectedList = snapshot.suggestions.filter((s) => s.status === "rejected");

    const activeList =
      suggestionTab === "pending"
        ? pendingList
        : suggestionTab === "accepted"
          ? acceptedList
          : rejectedList;

    return (
      <MemberSurface>
        <MemberPageHeader
          title="Mes suggestions"
          onBack={() => setSubView("hub")}
          rightSlot={
            <button
              type="button"
              onClick={() => setSubView("propose")}
              aria-label="Nouvelle suggestion"
              className="w-11 h-11 rounded-full bg-[#334A34] text-white flex items-center justify-center cursor-pointer"
            >
              <Plus className="w-5 h-5" />
            </button>
          }
        />

        {/* 3 Status Tabs */}
        <div className="grid grid-cols-3 gap-1.5">
          {[
            { id: "pending" as const, label: `En attente (${pendingList.length})` },
            { id: "accepted" as const, label: `Acceptées (${acceptedList.length})` },
            { id: "rejected" as const, label: `Refusées (${rejectedList.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSuggestionTab(t.id)}
              className={`min-h-[38px] px-2 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer truncate ${
                suggestionTab === t.id
                  ? "bg-[#334A34] border-[#334A34] text-white"
                  : "bg-[#FFFDF9] border-[#E7D8D0] text-[#4E5A4E]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {activeList.length === 0 ? (
          <div className="rounded-[24px] bg-[#FFFDF9] border border-[#EADAD3] p-6 text-center space-y-3 shadow-xs">
            <Lightbulb className="w-8 h-8 text-[#C9A35A] mx-auto" />
            <p className="text-xs text-[#5A6559]">
              Aucune suggestion dans cette rubrique.
            </p>
            <button
              type="button"
              onClick={() => setSubView("propose")}
              className="farhati-btn-primary px-5 h-[44px] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Proposer un article</span>
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {activeList.map((sug) => (
              <div
                key={sug.id}
                className="rounded-[22px] bg-[#FFFDF9]/96 border border-[#EADAD3] p-3.5 space-y-2.5 shadow-xs"
              >
                <div className="flex items-start gap-3">
                  <img
                    src={sug.imageUrl || getCategoryFallbackImage(sug.categoryLabel)}
                    alt={sug.name}
                    referrerPolicy="no-referrer"
                    className="w-18 h-18 rounded-2xl object-cover shrink-0 bg-[#F7EFE7]"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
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
                      <span className="text-[10.5px] text-[#7A9175]">
                        {formatRelativeFrench(sug.createdAt)}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-[#222D23] truncate mt-1">
                      {sug.name}
                    </h3>
                    <div className="text-[11px] text-[#6A7468] truncate">
                      {sug.categoryLabel}
                    </div>
                    <p className="text-xs text-[#4E5A4E] line-clamp-2 mt-0.5">
                      {sug.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedSuggestionId(sug.id);
                      setSubView("suggestion-detail");
                    }}
                    className="flex-1 min-h-[38px] rounded-full bg-[#FAF6EF] border border-[#DFD4C3] text-xs font-semibold text-[#222D23] cursor-pointer"
                  >
                    Voir détails
                  </button>
                  {sug.status === "pending" && (
                    <button
                      type="button"
                      onClick={() => void deleteTrousseauSuggestion(sug.id)}
                      className="min-h-[38px] px-4 rounded-full bg-[#FDF1F2] border border-[#E7B6BC] text-xs font-semibold text-[#9B3B46] cursor-pointer"
                    >
                      Supprimer
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </MemberSurface>
    );
  }

  /* =========================================================================
     ÉCRAN 16 – Notifications (Membre)
     ========================================================================= */
  if (subView === "notifications") {
    const handleNotifClick = (n: CollabNotification) => {
      if (!n.read) {
        void toggleNotificationRead(n.id);
      }
      if (n.targetType === "task") {
        if (n.targetId) {
          setSelectedTaskId(n.targetId);
          setSubView("task-detail");
        } else {
          setSubView("shared-tasks");
        }
        return;
      }
      if (n.targetType === "trousseau") {
        setMemberTarget({
          tab: "trousseau",
          itemId: n.targetId,
          subView: n.targetId ? "detail" : undefined,
        });
        navigate("trousseau");
        return;
      }
      if (n.targetType === "suggestion") {
        if (n.targetId) {
          setSelectedSuggestionId(n.targetId);
          setSubView("suggestion-detail");
        } else {
          setSubView("suggestions");
        }
        return;
      }
      if (n.targetType === "event") {
        if (n.targetId) {
          setSelectedEventId(n.targetId);
          setSubView("event-detail");
        } else {
          setSubView("shared-planning");
        }
        return;
      }
      if (n.targetType === "idea") {
        if (n.targetId) {
          setSelectedIdeaId(n.targetId);
          setSubView("idea-detail");
        } else {
          setSubView("inspirations");
        }
        return;
      }
      if (n.targetType === "poll") {
        setSelectedPollId(n.targetId || null);
        setSubView("polls");
        return;
      }
      if (n.targetType === "general") {
        setSubView("discussions");
      }
    };

    const matchesFilter = (n: CollabNotification): boolean => {
      if (notifFilter === "all") return true;
      if (notifFilter === "review") return n.category === "review";
      if (notifFilter === "suggestion") return n.category === "suggestion";
      if (notifFilter === "comments")
        return (
          n.category === "ideas" ||
          n.category === "comment" ||
          n.category === "reply"
        );
      return (
        n.category === "invite" ||
        n.category === "trousseau" ||
        n.category === "planning" ||
        n.category === "tasks" ||
        n.category === "poll"
      );
    };

    const filteredNotifs = snapshot.notifications.filter(matchesFilter);

    return (
      <MemberSurface>
        <MemberPageHeader
          title="Notifications"
          onBack={() => setSubView("hub")}
          rightSlot={
            unreadNotifsCount > 0 ? (
              <button
                type="button"
                onClick={() => void markAllNotificationsRead()}
                aria-label="Tout marquer comme lu"
                className="w-11 h-11 rounded-full bg-[#FFFDF9] border border-[#E7D8D0] text-[#334A34] flex items-center justify-center cursor-pointer"
              >
                <CheckCheck className="w-4 h-4" />
              </button>
            ) : undefined
          }
        />

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {[
            { id: "all" as const, label: "Tout" },
            { id: "review" as const, label: "Avis" },
            { id: "suggestion" as const, label: "Suggestions" },
            { id: "comments" as const, label: "Commentaires" },
            { id: "spaces" as const, label: "Espaces" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setNotifFilter(tab.id)}
              className={`min-h-[36px] px-3.5 rounded-full text-xs font-semibold border whitespace-nowrap cursor-pointer ${
                notifFilter === tab.id
                  ? "bg-[#334A34] border-[#334A34] text-white"
                  : "bg-[#FFFDF9] border-[#E7D8D0] text-[#4E5A4E]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="rounded-[22px] bg-[#FFFDF9]/96 border border-[#EADAD3] divide-y divide-[#F0E6DC] overflow-hidden shadow-xs">
          {filteredNotifs.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#6A7468]">
              Aucune notification dans cette catégorie.
            </div>
          ) : (
            filteredNotifs.map((n) => (
              <div
                key={n.id}
                className={`px-4 py-3 flex items-start gap-3 transition-colors ${
                  n.read ? "bg-[#FFFDF9]" : "bg-[#FBF5F1]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleNotifClick(n)}
                  className="flex items-start gap-3 min-w-0 flex-1 text-start cursor-pointer"
                >
                  <CollabAvatar variant={n.actorAvatar} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-[#222D23]">
                      {n.title}
                    </div>
                    <div className="text-[11px] text-[#5A6559] mt-0.5">
                      {n.detail}
                    </div>
                    <div className="text-[10px] text-[#7A9175] mt-1">
                      {formatRelativeFrench(n.timestamp)}
                    </div>
                  </div>
                </button>
                <div className="flex items-center gap-1 shrink-0 pt-1">
                  <button
                    type="button"
                    onClick={() => void toggleNotificationRead(n.id)}
                    aria-label={n.read ? "Marquer non lue" : "Marquer lue"}
                    className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-[#EFE6DC] cursor-pointer"
                  >
                    <span
                      className={`w-2.5 h-2.5 rounded-full ${
                        n.read ? "border border-[#9AA897]" : "bg-[#334A34]"
                      }`}
                    />
                  </button>
                  {n.targetType && (
                    <ChevronRight className="w-4 h-4 text-[#7A9175]" />
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </MemberSurface>
    );
  }

  /* =========================================================================
     Détail événement Planning + Proposition d'ajustement + Commentaires
     ========================================================================= */
  if (subView === "event-detail") {
    const ev =
      snapshot.planning.find((item) => item.id === selectedEventId) || null;
    if (!ev) {
      return (
        <MemberSurface>
          <MemberPageHeader
            title="Événement"
            onBack={() => setSubView("shared-planning")}
          />
          <div className="rounded-[22px] bg-[#FFFDF9] border border-[#EADAD3] p-6 text-center text-xs text-[#6A7468]">
            Événement introuvable ou non partagé avec vous.
          </div>
        </MemberSurface>
      );
    }

    const evSuggestions = snapshot.eventSuggestions.filter(
      (s) => s.eventId === ev.id
    );

    const handleSubmitEventSuggestion = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!evReason.trim() || submittingEvSug) return;
      setSubmittingEvSug(true);
      const ok = await suggestEventChange(ev.id, {
        proposedDate: evDate.trim() || undefined,
        proposedTime: evTime.trim() || undefined,
        proposedLocation: evLocation.trim() || undefined,
        reason: evReason.trim(),
      });
      setSubmittingEvSug(false);
      if (ok) {
        setEvReason("");
        setEvDate("");
        setEvTime("");
        setEvLocation("");
        setEvSuggestOpen(false);
      }
    };

    return (
      <MemberSurface>
        <MemberPageHeader
          title="Détail de l'événement"
          onBack={() => setSubView("shared-planning")}
        />

        <div className="rounded-[24px] bg-[#FFFDF9]/96 border border-[#EADAD3] p-4 space-y-3 shadow-xs">
          <div className="flex items-start gap-3">
            <span className="w-11 h-11 rounded-2xl bg-[#EEF3EC] text-[#334A34] flex items-center justify-center shrink-0">
              <CalendarDays className="w-5 h-5" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-[21px] font-bold text-[#222D23] leading-snug">
                {ev.title}
              </h2>
              <div className="text-xs text-[#5A6559] flex flex-wrap items-center gap-3 mt-1">
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-[#7A9175]" />
                  {ev.date} · {ev.time}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#7A9175]" />
                  {ev.location}
                </span>
              </div>
            </div>
          </div>

          {ev.notes && (
            <p className="text-xs text-[#4E5A4E] bg-[#FAF6EF] rounded-2xl p-3 border border-[#EDE2D2] leading-relaxed">
              {ev.notes}
            </p>
          )}

          {perms.suggestPlanning && (
            <button
              type="button"
              onClick={() => {
                setEvDate(ev.date);
                setEvTime(ev.time);
                setEvLocation(ev.location);
                setEvSuggestOpen((v) => !v);
              }}
              className="w-full min-h-[42px] rounded-full bg-[#EEF3EC] text-[#334A34] text-xs font-semibold cursor-pointer"
            >
              {evSuggestOpen
                ? "Masquer le formulaire"
                : "Proposer une modification"}
            </button>
          )}

          {evSuggestOpen && perms.suggestPlanning && (
            <form
              onSubmit={handleSubmitEventSuggestion}
              className="rounded-2xl bg-[#FAF6EF] border border-[#E4D7C5] p-3.5 space-y-2.5"
            >
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={evDate}
                  onChange={(e) => setEvDate(e.target.value)}
                  placeholder="Date proposée"
                  className="min-h-[40px] px-3 rounded-xl bg-white border border-[#DFD4C3] text-xs"
                />
                <input
                  type="text"
                  value={evTime}
                  onChange={(e) => setEvTime(e.target.value)}
                  placeholder="Heure proposée"
                  className="min-h-[40px] px-3 rounded-xl bg-white border border-[#DFD4C3] text-xs"
                />
              </div>
              <input
                type="text"
                value={evLocation}
                onChange={(e) => setEvLocation(e.target.value)}
                placeholder="Lieu proposé"
                className="w-full min-h-[40px] px-3 rounded-xl bg-white border border-[#DFD4C3] text-xs"
              />
              <textarea
                rows={2}
                required
                value={evReason}
                onChange={(e) => setEvReason(e.target.value)}
                placeholder="Expliquez votre proposition à la mariée..."
                className="w-full p-2.5 rounded-xl bg-white border border-[#DFD4C3] text-xs"
              />
              <button
                type="submit"
                disabled={submittingEvSug || !evReason.trim()}
                className="w-full min-h-[40px] rounded-full bg-[#334A34] text-white text-xs font-semibold cursor-pointer disabled:opacity-55"
              >
                {submittingEvSug ? "Envoi..." : "Envoyer la proposition"}
              </button>
            </form>
          )}
        </div>

        {evSuggestions.length > 0 && (
          <section className="rounded-[22px] bg-[#FFFDF9]/96 border border-[#EADAD3] p-4 space-y-2.5 shadow-xs">
            <h3 className="text-xs font-bold text-[#222D23]">
              Propositions d&apos;ajustement ({evSuggestions.length})
            </h3>
            <div className="space-y-2">
              {evSuggestions.map((s) => (
                <div
                  key={s.id}
                  className="rounded-2xl bg-[#FAF6EF] border border-[#EDE2D2] p-3 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#222D23]">
                      {s.authorName}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        s.status === "accepted"
                          ? "bg-[#EEF3EC] text-[#334A34]"
                          : s.status === "rejected"
                            ? "bg-[#FDF1F2] text-[#9B3B46]"
                            : "bg-[#FBF4E4] text-[#8F6F30]"
                      }`}
                    >
                      {s.status === "accepted"
                        ? "Acceptée"
                        : s.status === "rejected"
                          ? "Refusée"
                          : "En attente"}
                    </span>
                  </div>
                  <p className="text-xs text-[#4E5A4E]">{s.reason}</p>
                  {s.brideReply && (
                    <p className="text-[11px] text-[#334A34] font-medium">
                      Réponse : {s.brideReply}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        <CollabCommentsThread
          targetType="event"
          targetId={ev.id}
          canComment={perms.commentPlanning}
        />
      </MemberSurface>
    );
  }

  /* =========================================================================
     Planning partagé (Liste)
     ========================================================================= */
  if (subView === "shared-planning") {
    return (
      <MemberSurface>
        <MemberPageHeader
          title="Planning partagé"
          onBack={() => setSubView("hub")}
        />
        {!perms.viewPlanning ? (
          <div className="rounded-[22px] bg-[#FFFDF9] border border-[#EADAD3] p-6 text-center text-xs text-[#6A7468]">
            La mariée ne vous a pas encore donné accès au planning partagé.
          </div>
        ) : snapshot.planning.length === 0 ? (
          <div className="rounded-[22px] bg-[#FFFDF9] border border-[#EADAD3] p-6 text-center text-xs text-[#6A7468]">
            Aucun événement partagé pour le moment.
          </div>
        ) : (
          <div className="space-y-2.5">
            {snapshot.planning.map((ev) => {
              const cmtCount = snapshot.comments.filter(
                (c) => c.targetType === "event" && c.targetId === ev.id
              ).length;
              return (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => {
                    setSelectedEventId(ev.id);
                    setEvSuggestOpen(false);
                    setSubView("event-detail");
                  }}
                  className="w-full rounded-[20px] bg-[#FFFDF9] hover:bg-[#FAF4EE] border border-[#EADAD3] p-3.5 flex items-center justify-between gap-3 text-start shadow-xs cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <span className="w-10 h-10 rounded-xl bg-[#EEF3EC] text-[#334A34] flex items-center justify-center shrink-0">
                      <CalendarDays className="w-5 h-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-bold text-[#222D23] truncate">
                        {ev.title}
                      </div>
                      <div className="text-[11px] text-[#6A7468] flex flex-wrap items-center gap-2 mt-0.5">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3 text-[#7A9175]" />
                          {ev.date} · {ev.time}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-[#7A9175]" />
                          {ev.location}
                        </span>
                        {cmtCount > 0 && (
                          <span className="inline-flex items-center gap-1 text-[#334A34] font-semibold">
                            <MessageCircle className="w-3 h-3" />
                            {cmtCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#7A9175] shrink-0" />
                </button>
              );
            })}
          </div>
        )}
      </MemberSurface>
    );
  }

  /* =========================================================================
     Détail d'une mission / tâche + Sous-tâches + Statut + Commentaires
     ========================================================================= */
  if (subView === "task-detail") {
    const task = snapshot.tasks.find((t) => t.id === selectedTaskId) || null;
    if (!task) {
      return (
        <MemberSurface>
          <MemberPageHeader
            title="Détail de la mission"
            onBack={() => setSubView("shared-tasks")}
          />
          <div className="rounded-[22px] bg-[#FFFDF9] border border-[#EADAD3] p-6 text-center text-xs text-[#6A7468]">
            Mission introuvable ou non partagée avec vous.
          </div>
        </MemberSurface>
      );
    }

    const isAssignedToMe = Boolean(user && task.assigneeUserId === user.id);
    const canModifyTask =
      perms.editTasks || (perms.updateAssignedTasks && isAssignedToMe);
    const taskStatus: TaskStatus =
      task.status || (task.completed ? "done" : "todo");
    const subtasks = task.subtasks || [];
    const progress =
      typeof task.progress === "number"
        ? task.progress
        : subtasks.length > 0
          ? Math.round(
              (subtasks.filter((s) => s.done).length / subtasks.length) * 100
            )
          : task.completed
            ? 100
            : 0;

    const statusOptions: Array<{ id: TaskStatus; label: string }> = [
      { id: "todo", label: "À faire" },
      { id: "in_progress", label: "En cours" },
      { id: "waiting", label: "En attente" },
      { id: "done", label: "Terminée" },
    ];

    return (
      <MemberSurface>
        <MemberPageHeader
          title="Détail de la mission"
          onBack={() => setSubView("shared-tasks")}
        />

        <div className="rounded-[24px] bg-[#FFFDF9]/96 border border-[#EADAD3] p-4 space-y-3.5 shadow-xs">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-[11px] font-semibold text-[#7A9175]">
                {task.category} · Échéance {task.dueDate}
              </div>
              <h2 className="font-display text-[22px] font-bold text-[#222D23] leading-snug mt-0.5">
                {task.title}
              </h2>
            </div>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold shrink-0 ${
                task.priority === "high"
                  ? "bg-[#FDF1F2] text-[#9B3B46]"
                  : task.priority === "low"
                    ? "bg-[#EEF3EC] text-[#334A34]"
                    : "bg-[#FBF4E4] text-[#8F6F30]"
              }`}
            >
              {task.priority === "high"
                ? "Haute"
                : task.priority === "low"
                  ? "Basse"
                  : "Normale"}
            </span>
          </div>

          {task.description && (
            <p className="text-xs text-[#4E5A4E] bg-[#FAF6EF] rounded-2xl p-3 border border-[#EDE2D2] leading-relaxed">
              {task.description}
            </p>
          )}

          {task.assigneeName && (
            <div className="rounded-2xl bg-[#EEF3EC]/80 border border-[#CFDDC8] px-3.5 py-2.5 flex items-center justify-between gap-2">
              <div className="text-xs text-[#2F4430]">
                Assignée à{" "}
                <strong>
                  {isAssignedToMe ? "vous" : task.assigneeName}
                </strong>
                {task.assignmentAccepted && " · Acceptée"}
              </div>
              {isAssignedToMe && !task.assignmentAccepted && canModifyTask && (
                <button
                  type="button"
                  onClick={() =>
                    void updateTask(task.id, {
                      assignmentAccepted: true,
                      status: taskStatus === "todo" ? "in_progress" : taskStatus,
                    })
                  }
                  className="min-h-[34px] px-3 rounded-full bg-[#334A34] text-white text-[11px] font-semibold cursor-pointer shrink-0"
                >
                  Accepter ma mission
                </button>
              )}
            </div>
          )}

          {/* Progression */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] font-semibold text-[#5A6559]">
              <span>Avancement</span>
              <span className="tabular-nums">{progress}%</span>
            </div>
            <div className="h-2 rounded-full bg-[#EFE7DB] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#334A34] transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Statut */}
          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-[#5A6559]">Statut</div>
            <div className="grid grid-cols-2 gap-1.5">
              {statusOptions.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  disabled={!canModifyTask}
                  onClick={() =>
                    void updateTask(task.id, {
                      status: st.id,
                      completed: st.id === "done",
                    })
                  }
                  className={`min-h-[38px] rounded-full text-xs font-semibold border transition-colors ${
                    taskStatus === st.id
                      ? "bg-[#334A34] border-[#334A34] text-white"
                      : "bg-[#FAF6EF] border-[#E7DCD0] text-[#4E5A4E]"
                  } ${canModifyTask ? "cursor-pointer" : "opacity-70 cursor-default"}`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          {/* Sous-tâches */}
          {subtasks.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-[#F0E6DC]">
              <div className="text-xs font-bold text-[#222D23]">
                Sous-tâches ({subtasks.filter((s) => s.done).length}/{subtasks.length})
              </div>
              <div className="space-y-1.5">
                {subtasks.map((sub) => (
                  <button
                    key={sub.id}
                    type="button"
                    disabled={!canModifyTask}
                    onClick={() => {
                      const nextSubs = subtasks.map((s) =>
                        s.id === sub.id ? { ...s, done: !s.done } : s
                      );
                      const doneCount = nextSubs.filter((s) => s.done).length;
                      const nextProgress = Math.round(
                        (doneCount / nextSubs.length) * 100
                      );
                      void updateTask(task.id, {
                        subtasks: nextSubs,
                        progress: nextProgress,
                        completed: doneCount === nextSubs.length,
                        status:
                          doneCount === nextSubs.length
                            ? "done"
                            : doneCount > 0
                              ? "in_progress"
                              : "todo",
                      });
                    }}
                    className={`w-full rounded-2xl bg-[#FAF6EF] border border-[#EDE2D2] px-3 py-2 flex items-center gap-2.5 text-start ${
                      canModifyTask ? "cursor-pointer" : "cursor-default"
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        sub.done
                          ? "bg-[#334A34] border-[#334A34] text-white"
                          : "border-[#9AA897] bg-white"
                      }`}
                    >
                      {sub.done && <Check className="w-3 h-3" />}
                    </span>
                    <span
                      className={`text-xs flex-1 ${
                        sub.done
                          ? "line-through text-[#8B9288]"
                          : "text-[#222D23]"
                      }`}
                    >
                      {sub.title}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <CollabCommentsThread
          targetType="task"
          targetId={task.id}
          canComment={perms.commentTasks}
        />
      </MemberSurface>
    );
  }

  /* =========================================================================
     Mes missions & Tâches partagées
     ========================================================================= */
  if (subView === "shared-tasks") {
    const canViewAnyTasks = perms.viewTasks || perms.viewAssignedTasks;
    const myTasks = snapshot.tasks.filter(
      (t) => user && t.assigneeUserId === user.id
    );
    const displayedTasks = taskFilter === "mine" ? myTasks : snapshot.tasks;

    return (
      <MemberSurface>
        <MemberPageHeader
          title="Missions & Tâches"
          onBack={() => setSubView("hub")}
        />
        {!canViewAnyTasks ? (
          <div className="rounded-[22px] bg-[#FFFDF9] border border-[#EADAD3] p-6 text-center text-xs text-[#6A7468]">
            La mariée ne vous a pas encore donné accès aux tâches partagées.
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTaskFilter("all")}
                className={`min-h-[38px] rounded-full text-xs font-semibold border cursor-pointer ${
                  taskFilter === "all"
                    ? "bg-[#334A34] border-[#334A34] text-white"
                    : "bg-[#FFFDF9] border-[#E7D8D0] text-[#4E5A4E]"
                }`}
              >
                Toutes ({snapshot.tasks.length})
              </button>
              <button
                type="button"
                onClick={() => setTaskFilter("mine")}
                className={`min-h-[38px] rounded-full text-xs font-semibold border cursor-pointer ${
                  taskFilter === "mine"
                    ? "bg-[#334A34] border-[#334A34] text-white"
                    : "bg-[#FFFDF9] border-[#E7D8D0] text-[#4E5A4E]"
                }`}
              >
                Mes missions ({myTasks.length})
              </button>
            </div>

            {displayedTasks.length === 0 ? (
              <div className="rounded-[22px] bg-[#FFFDF9] border border-[#EADAD3] p-6 text-center text-xs text-[#6A7468]">
                {taskFilter === "mine"
                  ? "Aucune mission ne vous est assignée pour le moment."
                  : "Aucune tâche partagée pour le moment."}
              </div>
            ) : (
              <div className="rounded-[22px] bg-[#FFFDF9] border border-[#EADAD3] divide-y divide-[#F0E6DC] overflow-hidden shadow-xs">
                {displayedTasks.map((task) => {
                  const isAssignedToMe = Boolean(
                    user && task.assigneeUserId === user.id
                  );
                  const canToggle =
                    perms.editTasks ||
                    (perms.updateAssignedTasks && isAssignedToMe);
                  const subtasksCount = task.subtasks?.length || 0;
                  const cmtCount = snapshot.comments.filter(
                    (c) => c.targetType === "task" && c.targetId === task.id
                  ).length;

                  return (
                    <div
                      key={task.id}
                      className="px-4 py-3 flex items-center gap-3"
                    >
                      <button
                        type="button"
                        disabled={!canToggle}
                        onClick={() => void toggleTask(task.id, !task.completed)}
                        aria-label="Basculer l'état de la tâche"
                        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          task.completed
                            ? "bg-[#334A34] border-[#334A34] text-white"
                            : "border-[#9AA897] bg-white"
                        } ${canToggle ? "cursor-pointer" : "opacity-60 cursor-default"}`}
                      >
                        {task.completed && <Check className="w-3.5 h-3.5" />}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedTaskId(task.id);
                          setSubView("task-detail");
                        }}
                        className="min-w-0 flex-1 text-start cursor-pointer"
                      >
                        <div
                          className={`text-sm font-medium truncate ${
                            task.completed
                              ? "line-through text-[#8B9288]"
                              : "text-[#222D23]"
                          }`}
                        >
                          {task.title}
                        </div>
                        <div className="text-[11px] text-[#7A9175] flex flex-wrap items-center gap-2">
                          <span>
                            {task.dueDate} · {task.category}
                          </span>
                          {isAssignedToMe && (
                            <span className="text-[#334A34] font-semibold">
                              · Ma mission
                            </span>
                          )}
                          {subtasksCount > 0 && (
                            <span className="tabular-nums">
                              · {task.subtasks!.filter((s) => s.done).length}/
                              {subtasksCount} étapes
                            </span>
                          )}
                          {cmtCount > 0 && (
                            <span className="inline-flex items-center gap-0.5 tabular-nums">
                              <MessageCircle className="w-3 h-3" />
                              {cmtCount}
                            </span>
                          )}
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedTaskId(task.id);
                          setSubView("task-detail");
                        }}
                        aria-label="Ouvrir la mission"
                        className="w-8 h-8 rounded-full flex items-center justify-center text-[#7A9175] cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </MemberSurface>
    );
  }

  /* =========================================================================
     ÉCRAN 9 – Espace de collaboration (Hub Membre)
     ========================================================================= */
  const canViewAnyTasks = perms.viewTasks || perms.viewAssignedTasks;
  const openPollsCount = snapshot.polls.filter((p) => !p.closed).length;

  return (
    <MemberSurface>
      <MemberPageHeader
        title="Espace de collaboration"
        rightSlot={
          <button
            type="button"
            onClick={() => setSubView("notifications")}
            aria-label="Notifications"
            className="relative w-11 h-11 rounded-full bg-white/80 border border-[var(--farhati-blush-border)] flex items-center justify-center text-[var(--farhati-forest)] shadow-xs cursor-pointer"
          >
            <Bell className="w-5 h-5" />
            {unreadNotifsCount > 0 && (
              <span className="absolute -top-0.5 -end-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#C95A66] text-white text-[10px] font-bold flex items-center justify-center">
                {unreadNotifsCount > 9 ? "9+" : unreadNotifsCount}
              </span>
            )}
          </button>
        }
      />

      {/* Bride Card */}
      <section className="farhati-blush-card p-4 space-y-3">
        <div className="flex items-center gap-3.5">
          <CollabAvatar variant="bride" isOwner size="lg" />
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-[21px] font-bold text-[var(--farhati-ink)] truncate">
              Espace de {snapshot.space.ownerName}
            </h2>
            <p className="text-[11.5px] text-[var(--farhati-ink-muted)] truncate">
              {snapshot.space.title}
            </p>
            <span className="mt-1 inline-flex items-center px-2.5 py-0.5 rounded-full bg-[var(--farhati-sage-soft)] text-[var(--farhati-forest)] text-[10.5px] font-semibold">
              Membre
            </span>
          </div>
        </div>

        <div className="rounded-2xl bg-[#FFF4F4] border border-[var(--farhati-blush-border)] px-3.5 py-2.5 text-center">
          <div className="text-xs font-bold text-[var(--farhati-ink)]">
            Bienvenue chez la mariée !
          </div>
          <p className="text-[11px] text-[var(--farhati-ink-muted)] mt-0.5">
            Participez aux préparatifs et partagez vos idées ♡
          </p>
        </div>

        {/* Read-only participating members strip (Respects viewTeamMembers permission) */}
        {perms.viewTeamMembers && activeMembers.length > 0 && (
          <div className="pt-1">
            <div className="text-[11px] font-semibold text-[var(--farhati-ink-muted)] mb-1.5">
              Participantes ({activeMembers.length})
            </div>
            <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
              {activeMembers.map((mem) => (
                <div
                  key={mem.id}
                  className="shrink-0 rounded-full bg-white/80 border border-[var(--farhati-blush-border)] ps-1.5 pe-2.5 py-1 flex items-center gap-1.5"
                >
                  <CollabAvatar
                    variant={mem.avatarVariant}
                    isOwner={mem.role === "owner"}
                    size="sm"
                  />
                  <span className="text-[11px] font-semibold text-[var(--farhati-ink)] whitespace-nowrap">
                    {mem.role === "owner" ? snapshot.space.ownerName : mem.name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 2x2 Primary Collaboration Actions */}
      <section className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setSubView("inspirations")}
          className="farhati-blush-card p-4 flex flex-col items-center justify-center gap-2 text-center cursor-pointer"
        >
          <span className="w-11 h-11 rounded-2xl bg-[var(--farhati-sage-soft)] text-[var(--farhati-forest)] flex items-center justify-center">
            <Sparkles className="w-5 h-5" />
          </span>
          <span className="text-xs font-bold text-[var(--farhati-ink)]">
            Inspirations communes
          </span>
          <span className="text-[10.5px] text-[var(--farhati-sage)]">
            {snapshot.ideas.length} publication{snapshot.ideas.length > 1 ? "s" : ""}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSubView("create-idea")}
          className="farhati-blush-card p-4 flex flex-col items-center justify-center gap-2 text-center cursor-pointer"
        >
          <span className="w-11 h-11 rounded-2xl bg-[#FBECEE] text-[#9E5963] flex items-center justify-center">
            <MessageCircle className="w-5 h-5" />
          </span>
          <span className="text-xs font-bold text-[var(--farhati-ink)]">
            Publier &amp; commenter
          </span>
          <span className="text-[10.5px] text-[var(--farhati-sage)]">
            Partager une idée
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSubView("propose")}
          className="farhati-blush-card p-4 flex flex-col items-center justify-center gap-2 text-center cursor-pointer"
        >
          <span className="w-11 h-11 rounded-2xl bg-[var(--farhati-champagne-soft)] text-[#9A7426] flex items-center justify-center">
            <Plus className="w-5 h-5" />
          </span>
          <span className="text-xs font-bold text-[var(--farhati-ink)]">
            Proposer un article
          </span>
          <span className="text-[10.5px] text-[var(--farhati-sage)]">
            Au trousseau de la mariée
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSubView("suggestions")}
          className="farhati-blush-card p-4 flex flex-col items-center justify-center gap-2 text-center cursor-pointer"
        >
          <span className="w-11 h-11 rounded-2xl bg-[var(--farhati-sage-soft)] text-[var(--farhati-forest)] flex items-center justify-center">
            <Lightbulb className="w-5 h-5" />
          </span>
          <span className="text-xs font-bold text-[var(--farhati-ink)]">
            Mes suggestions
          </span>
          <span className="text-[10.5px] text-[var(--farhati-sage)]">
            {snapshot.suggestions.length} envoyée{snapshot.suggestions.length > 1 ? "s" : ""}
          </span>
        </button>
      </section>

      {/* Optional authorized Planning / Tasks / Polls / Discussions / Favorites links */}
      <div className="farhati-blush-card divide-y divide-[#F1DCDC] overflow-hidden">
        <button
          type="button"
          onClick={() => {
            setMemberTarget({ tab: "plus", subView: "favorites" });
            navigate("plus");
          }}
          className="w-full px-4 py-3 flex items-center justify-between text-start hover:bg-[#FFF5F5] cursor-pointer"
        >
          <span className="inline-flex items-center gap-2.5 text-xs font-bold text-[var(--farhati-ink)]">
            <Heart className="w-4 h-4 text-[#C95A66]" />
            <span>Mes favoris</span>
          </span>
          <ChevronRight className="w-4 h-4 text-[var(--farhati-sage)]" />
        </button>

        {perms.votePolls && (
          <button
            type="button"
            onClick={() => setSubView("polls")}
            className="w-full px-4 py-3 flex items-center justify-between text-start hover:bg-[#FFF5F5] cursor-pointer"
          >
            <span className="inline-flex items-center gap-2.5 text-xs font-bold text-[var(--farhati-ink)]">
              <BarChart3 className="w-4 h-4 text-[#8F6F30]" />
              <span>Sondages &amp; votes ({openPollsCount})</span>
            </span>
            <ChevronRight className="w-4 h-4 text-[var(--farhati-sage)]" />
          </button>
        )}

        {perms.participateDiscussions && (
          <button
            type="button"
            onClick={() => setSubView("discussions")}
            className="w-full px-4 py-3 flex items-center justify-between text-start hover:bg-[#FFF5F5] cursor-pointer"
          >
            <span className="inline-flex items-center gap-2.5 text-xs font-bold text-[var(--farhati-ink)]">
              <MessageCircle className="w-4 h-4 text-[var(--farhati-forest)]" />
              <span>Discussions d&apos;équipe</span>
            </span>
            <ChevronRight className="w-4 h-4 text-[var(--farhati-sage)]" />
          </button>
        )}

        {perms.viewPlanning && (
          <button
            type="button"
            onClick={() => setSubView("shared-planning")}
            className="w-full px-4 py-3 flex items-center justify-between text-start hover:bg-[#FFF5F5] cursor-pointer"
          >
            <span className="inline-flex items-center gap-2.5 text-xs font-bold text-[var(--farhati-ink)]">
              <CalendarDays className="w-4 h-4 text-[var(--farhati-forest)]" />
              <span>Planning partagé ({snapshot.planning.length})</span>
            </span>
            <ChevronRight className="w-4 h-4 text-[var(--farhati-sage)]" />
          </button>
        )}

        {canViewAnyTasks && (
          <button
            type="button"
            onClick={() => setSubView("shared-tasks")}
            className="w-full px-4 py-3 flex items-center justify-between text-start hover:bg-[#FFF5F5] cursor-pointer"
          >
            <span className="inline-flex items-center gap-2.5 text-xs font-bold text-[var(--farhati-ink)]">
              <SquareCheckBig className="w-4 h-4 text-[var(--farhati-forest)]" />
              <span>Missions &amp; tâches ({snapshot.tasks.length})</span>
            </span>
            <ChevronRight className="w-4 h-4 text-[var(--farhati-sage)]" />
          </button>
        )}
      </div>

      {/* Recent Activity */}
      {snapshot.activities.length > 0 && (
        <section className="farhati-blush-card p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-[var(--farhati-ink)]">
              Activité récente
            </h3>
            <button
              type="button"
              onClick={() => setSubView("notifications")}
              className="text-[11px] font-semibold text-[var(--farhati-forest)] hover:underline cursor-pointer"
            >
              Notifications
            </button>
          </div>
          <div className="divide-y divide-[#F1DCDC]">
            {snapshot.activities.slice(0, 3).map((act) => (
              <div key={act.id} className="py-2 flex items-center gap-2.5">
                <CollabAvatar variant={act.actorAvatar} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold text-[var(--farhati-ink)] truncate">
                    {act.headline}
                  </div>
                  <div className="text-[11px] text-[var(--farhati-ink-muted)] truncate">
                    {act.detail}
                  </div>
                </div>
                <span className="text-[10px] text-[var(--farhati-sage)] shrink-0">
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
