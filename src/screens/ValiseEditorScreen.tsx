import React, { useRef, useState } from "react";
import {
  Camera,
  Check,
  Clock,
  FileText,
  Hash,
  Minus,
  Plus,
  RefreshCw,
  Save,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { FloralDecor } from "../components/FloralDecor";
import {
  BagCategoryPhoto,
  CategoryPhotoCardsGrid,
  ContainerThumbnail,
  ValisesSubHeader,
} from "../components/ValisesArtwork";
import type { RouteScreenProps } from "../routes";
import {
  type BagContainerType,
  type BagItemCategory,
  useFarhatiStore,
} from "../store/farhatiStore";
import { resizeBagImageFile as resizeGuestImageFile } from "../utils/valisesHelpers";
import {
  BAG_STATUS_OPTIONS,
  getBagCategoryMeta,
  normalizeBagStatus,
  type TwoBagStatus,
} from "../utils/valisesHelpers";

interface DraftArticle {
  tempId: string;
  name: string;
  quantity: number;
  category: BagItemCategory;
}

export function ValiseEditorScreen({ navigate, goBack }: RouteScreenProps) {
  const {
    data,
    activeBagId,
    setActiveBagId,
    getNextBagCodeNumber,
    addBagContainer,
    updateBagContainer,
    addBagArticle,
  } = useFarhatiStore();

  const editingContainer = activeBagId
    ? data.valises.find((v) => v.id === activeBagId) || null
    : null;
  const isEditing = Boolean(editingContainer);

  const [type, setType] = useState<BagContainerType>(
    () => editingContainer?.type || "valise"
  );
  const [codeNumber, setCodeNumber] = useState<string>(
    () => editingContainer?.codeNumber || getNextBagCodeNumber("valise")
  );
  const [name, setName] = useState<string>(() => editingContainer?.name || "");
  const [status, setStatus] = useState<TwoBagStatus>(() =>
    normalizeBagStatus(editingContainer?.status || "en_preparation")
  );
  const [description, setDescription] = useState<string>(
    () => editingContainer?.notes || ""
  );
  const [photo, setPhoto] = useState<string>(
    () => editingContainer?.photo || ""
  );

  // Quick initial articles builder when creating a new container
  const [draftArticles, setDraftArticles] = useState<DraftArticle[]>([]);
  const [newArtName, setNewArtName] = useState("");
  const [newArtQty, setNewArtQty] = useState(1);
  const [newArtCategory, setNewArtCategory] =
    useState<BagItemCategory>("robe");

  const [errorMsg, setErrorMsg] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleTypeSelect = (nextType: BagContainerType) => {
    setType(nextType);
    if (!isEditing) {
      setCodeNumber(getNextBagCodeNumber(nextType));
    }
  };

  const handleRefreshCode = () => {
    setCodeNumber(getNextBagCodeNumber(type));
  };

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const resized = await resizeGuestImageFile(file);
      setPhoto(resized);
    } catch {
      setErrorMsg("Impossible de charger cette photo.");
    }
  };

  const handleAddDraftArticle = () => {
    const clean = newArtName.trim();
    if (!clean) return;
    setDraftArticles((prev) => [
      ...prev,
      {
        tempId: `draft-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: clean,
        quantity: Math.max(1, newArtQty),
        category: newArtCategory,
      },
    ]);
    setNewArtName("");
    setNewArtQty(1);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (editingContainer) {
      const res = updateBagContainer(editingContainer.id, {
        type,
        codeNumber,
        name,
        status,
        notes: description,
        photo: photo || undefined,
      });
      if (!res.ok) {
        setErrorMsg(res.error);
        return;
      }
      setActiveBagId(editingContainer.id);
      navigate("valise-details");
      return;
    }

    const res = addBagContainer({
      type,
      codeNumber,
      name,
      status,
      notes: description,
      photo: photo || undefined,
    });
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }

    const allInitialArticles = [...draftArticles];
    if (newArtName.trim()) {
      allInitialArticles.push({
        tempId: "inline",
        name: newArtName.trim(),
        quantity: Math.max(1, newArtQty),
        category: newArtCategory,
      });
    }
    for (const art of allInitialArticles) {
      addBagArticle(res.container.id, {
        name: art.name,
        quantity: art.quantity,
        category: art.category,
      });
    }

    setActiveBagId(res.container.id);
    navigate("valise-details");
  };

  const selectedCategoryMeta = getBagCategoryMeta(newArtCategory);

  return (
    <main className="min-h-[100dvh] w-full farhati-silk-bg flex items-center justify-center sm:py-4 sm:px-4">
      <section
        aria-label={
          isEditing
            ? "Modifier le contenant"
            : "Ajouter une valise ou un carton"
        }
        className="relative w-full h-[100dvh] sm:h-[min(93dvh,844px)] sm:w-auto sm:aspect-[390/844] sm:max-w-[94vw] overflow-hidden sm:rounded-[34px] sm:shadow-[0_28px_72px_-20px_rgba(110,72,78,0.20)] sm:border sm:border-[var(--farhati-card-border)] farhati-blush-bg flex flex-col"
      >
        <FloralDecor variant="default" />

        <ValisesSubHeader
          title={
            isEditing
              ? type === "carton"
                ? "Modifier le carton"
                : "Modifier la valise"
              : "Ajouter un contenant"
          }
          onBack={goBack}
        />

        <form
          onSubmit={handleSubmit}
          className="relative z-10 flex-1 overflow-y-auto px-4 pt-1 pb-6 flex flex-col gap-3"
        >
          {/* 2 Type Selector Cards: Valise | Carton (using exact reference photos) */}
          <div className="grid grid-cols-2 gap-3">
            {(
              [
                { id: "valise", label: "Valise" },
                { id: "carton", label: "Carton" },
              ] as const
            ).map((opt) => {
              const selected = type === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleTypeSelect(opt.id)}
                  className={`relative farhati-blush-card px-3 py-2.5 flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    selected
                      ? "ring-2 ring-[var(--farhati-forest)] bg-white"
                      : "opacity-90 hover:opacity-100"
                  }`}
                >
                  {selected && (
                    <span className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-[var(--farhati-forest)] text-white flex items-center justify-center shadow-sm">
                      <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                    </span>
                  )}

                  <div className="w-[74px] h-[88px] rounded-xl overflow-hidden border border-[#EED9DC] bg-[#FFF4F5]">
                    <ContainerThumbnail
                      type={opt.id}
                      alt={opt.label}
                      className="w-full h-full"
                    />
                  </div>

                  <span className="text-[13.5px] font-semibold text-[var(--farhati-ink)]">
                    {opt.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Numéro automatique */}
          <div className="farhati-blush-card px-3.5 py-2.5 flex items-center gap-3 focus-within:border-[var(--farhati-forest)] transition-colors">
            <Hash
              className="w-[18px] h-[18px] text-[var(--farhati-forest)] shrink-0"
              strokeWidth={1.9}
            />
            <div className="flex-1 min-w-0">
              <label
                htmlFor="bag-code"
                className="block text-[12px] font-semibold text-[var(--farhati-ink)] leading-tight"
              >
                Numéro automatique
              </label>
              <input
                id="bag-code"
                type="text"
                value={codeNumber}
                onChange={(e) => setCodeNumber(e.target.value)}
                className="w-full bg-transparent text-[13.5px] font-semibold text-[var(--farhati-ink)] focus:outline-none mt-0.5"
              />
            </div>
            <button
              type="button"
              onClick={handleRefreshCode}
              aria-label="Générer le numéro suivant"
              title="Générer le numéro suivant"
              className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--farhati-forest)] hover:bg-[var(--farhati-blush-soft)] cursor-pointer shrink-0"
            >
              <RefreshCw className="w-4 h-4" strokeWidth={2} />
            </button>
          </div>

          {/* Photo */}
          <div className="farhati-blush-card px-3.5 py-2.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              {photo ? (
                <img
                  src={photo}
                  alt="Aperçu du contenant"
                  className="w-11 h-11 rounded-xl object-cover border border-[var(--farhati-card-border)] shrink-0"
                />
              ) : (
                <span className="w-11 h-11 rounded-xl bg-[var(--farhati-sage-soft)]/70 text-[var(--farhati-forest)] flex items-center justify-center shrink-0">
                  <Camera className="w-5 h-5" />
                </span>
              )}
              <span className="text-[13px] font-medium text-[var(--farhati-ink)] truncate">
                {photo ? "Photo ajoutée" : "Photo du contenant (optionnel)"}
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[34px] px-3.5 rounded-full bg-[#FBF0ED] hover:bg-[#F5E4E0] border border-[var(--farhati-card-border)] text-[12px] font-semibold text-[var(--farhati-ink)] cursor-pointer"
              >
                {photo ? "Changer" : "Choisir"}
              </button>
              {photo && (
                <button
                  type="button"
                  onClick={() => setPhoto("")}
                  aria-label="Retirer la photo"
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--farhati-error)] hover:bg-[var(--farhati-error)]/10 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              className="hidden"
            />
          </div>

          {/* Nom * */}
          <div className="farhati-blush-card px-3.5 py-2.5 flex items-center gap-3 focus-within:border-[var(--farhati-forest)] transition-colors">
            <Tag
              className="w-[18px] h-[18px] text-[var(--farhati-forest)] shrink-0"
              strokeWidth={1.9}
            />
            <div className="flex-1 min-w-0">
              <label
                htmlFor="bag-name"
                className="block text-[12px] font-semibold text-[var(--farhati-ink)] leading-tight"
              >
                Nom <span className="text-[var(--farhati-error)]">*</span>
              </label>
              <input
                id="bag-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errorMsg) setErrorMsg("");
                }}
                placeholder="Ex : Trousseau de la mariée, Tenues..."
                className="w-full bg-transparent text-[13.5px] text-[var(--farhati-ink)] placeholder:text-[var(--farhati-ink-muted)]/75 focus:outline-none mt-0.5"
              />
            </div>
          </div>

          {/* Description */}
          <div className="farhati-blush-card px-3.5 py-2.5 flex items-start gap-3 focus-within:border-[var(--farhati-forest)] transition-colors">
            <FileText
              className="w-[18px] h-[18px] text-[var(--farhati-forest)] shrink-0 mt-0.5"
              strokeWidth={1.9}
            />
            <div className="flex-1 min-w-0">
              <label
                htmlFor="bag-desc"
                className="block text-[12px] font-semibold text-[var(--farhati-ink)] leading-tight"
              >
                Description (optionnel)
              </label>
              <textarea
                id="bag-desc"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ajouter une description..."
                className="w-full bg-transparent text-[13.5px] text-[var(--farhati-ink)] placeholder:text-[var(--farhati-ink-muted)]/75 focus:outline-none mt-0.5 resize-none"
              />
            </div>
          </div>

          {/* Statut: ONLY 2 statuses (En préparation | Prêt(e)) */}
          <div>
            <span className="block text-[13px] font-semibold text-[var(--farhati-ink)] mb-1.5 px-0.5">
              Statut
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              {BAG_STATUS_OPTIONS.map((opt) => {
                const selected = status === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setStatus(opt.id)}
                    className={`min-h-[40px] px-3 rounded-full text-[13px] font-medium transition-all cursor-pointer border flex items-center justify-center gap-1.5 ${
                      selected
                        ? "bg-[var(--farhati-forest)] text-[var(--farhati-on-primary)] border-[var(--farhati-forest)] shadow-xs"
                        : "bg-[#FFF9F9]/90 text-[var(--farhati-ink)] border-[var(--farhati-card-border)] hover:bg-white"
                    }`}
                  >
                    {opt.id === "prete" ? (
                      <Check className="w-4 h-4" strokeWidth={2.5} />
                    ) : (
                      <Clock className="w-4 h-4" strokeWidth={2} />
                    )}
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Initial Multi-Category Articles Builder when creating a new container */}
          {!isEditing && (
            <div className="farhati-blush-card p-3 flex flex-col gap-2.5">
              <span className="text-[13px] font-semibold text-[var(--farhati-ink)]">
                Articles &amp; quantités (optionnel)
              </span>

              {draftArticles.length > 0 && (
                <div className="flex flex-col gap-1.5">
                  {draftArticles.map((item) => (
                    <div
                      key={item.tempId}
                      className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-[#FBF0ED] border border-[var(--farhati-card-border)] text-[12.5px] text-[var(--farhati-ink)]"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <BagCategoryPhoto
                          category={item.category}
                          className="w-7 h-7 rounded-lg"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-semibold">{item.name}</p>
                          <p className="text-[10.5px] text-[var(--farhati-ink-muted)] truncate">
                            {getBagCategoryMeta(item.category).label}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-bold tabular-nums">
                          ×{item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setDraftArticles((prev) =>
                              prev.filter((d) => d.tempId !== item.tempId)
                            )
                          }
                          aria-label={`Retirer ${item.name}`}
                          className="text-[var(--farhati-error)] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div>
                <span className="block text-[11.5px] font-semibold text-[var(--farhati-ink-muted)] mb-1">
                  1. Choisir une catégorie
                </span>
                <CategoryPhotoCardsGrid
                  variant="strip"
                  selectedCategory={newArtCategory}
                  onSelect={(cat) => setNewArtCategory(cat)}
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={newArtName}
                  onChange={(e) => setNewArtName(e.target.value)}
                  placeholder={selectedCategoryMeta.placeholder}
                  className="flex-1 h-10 px-3 rounded-xl bg-white border border-[var(--farhati-card-border)] text-[13px] text-[var(--farhati-ink)] focus:outline-none focus:border-[var(--farhati-forest)]"
                />
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => setNewArtQty((q) => Math.max(1, q - 1))}
                    aria-label="Diminuer quantité"
                    className="w-7 h-7 rounded-full bg-[var(--farhati-sage-soft)]/80 text-[var(--farhati-forest)] flex items-center justify-center cursor-pointer"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <input
                    type="number"
                    min={1}
                    max={999}
                    value={newArtQty}
                    onChange={(e) => {
                      const val = Number.parseInt(e.target.value, 10);
                      setNewArtQty(Number.isFinite(val) && val > 0 ? val : 1);
                    }}
                    aria-label="Quantité de l'article"
                    className="w-8 text-center text-[13px] font-bold text-[var(--farhati-ink)] bg-transparent focus:outline-none tabular-nums"
                  />
                  <button
                    type="button"
                    onClick={() => setNewArtQty((q) => q + 1)}
                    aria-label="Augmenter quantité"
                    className="w-7 h-7 rounded-full bg-[var(--farhati-sage-soft)]/80 text-[var(--farhati-forest)] flex items-center justify-center cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={handleAddDraftArticle}
                disabled={!newArtName.trim()}
                className="h-9 px-3 rounded-xl bg-[#FBF0ED] hover:bg-[#F5E4E0] border border-[var(--farhati-card-border)] text-[12px] font-semibold text-[var(--farhati-ink)] disabled:opacity-45 cursor-pointer self-end"
              >
                + Ajouter cet article
              </button>
            </div>
          )}

          {errorMsg && (
            <p className="text-[12.5px] font-medium text-[var(--farhati-error)] px-1">
              {errorMsg}
            </p>
          )}

          {/* Action Buttons: Enregistrer & Annuler */}
          <div className="flex flex-col gap-2.5 pt-2">
            <button
              type="submit"
              className="farhati-btn-primary h-[48px] w-full text-[15px] font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Save className="w-4 h-4" strokeWidth={2} />
              <span>Enregistrer</span>
            </button>

            <button
              type="button"
              onClick={goBack}
              className="farhati-btn-secondary h-[46px] w-full text-[14.5px] font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <X className="w-4 h-4" strokeWidth={2} />
              <span>Annuler</span>
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
