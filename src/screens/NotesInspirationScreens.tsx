import React, { useMemo, useState } from "react";
import { Plus, Search, Pencil, Trash2, Heart, BookmarkPlus } from "lucide-react";
import type {
  InspirationItem,
  Language,
  PersonalNote,
  PhotoCategory,
} from "../types";
import { TRANSLATIONS, formatShortDate } from "../i18n";
import { type ArtworkType } from "../components/FarhatiArtwork";
import { ProductPhoto } from "../components/ProductPhoto";
import { Modal } from "../components/Modal";

const INSPIRATION_CATEGORY_TRANSLATION_KEY: Record<
  InspirationItem["category"],
  keyof typeof TRANSLATIONS.fr.inspiration.categories
> = {
  decor: "decor",
  dresses: "dresses",
  makeup: "makeup",
  traditions: "traditions",
  robes_pudiques: "dresses",
  tenues_elegantes: "dresses",
  hijabs_accessoires: "traditions",
  chaussures_sacs: "dresses",
  deco_mariage: "decor",
  deco_chambre: "decor",
  fleurs_bouquets: "decor",
  organisation_maison: "decor",
};

/* Screen 8: Personal Notes */
export function NotesScreen({
  lang,
  notes,
  onSaveNote,
  onDeleteNote,
}: {
  lang: Language;
  notes: PersonalNote[];
  onSaveNote: (note: Omit<PersonalNote, "id"> & { id?: string }) => void;
  onDeleteNote: (id: string) => void;
}) {
  const t = TRANSLATIONS[lang];
  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PersonalNote | null>(null);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [categoryLabel, setCategoryLabel] = useState("Décor");

  const openAdd = () => {
    setEditing(null);
    setTitle("");
    setContent("");
    setCategoryLabel("Décor");
    setModalOpen(true);
  };

  const openEdit = (note: PersonalNote) => {
    setEditing(note);
    setTitle(note.title);
    setContent(note.content);
    setCategoryLabel(note.categoryLabel);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSaveNote({
      id: editing?.id,
      title: title.trim(),
      content: content.trim(),
      categoryLabel: categoryLabel.trim() || "Général",
      updatedAt: new Date().toISOString().slice(0, 10),
      artwork: editing?.artwork,
      photoKey: editing?.photoKey,
    });
    setModalOpen(false);
  };

  const filtered = useMemo(() => {
    if (!query.trim()) return notes;
    const q = query.trim().toLowerCase();
    return notes.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q) ||
        n.categoryLabel.toLowerCase().includes(q)
    );
  }, [notes, query]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="font-display text-3xl font-semibold text-[#334A34]">
          {t.notes.title}
        </h2>
        <button
          type="button"
          onClick={openAdd}
          className="min-h-[46px] px-6 py-2.5 rounded-full bg-[#334A34] hover:bg-[#283C29] text-white text-sm font-medium inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>{t.notes.addBtn}</span>
        </button>
      </div>

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-[#7A9175] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.notes.search}
          className="w-full min-h-[44px] ps-10 pe-4 rounded-full bg-[#FFFDF9] border border-[#E2D6C3] text-sm text-[#2B352C] placeholder:text-[#8E958B] focus:outline-none focus:border-[#334A34]"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="farhati-card rounded-3xl p-10 text-center text-sm text-[#6B7468]">
          {t.notes.empty}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((note) => (
            <article
              key={note.id}
              className="farhati-card rounded-3xl p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs text-[#7A9175] font-medium flex items-center gap-2">
                      <span>{note.categoryLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatShortDate(note.updatedAt, lang)}</span>
                    </div>
                    <h3 className="font-display text-2xl font-semibold text-[#334A34] mt-1">
                      {note.title}
                    </h3>
                  </div>
                  {note.photoKey && (
                    <ProductPhoto
                      category={note.photoKey}
                      alt={note.title}
                      className="w-16 h-16 rounded-2xl"
                    />
                  )}
                </div>

                <p className="mt-3 text-sm text-[#4F594E] whitespace-pre-line leading-relaxed">
                  {note.content}
                </p>
              </div>

              <div className="flex items-center justify-end gap-1 pt-3 border-t border-[#EDE4D5]">
                <button
                  type="button"
                  onClick={() => openEdit(note)}
                  aria-label={t.common.edit}
                  className="min-h-[38px] px-3 rounded-full text-xs font-medium text-[#334A34] hover:bg-[#EFE7DA] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>{t.common.edit}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteNote(note.id)}
                  aria-label={t.common.delete}
                  className="min-h-[38px] px-3 rounded-full text-xs font-medium text-[#8B5E5E] hover:bg-[#FDF2F2] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{t.common.delete}</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? t.common.edit : t.notes.addBtn}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#5A6559] mb-1.5">
                {t.notes.noteTitle}
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full min-h-[44px] px-4 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C] focus:outline-none focus:border-[#334A34]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5A6559] mb-1.5">
                {t.notes.categoryTag}
              </label>
              <input
                type="text"
                value={categoryLabel}
                onChange={(e) => setCategoryLabel(e.target.value)}
                className="w-full min-h-[44px] px-4 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C] focus:outline-none focus:border-[#334A34]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5A6559] mb-1.5">
              {t.notes.noteContent}
            </label>
            <textarea
              rows={5}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full p-4 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C] focus:outline-none focus:border-[#334A34]"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="min-h-[44px] px-5 rounded-full border border-[#DFD4C3] text-sm font-medium text-[#5A6559] hover:bg-[#F3ECE0] cursor-pointer"
            >
              {t.common.cancel}
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-6 rounded-full bg-[#334A34] hover:bg-[#283C29] text-white text-sm font-medium cursor-pointer"
            >
              {t.common.save}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

const PHOTO_TO_ARTWORK: Record<PhotoCategory, ArtworkType> = {
  robes: "wedding_dress",
  vetements: "karakou",
  chaussures: "shoes",
  sacs: "handbag",
  bijoux: "jewelry",
  beaute: "makeup",
  maquillage: "makeup",
  parfums: "makeup",
  linge: "bouquet",
  literie: "venue",
  decoration: "arch",
  menager: "venue",
};

/* Screen 9: Inspiration Gallery with Real Editorial Photographs */
export function InspirationScreen({
  lang,
  items,
  onToggleSaved,
  onSaveToNotes,
  onAddInspiration,
}: {
  lang: Language;
  items: InspirationItem[];
  onToggleSaved: (id: string) => void;
  onSaveToNotes: (item: InspirationItem) => void;
  onAddInspiration: (item: Omit<InspirationItem, "id">) => void;
}) {
  const t = TRANSLATIONS[lang];
  const [filter, setFilter] = useState<
    "all" | "decor" | "dresses" | "makeup" | "traditions"
  >("all");
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] =
    useState<InspirationItem["category"]>("decor");
  const [paletteNote, setPaletteNote] = useState("Ivoire · Vert sauge");
  const [photoKey, setPhotoKey] = useState<PhotoCategory>("decoration");

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (favoritesOnly && !item.saved) return false;
      if (filter !== "all" && item.category !== filter) return false;
      return true;
    });
  }, [items, filter, favoritesOnly]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddInspiration({
      title: title.trim(),
      category,
      paletteNote: paletteNote.trim() || "Ivoire & Doré",
      artwork: PHOTO_TO_ARTWORK[photoKey],
      photoKey,
      saved: true,
    });
    setTitle("");
    setModalOpen(false);
  };

  const photoKeys: PhotoCategory[] = [
    "robes",
    "vetements",
    "chaussures",
    "sacs",
    "bijoux",
    "beaute",
    "maquillage",
    "parfums",
    "linge",
    "literie",
    "decoration",
    "menager",
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-semibold text-[#334A34]">
            {t.inspiration.title}
          </h2>
          <p className="text-xs text-[#6B7468] mt-1">
            {t.inspiration.subtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="min-h-[44px] px-5 py-2 rounded-full bg-[#334A34] hover:bg-[#283C29] text-white text-sm font-medium inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>{t.inspiration.addBtn}</span>
        </button>
      </div>

      {/* Category Filter Tabs + Mes favoris Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-full bg-[#EFE7DA] border border-[#E2D6C3]">
          {(["all", "decor", "dresses", "makeup", "traditions"] as const).map(
            (cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={`min-h-[38px] px-4 rounded-full text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  filter === cat
                    ? "bg-[#334A34] text-white"
                    : "text-[#5A6559] hover:text-[#334A34]"
                }`}
              >
                {t.inspiration.categories[cat]}
              </button>
            )
          )}
        </div>

        <button
          type="button"
          onClick={() => setFavoritesOnly((prev) => !prev)}
          className={`min-h-[40px] px-5 rounded-full text-xs font-semibold border inline-flex items-center gap-2 transition-colors cursor-pointer ${
            favoritesOnly
              ? "bg-[#334A34] border-[#334A34] text-white"
              : "bg-[#FFFDF9] border-[#E2D6C3] text-[#334A34] hover:bg-[#F3ECE0]"
          }`}
        >
          <Heart className={`w-3.5 h-3.5 ${favoritesOnly ? "fill-current" : ""}`} />
          <span>{t.inspiration.favoritesOnly}</span>
        </button>
      </div>

      {/* Gallery Grid with Real Editorial Photographs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="farhati-card rounded-3xl overflow-hidden flex flex-col justify-between group"
          >
            <div>
              <div className="relative overflow-hidden aspect-[4/3]">
                <ProductPhoto
                  category={item.photoKey || "decoration"}
                  alt={item.title}
                  className="w-full h-full rounded-none border-0 group-hover:scale-105 transition-transform duration-300"
                />
                <button
                  type="button"
                  onClick={() => onToggleSaved(item.id)}
                  aria-label={t.inspiration.savedBadge}
                  className={`absolute top-3 end-3 w-10 h-10 rounded-full flex items-center justify-center shadow-md transition-colors cursor-pointer ${
                    item.saved
                      ? "bg-[#334A34] text-white"
                      : "bg-[#FFFDF9]/90 text-[#6B7468] hover:text-[#334A34]"
                  }`}
                >
                  <Heart
                    className={`w-4 h-4 ${item.saved ? "fill-current" : ""}`}
                  />
                </button>
              </div>

              <div className="p-4 pb-2">
                <div className="text-xs text-[#7A9175] font-medium flex items-center gap-2">
                  <span>
                    {t.inspiration.categories[
                      INSPIRATION_CATEGORY_TRANSLATION_KEY[item.category]
                    ]}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{item.paletteNote}</span>
                </div>
                <h3 className="font-semibold text-base text-[#2B352C] mt-1">
                  {item.title}
                </h3>
              </div>
            </div>

            <div className="p-4 pt-2">
              <button
                type="button"
                onClick={() => onSaveToNotes(item)}
                className="min-h-[42px] w-full px-4 py-2 rounded-full border border-[#334A34]/25 text-[#334A34] hover:bg-[#334A34] hover:text-white text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <BookmarkPlus className="w-4 h-4" />
                <span>{t.inspiration.saveToNotes}</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add Inspiration Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={t.inspiration.addBtn}
      >
        <form onSubmit={handleAdd} className="space-y-4">
          <div className="flex items-center gap-4 p-3 rounded-2xl bg-[#FAF6EF] border border-[#E6DDD0]">
            <ProductPhoto
              category={photoKey}
              alt={t.trousseau.photoCategories[photoKey]}
              className="w-20 h-20 rounded-xl"
            />
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-[#7A9175]">
                {t.trousseau.artworkLabel}
              </div>
              <div className="text-sm font-semibold text-[#2B352C] mt-0.5 truncate">
                {t.trousseau.photoCategories[photoKey]}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5A6559] mb-1.5">
              {t.notes.noteTitle}
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full min-h-[44px] px-4 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C] focus:outline-none focus:border-[#334A34]"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#5A6559] mb-1.5">
                {t.checklist.category}
              </label>
              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as InspirationItem["category"])
                }
                className="w-full min-h-[44px] px-4 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C] focus:outline-none focus:border-[#334A34]"
              >
                <option value="decor">{t.inspiration.categories.decor}</option>
                <option value="dresses">
                  {t.inspiration.categories.dresses}
                </option>
                <option value="makeup">
                  {t.inspiration.categories.makeup}
                </option>
                <option value="traditions">
                  {t.inspiration.categories.traditions}
                </option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5A6559] mb-1.5">
                {t.trousseau.artworkLabel}
              </label>
              <select
                value={photoKey}
                onChange={(e) => setPhotoKey(e.target.value as PhotoCategory)}
                className="w-full min-h-[44px] px-4 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C] focus:outline-none focus:border-[#334A34]"
              >
                {photoKeys.map((pk) => (
                  <option key={pk} value={pk}>
                    {t.trousseau.photoCategories[pk]}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5A6559] mb-1.5">
              Palette
            </label>
            <input
              type="text"
              value={paletteNote}
              onChange={(e) => setPaletteNote(e.target.value)}
              className="w-full min-h-[44px] px-4 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C] focus:outline-none focus:border-[#334A34]"
            />
          </div>
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="min-h-[44px] px-5 rounded-full border border-[#DFD4C3] text-sm font-medium text-[#5A6559] hover:bg-[#F3ECE0] cursor-pointer"
            >
              {t.common.cancel}
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-6 rounded-full bg-[#334A34] hover:bg-[#283C29] text-white text-sm font-medium cursor-pointer"
            >
              {t.common.save}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
