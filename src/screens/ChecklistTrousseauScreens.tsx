import React, { useEffect, useMemo, useState } from "react";
import {
  Check,
  Plus,
  Search,
  Trash2,
  Pencil,
  CalendarDays,
  Minus,
} from "lucide-react";
import type {
  ChecklistTask,
  Language,
  PhotoCategory,
  TrousseauCategory,
  TrousseauItem,
} from "../types";
import { TRANSLATIONS, formatDA, formatShortDate } from "../i18n";
import { PRODUCT_SUGGESTIONS } from "../data/initialData";
import { type ArtworkType } from "../components/FarhatiArtwork";
import { ProductPhoto } from "../components/ProductPhoto";
import { Modal } from "../components/Modal";

/* Screen 4: Checklist */
export function ChecklistScreen({
  lang,
  tasks,
  onToggleTask,
  onSaveTask,
  onDeleteTask,
}: {
  lang: Language;
  tasks: ChecklistTask[];
  onToggleTask: (id: string) => void;
  onSaveTask: (task: Omit<ChecklistTask, "id"> & { id?: string }) => void;
  onDeleteTask: (id: string) => void;
}) {
  const t = TRANSLATIONS[lang];
  const [filter, setFilter] = useState<"all" | "pending" | "done">("all");
  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ChecklistTask | null>(null);

  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("2026-06-01");
  const [category, setCategory] =
    useState<ChecklistTask["category"]>("outfits");

  const openAdd = () => {
    setEditing(null);
    setTitle("");
    setDueDate("2026-06-01");
    setCategory("outfits");
    setModalOpen(true);
  };

  const openEdit = (task: ChecklistTask) => {
    setEditing(task);
    setTitle(task.title);
    setDueDate(task.dueDate);
    setCategory(task.category);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSaveTask({
      id: editing?.id,
      title: title.trim(),
      dueDate,
      category,
      completed: editing ? editing.completed : false,
    });
    setModalOpen(false);
  };

  const filtered = useMemo(() => {
    return tasks.filter((item) => {
      if (filter === "pending" && item.completed) return false;
      if (filter === "done" && !item.completed) return false;
      if (
        query.trim() &&
        !item.title.toLowerCase().includes(query.trim().toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [tasks, filter, query]);

  const completedCount = tasks.filter((x) => x.completed).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-semibold text-[#334A34]">
            {t.checklist.title}
          </h2>
          <p className="text-xs text-[#6B7468] mt-1 tabular-nums">
            {completedCount}/{tasks.length} {t.common.tasks}
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="min-h-[46px] px-6 py-2.5 rounded-full bg-[#334A34] hover:bg-[#283C29] text-white text-sm font-medium inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>{t.checklist.addBtn}</span>
        </button>
      </div>

      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#EFE7DA] border border-[#E2D6C3] self-start">
          {(["all", "pending", "done"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`min-h-[38px] px-5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                filter === tab
                  ? "bg-[#334A34] text-white"
                  : "text-[#5A6559] hover:text-[#334A34]"
              }`}
            >
              {t.filters[tab]}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-[#7A9175] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.checklist.search}
            className="w-full min-h-[44px] ps-10 pe-4 rounded-full bg-[#FFFDF9] border border-[#E2D6C3] text-sm text-[#2B352C] placeholder:text-[#8E958B] focus:outline-none focus:border-[#334A34]"
          />
        </div>
      </div>

      <div className="farhati-card rounded-3xl divide-y divide-[#EDE4D5] overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#6B7468]">
            {t.checklist.empty}
          </div>
        ) : (
          filtered.map((task) => (
            <div
              key={task.id}
              className="flex items-center justify-between gap-3 p-4 sm:px-6 hover:bg-[#FAF6EF]/70 transition-colors"
            >
              <button
                type="button"
                onClick={() => onToggleTask(task.id)}
                className="flex items-center gap-3.5 flex-1 min-w-0 text-start cursor-pointer min-h-[44px]"
              >
                <span
                  className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                    task.completed
                      ? "bg-[#334A34] border-[#334A34] text-white"
                      : "border-[#9AA897] bg-white"
                  }`}
                >
                  {task.completed && (
                    <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <div
                    className={`text-sm font-medium truncate ${
                      task.completed
                        ? "line-through text-[#8B9288]"
                        : "text-[#2B352C]"
                    }`}
                  >
                    {task.title}
                  </div>
                  <div className="text-xs text-[#7A9175] mt-0.5 flex items-center gap-2">
                    <CalendarDays className="w-3.5 h-3.5 shrink-0" />
                    <span>{formatShortDate(task.dueDate, lang)}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {
                        t.budget.categories[
                          task.category === "admin" ? "other" : task.category
                        ]
                      }
                    </span>
                  </div>
                </div>
              </button>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => openEdit(task)}
                  aria-label={t.common.edit}
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-[#6B7468] hover:bg-[#EFE7DA] hover:text-[#334A34] cursor-pointer"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteTask(task.id)}
                  aria-label={t.common.delete}
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-[#8B5E5E] hover:bg-[#FDF2F2] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? t.common.edit : t.checklist.addBtn}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#5A6559] mb-1.5">
              {t.checklist.taskTitle}
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full min-h-[44px] px-4 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C] focus:outline-none focus:border-[#334A34]"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#5A6559] mb-1.5">
                {t.checklist.dueDate}
              </label>
              <input
                type="date"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full min-h-[44px] px-4 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C] focus:outline-none focus:border-[#334A34]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5A6559] mb-1.5">
                {t.checklist.category}
              </label>
              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as ChecklistTask["category"])
                }
                className="w-full min-h-[44px] px-4 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C] focus:outline-none focus:border-[#334A34]"
              >
                <option value="venue">{t.budget.categories.venue}</option>
                <option value="outfits">{t.budget.categories.outfits}</option>
                <option value="catering">{t.budget.categories.catering}</option>
                <option value="decor">{t.budget.categories.decor}</option>
                <option value="beauty">{t.budget.categories.beauty}</option>
                <option value="admin">{t.budget.categories.other}</option>
              </select>
            </div>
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

const PHOTO_TO_CATEGORY: Record<PhotoCategory, TrousseauCategory> = {
  robes: "outfits",
  vetements: "outfits",
  chaussures: "shoes_bags",
  sacs: "shoes_bags",
  bijoux: "jewelry",
  beaute: "beauty",
  maquillage: "beauty",
  parfums: "beauty",
  linge: "home_linens",
  literie: "home_linens",
  decoration: "home_decor",
  menager: "home_decor",
};

/* Screen 5: My Trousseau with Real Studio Photographs & Expanded Academic Categories */
export function TrousseauScreen({
  lang,
  items,
  initialCategory = "all",
  onTogglePurchased,
  onUpdateQuantity,
  onSaveItem,
  onDeleteItem,
}: {
  lang: Language;
  items: TrousseauItem[];
  initialCategory?: "all" | TrousseauCategory;
  onTogglePurchased: (id: string) => void;
  onUpdateQuantity: (id: string, delta: number) => void;
  onSaveItem: (item: Omit<TrousseauItem, "id"> & { id?: string }) => void;
  onDeleteItem: (id: string) => void;
}) {
  const t = TRANSLATIONS[lang];
  const [statusFilter, setStatusFilter] = useState<
    "all" | "purchased" | "pending"
  >("all");
  const [catFilter, setCatFilter] = useState<"all" | TrousseauCategory>(
    initialCategory
  );
  const [addedSug, setAddedSug] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setCatFilter(initialCategory);
  }, [initialCategory]);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<TrousseauItem | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState<TrousseauCategory>("outfits");
  const [quantity, setQuantity] = useState(1);
  const [priceDA, setPriceDA] = useState(35000);
  const [photoKey, setPhotoKey] = useState<PhotoCategory>("robes");

  const openAdd = () => {
    setEditing(null);
    setName("");
    setCategory(catFilter === "all" ? "outfits" : catFilter);
    setQuantity(1);
    setPriceDA(35000);
    setPhotoKey("robes");
    setModalOpen(true);
  };

  const openEdit = (item: TrousseauItem) => {
    setEditing(item);
    setName(item.name);
    setCategory(item.category);
    setQuantity(item.quantity);
    setPriceDA(item.priceDA);
    setPhotoKey(item.photoKey || "robes");
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSaveItem({
      id: editing?.id,
      name: name.trim(),
      category,
      quantity: Math.max(1, Number(quantity) || 1),
      priceDA: Math.max(0, Number(priceDA) || 0),
      purchased: editing ? editing.purchased : false,
      artwork: PHOTO_TO_ARTWORK[photoKey],
      photoKey,
    });
    setModalOpen(false);
  };

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (statusFilter === "purchased" && !item.purchased) return false;
      if (statusFilter === "pending" && item.purchased) return false;
      if (catFilter !== "all" && item.category !== catFilter) return false;
      return true;
    });
  }, [items, statusFilter, catFilter]);

  const purchasedCount = items.filter((i) => i.purchased).length;
  const pendingCount = items.length - purchasedCount;
  const totalValueDA = items.reduce(
    (sum, i) => sum + i.priceDA * i.quantity,
    0
  );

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
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-semibold text-[#334A34]">
            {t.trousseau.title}
          </h2>
          <p className="text-xs text-[#6B7468] mt-1">{t.trousseau.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="min-h-[46px] px-6 py-2.5 rounded-full bg-[#334A34] hover:bg-[#283C29] text-white text-sm font-medium inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>{t.trousseau.addBtn}</span>
        </button>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <div className="farhati-card rounded-2xl p-4">
          <div className="text-xs text-[#6B7468]">
            {t.trousseau.purchasedCount}
          </div>
          <div className="text-xl font-bold text-[#334A34] tabular-nums mt-1">
            {purchasedCount}
          </div>
        </div>
        <div className="farhati-card rounded-2xl p-4">
          <div className="text-xs text-[#6B7468]">
            {t.trousseau.pendingCount}
          </div>
          <div className="text-xl font-bold text-[#8F6F30] tabular-nums mt-1">
            {pendingCount}
          </div>
        </div>
        <div className="farhati-card rounded-2xl p-4">
          <div className="text-xs text-[#6B7468]">{t.trousseau.totalValue}</div>
          <div className="text-base sm:text-xl font-bold text-[#2B352C] tabular-nums mt-1 truncate">
            {formatDA(totalValueDA, lang)}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3">
        <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#EFE7DA] border border-[#E2D6C3] self-start">
          {(["all", "purchased", "pending"] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`min-h-[38px] px-4 sm:px-5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                statusFilter === st
                  ? "bg-[#334A34] text-white"
                  : "text-[#5A6559] hover:text-[#334A34]"
              }`}
            >
              {st === "all"
                ? t.filters.all
                : st === "purchased"
                  ? t.filters.purchased
                  : t.filters.pending}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              "all",
              "outfits",
              "shoes_bags",
              "jewelry",
              "beauty",
              "home_linens",
              "home_decor",
            ] as const
          ).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCatFilter(cat)}
              className={`min-h-[36px] px-3.5 rounded-full text-xs font-medium border transition-colors whitespace-nowrap cursor-pointer ${
                catFilter === cat
                  ? "bg-[#334A34] border-[#334A34] text-white"
                  : "bg-[#FFFDF9] border-[#E2D6C3] text-[#6B7468] hover:text-[#334A34]"
              }`}
            >
              {t.trousseau.categories[cat]}
            </button>
          ))}
        </div>
      </div>

      {/* Trousseau Items Grid with Real Photographs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="farhati-card rounded-2xl p-3.5 sm:p-4 flex items-center gap-4"
          >
            <ProductPhoto
              category={item.photoKey || "robes"}
              alt={item.name}
              className="w-24 h-24 rounded-2xl"
            />

            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold text-sm text-[#2B352C] line-clamp-2">
                  {item.name}
                </h3>
                <button
                  type="button"
                  onClick={() => onTogglePurchased(item.id)}
                  aria-label={
                    item.purchased
                      ? t.trousseau.markPending
                      : t.trousseau.markPurchased
                  }
                  className={`w-7 h-7 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                    item.purchased
                      ? "bg-[#334A34] border-[#334A34] text-white"
                      : "border-[#9AA897] bg-white hover:border-[#334A34]"
                  }`}
                >
                  {item.purchased && (
                    <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                  )}
                </button>
              </div>

              <div className="text-xs text-[#6B7468] mt-1 flex items-center gap-2">
                <span className="truncate">
                  {t.trousseau.photoCategories[item.photoKey || "robes"]}
                </span>
                <span aria-hidden="true">·</span>
                <span
                  className={
                    item.purchased
                      ? "text-[#334A34] font-medium"
                      : "text-[#8F6F30]"
                  }
                >
                  {item.purchased ? t.filters.purchased : t.filters.pending}
                </span>
              </div>

              <div className="mt-3 flex items-center justify-between gap-2">
                <div className="text-sm font-bold text-[#334A34] tabular-nums">
                  {formatDA(item.priceDA * item.quantity, lang)}
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onUpdateQuantity(item.id, -1)}
                    aria-label="Decrease quantity"
                    className="w-7 h-7 rounded-full border border-[#DFD4C3] flex items-center justify-center text-[#5A6559] hover:bg-[#F3ECE0] cursor-pointer"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="text-xs font-semibold tabular-nums px-1.5 text-[#2B352C]">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => onUpdateQuantity(item.id, 1)}
                    aria-label="Increase quantity"
                    className="w-7 h-7 rounded-full border border-[#DFD4C3] flex items-center justify-center text-[#5A6559] hover:bg-[#F3ECE0] cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                  </button>

                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    aria-label={t.common.edit}
                    className="w-8 h-8 rounded-full flex items-center justify-center text-[#6B7468] hover:bg-[#EFE7DA] ms-1 cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteItem(item.id)}
                    aria-label={t.common.delete}
                    className="w-8 h-8 rounded-full flex items-center justify-center text-[#8B5E5E] hover:bg-[#FDF2F2] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Product Suggestions Section inside Trousseau */}
      <div className="pt-2">
        <h3 className="font-display text-2xl font-semibold text-[#334A34] mb-3">
          {t.suggestionsTitle}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PRODUCT_SUGGESTIONS.map((sug) => {
            const added = Boolean(addedSug[sug.id]);
            return (
              <div
                key={sug.id}
                className="farhati-card rounded-2xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <ProductPhoto
                    category={sug.photoKey}
                    alt={sug.name}
                    className="w-full h-32 rounded-none border-0 border-b border-[#E6DDD0]"
                  />
                  <div className="p-3.5 pb-1">
                    <h4 className="font-semibold text-xs sm:text-sm text-[#2B352C] line-clamp-1">
                      {sug.name}
                    </h4>
                    <div className="text-xs font-bold text-[#334A34] tabular-nums mt-1">
                      {formatDA(sug.priceDA, lang)}
                    </div>
                  </div>
                </div>
                <div className="p-3.5 pt-2">
                  <button
                    type="button"
                    disabled={added}
                    onClick={() => {
                      onSaveItem({
                        name: sug.name,
                        category: sug.category,
                        quantity: 1,
                        priceDA: sug.priceDA,
                        purchased: false,
                        artwork: sug.artwork,
                        photoKey: sug.photoKey,
                      });
                      setAddedSug((prev) => ({ ...prev, [sug.id]: true }));
                    }}
                    className={`min-h-[36px] w-full px-3 rounded-full text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                      added
                        ? "bg-[#DCE4D8] text-[#334A34]"
                        : "bg-[#334A34] hover:bg-[#283C29] text-white"
                    }`}
                  >
                    {added ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Plus className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {added ? t.addedToTrousseau : t.addToTrousseau}
                    </span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Add / Edit Trousseau Item Modal with Live Photo Preview */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? t.common.edit : t.trousseau.addBtn}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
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
              {t.trousseau.itemName}
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full min-h-[44px] px-4 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C] focus:outline-none focus:border-[#334A34]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#5A6559] mb-1.5">
                {t.trousseau.artworkLabel}
              </label>
              <select
                value={photoKey}
                onChange={(e) => {
                  const nextKey = e.target.value as PhotoCategory;
                  setPhotoKey(nextKey);
                  setCategory(PHOTO_TO_CATEGORY[nextKey]);
                }}
                className="w-full min-h-[44px] px-4 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C] focus:outline-none focus:border-[#334A34]"
              >
                {photoKeys.map((pk) => (
                  <option key={pk} value={pk}>
                    {t.trousseau.photoCategories[pk]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5A6559] mb-1.5">
                {t.checklist.category}
              </label>
              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as TrousseauCategory)
                }
                className="w-full min-h-[44px] px-4 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C] focus:outline-none focus:border-[#334A34]"
              >
                <option value="outfits">{t.trousseau.categories.outfits}</option>
                <option value="shoes_bags">
                  {t.trousseau.categories.shoes_bags}
                </option>
                <option value="jewelry">{t.trousseau.categories.jewelry}</option>
                <option value="beauty">{t.trousseau.categories.beauty}</option>
                <option value="home_linens">
                  {t.trousseau.categories.home_linens}
                </option>
                <option value="home_decor">
                  {t.trousseau.categories.home_decor}
                </option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#5A6559] mb-1.5">
                {t.trousseau.qty}
              </label>
              <input
                type="number"
                min={1}
                required
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-full min-h-[44px] px-4 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C] tabular-nums focus:outline-none focus:border-[#334A34]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5A6559] mb-1.5">
                {t.trousseau.priceDA}
              </label>
              <input
                type="number"
                min={0}
                step={500}
                required
                value={priceDA}
                onChange={(e) => setPriceDA(Number(e.target.value))}
                className="w-full min-h-[44px] px-4 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C] tabular-nums focus:outline-none focus:border-[#334A34]"
              />
            </div>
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
