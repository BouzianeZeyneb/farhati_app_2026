import React, { useRef, useState } from "react";
import {
  Camera,
  Check,
  Clock,
  FileText,
  Minus,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { FloralDecor } from "../components/FloralDecor";
import {
  ArticleEditorModal,
  BagCategoryPhoto,
  CartonMiniIcon,
  ContainerThumbnail,
  ValiseMiniIcon,
  ValisesSubHeader,
} from "../components/ValisesArtwork";
import type { RouteScreenProps } from "../routes";
import {
  type StoreBagArticle,
  useFarhatiStore,
} from "../store/farhatiStore";
import { resizeBagImageFile as resizeGuestImageFile } from "../utils/valisesHelpers";
import {
  BAG_STATUS_OPTIONS,
  getBagCategoryMeta,
  getBagTotalArticlesCount,
  normalizeBagStatus,
  type TwoBagStatus,
} from "../utils/valisesHelpers";

export function ValiseDetailsScreen({ navigate }: RouteScreenProps) {
  const {
    data,
    activeBagId,
    setActiveBagId,
    updateBagContainer,
    deleteBagContainer,
    addBagArticle,
    updateBagArticle,
    deleteBagArticle,
  } = useFarhatiStore();

  const container = activeBagId
    ? data.valises.find((v) => v.id === activeBagId) || null
    : null;

  const [confirmDeleteContainer, setConfirmDeleteContainer] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Add / Edit Article Modal
  const [isArticleModalOpen, setIsArticleModalOpen] = useState(false);
  const [editingArticle, setEditingArticle] = useState<StoreBagArticle | null>(
    null
  );

  if (!container) {
    return (
      <main className="min-h-[100dvh] w-full farhati-silk-bg flex items-center justify-center sm:py-4 sm:px-4">
        <section
          aria-label="Contenant introuvable"
          className="relative w-full h-[100dvh] sm:h-[min(93dvh,844px)] sm:w-auto sm:aspect-[390/844] sm:max-w-[94vw] overflow-hidden sm:rounded-[34px] sm:shadow-[0_28px_72px_-20px_rgba(110,72,78,0.20)] sm:border sm:border-[var(--farhati-card-border)] farhati-blush-bg flex flex-col"
        >
          <FloralDecor variant="default" />
          <ValisesSubHeader
            title="Détails"
            onBack={() => navigate("valises")}
            backLabel="Retour à mes valises & cartons"
          />
          <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center gap-3 px-6">
            <div className="w-24 h-28 rounded-2xl overflow-hidden border border-[var(--farhati-card-border)] bg-[#FFF4F5]">
              <ContainerThumbnail
                type="valise"
                alt="Valise"
                className="w-full h-full"
              />
            </div>
            <p className="font-display text-[22px] font-bold text-[var(--farhati-ink)]">
              Contenant introuvable
            </p>
            <p className="text-[13px] text-[var(--farhati-ink-muted)] max-w-[260px]">
              Ce contenant n&apos;est plus disponible ou n&apos;a pas été
              sélectionné.
            </p>
            <button
              type="button"
              onClick={() => navigate("valises")}
              className="farhati-btn-primary h-11 px-6 text-[14px] font-medium cursor-pointer"
            >
              Retour à mes valises &amp; cartons
            </button>
          </div>
        </section>
      </main>
    );
  }

  const totalArticles = getBagTotalArticlesCount(container);
  const currentStatus = normalizeBagStatus(container.status);

  const openAddArticle = () => {
    setEditingArticle(null);
    setIsArticleModalOpen(true);
  };

  const openEditArticle = (article: StoreBagArticle) => {
    setEditingArticle(article);
    setIsArticleModalOpen(true);
  };

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setPhotoError("");
    try {
      const resized = await resizeGuestImageFile(file);
      updateBagContainer(container.id, { photo: resized });
    } catch {
      setPhotoError("Impossible de charger cette photo.");
    }
  };

  const handleStatusChange = (nextStatus: TwoBagStatus) => {
    updateBagContainer(container.id, { status: nextStatus });
  };

  const handleConfirmDelete = () => {
    deleteBagContainer(container.id);
    setConfirmDeleteContainer(false);
    navigate("valises");
  };

  const handleOpenEditContainer = () => {
    setActiveBagId(container.id);
    navigate("valise-editeur");
  };

  return (
    <main className="min-h-[100dvh] w-full farhati-silk-bg flex items-center justify-center sm:py-4 sm:px-4">
      <section
        aria-label={`Détails ${container.codeNumber}`}
        className="relative w-full h-[100dvh] sm:h-[min(93dvh,844px)] sm:w-auto sm:aspect-[390/844] sm:max-w-[94vw] overflow-hidden sm:rounded-[34px] sm:shadow-[0_28px_72px_-20px_rgba(110,72,78,0.20)] sm:border sm:border-[var(--farhati-card-border)] farhati-blush-bg flex flex-col"
      >
        <FloralDecor variant="default" />

        <ValisesSubHeader
          title={
            container.type === "carton"
              ? "Détails du carton"
              : "Détails de la valise"
          }
          onBack={() => navigate("valises")}
          backLabel="Retour à mes valises & cartons"
          rightSlot={
            <button
              type="button"
              onClick={handleOpenEditContainer}
              aria-label="Modifier le contenant"
              className="w-10 h-10 rounded-full bg-[#FFF9F9]/90 border border-[var(--farhati-card-border)] flex items-center justify-center text-[var(--farhati-forest)] hover:bg-white transition-colors cursor-pointer shadow-xs"
            >
              <Pencil className="w-[17px] h-[17px]" strokeWidth={1.9} />
            </button>
          }
        />

        {/* Scrollable Body */}
        <div className="relative z-10 flex-1 overflow-y-auto px-4 pt-1 pb-4 flex flex-col gap-3">
          {/* Top Container Summary Card */}
          <div className="farhati-blush-card p-3.5 flex items-start gap-3.5">
            {/* Photo Thumbnail + Camera Edit Button */}
            <div className="relative w-[104px] h-[126px] rounded-[16px] bg-[#FFF4F5] border border-[#EED9DC] overflow-hidden shrink-0">
              <ContainerThumbnail
                type={container.type}
                photo={container.photo}
                alt={container.name || container.codeNumber}
                className="w-full h-full"
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label="Ajouter ou modifier la photo"
                title="Changer la photo"
                className="absolute bottom-1.5 right-1.5 w-8 h-8 rounded-full bg-[var(--farhati-forest)] text-white border-2 border-[#FFF9F9] flex items-center justify-center shadow-sm hover:scale-105 transition-transform cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" strokeWidth={2} />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="hidden"
              />
            </div>

            {/* Right Title, Name, 2-Status Pills */}
            <div className="flex-1 min-w-0 flex flex-col gap-1.5 pt-0.5">
              <div className="flex items-center gap-1.5">
                {container.type === "valise" ? (
                  <ValiseMiniIcon className="w-[19px] h-[19px]" tone="brown" />
                ) : (
                  <CartonMiniIcon className="w-[19px] h-[19px]" tone="brown" />
                )}
                <h2 className="font-display text-[22px] font-bold text-[var(--farhati-ink)] leading-tight truncate">
                  {container.codeNumber}
                </h2>
              </div>

              <p className="text-[13.5px] font-semibold text-[var(--farhati-ink-muted)] leading-snug break-words">
                {container.name}
              </p>

              {/* Strictly 2 Status Buttons: En préparation | Prêt(e) */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {BAG_STATUS_OPTIONS.map((opt) => {
                  const active = currentStatus === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleStatusChange(opt.id)}
                      className={`min-h-[34px] px-3 rounded-full text-[12px] font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer border ${
                        active
                          ? "bg-[var(--farhati-forest)] text-white border-[var(--farhati-forest)] shadow-xs"
                          : "bg-[#FFF9F9] text-[var(--farhati-ink)] border-[var(--farhati-card-border)] hover:bg-[var(--farhati-blush-soft)]"
                      }`}
                    >
                      {opt.id === "prete" ? (
                        <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                      ) : (
                        <Clock className="w-3.5 h-3.5" strokeWidth={2} />
                      )}
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {photoError && (
            <p className="text-[12px] text-[var(--farhati-error)] px-1">
              {photoError}
            </p>
          )}

          {/* Articles & Quantities Section */}
          <section
            aria-label="Contenu du contenant"
            className="flex flex-col gap-2"
          >
            <div className="flex items-center justify-between gap-2 px-0.5">
              <h3 className="font-display text-[20px] font-bold text-[var(--farhati-ink)]">
                Articles ({totalArticles})
              </h3>
              <button
                type="button"
                onClick={openAddArticle}
                className="farhati-btn-primary min-h-[38px] px-4 text-[12.5px] font-medium flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" strokeWidth={2.2} />
                <span>Ajouter un article</span>
              </button>
            </div>

            {container.articles.length > 0 ? (
              <div className="farhati-blush-card overflow-hidden divide-y divide-[var(--farhati-card-border)]/70">
                {container.articles.map((article) => {
                  const categoryMeta = getBagCategoryMeta(article.category);
                  return (
                    <div
                      key={article.id}
                      className="px-3.5 py-2.5 flex items-center justify-between gap-2.5 hover:bg-white/60 transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => openEditArticle(article)}
                        className="flex items-center gap-2.5 flex-1 min-w-0 text-left cursor-pointer min-h-[40px]"
                      >
                        <BagCategoryPhoto
                          category={article.category}
                          className="w-10 h-10 rounded-xl"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-[14px] font-semibold text-[var(--farhati-ink)] truncate">
                            {article.name}
                          </p>
                          <p className="text-[11px] text-[var(--farhati-ink-muted)] truncate">
                            {categoryMeta.label}
                          </p>
                        </div>
                      </button>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            if (article.quantity <= 1) return;
                            updateBagArticle(container.id, article.id, {
                              quantity: article.quantity - 1,
                            });
                          }}
                          disabled={article.quantity <= 1}
                          aria-label="Diminuer la quantité"
                          className="w-8 h-8 rounded-full bg-[var(--farhati-sage-soft)]/80 text-[var(--farhati-forest)] flex items-center justify-center disabled:opacity-40 hover:bg-[var(--farhati-sage-soft)] cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="min-w-[34px] text-center text-[13.5px] font-bold text-[var(--farhati-ink)] tabular-nums">
                          ×{article.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateBagArticle(container.id, article.id, {
                              quantity: article.quantity + 1,
                            })
                          }
                          aria-label="Augmenter la quantité"
                          className="w-8 h-8 rounded-full bg-[var(--farhati-sage-soft)]/80 text-[var(--farhati-forest)] flex items-center justify-center hover:bg-[var(--farhati-sage-soft)] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            deleteBagArticle(container.id, article.id)
                          }
                          aria-label={`Supprimer ${article.name}`}
                          className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--farhati-error)] hover:bg-[var(--farhati-error)]/10 cursor-pointer ml-0.5"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="farhati-blush-card px-4 py-5 text-center flex flex-col items-center gap-2.5">
                <p className="text-[13px] text-[var(--farhati-ink-muted)]">
                  Aucun article n&apos;est encore enregistré dans ce contenant.
                </p>
                <button
                  type="button"
                  onClick={openAddArticle}
                  className="farhati-btn-primary min-h-[40px] px-4 text-[12.5px] font-medium flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Ajouter le premier article</span>
                </button>
              </div>
            )}
          </section>

          {/* Description Card */}
          <div className="farhati-blush-card px-3.5 py-3 flex items-start gap-3">
            <span className="w-8 h-8 rounded-full bg-[var(--farhati-sage-soft)]/80 text-[var(--farhati-forest)] flex items-center justify-center shrink-0 mt-0.5">
              <FileText className="w-4 h-4" strokeWidth={1.9} />
            </span>
            <div className="min-w-0">
              <p className="text-[12.5px] font-semibold text-[var(--farhati-ink)]">
                Description
              </p>
              <p className="text-[13px] text-[var(--farhati-ink-muted)] break-words mt-0.5">
                {container.notes || "Aucune description ajoutée"}
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Twin Action Buttons: Modifier | Supprimer */}
        <footer className="relative z-10 px-4 pt-2 pb-4 grid grid-cols-2 gap-3 shrink-0">
          <button
            type="button"
            onClick={handleOpenEditContainer}
            className="farhati-btn-secondary min-h-[46px] text-[14px] font-medium flex items-center justify-center gap-2 cursor-pointer"
          >
            <Pencil
              className="w-4 h-4 text-[var(--farhati-forest)]"
              strokeWidth={2}
            />
            <span>Modifier</span>
          </button>

          <button
            type="button"
            onClick={() => setConfirmDeleteContainer(true)}
            className="min-h-[46px] rounded-full bg-[var(--farhati-error)]/10 hover:bg-[var(--farhati-error)]/16 border border-[var(--farhati-error)]/30 text-[14px] font-medium text-[var(--farhati-error)] flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" strokeWidth={2} />
            <span>Supprimer</span>
          </button>
        </footer>

        {/* 4-Step Add / Edit Article Modal */}
        <ArticleEditorModal
          isOpen={isArticleModalOpen}
          onClose={() => {
            setIsArticleModalOpen(false);
            setEditingArticle(null);
          }}
          containers={data.valises}
          initialContainerId={container.id}
          editingArticle={editingArticle}
          onSave={({ containerId: targetBagId, name, quantity, category }) => {
            if (editingArticle) {
              if (targetBagId === container.id) {
                updateBagArticle(container.id, editingArticle.id, {
                  name,
                  quantity,
                  category,
                });
                return { ok: true };
              }
              const addRes = addBagArticle(targetBagId, {
                name,
                quantity,
                category,
                checked: editingArticle.checked,
              });
              if (!addRes.ok) return addRes;
              deleteBagArticle(container.id, editingArticle.id);
              setActiveBagId(targetBagId);
              return { ok: true };
            }
            const res = addBagArticle(targetBagId, {
              name,
              quantity,
              category,
            });
            if (!res.ok) return res;
            if (targetBagId !== container.id) {
              setActiveBagId(targetBagId);
            }
            return { ok: true };
          }}
          onDelete={
            editingArticle
              ? () => {
                  deleteBagArticle(container.id, editingArticle.id);
                  setIsArticleModalOpen(false);
                  setEditingArticle(null);
                }
              : undefined
          }
        />

        {/* Delete Container Confirmation Dialog */}
        {confirmDeleteContainer && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Supprimer ce contenant ?"
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B352C]/40 backdrop-blur-[2px] p-5"
            onClick={() => setConfirmDeleteContainer(false)}
          >
            <div
              className="w-full max-w-[320px] rounded-3xl bg-[#FFFDFB] border border-[var(--farhati-card-border)] p-5 shadow-xl text-center"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="font-display text-[22px] font-bold text-[var(--farhati-ink)]">
                Supprimer ce contenant ?
              </h2>
              <p className="mt-1.5 text-[13.5px] font-medium text-[var(--farhati-ink-muted)] break-words">
                <strong className="text-[var(--farhati-ink)]">
                  {container.codeNumber}
                </strong>{" "}
                ({container.name}) et ses {totalArticles} article
                {totalArticles > 1 ? "s" : ""} seront supprimés définitivement.
              </p>
              <div className="mt-5 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setConfirmDeleteContainer(false)}
                  className="h-10 rounded-full border border-[var(--farhati-card-border)] bg-white text-[13.5px] font-medium text-[var(--farhati-ink)] hover:bg-[var(--farhati-blush-soft)] cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  className="h-10 rounded-full bg-[var(--farhati-error)] hover:opacity-90 text-[var(--farhati-on-primary)] text-[13.5px] font-medium cursor-pointer"
                >
                  Supprimer
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
