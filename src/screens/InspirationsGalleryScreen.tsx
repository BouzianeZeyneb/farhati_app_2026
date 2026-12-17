import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookmarkCheck,
  BookmarkPlus,
  Check,
  Heart,
  ImagePlus,
  MoreHorizontal,
  MessageSquareHeart,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import {
  INSPIRATION_CATEGORY_META,
  type InspirationCategoryId,
} from "../data/starterData";
import type { RouteScreenProps } from "../routes";
import { useFarhatiStore } from "../store/farhatiStore";
import { useCollaboration } from "../store/collaborationContext";
import type { InspirationItem, PhotoCategory } from "../types";
import { Modal } from "../components/Modal";
import { ProductPhoto } from "../components/ProductPhoto";
import { FloralCorner } from "../components/FarhatiArtwork";

const EDITORIAL_CATEGORIES = [
  { id: "all", fr: "Tout", ar: "الكل" }, { id: "robes", fr: "Robes de mariée", ar: "فساتين الزفاف" },
  { id: "caftans", fr: "Caftans", ar: "القفاطين" }, { id: "karakou", fr: "Karakou", ar: "الكراكو" },
  { id: "hijabs", fr: "Hijabs", ar: "الحجاب" }, { id: "decoration", fr: "Décoration", ar: "الديكور" },
  { id: "bouquets", fr: "Bouquets", ar: "الباقات" }, { id: "cakes", fr: "Wedding cakes", ar: "كعكات الزفاف" },
  { id: "henna", fr: "Henna", ar: "الحناء" }, { id: "makeup", fr: "Makeup", ar: "المكياج" },
  { id: "photography", fr: "Photographie", ar: "التصوير" },
] as const;
type EditorialCategory = (typeof EDITORIAL_CATEGORIES)[number]["id"];
type GalleryFilter = EditorialCategory | `custom:${string}`;
type InspirationEntry = InspirationItem;
const getInspirationTitle = (item: InspirationItem, lang: "fr" | "ar" | "en") =>
  item.titleTranslations?.[lang] || item.title;
const getInspirationDescription = (item: InspirationItem, lang: "fr" | "ar" | "en") =>
  item.descriptionTranslations?.[lang] || "";

function matchesEditorialCategory(item: InspirationItem, category: EditorialCategory) {
  if (category === "all") return true;
  const text = `${item.title} ${Object.values(item.titleTranslations || {}).join(" ")} ${item.paletteNote} ${item.personalNote || ""}`.toLowerCase();
  const rules: Record<Exclude<EditorialCategory, "all">, () => boolean> = {
    robes: () => item.category === "robes_pudiques" || /robe|dress/.test(text), caftans: () => /caftan|قفطان/.test(text),
    karakou: () => /karakou|كراكو/.test(text), hijabs: () => item.category === "hijabs_accessoires" || /hijab|voile/.test(text),
    decoration: () => ["deco_mariage", "deco_chambre", "organisation_maison"].includes(item.category),
    bouquets: () => item.category === "fleurs_bouquets" || /bouquet|fleur/.test(text), cakes: () => /cake|gâteau|gateau|tarte/.test(text),
    henna: () => /henna|henné|henne/.test(text), makeup: () => /maquillage|makeup|beauté|beaute/.test(text),
    photography: () => /photo|photographie|portrait/.test(text),
  };
  return rules[category]();
}

const MASONRY_ASPECTS = [
  "aspect-[4/4.6]",
  "aspect-[4/3.3]",
  "aspect-[4/3.8]",
  "aspect-[4/4.4]",
  "aspect-[4/3.5]",
];

function compressInspirationPhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("unsupported-image"));
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    const image = new window.Image();
    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const scale = Math.min(1, 1000 / image.width);
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      const context = canvas.getContext("2d");
      if (!context) {
        reject(new Error("canvas-unavailable"));
        return;
      }
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      try {
        resolve(canvas.toDataURL("image/jpeg", 0.7));
      } catch (error) {
        reject(error);
      }
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("image-load-failed"));
    };
    image.src = objectUrl;
  });
}

export function InspirationsGalleryScreen({ navigate }: RouteScreenProps) {
  const { user } = useCollaboration();
  const {
    data,
    toggleInspirationSaved,
    updateInspirationNote,
    addInspiration,
    updateInspiration,
    deleteInspiration,
    addCustomInspirationCategory,
    renameCustomInspirationCategory,
    deleteCustomInspirationCategory,
    addNote,
    addCustomListItem,
  } = useFarhatiStore();

  const lang = data.profil.language || "fr";
  const isAr = lang === "ar";
  const contentLang = lang === "ar" || lang === "en" ? lang : "fr";
  const BackIcon = isAr ? ArrowRight : ArrowLeft;
  const isOwnedInspiration = (item: InspirationItem) =>
    Boolean(user?.id && item.createdByUserId === user.id);

  const [query, setQuery] = useState("");
  const [catFilter, setCatFilter] = useState<GalleryFilter>(
    "all"
  );
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [poppingId, setPoppingId] = useState<string | null>(null);

  // Vue détail complète avec notes personnelles
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detailNoteDraft, setDetailNoteDraft] = useState("");
  const [detailNoteSaved, setDetailNoteSaved] = useState(false);
  const [copiedToNotesId, setCopiedToNotesId] = useState<string | null>(null);
  const [targetListId, setTargetListId] = useState("");
  const [listSaved, setListSaved] = useState(false);

  // Modale ajout d'inspiration
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] =
    useState<InspirationItem["category"]>("robes_pudiques");
  const [paletteNote, setPaletteNote] = useState("Ivoire · Vert sauge");
  const [photoKey, setPhotoKey] = useState<PhotoCategory>("robes");
  const [customPhotoDataUrl, setCustomPhotoDataUrl] = useState<
    string | undefined
  >(undefined);
  const [initialNote, setInitialNote] = useState("");
  const [customCategoryId, setCustomCategoryId] = useState("");
  const [editingInspirationId, setEditingInspirationId] = useState<string | null>(null);
  const [categoryDialog, setCategoryDialog] = useState<"create" | "rename" | null>(null);
  const [categoryDraft, setCategoryDraft] = useState("");
  const [categoryDialogId, setCategoryDialogId] = useState<string | null>(null);
  const [categoryMenuId, setCategoryMenuId] = useState<string | null>(null);
  const [deleteCategoryId, setDeleteCategoryId] = useState<string | null>(null);
  const [deleteCategoryMode, setDeleteCategoryMode] = useState<"move" | "delete">("move");
  const [deleteInspirationId, setDeleteInspirationId] = useState<string | null>(null);
  const [inspirationMenuId, setInspirationMenuId] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState("");

  const savedCount = useMemo(
    () => data.inspirations.filter((item) => item.saved).length,
    [data.inspirations]
  );

  const selectedItem = useMemo(
    () => data.inspirations.find((item) => item.id === selectedId) || null,
    [data.inspirations, selectedId]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.inspirations.filter((item) => {
      if (favoritesOnly && !item.saved) return false;
      if (catFilter.startsWith("custom:")) {
        if ((item as InspirationEntry).customCategoryId !== catFilter.slice(7)) return false;
      } else if (
        catFilter !== "all" &&
        ((item as InspirationEntry).customCategoryId || !matchesEditorialCategory(item, catFilter as EditorialCategory))
      ) return false;
      if (q) {
        const meta = INSPIRATION_CATEGORY_META.find(
          (m) => m.id === item.category
        );
        const hay = `${item.title} ${Object.values(item.titleTranslations || {}).join(" ")} ${Object.values(item.descriptionTranslations || {}).join(" ")} ${item.paletteNote} ${
          item.personalNote || ""
        } ${meta?.labelFr || ""} ${meta?.labelAr || ""} ${
          data.customInspirationCategories.find((customCategory) => customCategory.id === (item as InspirationEntry).customCategoryId)?.name || ""
        }`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [data.inspirations, data.customInspirationCategories, catFilter, favoritesOnly, query]);

  const saveToList = () => {
    if (!selectedItem || !targetListId) return;
    addCustomListItem(targetListId, selectedItem.title);
    setListSaved(true);
    window.setTimeout(() => setListSaved(false), 2200);
  };

  const handleToggleHeart = (
    id: string,
    e?: React.MouseEvent<HTMLButtonElement>
  ) => {
    e?.stopPropagation();
    setPoppingId(id);
    toggleInspirationSaved(id);
    window.setTimeout(() => {
      setPoppingId((prev) => (prev === id ? null : prev));
    }, 340);
  };

  const openDetail = (item: InspirationItem) => {
    setSelectedId(item.id);
    setDetailNoteDraft(item.personalNote || "");
    setDetailNoteSaved(false);
  };

  const handleSaveDetailNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;
    updateInspirationNote(selectedItem.id, detailNoteDraft.trim());
    setDetailNoteSaved(true);
    window.setTimeout(() => setDetailNoteSaved(false), 2200);
  };

  const handleCopyToNotes = (item: InspirationItem) => {
    const meta = INSPIRATION_CATEGORY_META.find((m) => m.id === item.category);
    const noteBody =
      selectedItem && selectedItem.id === item.id
        ? detailNoteDraft.trim() || item.personalNote
        : item.personalNote;

    addNote({
      title: getInspirationTitle(item, contentLang),
      content: `${getInspirationDescription(item, contentLang) || item.paletteNote}${noteBody ? `\n\n${noteBody}` : ""}`,
      category: (isAr ? meta?.labelAr : meta?.labelFr) || "Inspiration",
    });
    setCopiedToNotesId(item.id);
    window.setTimeout(() => setCopiedToNotesId(null), 2200);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError("");
    try {
      setCustomPhotoDataUrl(await compressInspirationPhoto(file));
    } catch {
      setUploadError(isAr ? "تعذّر تحميل الصورة. جرّبي صورة أخرى." : "Impossible de charger cette image. Essayez-en une autre.");
    }
    e.target.value = "";
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    if (!customPhotoDataUrl) {
      setUploadError(isAr ? "اختاري صورة قبل الحفظ." : "Choisissez une photo avant d’enregistrer.");
      return;
    }
    const selectedCustomCategory = data.customInspirationCategories.find(
      (item) => item.id === customCategoryId
    );
    const patch = {
      title: title.trim(),
      category,
      customCategoryId: selectedCustomCategory?.id,
      paletteNote: paletteNote.trim(),
      photoKey,
      customPhotoDataUrl,
      ...(initialNote.trim() ? { personalNote: initialNote.trim() } : {}),
    };
    const saved = editingInspirationId
      ? updateInspiration(editingInspirationId, patch)
      : addInspiration({ ...patch, saved: false }, user?.id);
    if (!saved) {
      setUploadError(isAr ? "المساحة ممتلئة، احذفي بعض الصور." : "Espace plein, supprimez quelques photos");
      return;
    }
    setTitle("");
    setInitialNote("");
    setCustomPhotoDataUrl(undefined);
    setCustomCategoryId(catFilter.startsWith("custom:") ? catFilter.slice(7) : "");
    setEditingInspirationId(null);
    setUploadError("");
    setAddModalOpen(false);
  };

  const openEditInspiration = (item: InspirationEntry) => {
    setEditingInspirationId(item.id);
    setTitle(item.title);
    setCategory(item.category);
    setCustomCategoryId(item.customCategoryId || "");
    setPaletteNote(item.paletteNote);
    setPhotoKey(item.photoKey || "decoration");
    setCustomPhotoDataUrl(item.customPhotoDataUrl);
    setInitialNote(item.personalNote || "");
    setUploadError("");
    setAddModalOpen(true);
  };

  const openNewInspiration = () => {
    setEditingInspirationId(null);
    setTitle("");
    setCategory("robes_pudiques");
    setCustomCategoryId(catFilter.startsWith("custom:") ? catFilter.slice(7) : "");
    setPaletteNote("");
    setCustomPhotoDataUrl(undefined);
    setInitialNote("");
    setUploadError("");
    setAddModalOpen(true);
  };

  const saveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const name = categoryDraft.trim();
    if (!name) return;
    const normalizedName = name.toLocaleLowerCase();
    const builtInNames = [
      ...EDITORIAL_CATEGORIES.flatMap((item) => [item.fr, item.ar]),
      ...INSPIRATION_CATEGORY_META.flatMap((item) => [item.labelFr, item.labelAr]),
    ];
    const duplicate =
      builtInNames.some((builtInName) => builtInName.toLocaleLowerCase() === normalizedName) ||
      data.customInspirationCategories.some(
        (item) => item.id !== categoryDialogId && item.name.trim().toLocaleLowerCase() === normalizedName
      );
    if (duplicate) {
      setUploadError(isAr ? "هذا الاسم مستخدم بالفعل." : "Cette catégorie existe déjà.");
      return;
    }
    const result = categoryDialog === "rename" && categoryDialogId
      ? renameCustomInspirationCategory(categoryDialogId, name)
      : addCustomInspirationCategory(name);
    if (!result) {
      setUploadError(isAr ? "المساحة ممتلئة، احذفي بعض الصور." : "Espace plein, supprimez quelques photos");
      return;
    }
    if (categoryDialog === "create" && typeof result === "string") {
      setCustomCategoryId(result);
      setCatFilter(`custom:${result}`);
    }
    setCategoryDialog(null);
    setCategoryDraft("");
    setCategoryDialogId(null);
    setUploadError("");
  };

  const handleDeleteCustom = (id: string) => {
    if (!user?.id || !deleteInspiration(id, user.id)) return;
    if (selectedId === id) {
      setSelectedId(null);
    }
  };

  /* ============================================================================
     VUE DÉTAIL DE L'INSPIRATION (avec notes personnelles & actions réelles)
     ============================================================================ */
  if (selectedItem) {
    const catMeta = INSPIRATION_CATEGORY_META.find(
      (m) => m.id === selectedItem.category
    );
    const isCustom = isOwnedInspiration(selectedItem);
    const isCopied = copiedToNotesId === selectedItem.id;

    return (
      <div className="farhati-animate-up space-y-4 pb-3">
        {/* Barre de retour vers la galerie */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setSelectedId(null)}
            className="min-h-[38px] px-3.5 rounded-full bg-[var(--farhati-ivory-light)] border border-[var(--farhati-ivory-border)] text-xs font-semibold text-[var(--farhati-forest)] inline-flex items-center gap-1.5 farhati-pressable cursor-pointer"
          >
            <BackIcon className="w-3.5 h-3.5" />
            <span>{isAr ? "العودة إلى المعرض" : "Retour aux inspirations"}</span>
          </button>

          <div className="ms-auto flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={(e) => handleToggleHeart(selectedItem.id, e)}
            aria-label={isAr ? "مفضلة" : "Ajouter aux favoris"}
            className={`min-h-[38px] px-3.5 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              selectedItem.saved
                ? "bg-[var(--farhati-blush-soft)] border-[var(--farhati-blush-deep)] text-[var(--farhati-blush-ink)]"
                : "bg-[var(--farhati-ivory-light)] border-[var(--farhati-ivory-border)] text-[var(--farhati-ink-muted)]"
            }`}
          >
            <Heart
              className={`w-4 h-4 ${
                selectedItem.saved ? "fill-current" : ""
              } ${poppingId === selectedItem.id ? "farhati-heart-pop" : ""}`}
            />
            <span>
              {selectedItem.saved
                ? isAr
                  ? "في المفضلة"
                  : "Favori"
                : isAr
                  ? "حفظ"
                  : "Aimer"}
            </span>
          </button>
          {isCustom && (
            <button
              type="button"
              onClick={() => setDeleteInspirationId(selectedItem.id)}
              aria-label={isAr ? "حذف الإلهام" : "Supprimer cette inspiration"}
              className="min-h-[38px] px-3.5 rounded-full border border-[#E8D9B8] bg-[#FFF8F5] text-xs font-semibold text-[#B5546A] inline-flex items-center gap-1.5 transition-colors hover:bg-white cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>{isAr ? "حذف" : "Supprimer"}</span>
            </button>
          )}
          </div>
        </div>

        {/* Grande carte visuelle */}
        <div className="farhati-luxury-card overflow-hidden">
          <div className="relative aspect-[4/3.6] overflow-hidden bg-[var(--farhati-ivory-soft)]">
            {selectedItem.imageUrl || selectedItem.customPhotoDataUrl ? (
              <img
                src={selectedItem.imageUrl || selectedItem.customPhotoDataUrl}
                alt={getInspirationTitle(selectedItem, contentLang)}
                className="w-full h-full object-cover"
              />
            ) : (
              <ProductPhoto
                category={selectedItem.photoKey || "decoration"}
                alt={getInspirationTitle(selectedItem, contentLang)}
                className="w-full h-full rounded-none border-0"
              />
            )}
            <span className="absolute top-3 start-3 px-3 py-1 rounded-full bg-[var(--farhati-ivory-light)]/92 border border-[var(--farhati-champagne-border)] text-[10.5px] font-semibold text-[var(--farhati-forest)] shadow-xs">
              {(selectedItem as InspirationEntry).customCategoryId
                ? data.customInspirationCategories.find((c) => c.id === (selectedItem as InspirationEntry).customCategoryId)?.name
                : isAr ? catMeta?.labelAr : catMeta?.labelFr}
            </span>

          </div>

          <div className="p-4 space-y-2">
            <h2 className="font-display text-[22px] font-bold text-[var(--farhati-ink)] leading-snug">
              {getInspirationTitle(selectedItem, contentLang)}
            </h2>
            {getInspirationDescription(selectedItem, contentLang) && (
              <p className="text-sm leading-relaxed text-[var(--farhati-secondary-text)]">
                {getInspirationDescription(selectedItem, contentLang)}
              </p>
            )}
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--farhati-champagne-light)] border border-[var(--farhati-champagne-soft)] text-[11px] font-medium text-[var(--farhati-champagne-deep)]">
              <Sparkles className="w-3 h-3" />
              <span>{selectedItem.paletteNote}</span>
            </div>
          </div>
        </div>

        {/* Section Notes personnelles */}
        <form
          onSubmit={handleSaveDetailNote}
          className="farhati-luxury-card p-4 space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <MessageSquareHeart className="w-4 h-4 text-[var(--farhati-blush-ink)]" />
              <h3 className="font-display text-[18px] font-bold text-[var(--farhati-forest)]">
                {isAr ? "ملاحظاتي الشخصية" : "Mes notes personnelles"}
              </h3>
            </div>
            {detailNoteSaved && (
              <span className="text-[11px] font-semibold text-[var(--farhati-forest)] inline-flex items-center gap-1">
                <Check className="w-3.5 h-3.5" />
                <span>{isAr ? "تم الحفظ" : "Enregistré"}</span>
              </span>
            )}
          </div>

          <textarea
            rows={4}
            value={detailNoteDraft}
            onChange={(e) => setDetailNoteDraft(e.target.value)}
            placeholder={
              isAr
                ? "دوّني هنا تفاصيل القماش، المقاس، العنوان أو الفكرة..."
                : "Notez ici vos idées de tissus, adresses d'ateliers, retouches ou harmonies de couleurs..."
            }
            className="w-full p-3.5 rounded-2xl bg-[var(--farhati-ivory)] border border-[var(--farhati-ivory-border)] text-xs text-[var(--farhati-ink)] placeholder:text-[var(--farhati-ink-muted)] focus:outline-none focus:border-[var(--farhati-forest)] leading-relaxed"
          />

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="submit"
              className="farhati-btn-primary flex-1 min-h-[42px] px-4 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{isAr ? "حفظ الملاحظة" : "Enregistrer la note"}</span>
            </button>

            <button
              type="button"
              onClick={() => handleCopyToNotes(selectedItem)}
              className="farhati-btn-secondary min-h-[42px] px-4 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {isCopied ? (
                <>
                  <BookmarkCheck className="w-3.5 h-3.5 text-[var(--farhati-forest)]" />
                  <span>{isAr ? "تمت الإضافة لملاحظاتي" : "Ajouté à Mes Notes"}</span>
                </>
              ) : (
                <>
                  <BookmarkPlus className="w-3.5 h-3.5" />
                  <span>{isAr ? "نسخ إلى ملاحظاتي" : "Vers Mes Notes"}</span>
                </>
              )}
            </button>
          </div>

          <div className="farhati-luxury-card p-3 space-y-2">
            <p className="text-[11px] font-semibold text-[var(--farhati-primary-text)]">{isAr ? "إضافة إلى قائمة التسوق" : "Ajouter à une liste"}</p>
            <div className="flex gap-2">
              <select value={targetListId} onChange={(e) => setTargetListId(e.target.value)} className="min-w-0 flex-1 rounded-xl border border-[var(--farhati-card-border)] bg-[var(--farhati-cream)] px-3 text-xs text-[var(--farhati-primary-text)]">
                <option value="">{isAr ? "اختاري قائمة" : "Choisir une liste"}</option>
                {data.customLists.map((list) => <option key={list.id} value={list.id}>{list.title}</option>)}
              </select>
              <button type="button" disabled={!targetListId} onClick={saveToList} className="farhati-btn-primary min-h-10 px-3 text-[11px]">{listSaved ? (isAr ? "تمت الإضافة" : "Ajouté") : (isAr ? "إضافة" : "Ajouter")}</button>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={() => navigate("notes")}
              className="text-[11px] font-semibold text-[var(--farhati-champagne-deep)] hover:underline cursor-pointer"
            >
              {isAr ? "فتح كل ملاحظاتي" : "Ouvrir Mes Notes"} →
            </button>

            {isCustom && (
              <button
                type="button"
                onClick={() => {
                  setDeleteInspirationId(selectedItem.id);
                }}
                className="text-[11px] font-semibold text-[var(--farhati-blush-ink)] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
                <span>{isAr ? "حذف الفكرة" : "Supprimer"}</span>
              </button>
            )}
          </div>
        </form>
      </div>
    );
  }

  /* ============================================================================
     GALERIE PRINCIPALE INSPIRATION (Grille masonry chic, recherche, chips, favoris)
     ============================================================================ */
  return (
    <div className="space-y-4 pb-3">
      {/* En-tête chaleureux */}
      <div className="farhati-animate-up farhati-blush-banner relative isolate overflow-hidden px-4 py-3.5 flex items-center justify-between gap-2">
        <FloralCorner position="top-right" className="absolute -top-3 -end-2 z-0 w-24 h-20 opacity-35" />
        <div className="relative z-10 min-w-0">
          <h2 className="font-display text-2xl font-bold text-[var(--farhati-forest)] leading-tight">
            {isAr ? "معرض الإلهام" : "Inspirations"}
          </h2>
          <p className="text-[11.5px] text-[var(--farhati-ink-muted)] mt-0.5 truncate">
            {isAr
              ? "أفكار محتشمة وأنيقة ليومكِ الكبير"
              : "Idées pudiques & raffinées pour votre grand jour"}
          </p>
        </div>

        <button
          type="button"
          onClick={openNewInspiration}
          className="farhati-btn-primary min-h-[40px] px-4 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>{isAr ? "إضافة" : "Ajouter"}</span>
        </button>
      </div>

      {/* Barre de recherche */}
      <div className="farhati-animate-up farhati-delay-1 relative">
        <Search className="w-4 h-4 text-[var(--farhati-sage-deep)] absolute top-1/2 -translate-y-1/2 start-4 pointer-events-none" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={
            isAr
              ? "ابحثي عن فستان، حجاب، ديكور أو ألوان..."
              : "Rechercher une robe, un hijab, une palette..."
          }
          className="w-full min-h-[44px] ps-10 pe-10 rounded-full bg-[var(--farhati-ivory-light)] border border-[var(--farhati-champagne-border)] shadow-xs text-xs text-[var(--farhati-ink)] placeholder:text-[var(--farhati-ink-muted)] focus:outline-none focus:border-[var(--farhati-forest)]"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label={isAr ? "مسح البحث" : "Effacer la recherche"}
            className="absolute top-1/2 -translate-y-1/2 end-3 w-6 h-6 rounded-full bg-[var(--farhati-ivory-soft)] text-[var(--farhati-ink-muted)] flex items-center justify-center cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Chips de catégories + Filtre Favoris */}
      <div className="farhati-animate-up farhati-delay-1 space-y-2.5">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setCatFilter("all")}
            className={`min-h-[34px] px-3.5 text-[11.5px] font-semibold whitespace-nowrap cursor-pointer ${
              catFilter === "all" ? "farhati-chip-active" : "farhati-chip"
            }`}
          >
            {isAr ? "الكل" : "Tout"}
          </button>

          {EDITORIAL_CATEGORIES.filter((cat) => cat.id !== "all").map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCatFilter(cat.id)}
              className={`min-h-[34px] px-3.5 text-[11.5px] font-semibold whitespace-nowrap cursor-pointer ${
                catFilter === cat.id ? "farhati-chip-active" : "farhati-chip"
              }`}
            >
              {isAr ? cat.ar : cat.fr}
            </button>
          ))}
          {data.customInspirationCategories.map((cat) => (
            <span key={cat.id} className="inline-flex shrink-0 items-center">
              <button
                type="button"
                onClick={() => setCatFilter(`custom:${cat.id}`)}
                className={`min-h-[34px] px-3.5 text-[11.5px] font-semibold whitespace-nowrap cursor-pointer ${catFilter === `custom:${cat.id}` ? "farhati-chip-active" : "farhati-chip"}`}
              >
                {cat.name}
              </button>
              <button type="button" onClick={() => setCategoryMenuId(cat.id)} aria-label={isAr ? `إدارة ${cat.name}` : `Gérer ${cat.name}`} className="farhati-chip min-h-[30px] px-1.5 text-xs">⋯</button>
            </span>
          ))}
          <button
            type="button"
            onClick={() => { setCategoryDialog("create"); setCategoryDraft(""); setUploadError(""); }}
            aria-label={isAr ? "إضافة فئة" : "Ajouter une catégorie"}
            className="farhati-chip min-h-[34px] min-w-[34px] px-2 text-sm font-bold"
          >+
          </button>
        </div>

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setFavoritesOnly((prev) => !prev)}
            className={`min-h-[36px] px-3.5 rounded-full text-[11.5px] font-semibold border inline-flex items-center gap-1.5 transition-all cursor-pointer ${
              favoritesOnly
                ? "bg-[var(--farhati-blush-soft)] border-[var(--farhati-blush-deep)] text-[var(--farhati-blush-ink)] shadow-xs"
                : "bg-[var(--farhati-ivory-light)] border-[var(--farhati-ivory-border)] text-[var(--farhati-ink-muted)] hover:border-[var(--farhati-champagne)]"
            }`}
          >
            <Heart
              className={`w-3.5 h-3.5 ${favoritesOnly ? "fill-current" : ""}`}
            />
            <span>
              {isAr
                ? `المفضلة (${savedCount})`
                : `Mes favoris (${savedCount})`}
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate("mon-espace")}
            className="text-[11px] font-semibold text-[var(--farhati-forest)] hover:underline cursor-pointer"
          >
            {isAr ? "مساحتي" : "Mon Espace"} →
          </button>
        </div>
      </div>

      {/* Grille Masonry 2 colonnes */}
      {filtered.length === 0 ? (
        <div className="farhati-luxury-card p-8 text-center space-y-3">
          <Sparkles className="w-7 h-7 mx-auto text-[var(--farhati-champagne)]" />
          <p className="text-xs text-[var(--farhati-ink-muted)]">
            {isAr
              ? "لا توجد أفكار مطابقة لبحثكِ حالياً."
              : "Aucune inspiration ne correspond à votre sélection."}
          </p>
          {catFilter.startsWith("custom:") && !query && !favoritesOnly && (
            <button type="button" onClick={openNewInspiration} className="farhati-btn-primary px-4 py-2 text-xs font-semibold">
              {isAr ? "إضافة صورة إلى هذه الفئة" : "Ajouter une photo à cette catégorie"}
            </button>
          )}
          {(favoritesOnly || catFilter !== "all" || query) && (
            <button
              type="button"
              onClick={() => {
                setFavoritesOnly(false);
                setCatFilter("all");
                setQuery("");
              }}
              className="farhati-btn-secondary px-4 py-2 text-xs font-semibold cursor-pointer"
            >
              {isAr ? "عرض جميع الأفكار" : "Réinitialiser les filtres"}
            </button>
          )}
        </div>
      ) : (
        <div className="farhati-animate-up farhati-delay-2 columns-2 gap-3 space-y-3">
          {filtered.map((item, idx) => {
            const catMeta = INSPIRATION_CATEGORY_META.find(
              (m) => m.id === item.category
            );
            const aspectClass = MASONRY_ASPECTS[idx % MASONRY_ASPECTS.length];
            const isPopping = poppingId === item.id;

            return (
              <article
                key={item.id}
                onClick={() => openDetail(item)}
                className="break-inside-avoid farhati-luxury-card rounded-[22px] overflow-hidden farhati-pressable cursor-pointer group"
              >
                <div
                  className={`relative w-full ${aspectClass} overflow-hidden bg-[var(--farhati-ivory-soft)]`}
                >
                  {item.imageUrl || item.customPhotoDataUrl ? (
                    <img
                      src={item.imageUrl || item.customPhotoDataUrl}
                      alt={getInspirationTitle(item, contentLang)}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  ) : (
                    <ProductPhoto
                      category={item.photoKey || "decoration"}
                      alt={getInspirationTitle(item, contentLang)}
                      className="w-full h-full rounded-none border-0 group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  )}

                  {/* Cœur favori animé */}
                  <button
                    type="button"
                    onClick={(e) => handleToggleHeart(item.id, e)}
                    aria-label={isAr ? "مفضلة" : "Favori"}
                    className={`absolute top-2 end-2 w-8 h-8 rounded-full flex items-center justify-center shadow-sm border transition-colors cursor-pointer ${
                      item.saved
                        ? "bg-[var(--farhati-blush-soft)] border-[var(--farhati-blush-deep)] text-[var(--farhati-blush-ink)]"
                        : "bg-[var(--farhati-ivory-light)]/92 border-[var(--farhati-ivory-border)] text-[var(--farhati-ink-muted)]"
                    }`}
                  >
                    <Heart
                      className={`w-3.5 h-3.5 ${
                        item.saved ? "fill-current" : ""
                      } ${isPopping ? "farhati-heart-pop" : ""}`}
                    />
                  </button>

                  {isOwnedInspiration(item) && (
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); setInspirationMenuId(item.id); }}
                      aria-label={isAr ? "إجراءات الصورة" : "Actions sur la photo"}
                      className="absolute top-2 start-2 w-8 h-8 rounded-full flex items-center justify-center shadow-sm border bg-[var(--farhati-ivory-light)]/92 border-[var(--farhati-ivory-border)] text-[var(--farhati-ink-muted)] cursor-pointer"
                    >
                      <MoreHorizontal className="w-4 h-4" />
                    </button>
                  )}

                  {isOwnedInspiration(item) && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeleteInspirationId(item.id);
                      }}
                      aria-label={isAr ? "حذف الإلهام" : "Supprimer cette inspiration"}
                      className="absolute top-12 end-2 flex h-8 w-8 items-center justify-center rounded-full border border-[#E8D9B8] bg-[#FFF8F5]/95 text-[#B5546A] shadow-sm transition-colors hover:bg-white cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}

                  {item.personalNote && (
                    <span
                      aria-label={isAr ? "توجد ملاحظة" : "Contient une note"}
                      className="absolute bottom-2 start-2 w-6 h-6 rounded-full bg-[var(--farhati-ivory-light)]/92 border border-[var(--farhati-champagne-border)] text-[var(--farhati-champagne-deep)] flex items-center justify-center shadow-xs"
                    >
                      <MessageSquareHeart className="w-3 h-3" />
                    </span>
                  )}
                </div>

                <div className="p-3 space-y-1">
                  <div className="text-[10px] font-semibold text-[var(--farhati-sage-deep)] truncate">
                    {(item as InspirationEntry).customCategoryId
                      ? data.customInspirationCategories.find((c) => c.id === (item as InspirationEntry).customCategoryId)?.name
                      : isAr ? catMeta?.labelAr : catMeta?.labelFr}
                  </div>
                  <h3 className="font-semibold text-[12px] text-[var(--farhati-ink)] line-clamp-2 leading-snug">
                    {getInspirationTitle(item, contentLang)}
                  </h3>
                  {getInspirationDescription(item, contentLang) && (
                    <p className="text-[10px] leading-snug text-[var(--farhati-secondary-text)] line-clamp-2">
                      {getInspirationDescription(item, contentLang)}
                    </p>
                  )}
                  <p className="text-[10px] text-[var(--farhati-champagne-deep)] truncate">
                    {item.paletteNote}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Modale Ajouter une inspiration */}
      <Modal
        open={addModalOpen}
        onClose={() => { setAddModalOpen(false); setEditingInspirationId(null); setUploadError(""); }}
        title={isAr ? (editingInspirationId ? "تعديل الإلهام" : "إضافة فكرة إلهام") : (editingInspirationId ? "Modifier l’inspiration" : "Nouvelle inspiration")}
      >
        <form onSubmit={handleAdd} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-[var(--farhati-ink-muted)] mb-1">
              {isAr ? "العنوان" : "Titre"}
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                isAr
                  ? "مثال: فستان زفاف محتشم بالدانتيل"
                  : "Ex: Robe de mariée fluide manches dentelle"
              }
              className="w-full min-h-[42px] px-3.5 rounded-2xl bg-[var(--farhati-ivory)] border border-[var(--farhati-ivory-border)] text-sm text-[var(--farhati-ink)]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--farhati-ink-muted)] mb-1">
                {isAr ? "الفئة" : "Catégorie"}
              </label>
              <select
                value={customCategoryId ? "custom:" + customCategoryId : category}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value === "__new__") {
                    setCategoryDialog("create");
                    setCategoryDraft("");
                  } else if (value.startsWith("custom:")) {
                    setCustomCategoryId(value.slice(7));
                  } else {
                    setCustomCategoryId("");
                    setCategory(value as InspirationCategoryId);
                  }
                }}
                className="w-full min-h-[42px] px-3 rounded-2xl bg-[var(--farhati-ivory)] border border-[var(--farhati-ivory-border)] text-xs text-[var(--farhati-ink)]"
              >
                <option value="__new__">{isAr ? "+ فئة جديدة" : "+ Nouvelle catégorie"}</option>
                {data.customInspirationCategories.map((c) => (
                  <option key={c.id} value={"custom:" + c.id}>{c.name}</option>
                ))}
                <option disabled>──────────</option>
                {INSPIRATION_CATEGORY_META.map((c) => (
                  <option key={c.id} value={c.id}>
                    {isAr ? c.labelAr : c.labelFr}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--farhati-ink-muted)] mb-1">
                {isAr ? "الصورة" : "Visuel"}
              </label>
              <select
                value={photoKey}
                onChange={(e) => setPhotoKey(e.target.value as PhotoCategory)}
                className="w-full min-h-[42px] px-3 rounded-2xl bg-[var(--farhati-ivory)] border border-[var(--farhati-ivory-border)] text-xs text-[var(--farhati-ink)]"
              >
                <option value="robes">
                  {isAr ? "فستان زفاف" : "Robe de cérémonie"}
                </option>
                <option value="vetements">
                  {isAr ? "إطلالة أنيقة" : "Tenue élégante"}
                </option>
                <option value="bijoux">
                  {isAr ? "مجوهرات وحجاب" : "Bijoux & Hijab"}
                </option>
                <option value="chaussures">
                  {isAr ? "أحذية" : "Chaussures"}
                </option>
                <option value="sacs">
                  {isAr ? "حقائب" : "Sacs & pochettes"}
                </option>
                <option value="decoration">
                  {isAr ? "ديكور الزفاف" : "Décoration mariage"}
                </option>
                <option value="literie">
                  {isAr ? "ديكور الغرفة" : "Décoration chambre"}
                </option>
                <option value="beaute">
                  {isAr ? "ورود وعناية" : "Fleurs & beauté"}
                </option>
                <option value="linge">
                  {isAr ? "تنظيم المنزل" : "Organisation maison"}
                </option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--farhati-ink-muted)] mb-1">
              {isAr ? "الألوان" : "Palette / Détails"}
            </label>
            <input
              type="text"
              value={paletteNote}
              onChange={(e) => setPaletteNote(e.target.value)}
              className="w-full min-h-[42px] px-3.5 rounded-2xl bg-[var(--farhati-ivory)] border border-[var(--farhati-ivory-border)] text-sm text-[var(--farhati-ink)]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--farhati-ink-muted)] mb-1">
              {isAr ? "ملاحظة شخصية (اختياري)" : "Note personnelle (facultatif)"}
            </label>
            <textarea
              rows={2}
              value={initialNote}
              onChange={(e) => setInitialNote(e.target.value)}
              className="w-full p-3 rounded-2xl bg-[var(--farhati-ivory)] border border-[var(--farhati-ivory-border)] text-xs text-[var(--farhati-ink)]"
            />
          </div>

          {customPhotoDataUrl && (
            <img src={customPhotoDataUrl} alt={isAr ? "معاينة الصورة" : "Aperçu de la photo"} className="w-full max-h-52 rounded-2xl object-contain bg-[var(--farhati-ivory-soft)]" />
          )}
          <div className="flex flex-wrap gap-2">
            <label className="flex flex-1 min-w-[140px] items-center justify-center gap-2 rounded-2xl bg-[var(--farhati-ivory)] border border-[var(--farhati-ivory-border)] px-3.5 py-2.5 text-xs text-[var(--farhati-forest)] cursor-pointer">
              <ImagePlus className="w-4 h-4" />
              <span>{isAr ? "اختيار من المعرض" : "Choisir une photo"}</span>
              <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
            </label>
            <label className="flex flex-1 min-w-[140px] items-center justify-center gap-2 rounded-2xl bg-[var(--farhati-ivory)] border border-[var(--farhati-ivory-border)] px-3.5 py-2.5 text-xs text-[var(--farhati-forest)] cursor-pointer">
              <ImagePlus className="w-4 h-4" />
              <span>{isAr ? "فتح الكاميرا" : "Prendre une photo"}</span>
              <input type="file" accept="image/*" capture="environment" onChange={handlePhotoUpload} className="hidden" />
            </label>
          </div>
          {uploadError && <p role="alert" className="text-xs font-medium text-[var(--farhati-error)]">{uploadError}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setAddModalOpen(false)}
              className="min-h-[42px] px-4 rounded-full border border-[var(--farhati-ivory-border)] text-xs font-medium text-[var(--farhati-ink-muted)] cursor-pointer"
            >
              {isAr ? "إلغاء" : "Annuler"}
            </button>
            <button
              type="submit"
              className="farhati-btn-primary min-h-[42px] px-6 text-xs font-semibold cursor-pointer"
            >
              {isAr ? "حفظ" : "Enregistrer"}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={categoryDialog !== null}
        onClose={() => { setCategoryDialog(null); setUploadError(""); }}
        title={isAr ? (categoryDialog === "rename" ? "إعادة تسمية الفئة" : "فئة جديدة") : (categoryDialog === "rename" ? "Renommer la catégorie" : "Nouvelle catégorie")}
      >
        <form onSubmit={saveCategory} className="space-y-4">
          <label className="block text-xs font-semibold text-[var(--farhati-ink-muted)]">
            {isAr ? "اسم الفئة" : "Nom de la catégorie"}
            <input autoFocus required value={categoryDraft} onChange={(e) => setCategoryDraft(e.target.value)} className="mt-1 w-full min-h-[42px] px-3.5 rounded-2xl bg-[var(--farhati-ivory)] border border-[var(--farhati-ivory-border)] text-sm text-[var(--farhati-ink)]" />
          </label>
          {uploadError && <p role="alert" className="text-xs text-[var(--farhati-error)]">{uploadError}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setCategoryDialog(null)} className="farhati-btn-secondary min-h-10 px-4 text-xs">{isAr ? "إلغاء" : "Annuler"}</button>
            <button type="submit" className="farhati-btn-primary min-h-10 px-4 text-xs">{isAr ? "إنشاء" : (categoryDialog === "rename" ? "Renommer" : "Créer")}</button>
          </div>
        </form>
      </Modal>

      <Modal
        open={categoryMenuId !== null}
        onClose={() => setCategoryMenuId(null)}
        title={isAr ? "إدارة الفئة" : "Gérer la catégorie"}
      >
        <div className="space-y-2">
          <button type="button" onClick={() => {
            const found = data.customInspirationCategories.find((item) => item.id === categoryMenuId);
            if (found) { setCategoryDraft(found.name); setCategoryDialogId(found.id); setCategoryDialog("rename"); }
            setCategoryMenuId(null);
          }} className="farhati-btn-secondary w-full min-h-11 justify-start px-4 text-sm"><Pencil className="me-2 h-4 w-4" />{isAr ? "إعادة تسمية" : "Renommer"}</button>
          <button type="button" onClick={() => { setDeleteCategoryId(categoryMenuId); setCategoryMenuId(null); }} className="farhati-btn-secondary w-full min-h-11 justify-start px-4 text-sm text-[var(--farhati-error)]"><Trash2 className="me-2 h-4 w-4" />{isAr ? "حذف الفئة" : "Supprimer la catégorie"}</button>
        </div>
      </Modal>

      <Modal
        open={deleteCategoryId !== null}
        onClose={() => setDeleteCategoryId(null)}
        title={isAr ? "حذف الفئة" : "Supprimer la catégorie"}
      >
        <div className="space-y-4">
          <p className="text-sm text-[var(--farhati-secondary-text)]">{isAr ? "ماذا تريدين أن تفعلي بالصور في هذه الفئة؟" : "Que faire des photos de cette catégorie ?"}</p>
          <label className="flex items-center gap-2 text-sm"><input type="radio" checked={deleteCategoryMode === "move"} onChange={() => setDeleteCategoryMode("move")} />{isAr ? "نقلها إلى «أخرى»" : "Les déplacer vers « Autres »"}</label>
          <label className="flex items-center gap-2 text-sm"><input type="radio" checked={deleteCategoryMode === "delete"} onChange={() => setDeleteCategoryMode("delete")} />{isAr ? "حذف الصور أيضًا" : "Supprimer aussi les photos"}</label>
          {uploadError && <p role="alert" className="text-xs text-[var(--farhati-error)]">{uploadError}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setDeleteCategoryId(null)} className="farhati-btn-secondary min-h-10 px-4 text-xs">{isAr ? "إلغاء" : "Annuler"}</button>
            <button type="button" onClick={() => {
              if (deleteCategoryId && deleteCustomInspirationCategory(deleteCategoryId, deleteCategoryMode === "move", user?.id)) {
                if (catFilter === `custom:${deleteCategoryId}`) setCatFilter("all");
                setDeleteCategoryId(null);
                setUploadError("");
              } else setUploadError(isAr ? "لا يمكن حذف هذه الفئة لأنها تحتوي على إلهام لا تملكينه." : "Cette catégorie contient des inspirations qui ne vous appartiennent pas.");
            }} className="farhati-btn-primary min-h-10 px-4 text-xs">{isAr ? "تأكيد الحذف" : "Confirmer"}</button>
          </div>
        </div>
      </Modal>

      <Modal
        open={inspirationMenuId !== null}
        onClose={() => setInspirationMenuId(null)}
        title={isAr ? "إجراءات الصورة" : "Actions sur la photo"}
      >
        <div className="space-y-2">
          <button type="button" onClick={() => {
            const item = data.inspirations.find((entry) => entry.id === inspirationMenuId);
            setInspirationMenuId(null);
            if (item) openEditInspiration(item as InspirationEntry);
          }} className="farhati-btn-secondary w-full min-h-11 justify-start px-4 text-sm"><Pencil className="me-2 h-4 w-4" />{isAr ? "تعديل" : "Modifier"}</button>
          <button type="button" onClick={() => { setDeleteInspirationId(inspirationMenuId); setInspirationMenuId(null); }} className="farhati-btn-secondary w-full min-h-11 justify-start px-4 text-sm text-[var(--farhati-error)]"><Trash2 className="me-2 h-4 w-4" />{isAr ? "حذف" : "Supprimer"}</button>
        </div>
      </Modal>

      <Modal
        open={deleteInspirationId !== null}
        onClose={() => setDeleteInspirationId(null)}
        title={isAr ? "حذف الإلهام" : "Supprimer l’inspiration"}
      >
        <div className="space-y-4">
          <p className="text-sm text-[var(--farhati-secondary-text)]">{isAr ? "هل تريدين حقًا حذف هذا الإلهام؟" : "Voulez-vous vraiment supprimer cette inspiration ?"}</p>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setDeleteInspirationId(null)} className="farhati-btn-secondary min-h-10 px-4 text-xs">{isAr ? "إلغاء" : "Annuler"}</button>
            <button type="button" onClick={() => { if (deleteInspirationId) handleDeleteCustom(deleteInspirationId); setDeleteInspirationId(null); }} className="farhati-btn-primary min-h-10 px-4 text-xs">{isAr ? "حذف" : "Supprimer"}</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
