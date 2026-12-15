import React, { useEffect, useState } from "react";
import { Check, ChevronLeft, Minus, Plus, Trash2, X } from "lucide-react";
import cartonRefPinkFloral from "../assets/images/carton_ref_pink_floral.jpg";
import valiseRefPinkBow from "../assets/images/valise_ref_pink_bow.jpg";
import { HeartDividerFlourish } from "./NotesArtwork";
import type {
  BagContainerType,
  BagItemCategory,
  StoreBagArticle,
  StoreBagContainer,
} from "../store/farhatiStore";
import {
  BAG_ITEM_CATEGORY_OPTIONS,
  getBagCategoryMeta,
  normalizeBagItemCategory,
} from "../utils/valisesHelpers";

/* Shared FARHATI Crown & Wordmark identical to Gestion des invités */
export function FarhatiCrownWordmark() {
  return (
    <div className="flex flex-col items-center select-none pointer-events-none -mt-0.5">
      <svg
        viewBox="0 0 110 48"
        className="w-12 h-6 drop-shadow-[0_1px_1px_rgba(180,136,56,0.18)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient
            id="valisesCrownGold"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop offset="0%" stopColor="#E6C984" />
            <stop offset="50%" stopColor="#C49A45" />
            <stop offset="100%" stopColor="#9A7228" />
          </linearGradient>
        </defs>
        <path
          d="M25 39 L20 19 L36 28 L45 13 L55 22 L65 13 L74 28 L90 19 L85 39 Z"
          fill="#FDF4DF"
          fillOpacity="0.45"
          stroke="url(#valisesCrownGold)"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <circle cx="20" cy="17" r="2.2" fill="url(#valisesCrownGold)" />
        <circle cx="45" cy="11" r="2" fill="url(#valisesCrownGold)" />
        <circle cx="55" cy="7" r="2.6" fill="url(#valisesCrownGold)" />
        <circle cx="65" cy="11" r="2" fill="url(#valisesCrownGold)" />
        <circle cx="90" cy="17" r="2.2" fill="url(#valisesCrownGold)" />
      </svg>
      <span className="font-display text-[17px] leading-none font-medium tracking-[0.2em] text-[var(--farhati-forest)]">
        FARHATI
      </span>
    </div>
  );
}

/* Header for Details & Editor matching Gestion des invités & InviteEditorScreen */
export function ValisesSubHeader({
  title,
  onBack,
  backLabel = "Retour",
  rightSlot,
}: {
  title: string;
  onBack: () => void;
  backLabel?: string;
  rightSlot?: React.ReactNode;
}) {
  return (
    <header className="relative z-10 px-4 pt-3 pb-1 flex flex-col gap-1 shrink-0">
      <div className="flex items-center justify-between pt-0.5">
        <button
          type="button"
          onClick={onBack}
          aria-label={backLabel}
          className="w-10 h-10 -ml-1 rounded-full flex items-center justify-center text-[var(--farhati-ink)] hover:bg-white/60 transition-colors cursor-pointer shrink-0"
        >
          <ChevronLeft className="w-6 h-6" strokeWidth={1.9} />
        </button>

        <FarhatiCrownWordmark />

        <div className="w-10 flex items-center justify-end shrink-0">
          {rightSlot}
        </div>
      </div>

      <div className="flex flex-col items-center -mt-0.5">
        <h1 className="font-display text-[23px] font-bold text-[var(--farhati-ink)] tracking-tight leading-none text-center truncate max-w-[290px]">
          {title}
        </h1>
        <HeartDividerFlourish className="mt-1.5" />
      </div>
    </header>
  );
}

/* Container thumbnail: shows uploaded photo or the exact FARHATI reference pink suitcase / floral carton photo */
export function ContainerThumbnail({
  type,
  photo,
  alt,
  className = "w-full h-full",
}: {
  type: BagContainerType;
  photo?: string;
  alt: string;
  className?: string;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [photo]);

  const fallbackSrc =
    type === "valise" ? valiseRefPinkBow : cartonRefPinkFloral;
  const src = photo && !imgFailed ? photo : fallbackSrc;

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => {
        if (photo && !imgFailed) {
          setImgFailed(true);
        }
      }}
      className={`object-cover object-center select-none ${className}`}
    />
  );
}

/* Crisp suitcase icon for header, filter pills, and card titles */
export function ValiseMiniIcon({
  className = "w-5 h-5",
  tone = "brown",
}: {
  className?: string;
  tone?: "brown" | "forest" | "white";
}) {
  const fill =
    tone === "white"
      ? "#FFFFFF"
      : tone === "forest"
        ? "#485E42"
        : "#8D5F3D";
  const accent = tone === "white" ? "#334A34" : "#FFF9F9";

  return (
    <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} aria-hidden="true">
      <path
        d="M9 6.5V5C9 4.2 9.7 3.5 10.5 3.5H13.5C14.3 3.5 15 4.2 15 5V6.5"
        fill="none"
        stroke={fill}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <rect x="4" y="6.5" width="16" height="13.5" rx="3" fill={fill} />
      <line
        x1="9"
        y1="8.5"
        x2="9"
        y2="18"
        stroke={accent}
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <line
        x1="15"
        y1="8.5"
        x2="15"
        y2="18"
        stroke={accent}
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function CartonMiniIcon({
  className = "w-5 h-5",
  tone = "brown",
}: {
  className?: string;
  tone?: "brown" | "white";
}) {
  const topFill = tone === "white" ? "#FFFFFF" : "#B88A64";
  const leftFill = tone === "white" ? "#DCE4D8" : "#966A46";
  const rightFill = tone === "white" ? "#C5D2BF" : "#785133";

  return (
    <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} aria-hidden="true">
      <polygon points="12,3 21,7.5 12,12 3,7.5" fill={topFill} />
      <polygon points="3,7.5 12,12 12,21 3,16.5" fill={leftFill} />
      <polygon points="21,7.5 12,12 12,21 21,16.5" fill={rightFill} />
      <polygon
        points="8.5,4.8 15.5,8.3 13.5,9.3 6.5,5.8"
        fill={tone === "white" ? "#334A34" : "#FCEEEF"}
        opacity="0.88"
      />
    </svg>
  );
}

/* Realistic rounded photo thumbnail representing each category */
export function BagCategoryPhoto({
  category,
  className = "w-6 h-6",
}: {
  category: BagItemCategory;
  className?: string;
}) {
  const meta = getBagCategoryMeta(category);
  return (
    <img
      src={meta.image}
      alt={meta.label}
      className={`shrink-0 rounded-lg object-cover border border-[#EED9DC] bg-[#FFF4F5] ${className}`}
    />
  );
}

/* Visual category photo cards grid for choosing among the 10 realistic-photo categories */
export function CategoryPhotoCardsGrid({
  selectedCategory,
  onSelect,
  variant = "grid",
}: {
  selectedCategory?: BagItemCategory | null;
  onSelect: (category: BagItemCategory) => void;
  variant?: "grid" | "strip";
}) {
  if (variant === "strip") {
    return (
      <div className="flex items-stretch gap-2 overflow-x-auto pb-1 -mx-0.5 px-0.5">
        {BAG_ITEM_CATEGORY_OPTIONS.map((cat) => {
          const selected = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelect(cat.id)}
              className={`group shrink-0 w-[92px] rounded-2xl overflow-hidden border text-left transition-all cursor-pointer flex flex-col bg-[#FFF9F9] ${
                selected
                  ? "border-[var(--farhati-forest)] ring-2 ring-[var(--farhati-forest)]/30 shadow-sm"
                  : "border-[var(--farhati-card-border)] hover:border-[var(--farhati-forest)]/60"
              }`}
            >
              <div className="relative w-full h-[64px] overflow-hidden bg-[#FFF4F5]">
                <img
                  src={cat.image}
                  alt={cat.label}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                {selected && (
                  <span className="absolute top-1 right-1 w-5 h-5 rounded-full bg-[var(--farhati-forest)] text-white flex items-center justify-center shadow-xs">
                    <Check className="w-3 h-3" strokeWidth={3} />
                  </span>
                )}
              </div>
              <div className="px-1.5 py-1.5 flex-1 flex items-center justify-center">
                <span className="text-[11px] font-semibold text-[var(--farhati-ink)] leading-tight text-center line-clamp-2">
                  {cat.label}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-2">
      {BAG_ITEM_CATEGORY_OPTIONS.map((cat) => {
        const selected = selectedCategory === cat.id;
        return (
          <button
            key={cat.id}
            type="button"
            onClick={() => onSelect(cat.id)}
            className={`relative rounded-2xl overflow-hidden border text-left transition-all cursor-pointer flex items-center gap-2 p-1.5 ${
              selected
                ? "bg-[var(--farhati-sage-soft)]/70 border-[var(--farhati-forest)] ring-1 ring-[var(--farhati-forest)]"
                : "bg-[#FFF9F9] border-[var(--farhati-card-border)] hover:bg-white"
            }`}
          >
            <img
              src={cat.image}
              alt={cat.label}
              className="w-11 h-11 rounded-xl object-cover border border-[#EED9DC] shrink-0"
            />
            <span className="text-[12px] font-semibold text-[var(--farhati-ink)] leading-tight line-clamp-2 pr-3">
              {cat.label}
            </span>
            {selected && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-[var(--farhati-forest)] text-white flex items-center justify-center">
                <Check className="w-2.5 h-2.5" strokeWidth={3} />
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/* Shared 4-Step Modal: 1. Category photo card -> 2. Exact name -> 3. Quantity -> 4. Target Suitcase/Carton */
export function ArticleEditorModal({
  isOpen,
  onClose,
  containers,
  initialContainerId,
  initialCategory = "robe",
  editingArticle = null,
  onSave,
  onDelete,
}: {
  isOpen: boolean;
  onClose: () => void;
  containers: StoreBagContainer[];
  initialContainerId?: string;
  initialCategory?: BagItemCategory;
  editingArticle?: StoreBagArticle | null;
  onSave: (payload: {
    containerId: string;
    name: string;
    quantity: number;
    category: BagItemCategory;
  }) => { ok: true } | { ok: false; error: string };
  onDelete?: () => void;
}) {
  const [category, setCategory] = useState<BagItemCategory>(
    normalizeBagItemCategory(initialCategory)
  );
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [containerId, setContainerId] = useState(
    initialContainerId || containers[0]?.id || ""
  );
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    if (editingArticle) {
      setCategory(normalizeBagItemCategory(editingArticle.category));
      setName(editingArticle.name);
      setQuantity(Math.max(1, editingArticle.quantity || 1));
    } else {
      setCategory(normalizeBagItemCategory(initialCategory));
      setName("");
      setQuantity(1);
    }
    setContainerId(initialContainerId || containers[0]?.id || "");
    setError("");
  }, [isOpen, editingArticle, initialCategory, initialContainerId, containers]);

  if (!isOpen) return null;

  const selectedCategoryMeta = getBagCategoryMeta(category);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Veuillez saisir le nom exact de l'article.");
      return;
    }
    if (!containerId) {
      setError("Veuillez choisir une valise ou un carton.");
      return;
    }
    const res = onSave({
      containerId,
      name: name.trim(),
      quantity: Math.max(1, Math.floor(quantity || 1)),
      category,
    });
    if (!res.ok) {
      setError(res.error);
      return;
    }
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={editingArticle ? "Modifier l'article" : "Ajouter un article"}
      className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-[#2B352C]/40 backdrop-blur-[2px] sm:p-4"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[390px] max-h-[88dvh] rounded-t-3xl sm:rounded-3xl bg-[#FFFDFB] border border-[var(--farhati-card-border)] px-5 pt-4 pb-5 shadow-xl flex flex-col gap-3 overflow-hidden"
      >
        <div className="w-10 h-1 rounded-full bg-[var(--farhati-card-border)] mx-auto shrink-0" />
        <div className="flex items-center justify-between shrink-0">
          <h3 className="font-display text-[21px] font-bold text-[var(--farhati-ink)]">
            {editingArticle ? "Modifier l'article" : "Ajouter un article"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--farhati-ink-muted)] hover:bg-[var(--farhati-blush-soft)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto pr-0.5 flex flex-col gap-3.5">
          {/* 1. Choisir une catégorie */}
          <div>
            <span className="block text-[12.5px] font-semibold text-[var(--farhati-ink)] mb-1.5">
              1. Catégorie
            </span>
            <CategoryPhotoCardsGrid
              selectedCategory={category}
              onSelect={(cat) => {
                setCategory(cat);
                if (error) setError("");
              }}
            />
          </div>

          {/* 2. Saisir le nom exact de l'article */}
          <div>
            <label
              htmlFor="modal-article-name"
              className="block text-[12.5px] font-semibold text-[var(--farhati-ink)] mb-1"
            >
              2. Nom exact de l&apos;article *
            </label>
            <input
              id="modal-article-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError("");
              }}
              placeholder={selectedCategoryMeta.placeholder}
              className="w-full h-11 px-3.5 rounded-2xl bg-[var(--farhati-blush-soft)]/50 border border-[var(--farhati-card-border)] text-[14px] text-[var(--farhati-ink)] focus:outline-none focus:border-[var(--farhati-forest)]"
            />
          </div>

          {/* 3. Indiquer la quantité */}
          <div className="flex items-center justify-between gap-3">
            <span className="text-[12.5px] font-semibold text-[var(--farhati-ink)]">
              3. Quantité
            </span>
            <div className="inline-flex items-center gap-2 px-2 py-1 rounded-full bg-[#FFF9F9] border border-[var(--farhati-card-border)]">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Diminuer la quantité"
                className="w-8 h-8 rounded-full bg-[var(--farhati-sage-soft)]/80 text-[var(--farhati-forest)] flex items-center justify-center cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <input
                type="number"
                min={1}
                max={999}
                value={quantity}
                onChange={(e) => {
                  const val = Number.parseInt(e.target.value, 10);
                  setQuantity(Number.isFinite(val) && val > 0 ? val : 1);
                }}
                aria-label="Quantité"
                className="w-11 text-center font-bold text-[15px] text-[var(--farhati-ink)] bg-transparent focus:outline-none tabular-nums"
              />
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="Augmenter la quantité"
                className="w-8 h-8 rounded-full bg-[var(--farhati-sage-soft)]/80 text-[var(--farhati-forest)] flex items-center justify-center cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 4. Choisir la valise ou le carton */}
          <div>
            <span className="block text-[12.5px] font-semibold text-[var(--farhati-ink)] mb-1.5">
              4. Valise ou carton de destination
            </span>
            {containers.length > 0 ? (
              <div className="grid grid-cols-1 gap-1.5">
                {containers.map((c) => {
                  const selected = containerId === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        setContainerId(c.id);
                        if (error) setError("");
                      }}
                      className={`px-2.5 py-2 rounded-2xl border flex items-center gap-2.5 text-left transition-all cursor-pointer ${
                        selected
                          ? "bg-[var(--farhati-sage-soft)]/70 border-[var(--farhati-forest)] ring-1 ring-[var(--farhati-forest)]"
                          : "bg-[#FFF9F9] border-[var(--farhati-card-border)] hover:bg-white"
                      }`}
                    >
                      <div className="w-10 h-11 rounded-xl overflow-hidden border border-[#EED9DC] bg-[#FFF4F5] shrink-0">
                        <ContainerThumbnail
                          type={c.type}
                          photo={c.photo}
                          alt={c.codeNumber}
                          className="w-full h-full"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-bold text-[var(--farhati-ink)] truncate">
                          {c.codeNumber}
                        </p>
                        {c.name &&
                          c.name.trim().toLowerCase() !==
                            c.codeNumber.trim().toLowerCase() && (
                            <p className="text-[11.5px] text-[var(--farhati-ink-muted)] truncate">
                              {c.name}
                            </p>
                          )}
                      </div>
                      {selected && (
                        <span className="w-5 h-5 rounded-full bg-[var(--farhati-forest)] text-white flex items-center justify-center shrink-0">
                          <Check className="w-3 h-3" strokeWidth={3} />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="text-[12.5px] text-[var(--farhati-ink-muted)] italic">
                Aucune valise ni carton enregistré pour le moment.
              </p>
            )}
          </div>
        </div>

        {error && (
          <p className="text-[12px] text-[var(--farhati-error)] font-medium shrink-0">
            {error}
          </p>
        )}

        <div className="flex items-center gap-2 pt-1 shrink-0">
          {editingArticle && onDelete && (
            <button
              type="button"
              onClick={onDelete}
              className="min-h-[42px] px-4 rounded-full bg-[var(--farhati-error)]/10 text-[var(--farhati-error)] text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Supprimer</span>
            </button>
          )}
          <button
            type="submit"
            disabled={containers.length === 0}
            className="farhati-btn-primary flex-1 min-h-[42px] text-[14px] font-medium disabled:opacity-50 cursor-pointer"
          >
            Enregistrer
          </button>
        </div>
      </form>
    </div>
  );
}
