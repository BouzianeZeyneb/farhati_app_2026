import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Camera,
  Check,
  Heart,
  Lightbulb,
  Lock,
  MessageSquare,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  X,
} from "lucide-react";
import { CollabAvatar } from "../../components/CollaborationArtwork";
import { CollabCommentsThread } from "../../components/CollabCommentsThread";
import type { RouteScreenProps } from "../../routes";
import { useCollaboration } from "../../store/collaborationContext";
import type {
  CollabSharedTrousseauItem,
  TrousseauReactionType,
} from "../../types/collaboration";
import {
  CURATED_IDEA_PRESETS,
  formatRelativeFrench,
  getReactionMeta,
  getTrousseauItemImage,
  mapItemToMemberCategory,
  MEMBER_TROUSSEAU_CATEGORIES,
  MemberPageHeader,
  MemberSurface,
  readImageFileAsDataUrl,
  TROUSSEAU_REACTIONS,
} from "./memberHelpers";

type TrousseauSubView = "categories" | "list" | "detail" | "review";

export function MemberTrousseauModuleScreen({ navigate }: RouteScreenProps) {
  const {
    user,
    snapshot,
    toggleFavorite,
    addTrousseauReview,
    updateTrousseauItem,
    memberTarget,
    setMemberTarget,
    error,
    clearError,
  } = useCollaboration();

  const [subView, setSubView] = useState<TrousseauSubView>("categories");
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("robes");
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);

  // Écran 8 – Donner mon avis state
  const [reaction, setReaction] = useState<TrousseauReactionType>("adore");
  const [comment, setComment] = useState("");
  const [photoUrl, setPhotoUrl] = useState<string | undefined>(undefined);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!memberTarget || memberTarget.tab !== "trousseau") return;
    if (memberTarget.itemId) {
      setSelectedItemId(memberTarget.itemId);
      setActivePhotoIndex(0);
      setSubView(memberTarget.subView === "review" ? "review" : "detail");
    } else if (memberTarget.categoryId) {
      setSelectedCategoryId(memberTarget.categoryId);
      setSubView("list");
    }
    setMemberTarget(null);
  }, [memberTarget, setMemberTarget]);

  const visibleItems = useMemo(() => {
    if (!snapshot || !snapshot.space.myPermissions.viewTrousseau) return [];
    return snapshot.trousseau;
  }, [snapshot]);

  const selectedItem: CollabSharedTrousseauItem | null = useMemo(
    () => visibleItems.find((i) => i.id === selectedItemId) || null,
    [visibleItems, selectedItemId]
  );

  const favoriteItemIds = useMemo(
    () => new Set(user?.favorites?.itemIds || []),
    [user?.favorites?.itemIds]
  );

  if (!snapshot) {
    return (
      <MemberSurface>
        <MemberPageHeader title="Trousseau partagé" />
        <div className="rounded-[24px] bg-[#FFFDF9] border border-[#EADAD3] p-6 text-center space-y-3">
          <ShoppingBag className="w-8 h-8 text-[#7A9175] mx-auto" />
          <p className="text-sm font-semibold text-[#222D23]">
            Aucun espace actif
          </p>
          <p className="text-xs text-[#6A7468]">
            Rejoignez l&apos;espace d&apos;une mariée pour découvrir son trousseau partagé.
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
  const canViewTrousseau = perms.viewTrousseau;

  if (!canViewTrousseau) {
    return (
      <MemberSurface>
        <MemberPageHeader
          title="Trousseau partagé"
          onBack={() => navigate("accueil")}
        />
        <div className="farhati-blush-card p-6 text-center space-y-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#FCEEEF] text-[#9B3B46] flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="font-display text-[22px] font-bold text-[var(--farhati-ink)]">
            Accès non autorisé pour le moment
          </h2>
          <p className="text-xs text-[var(--farhati-ink-muted)] leading-relaxed">
            {snapshot.space.ownerName} n&apos;a pas encore partagé son trousseau avec vous. Vous pouvez tout de même lui proposer un article ou partager des inspirations.
          </p>
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            {perms.suggestTrousseau && (
              <button
                type="button"
                onClick={() => {
                  setMemberTarget({ tab: "collaboration", subView: "propose" });
                  navigate("collaboration");
                }}
                className="farhati-btn-primary min-h-[44px] text-xs font-semibold cursor-pointer"
              >
                Proposer un article
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate("collaboration")}
              className={`farhati-btn-secondary min-h-[44px] text-xs font-semibold cursor-pointer ${
                perms.suggestTrousseau ? "" : "col-span-2"
              }`}
            >
              Collaboration
            </button>
          </div>
        </div>
      </MemberSurface>
    );
  }

  const goSuggestArticle = (targetItemId?: string) => {
    setMemberTarget({
      tab: "collaboration",
      subView: "propose",
      itemId: targetItemId,
    });
    navigate("collaboration");
  };

  /* =========================================================================
     ÉCRAN 8 – Donner mon avis
     ========================================================================= */
  if (subView === "review" && selectedItem) {
    if (!perms.commentTrousseau || selectedItem.allowComments === false) {
      return (
        <MemberSurface>
          <MemberPageHeader
            title="Votre avis"
            onBack={() => setSubView("detail")}
          />
          <div className="rounded-[24px] bg-[#FFFDF9] border border-[#EADAD3] p-6 text-center space-y-3">
            <Lock className="w-8 h-8 text-[#9B3B46] mx-auto" />
            <p className="text-sm font-bold text-[#222D23]">
              Avis verrouillés sur cet article
            </p>
            <p className="text-xs text-[#5A6559]">
              La mariée n&apos;autorise pas les avis sur cet élément pour le moment.
            </p>
          </div>
        </MemberSurface>
      );
    }

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
      setUploadError(null);
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const dataUrl = await readImageFileAsDataUrl(file);
        setPhotoUrl(dataUrl);
      } catch (err) {
        setUploadError(
          err instanceof Error ? err.message : "Image non prise en charge."
        );
      }
      e.target.value = "";
    };

    const handlePublishReview = async (e: React.FormEvent) => {
      e.preventDefault();
      clearError();
      setSubmittingReview(true);
      const ok = await addTrousseauReview(selectedItem.id, {
        reaction,
        comment: comment.trim() || undefined,
        photoUrl,
      });
      setSubmittingReview(false);
      if (ok) {
        setComment("");
        setPhotoUrl(undefined);
        setSubView("detail");
      }
    };

    return (
      <MemberSurface>
        <MemberPageHeader
          title="Votre avis"
          onBack={() => setSubView("detail")}
        />

        {/* Selected Article Recap */}
        <div className="rounded-[20px] bg-[#FFFDF9]/96 border border-[#EADAD3] p-3 flex items-center gap-3 shadow-xs">
          <img
            src={getTrousseauItemImage(selectedItem)}
            alt={selectedItem.name}
            referrerPolicy="no-referrer"
            className="w-14 h-14 rounded-xl object-cover shrink-0 bg-[#F7EFE7]"
          />
          <div className="min-w-0">
            <div className="text-[11px] font-semibold text-[#7A9175]">
              {mapItemToMemberCategory(selectedItem).label}
            </div>
            <div className="font-display text-[19px] font-bold text-[#222D23] truncate">
              {selectedItem.name}
            </div>
          </div>
        </div>

        <form onSubmit={handlePublishReview} className="space-y-4">
          <div className="rounded-[22px] bg-[#FFFDF9]/96 border border-[#EADAD3] p-4 space-y-3 shadow-xs">
            <div className="text-sm font-bold text-[#222D23] text-center">
              Quel est votre avis ?
            </div>
            <div className="grid grid-cols-4 gap-2">
              {TROUSSEAU_REACTIONS.map((opt) => {
                const active = reaction === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setReaction(opt.id)}
                    aria-pressed={active}
                    className={`min-h-[68px] rounded-[16px] border p-1.5 flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                      active
                        ? "bg-[#EEF3EC] border-[#334A34] ring-2 ring-[#334A34]/25"
                        : "bg-[#FAF6EF] border-[#E7DCD0] hover:border-[#C9B7AA]"
                    }`}
                  >
                    <span className="text-lg leading-none" aria-hidden="true">
                      {opt.emoji}
                    </span>
                    <span className="text-[10.5px] font-semibold text-[#222D23] leading-tight text-center">
                      {opt.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <div>
              <label
                htmlFor="member-review-comment"
                className="block text-xs font-semibold text-[#5A6559] mb-1.5"
              >
                Commentaire (optionnel)
              </label>
              <textarea
                id="member-review-comment"
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Partagez votre ressenti avec la mariée..."
                className="w-full p-3 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-xs text-[#222D23] placeholder:text-[#7E7672] focus:outline-none focus:border-[#334A34]"
              />
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-[#5A6559]">
                Ajouter une photo (optionnel)
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
              />

              {photoUrl ? (
                <div className="relative rounded-2xl overflow-hidden border border-[#DFD4C3] bg-[#FAF6EF]">
                  <img
                    src={photoUrl}
                    alt="Aperçu joint à votre avis"
                    referrerPolicy="no-referrer"
                    className="w-full h-40 object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setPhotoUrl(undefined)}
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
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full min-h-[54px] rounded-2xl border border-dashed border-[#CBBBA9] bg-[#FAF6EF] hover:bg-[#F3ECE0] flex items-center justify-center gap-2 text-xs font-semibold text-[#334A34] cursor-pointer"
                  >
                    <Camera className="w-4 h-4" />
                    <span>Choisir une photo</span>
                  </button>

                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                    {CURATED_IDEA_PRESETS.slice(0, 4).map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setPhotoUrl(preset.image)}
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

              {uploadError && (
                <p className="text-[11px] text-[#9B3B46]">{uploadError}</p>
              )}
            </div>
          </div>

          {error && (
            <div className="rounded-2xl bg-[#FDF1F2] border border-[#E7B6BC] px-3.5 py-2 text-xs text-[#9B3B46]">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submittingReview}
            className="farhati-btn-primary w-full h-[50px] text-[15px] font-medium inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-65"
          >
            <Check className="w-4 h-4" />
            <span>
              {submittingReview ? "Publication..." : "Publier mon avis"}
            </span>
          </button>
        </form>
      </MemberSurface>
    );
  }

  /* =========================================================================
     ÉCRAN 7 – Détail d'un article (Read-Only + Avis)
     ========================================================================= */
  if (subView === "detail" && selectedItem) {
    const reviews = selectedItem.reviews || [];
    const galleryImages = Array.from(
      new Set([
        getTrousseauItemImage(selectedItem),
        ...(selectedItem.gallery || []),
        ...reviews.map((r) => r.photoUrl).filter((u): u is string => Boolean(u)),
      ])
    );
    const activeImage =
      galleryImages[activePhotoIndex] || galleryImages[0];
    const isFav = favoriteItemIds.has(selectedItem.id);

    return (
      <MemberSurface>
        <MemberPageHeader
          title="Détail de l'article"
          onBack={() => setSubView("list")}
          rightSlot={
            <button
              type="button"
              onClick={() => void toggleFavorite("item", selectedItem.id)}
              aria-label={isFav ? "Retirer des favoris" : "Ajouter aux favoris"}
              className={`w-11 h-11 rounded-full border flex items-center justify-center cursor-pointer ${
                isFav
                  ? "bg-[#FCEEEF] border-[#E7B6BC] text-[#C95A66]"
                  : "bg-[#FFFDF9] border-[#E7D8D0] text-[#5A6559]"
              }`}
            >
              <Heart className={`w-4 h-4 ${isFav ? "fill-current" : ""}`} />
            </button>
          }
        />

        {/* Photo Gallery */}
        <div className="space-y-2">
          <div className="relative aspect-[4/3] w-full rounded-[24px] overflow-hidden border border-[var(--farhati-blush-border)] bg-[var(--farhati-blush-card-soft)] shadow-xs">
            <img
              src={activeImage}
              alt={selectedItem.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <span className="absolute top-3 start-3 px-3 py-1 rounded-full bg-[#FFFDF9]/92 border border-[#E7D8D0] text-[10.5px] font-semibold text-[#334A34]">
              Partagé par {snapshot.space.ownerName}
            </span>
          </div>

          {galleryImages.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
              {galleryImages.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl.slice(0, 32)}-${idx}`}
                  type="button"
                  onClick={() => setActivePhotoIndex(idx)}
                  className={`w-14 h-14 rounded-xl overflow-hidden border-2 shrink-0 cursor-pointer ${
                    idx === activePhotoIndex
                      ? "border-[#334A34]"
                      : "border-transparent opacity-75"
                  }`}
                >
                  <img
                    src={imgUrl}
                    alt={`Aperçu ${idx + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Item Info Card (Respects Bride privacy redactions; NO edit/delete/buy) */}
        <div className="farhati-blush-card p-4 space-y-3">
          <div>
            <div className="text-[11px] font-semibold text-[#7A9175]">
              {mapItemToMemberCategory(selectedItem).label}
            </div>
            <h2 className="font-display text-[23px] font-bold text-[#222D23] leading-snug">
              {selectedItem.name}
            </h2>
            {(selectedItem.description || selectedItem.notes) && (
              <p className="text-xs text-[#4E5A4E] leading-relaxed mt-1">
                {selectedItem.description || selectedItem.notes}
              </p>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#F0E6DC] text-center">
            <div className="rounded-xl bg-[#FAF6EF] p-2">
              <div className="text-[10px] text-[#6A7468]">Quantité</div>
              <div className="text-xs font-bold text-[#222D23] mt-0.5">
                {selectedItem.quantity}
              </div>
            </div>

            <div className="rounded-xl bg-[#FAF6EF] p-2">
              <div className="text-[10px] text-[#6A7468]">Statut</div>
              <div className="text-xs font-bold text-[#334A34] mt-0.5">
                {selectedItem.statusHidden
                  ? "Confidentiel"
                  : selectedItem.purchased
                    ? "Acheté"
                    : "À acheter"}
              </div>
            </div>

            <div className="rounded-xl bg-[#FAF6EF] p-2">
              <div className="text-[10px] text-[#6A7468]">Budget</div>
              <div className="text-xs font-bold text-[#222D23] mt-0.5 truncate">
                {selectedItem.priceHidden
                  ? "Masqué"
                  : selectedItem.priceDA > 0
                    ? `${selectedItem.priceDA.toLocaleString("fr-DZ")} DA`
                    : "—"}
              </div>
            </div>
          </div>
        </div>

        {/* Avis des membres */}
        <section className="farhati-blush-card p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#334A34]" />
              <h3 className="text-sm font-bold text-[#222D23]">
                Avis des membres ({reviews.length})
              </h3>
            </div>
          </div>

          {reviews.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {TROUSSEAU_REACTIONS.map((r) => {
                const count = reviews.filter((rev) => rev.reaction === r.id).length;
                if (count === 0) return null;
                return (
                  <span
                    key={r.id}
                    className={`px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${r.chipBg} ${r.chipText}`}
                  >
                    {r.emoji} {r.label} · {count}
                  </span>
                );
              })}
            </div>
          )}

          {reviews.length === 0 ? (
            <p className="text-xs text-[#6A7468] py-1">
              Soyez la première proche à donner votre avis sur cet article ♡
            </p>
          ) : (
            <div className="space-y-2.5">
              {reviews.map((rev) => {
                const meta = getReactionMeta(rev.reaction);
                return (
                  <div
                    key={rev.id}
                    className="rounded-2xl bg-[#FAF6EF] border border-[#EDE2D2] p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <CollabAvatar variant={rev.authorAvatar} size="sm" />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[#222D23] truncate">
                            {rev.authorName}
                          </div>
                          <div className="text-[10px] text-[#7A9175]">
                            {formatRelativeFrench(rev.createdAt)}
                          </div>
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full border text-[10.5px] font-semibold shrink-0 ${meta.chipBg} ${meta.chipText}`}
                      >
                        {meta.emoji} {meta.label}
                      </span>
                    </div>

                    {rev.comment && (
                      <p className="text-xs text-[#354235] leading-relaxed">
                        {rev.comment}
                      </p>
                    )}

                    {rev.photoUrl && (
                      <img
                        src={rev.photoUrl}
                        alt={`Photo ajoutée par ${rev.authorName}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-36 rounded-xl object-cover border border-[#E7DCD0]"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Actions autorisées selon permissions et verrous de l'article */}
        {(() => {
          const canCommentItem =
            perms.commentTrousseau && selectedItem.allowComments !== false;
          const canSuggestItem =
            perms.suggestTrousseau && selectedItem.allowSuggestions !== false;
          const canEditItem =
            perms.editTrousseau && selectedItem.allowEditing === true;

          return (
            <>
              {canEditItem && !selectedItem.statusHidden && (
                <button
                  type="button"
                  onClick={() =>
                    void updateTrousseauItem(selectedItem.id, {
                      purchased: !selectedItem.purchased,
                    })
                  }
                  className="w-full min-h-[44px] rounded-full bg-[#EEF3EC] border border-[#CAD7C5] text-[#334A34] text-xs font-semibold cursor-pointer"
                >
                  {selectedItem.purchased
                    ? "Marquer comme à acheter"
                    : "Marquer comme acheté"}
                </button>
              )}

              {canCommentItem ? (
                <button
                  type="button"
                  onClick={() => setSubView("review")}
                  className="farhati-btn-primary w-full h-[50px] text-[15px] font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Donner mon avis</span>
                </button>
              ) : (
                <div className="rounded-2xl bg-[#FAF6EF] border border-[#E7DCD0] px-4 py-3 text-center text-xs text-[#6A7468] inline-flex items-center justify-center gap-2 w-full">
                  <Lock className="w-3.5 h-3.5 text-[#8A7E72]" />
                  <span>Commentaires désactivés pour cet article</span>
                </div>
              )}

              {canSuggestItem && (
                <button
                  type="button"
                  onClick={() => goSuggestArticle(selectedItem.id)}
                  className="w-full min-h-[44px] rounded-full bg-[#FFFDF9] border border-[#DFD4C3] text-[#222D23] text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Lightbulb className="w-4 h-4 text-[#C9A35A]" />
                  <span>Proposer une modification</span>
                </button>
              )}

              <CollabCommentsThread
                targetType="trousseau"
                targetId={selectedItem.id}
                canComment={canCommentItem}
                title="Discussions sur cet article"
                emptyText="Aucune discussion sur cet article pour le moment."
              />
            </>
          );
        })()}
      </MemberSurface>
    );
  }

  /* =========================================================================
     ÉCRAN 6 – Liste des articles d'une catégorie
     ========================================================================= */
  if (subView === "list") {
    const activeCategory =
      MEMBER_TROUSSEAU_CATEGORIES.find((c) => c.id === selectedCategoryId) ||
      MEMBER_TROUSSEAU_CATEGORIES[0];

    const categoryItems = visibleItems.filter(
      (item) => mapItemToMemberCategory(item).id === activeCategory.id
    );

    return (
      <MemberSurface>
        <MemberPageHeader
          title={activeCategory.label}
          onBack={() => setSubView("categories")}
          rightSlot={
            perms.suggestTrousseau ? (
              <button
                type="button"
                onClick={() => goSuggestArticle()}
                aria-label="Proposer un article"
                className="w-11 h-11 rounded-full bg-[#334A34] text-white flex items-center justify-center cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            ) : undefined
          }
        />

        <div className="flex items-center justify-between px-1 text-xs text-[#5A6559]">
          <span>
            {categoryItems.length} article{categoryItems.length > 1 ? "s" : ""} partagé{categoryItems.length > 1 ? "s" : ""}
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-[#EEF3EC] text-[#334A34] text-[10.5px] font-semibold">
            Lecture &amp; avis
          </span>
        </div>

        {categoryItems.length === 0 ? (
          <div className="farhati-blush-card p-6 text-center space-y-3">
            <ShoppingBag className="w-8 h-8 text-[var(--farhati-sage)] mx-auto" />
            <p className="text-xs text-[var(--farhati-ink-muted)]">
              Aucun article partagé dans « {activeCategory.label} » pour le moment.
            </p>
            {perms.suggestTrousseau && (
              <button
                type="button"
                onClick={() => goSuggestArticle()}
                className="farhati-btn-primary min-h-[42px] px-5 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Proposer un article à la mariée</span>
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {categoryItems.map((item) => {
              const reviewCount = item.reviews?.length || 0;
              const isFav = favoriteItemIds.has(item.id);
              return (
                <div
                  key={item.id}
                  className="farhati-blush-card p-3 flex items-center gap-3"
                >
                  <img
                    src={getTrousseauItemImage(item)}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    className="w-20 h-20 rounded-[16px] object-cover shrink-0 bg-[#F7EFE7]"
                  />

                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="text-sm font-bold text-[#222D23] truncate">
                        {item.name}
                      </h2>
                      <button
                        type="button"
                        onClick={() => void toggleFavorite("item", item.id)}
                        aria-label="Favori"
                        className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 cursor-pointer ${
                          isFav ? "text-[#C95A66]" : "text-[#9AA398]"
                        }`}
                      >
                        <Heart
                          className={`w-4 h-4 ${isFav ? "fill-current" : ""}`}
                        />
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-full bg-[#FAF6EF] border border-[#E7DCD0] text-[10px] font-medium text-[#5A6559]">
                        Partagé
                      </span>
                      {!item.statusHidden && (
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                            item.purchased
                              ? "bg-[#EEF3EC] text-[#334A34]"
                              : "bg-[#FBF4E4] text-[#8F6F30]"
                          }`}
                        >
                          {item.purchased ? "Acheté" : "À acheter"}
                        </span>
                      )}
                      {reviewCount > 0 && (
                        <span className="text-[10.5px] text-[#7A9175]">
                          · {reviewCount} avis
                        </span>
                      )}
                    </div>

                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedItemId(item.id);
                          setActivePhotoIndex(0);
                          setSubView("detail");
                        }}
                        className="farhati-btn-primary min-h-[34px] px-3.5 text-[11px] font-semibold cursor-pointer"
                      >
                        Voir détails
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </MemberSurface>
    );
  }

  /* =========================================================================
     ÉCRAN 5 – Mon accès au Trousseau de la mariée (8 Catégories)
     ========================================================================= */
  const trimmedSearch = searchQuery.trim().toLowerCase();
  const matchedSearchItems = trimmedSearch
    ? visibleItems.filter(
        (i) =>
          i.name.toLowerCase().includes(trimmedSearch) ||
          i.categoryLabel.toLowerCase().includes(trimmedSearch)
      )
    : [];

  return (
    <MemberSurface>
      <MemberPageHeader
        title="Trousseau de la mariée"
        rightSlot={
          perms.suggestTrousseau ? (
            <button
              type="button"
              onClick={() => goSuggestArticle()}
              aria-label="Proposer un article"
              className="w-11 h-11 rounded-full bg-[#334A34] text-white flex items-center justify-center cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          ) : undefined
        }
      />

      {/* Info Banner confirming Read-Only + Suggestion flow */}
      <div className="rounded-[18px] bg-[#EEF3EC]/90 border border-[#CFDDC8] px-3.5 py-2.5 flex items-center justify-between gap-2">
        <div className="text-[11.5px] text-[#2F4430]">
          Articles autorisés par <strong>{snapshot.space.ownerName}</strong> ({visibleItems.length})
        </div>
        {perms.suggestTrousseau && (
          <button
            type="button"
            onClick={() => goSuggestArticle()}
            className="text-[11px] font-bold text-[#334A34] underline shrink-0 cursor-pointer"
          >
            Proposer un article
          </button>
        )}
      </div>

      {/* Search bar */}
      <label className="flex items-center h-[44px] w-full rounded-full bg-white/85 border border-[var(--farhati-blush-border)] px-3.5 shadow-xs">
        <Search className="w-4 h-4 text-[var(--farhati-sage)] shrink-0" />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Rechercher un article du trousseau..."
          className="w-full bg-transparent px-2.5 text-xs text-[var(--farhati-ink)] placeholder:text-[var(--farhati-ink-muted)] focus:outline-none"
        />
      </label>

      {trimmedSearch ? (
        <div className="space-y-2.5">
          <div className="text-xs font-semibold text-[var(--farhati-ink-muted)]">
            Résultats ({matchedSearchItems.length})
          </div>
          {matchedSearchItems.length === 0 ? (
            <div className="farhati-blush-card p-5 text-center text-xs text-[var(--farhati-ink-muted)]">
              Aucun article partagé ne correspond à « {searchQuery} ».
            </div>
          ) : (
            matchedSearchItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelectedItemId(item.id);
                  setActivePhotoIndex(0);
                  setSubView("detail");
                }}
                className="w-full farhati-blush-card p-3 flex items-center gap-3 text-start cursor-pointer"
              >
                <img
                  src={getTrousseauItemImage(item)}
                  alt={item.name}
                  referrerPolicy="no-referrer"
                  className="w-14 h-14 rounded-xl object-cover shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-bold text-[var(--farhati-ink)] truncate">
                    {item.name}
                  </div>
                  <div className="text-[11px] text-[var(--farhati-ink-muted)] truncate">
                    {mapItemToMemberCategory(item).label}
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {MEMBER_TROUSSEAU_CATEGORIES.map((cat) => {
            const count = visibleItems.filter(
              (item) => mapItemToMemberCategory(item).id === cat.id
            ).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedCategoryId(cat.id);
                  setSubView("list");
                }}
                className="farhati-blush-card p-2.5 text-start transition-colors cursor-pointer flex flex-col"
              >
                <div className="relative aspect-[4/3] w-full rounded-[16px] overflow-hidden bg-[#FDF2F2]">
                  <img
                    src={cat.image}
                    alt={cat.label}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-2 end-2 px-2 py-0.5 rounded-full bg-white/90 text-[10px] font-bold text-[var(--farhati-forest)] shadow-xs">
                    {count}
                  </span>
                </div>
                <div className="mt-2 px-0.5">
                  <div className="text-[12.5px] font-bold text-[var(--farhati-ink)] leading-snug line-clamp-2">
                    {cat.label}
                  </div>
                  <div className="text-[10.5px] text-[var(--farhati-sage)] mt-0.5">
                    {count > 0
                      ? `${count} article${count > 1 ? "s" : ""} partagé${count > 1 ? "s" : ""}`
                      : "Consulter"}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </MemberSurface>
  );
}
