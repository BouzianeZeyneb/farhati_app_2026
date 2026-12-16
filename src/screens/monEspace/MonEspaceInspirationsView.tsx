import React, { useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Bookmark,
  Camera,
  Heart,
  Lock,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import imgBeaute from "../../assets/images/cat_beaute.jpg";
import imgDecoration from "../../assets/images/cat_decoration.jpg";
import imgRobes from "../../assets/images/cat_robe_ceremonie.jpg";
import imgBouquet from "../../assets/images/farhati_decor_homeware_1796311308275.jpg";
import imgJewelry from "../../assets/images/farhati_bridal_jewelry_1796311305833.jpg";
import {
  FarhatiBlushHeader,
  FarhatiBlushIconButton,
  FarhatiBlushSurface,
} from "../../components/FarhatiBlushUI";
import { Modal } from "../../components/Modal";
import { useMonEspace } from "../../store/monEspaceContext";
import type {
  MonEspaceInspirationCategory,
  MonEspaceInspirationItem,
} from "../../types/monEspace";
import { compressImageFile } from "../../utils/monEspaceSecurity";

const CATEGORIES: Array<{ id: "toutes" | MonEspaceInspirationCategory; label: string }> = [
  { id: "toutes", label: "Toutes" },
  { id: "decoration", label: "Décoration" },
  { id: "robes", label: "Robes" },
  { id: "fleurs", label: "Fleurs" },
  { id: "beaute", label: "Beauté" },
  { id: "autre", label: "Autre" },
];

const CURATED_IMAGES: Array<{ label: string; url: string }> = [
  { label: "Bouquet poudré", url: imgBouquet },
  { label: "Décoration dorée", url: imgDecoration },
  { label: "Robe modeste", url: imgRobes },
  { label: "Beauté & parfum", url: imgBeaute },
  { label: "Bijoux de mariée", url: imgJewelry },
];

export function MonEspaceInspirationsView({ onBack }: { onBack: () => void }) {
  const {
    vaultData,
    lockNow,
    addInspiration,
    updateInspiration,
    toggleInspirationFavorite,
    deleteInspiration,
  } = useMonEspace();

  const [activeCategory, setActiveCategory] = useState<
    "toutes" | MonEspaceInspirationCategory
  >("toutes");
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  const [detailItem, setDetailItem] = useState<MonEspaceInspirationItem | null>(
    null
  );
  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] =
    useState<MonEspaceInspirationItem | null>(null);

  const [title, setTitle] = useState("");
  const [category, setCategory] =
    useState<MonEspaceInspirationCategory>("decoration");
  const [imageUrl, setImageUrl] = useState(imgBouquet);
  const [description, setDescription] = useState("");
  const [notes, setNotes] = useState("");
  const [favorite, setFavorite] = useState(true);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const filtered = useMemo(() => {
    const items = vaultData?.inspirations || [];
    return items.filter((item) => {
      if (favoritesOnly && !item.favorite) return false;
      if (activeCategory !== "toutes" && item.category !== activeCategory) {
        return false;
      }
      return true;
    });
  }, [vaultData?.inspirations, activeCategory, favoritesOnly]);

  const openAddModal = () => {
    setEditingItem(null);
    setTitle("");
    setCategory("decoration");
    setImageUrl(imgBouquet);
    setDescription("");
    setNotes("");
    setFavorite(true);
    setUploadError(null);
    setFormOpen(true);
  };

  const openEditModal = (item: MonEspaceInspirationItem) => {
    setDetailItem(null);
    setEditingItem(item);
    setTitle(item.title);
    setCategory(item.category);
    setImageUrl(item.imageUrl);
    setDescription(item.description);
    setNotes(item.notes);
    setFavorite(item.favorite);
    setUploadError(null);
    setFormOpen(true);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      setImageUrl(compressed);
      setUploadError(null);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Impossible d'importer l'image."
      );
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const payload = {
      title: title.trim(),
      category,
      imageUrl: imageUrl || imgBouquet,
      description: description.trim(),
      notes: notes.trim(),
      favorite,
    };

    if (editingItem) {
      await updateInspiration(editingItem.id, payload);
    } else {
      await addInspiration(payload);
    }
    setFormOpen(false);
  };

  return (
    <FarhatiBlushSurface className="justify-between pb-4">
      <div className="relative z-10 space-y-3.5">
        {/* Top Bar */}
        <FarhatiBlushHeader
          title="Mes Inspirations"
          onBack={onBack}
          backAriaLabel="Retour à Mon Espace"
          rightSlot={
            <>
              <FarhatiBlushIconButton
                onClick={() => setFavoritesOnly((prev) => !prev)}
                ariaLabel="Afficher mes favoris"
                active={favoritesOnly}
              >
                <Bookmark className="w-4 h-4" />
              </FarhatiBlushIconButton>
              <FarhatiBlushIconButton
                onClick={lockNow}
                ariaLabel="Verrouiller Mon Espace"
              >
                <Lock className="w-4 h-4" />
              </FarhatiBlushIconButton>
            </>
          }
        />

        <p className="font-display italic text-center text-[16.5px] text-[var(--farhati-ink)] leading-snug px-4">
          Capturez ce qui vous inspire
          <br />
          pour votre mariage ♡
        </p>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {CATEGORIES.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`min-h-[36px] px-3.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? "bg-[var(--farhati-forest)] text-white shadow-xs"
                    : "bg-[var(--farhati-blush-card)] border border-[var(--farhati-blush-border)] text-[var(--farhati-ink-muted)] hover:border-[var(--farhati-champagne)]"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* 2-Column Photo Grid */}
        {filtered.length === 0 ? (
          <div className="farhati-blush-card p-8 text-center text-sm text-[var(--farhati-ink-muted)]">
            Aucune inspiration dans cette catégorie pour le moment.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="farhati-blush-card overflow-hidden flex flex-col"
              >
                <div className="relative aspect-square overflow-hidden bg-[#F5ECE4]">
                  <button
                    type="button"
                    onClick={() => setDetailItem(item)}
                    className="w-full h-full block cursor-pointer"
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => void toggleInspirationFavorite(item.id)}
                    aria-label={
                      item.favorite
                        ? "Retirer des favoris"
                        : "Ajouter aux favoris"
                    }
                    className={`absolute bottom-2 end-2 w-8 h-8 rounded-full flex items-center justify-center shadow-sm cursor-pointer transition-colors ${
                      item.favorite
                        ? "bg-[#FFFDF9] text-[#C86A72]"
                        : "bg-[#FFFDF9]/85 text-[#7A8479]"
                    }`}
                  >
                    <Heart
                      className={`w-4 h-4 ${item.favorite ? "fill-current" : ""}`}
                    />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setDetailItem(item)}
                  className="p-2.5 text-start cursor-pointer"
                >
                  <div className="text-[12.5px] font-semibold text-[#222D23] line-clamp-1">
                    {item.title}
                  </div>
                  {item.description && (
                    <div className="text-[11px] text-[#6A7468] line-clamp-1 mt-0.5">
                      {item.description}
                    </div>
                  )}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Add Button */}
      <div className="relative z-10 pt-4 flex justify-center">
        <button
          type="button"
          onClick={openAddModal}
          className="farhati-btn-primary min-h-[46px] px-6 py-2.5 text-[13.5px] font-semibold inline-flex items-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Ajouter une inspiration</span>
        </button>
      </div>

      {/* Detail Modal */}
      <Modal
        open={Boolean(detailItem)}
        onClose={() => setDetailItem(null)}
        title={detailItem?.title || "Inspiration"}
      >
        {detailItem && (
          <div className="space-y-4">
            <img
              src={detailItem.imageUrl}
              alt={detailItem.title}
              className="w-full max-h-64 object-cover rounded-2xl border border-[#EADAD3]"
            />

            <div className="flex items-center justify-between gap-2 text-xs text-[#7A9175] font-medium">
              <span>
                Catégorie :{" "}
                {CATEGORIES.find((c) => c.id === detailItem.category)?.label ||
                  "Autre"}
              </span>
              <button
                type="button"
                onClick={async () => {
                  await toggleInspirationFavorite(detailItem.id);
                  setDetailItem((prev) =>
                    prev ? { ...prev, favorite: !prev.favorite } : null
                  );
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF1EC] text-[#2B352C] cursor-pointer"
              >
                <Heart
                  className={`w-3.5 h-3.5 ${
                    detailItem.favorite ? "fill-[#C86A72] text-[#C86A72]" : ""
                  }`}
                />
                <span>{detailItem.favorite ? "Favori" : "Ajouter"}</span>
              </button>
            </div>

            {detailItem.description && (
              <div>
                <div className="text-xs font-semibold text-[#5A6559] mb-1">
                  Description
                </div>
                <p className="text-sm text-[#2B352C] leading-relaxed">
                  {detailItem.description}
                </p>
              </div>
            )}

            {detailItem.notes && (
              <div className="rounded-2xl bg-[#FAF6EF] border border-[#E6DDD0] p-3.5">
                <div className="text-xs font-semibold text-[#7A9175] mb-1">
                  Notes personnelles
                </div>
                <p className="text-xs sm:text-sm text-[#4F594E] whitespace-pre-line">
                  {detailItem.notes}
                </p>
              </div>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#EDE4D5]">
              <button
                type="button"
                onClick={async () => {
                  await deleteInspiration(detailItem.id);
                  setDetailItem(null);
                }}
                className="min-h-[42px] px-4 rounded-full border border-[#E7B6BC] text-xs font-medium text-[#9B3B46] hover:bg-[#FDF1F2] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Supprimer
              </button>
              <button
                type="button"
                onClick={() => openEditModal(detailItem)}
                className="min-h-[42px] px-5 rounded-full bg-[#334A34] text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                Modifier
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Add / Edit Inspiration Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingItem ? "Modifier l'inspiration" : "Nouvelle inspiration"}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <img
                src={imageUrl}
                alt="Aperçu"
                className="w-20 h-20 rounded-2xl object-cover border border-[#DFD4C3] shrink-0"
              />
              <div className="flex-1 space-y-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full min-h-[42px] px-3 rounded-2xl border border-dashed border-[#C9B9A6] bg-[#FAF6EF] text-xs font-semibold text-[#334A34] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Camera className="w-4 h-4" />
                  <span>Importer une image</span>
                </button>
                <div className="flex items-center gap-1.5 overflow-x-auto">
                  {CURATED_IMAGES.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setImageUrl(preset.url)}
                      className={`w-9 h-9 rounded-lg overflow-hidden border-2 shrink-0 cursor-pointer ${
                        imageUrl === preset.url
                          ? "border-[#334A34]"
                          : "border-transparent"
                      }`}
                    >
                      <img
                        src={preset.url}
                        alt={preset.label}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>
            {uploadError && (
              <p className="text-xs text-[#9B3B46]">{uploadError}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#5A6559] mb-1">
                Titre
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex. Arche florale ivoire"
                className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5A6559] mb-1">
                Catégorie
              </label>
              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as MonEspaceInspirationCategory)
                }
                className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C]"
              >
                {CATEGORIES.filter((c) => c.id !== "toutes").map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5A6559] mb-1">
              Description
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Couleurs, détails, matière..."
              className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5A6559] mb-1">
              Notes personnelles
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Boutique, contact, idée d'adaptation..."
              className="w-full p-3.5 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C]"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#2B352C] cursor-pointer">
            <input
              type="checkbox"
              checked={favorite}
              onChange={(e) => setFavorite(e.target.checked)}
              className="accent-[#334A34] w-4 h-4"
            />
            <span>Marquer comme coup de cœur</span>
          </label>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="min-h-[44px] px-5 rounded-full border border-[#DFD4C3] text-sm font-medium text-[#5A6559] cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-6 rounded-full bg-[#334A34] text-white text-sm font-medium cursor-pointer"
            >
              Enregistrer
            </button>
          </div>
        </form>
      </Modal>
    </FarhatiBlushSurface>
  );
}
