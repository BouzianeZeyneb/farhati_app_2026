import React, { useMemo, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Clock,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import type {
  BudgetCategory,
  BudgetExpense,
  Language,
  PhotoCategory,
  TrousseauItem,
  WeddingEvent,
} from "../types";
import { TRANSLATIONS, formatDA, formatShortDate } from "../i18n";
import { type ArtworkType } from "../components/FarhatiArtwork";
import { ProductPhoto } from "../components/ProductPhoto";
import { Modal } from "../components/Modal";

/* Screen 6: Budget Management in Algerian Dinars (DA) */
export function BudgetScreen({
  lang,
  totalBudgetDA,
  expenses,
  trousseau,
  onUpdateTotalBudget,
  onSaveExpense,
  onDeleteExpense,
}: {
  lang: Language;
  totalBudgetDA: number;
  expenses: BudgetExpense[];
  trousseau: TrousseauItem[];
  onUpdateTotalBudget: (amountDA: number) => void;
  onSaveExpense: (exp: Omit<BudgetExpense, "id"> & { id?: string }) => void;
  onDeleteExpense: (id: string) => void;
}) {
  const t = TRANSLATIONS[lang];
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [budgetModalOpen, setBudgetModalOpen] = useState(false);
  const [editing, setEditing] = useState<BudgetExpense | null>(null);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<BudgetCategory>("venue");
  const [amountDA, setAmountDA] = useState(50000);
  const [date, setDate] = useState("2026-05-01");

  const [newTotalBudget, setNewTotalBudget] = useState(totalBudgetDA);

  const trousseauSpentDA = useMemo(
    () =>
      trousseau
        .filter((i) => i.purchased)
        .reduce((acc, i) => acc + i.priceDA * i.quantity, 0),
    [trousseau]
  );

  const expensesSpentDA = useMemo(
    () => expenses.reduce((acc, e) => acc + e.amountDA, 0),
    [expenses]
  );

  const totalSpentDA = trousseauSpentDA + expensesSpentDA;
  const remainingDA = totalBudgetDA - totalSpentDA;
  const spentRatio =
    totalBudgetDA > 0 ? Math.min(1, totalSpentDA / totalBudgetDA) : 0;

  const categoryBreakdown = useMemo(() => {
    const totals: Record<BudgetCategory, number> = {
      outfits: trousseauSpentDA,
      venue: 0,
      catering: 0,
      decor: 0,
      beauty: 0,
      other: 0,
    };
    for (const exp of expenses) {
      totals[exp.category] += exp.amountDA;
    }
    return (Object.keys(totals) as BudgetCategory[]).map((key) => ({
      key,
      label: t.budget.categories[key],
      amountDA: totals[key],
      percent: totalSpentDA > 0 ? Math.round((totals[key] / totalSpentDA) * 100) : 0,
    }));
  }, [expenses, trousseauSpentDA, totalSpentDA, t.budget.categories]);

  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const spentStroke = spentRatio * circumference;

  const openAddExpense = () => {
    setEditing(null);
    setTitle("");
    setCategory("catering");
    setAmountDA(45000);
    setDate("2026-05-01");
    setExpenseModalOpen(true);
  };

  const openEditExpense = (exp: BudgetExpense) => {
    setEditing(exp);
    setTitle(exp.title);
    setCategory(exp.category);
    setAmountDA(exp.amountDA);
    setDate(exp.date);
    setExpenseModalOpen(true);
  };

  const handleSaveExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSaveExpense({
      id: editing?.id,
      title: title.trim(),
      category,
      amountDA: Math.max(0, Number(amountDA) || 0),
      date,
      paid: true,
    });
    setExpenseModalOpen(false);
  };

  const handleSaveBudget = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateTotalBudget(Math.max(0, Number(newTotalBudget) || 0));
    setBudgetModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-semibold text-[#334A34]">
            {t.budget.title}
          </h2>
          <p className="text-xs text-[#6B7468] mt-1">{t.budget.includesTrousseau}</p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setNewTotalBudget(totalBudgetDA);
              setBudgetModalOpen(true);
            }}
            className="min-h-[44px] px-4 py-2 rounded-full border border-[#334A34]/30 text-[#334A34] hover:bg-[#F3ECE0] text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            {t.budget.editBudget}
          </button>
          <button
            type="button"
            onClick={openAddExpense}
            className="min-h-[44px] px-5 py-2 rounded-full bg-[#334A34] hover:bg-[#283C29] text-white text-sm font-medium inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>{t.budget.addBtn}</span>
          </button>
        </div>
      </div>

      {/* Top Row: Donut Chart + Category Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Donut Card matching Reference Screen 6 */}
        <div className="lg:col-span-5 farhati-card rounded-3xl p-6 flex flex-col items-center justify-between">
          <div className="relative w-44 h-44 flex items-center justify-center">
            <svg viewBox="0 0 150 150" className="w-full h-full -rotate-90">
              <circle
                cx="75"
                cy="75"
                r={radius}
                fill="none"
                stroke="#E8DFCF"
                strokeWidth="15"
              />
              <circle
                cx="75"
                cy="75"
                r={radius}
                fill="none"
                stroke={remainingDA < 0 ? "#9A3434" : "#4B664C"}
                strokeWidth="15"
                strokeDasharray={`${spentStroke} ${circumference}`}
                strokeLinecap="round"
                className="transition-all duration-500"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3">
              <span className="text-[11px] text-[#6B7468]">
                {t.budget.totalBudget}
              </span>
              <span className="text-lg font-bold text-[#2B352C] tabular-nums leading-tight mt-0.5">
                {formatDA(totalBudgetDA, lang)}
              </span>
            </div>
          </div>

          <div className="w-full space-y-2.5 mt-5 pt-4 border-t border-[#EDE4D5]">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#6B7468]">{t.budget.spent}</span>
              <span className="font-bold text-[#8F6F30] tabular-nums">
                {formatDA(totalSpentDA, lang)}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#6B7468]">{t.budget.remaining}</span>
              <span
                className={`font-bold tabular-nums ${
                  remainingDA < 0 ? "text-[#9A3434]" : "text-[#334A34]"
                }`}
              >
                {formatDA(remainingDA, lang)}
              </span>
            </div>
            <div
              className={`mt-2 flex items-center gap-2 text-xs font-medium pt-2 ${
                remainingDA < 0 ? "text-[#9A3434]" : "text-[#334A34]"
              }`}
            >
              {remainingDA < 0 ? (
                <AlertTriangle className="w-4 h-4 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              )}
              <span>
                {remainingDA < 0 ? t.budget.overBudget : t.budget.onBudget}
              </span>
            </div>
          </div>
        </div>

        {/* Category Progress Bars */}
        <div className="lg:col-span-7 farhati-card rounded-3xl p-6">
          <h3 className="font-display text-2xl font-semibold text-[#334A34] mb-4">
            {t.budget.categoriesTitle}
          </h3>
          <div className="space-y-4">
            {categoryBreakdown.map((cat) => (
              <div key={cat.key}>
                <div className="flex items-center justify-between text-sm mb-1.5">
                  <span className="font-medium text-[#2B352C]">{cat.label}</span>
                  <div className="flex items-center gap-2 tabular-nums">
                    <span className="text-xs text-[#6B7468]">
                      {formatDA(cat.amountDA, lang)}
                    </span>
                    <span className="text-xs font-semibold text-[#334A34] w-9 text-end">
                      {cat.percent}%
                    </span>
                  </div>
                </div>
                <div className="h-2.5 rounded-full bg-[#EDE4D5] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#4B664C] transition-all duration-500"
                    style={{ width: `${cat.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Expenses Ledger */}
      <div className="farhati-card rounded-3xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#EDE4D5] flex items-center justify-between">
          <h3 className="font-display text-2xl font-semibold text-[#334A34]">
            {t.budget.expensesTitle}
          </h3>
          <span className="text-xs text-[#6B7468] tabular-nums">
            {formatDA(trousseauSpentDA, lang)} ({t.nav.trousseau})
          </span>
        </div>

        <div className="divide-y divide-[#EDE4D5]">
          {expenses.map((exp) => (
            <div
              key={exp.id}
              className="px-6 py-4 flex items-center justify-between gap-4 hover:bg-[#FAF6EF]/60"
            >
              <div className="min-w-0 flex-1">
                <div className="font-medium text-sm text-[#2B352C] truncate">
                  {exp.title}
                </div>
                <div className="text-xs text-[#6B7468] mt-0.5 flex items-center gap-2">
                  <span>{t.budget.categories[exp.category]}</span>
                  <span aria-hidden="true">·</span>
                  <span>{formatShortDate(exp.date, lang)}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="font-bold text-sm text-[#334A34] tabular-nums">
                  {formatDA(exp.amountDA, lang)}
                </span>
                <button
                  type="button"
                  onClick={() => openEditExpense(exp)}
                  aria-label={t.common.edit}
                  className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-full text-[#6B7468] hover:bg-[#EFE7DA] cursor-pointer"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteExpense(exp.id)}
                  aria-label={t.common.delete}
                  className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-full text-[#8B5E5E] hover:bg-[#FDF2F2] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add / Edit Expense Modal */}
      <Modal
        open={expenseModalOpen}
        onClose={() => setExpenseModalOpen(false)}
        title={editing ? t.common.edit : t.budget.addBtn}
      >
        <form onSubmit={handleSaveExpense} className="space-y-4">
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
                {t.checklist.category}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as BudgetCategory)}
                className="w-full min-h-[44px] px-4 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C] focus:outline-none focus:border-[#334A34]"
              >
                <option value="venue">{t.budget.categories.venue}</option>
                <option value="catering">{t.budget.categories.catering}</option>
                <option value="decor">{t.budget.categories.decor}</option>
                <option value="beauty">{t.budget.categories.beauty}</option>
                <option value="outfits">{t.budget.categories.outfits}</option>
                <option value="other">{t.budget.categories.other}</option>
              </select>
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
                value={amountDA}
                onChange={(e) => setAmountDA(Number(e.target.value))}
                className="w-full min-h-[44px] px-4 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C] tabular-nums focus:outline-none focus:border-[#334A34]"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5A6559] mb-1.5">
              {t.planning.date}
            </label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full min-h-[44px] px-4 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C] focus:outline-none focus:border-[#334A34]"
            />
          </div>
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setExpenseModalOpen(false)}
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

      {/* Edit Total Budget Modal */}
      <Modal
        open={budgetModalOpen}
        onClose={() => setBudgetModalOpen(false)}
        title={t.budget.editBudget}
      >
        <form onSubmit={handleSaveBudget} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#5A6559] mb-1.5">
              {t.budget.totalBudget} ({t.common.currency})
            </label>
            <input
              type="number"
              min={0}
              step={10000}
              required
              value={newTotalBudget}
              onChange={(e) => setNewTotalBudget(Number(e.target.value))}
              className="w-full min-h-[46px] px-4 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-base font-semibold text-[#2B352C] tabular-nums focus:outline-none focus:border-[#334A34]"
            />
          </div>
          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setBudgetModalOpen(false)}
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

/* Screen 7: Planning Calendar & Timeline */
export function PlanningScreen({
  lang,
  events,
  onSaveEvent,
  onDeleteEvent,
}: {
  lang: Language;
  events: WeddingEvent[];
  onSaveEvent: (ev: Omit<WeddingEvent, "id"> & { id?: string }) => void;
  onDeleteEvent: (id: string) => void;
}) {
  const t = TRANSLATIONS[lang];
  const isRtl = lang === "ar";
  const [viewMode, setViewMode] = useState<"calendar" | "timeline">("calendar");
  const [currentMonth, setCurrentMonth] = useState(new Date(2026, 4, 1)); // May 2026
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<WeddingEvent | null>(null);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("2026-05-15");
  const [time, setTime] = useState("15:00");
  const [location, setLocation] = useState("");
  const [photoKey, setPhotoKey] = useState<PhotoCategory>("robes");

  const ARTWORK_BY_PHOTO: Record<PhotoCategory, ArtworkType> = {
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

  const locale = lang === "ar" ? "ar-DZ" : lang === "en" ? "en-US" : "fr-FR";
  const monthLabel = currentMonth.toLocaleDateString(locale, {
    month: "long",
    year: "numeric",
  });

  const weekdays = useMemo(() => {
    if (lang === "ar") return ["أحد", "إثنين", "ثلاثاء", "أربعاء", "خميس", "جمعة", "سبت"];
    if (lang === "en") return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    return ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];
  }, [lang]);

  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: Array<{ day: number | null; iso: string | null }> = [];
    for (let i = 0; i < firstDay; i++) {
      cells.push({ day: null, iso: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const mm = String(month + 1).padStart(2, "0");
      const dd = String(d).padStart(2, "0");
      cells.push({ day: d, iso: `${year}-${mm}-${dd}` });
    }
    return cells;
  }, [currentMonth]);

  const eventDateSet = useMemo(() => {
    return new Set(events.map((e) => e.date));
  }, [events]);

  const sortedEvents = useMemo(() => {
    const list = [...events].sort((a, b) => a.date.localeCompare(b.date));
    if (selectedDate) {
      return list.filter((e) => e.date === selectedDate);
    }
    return list;
  }, [events, selectedDate]);

  const openAdd = (presetDate?: string) => {
    setEditing(null);
    setTitle("");
    setDate(presetDate || selectedDate || "2026-05-20");
    setTime("15:00");
    setLocation("");
    setPhotoKey("robes");
    setModalOpen(true);
  };

  const openEdit = (ev: WeddingEvent) => {
    setEditing(ev);
    setTitle(ev.title);
    setDate(ev.date);
    setTime(ev.time);
    setLocation(ev.location);
    setPhotoKey(ev.photoKey || "decoration");
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSaveEvent({
      id: editing?.id,
      title: title.trim(),
      date,
      time,
      location: location.trim() || "Alger",
      artwork: ARTWORK_BY_PHOTO[photoKey],
      photoKey,
    });
    setModalOpen(false);
  };

  const PrevIcon = isRtl ? ChevronRight : ChevronLeft;
  const NextIcon = isRtl ? ChevronLeft : ChevronRight;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="font-display text-3xl font-semibold text-[#334A34]">
          {t.planning.title}
        </h2>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#EFE7DA] border border-[#E2D6C3]">
            <button
              type="button"
              onClick={() => setViewMode("calendar")}
              className={`min-h-[38px] px-4 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === "calendar"
                  ? "bg-[#334A34] text-white"
                  : "text-[#5A6559]"
              }`}
            >
              {t.planning.calendarTab}
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedDate(null);
                setViewMode("timeline");
              }}
              className={`min-h-[38px] px-4 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === "timeline"
                  ? "bg-[#334A34] text-white"
                  : "text-[#5A6559]"
              }`}
            >
              {t.planning.timelineTab}
            </button>
          </div>

          <button
            type="button"
            onClick={() => openAdd()}
            className="min-h-[44px] px-5 py-2 rounded-full bg-[#334A34] hover:bg-[#283C29] text-white text-sm font-medium inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>{t.planning.addBtn}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {viewMode === "calendar" && (
          <div className="lg:col-span-6 farhati-card rounded-3xl p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <button
                type="button"
                aria-label="Previous month"
                onClick={() =>
                  setCurrentMonth(
                    new Date(
                      currentMonth.getFullYear(),
                      currentMonth.getMonth() - 1,
                      1
                    )
                  )
                }
                className="min-h-[40px] min-w-[40px] rounded-full flex items-center justify-center hover:bg-[#F3ECE0] text-[#334A34] cursor-pointer"
              >
                <PrevIcon className="w-5 h-5" />
              </button>
              <h3 className="font-display text-2xl font-semibold text-[#334A34] capitalize">
                {monthLabel}
              </h3>
              <button
                type="button"
                aria-label="Next month"
                onClick={() =>
                  setCurrentMonth(
                    new Date(
                      currentMonth.getFullYear(),
                      currentMonth.getMonth() + 1,
                      1
                    )
                  )
                }
                className="min-h-[40px] min-w-[40px] rounded-full flex items-center justify-center hover:bg-[#F3ECE0] text-[#334A34] cursor-pointer"
              >
                <NextIcon className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-[#7A9175] mb-2">
              {weekdays.map((wd) => (
                <div key={wd} className="py-1.5">
                  {wd}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {calendarDays.map((cell, idx) => {
                if (!cell.day || !cell.iso) {
                  return <div key={`empty-${idx}`} className="h-10" />;
                }
                const hasEvent = eventDateSet.has(cell.iso);
                const isSelected = selectedDate === cell.iso;
                return (
                  <button
                    key={cell.iso}
                    type="button"
                    onClick={() =>
                      setSelectedDate(isSelected ? null : cell.iso)
                    }
                    className={`h-10 rounded-full text-sm font-medium tabular-nums flex flex-col items-center justify-center transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-[#334A34] text-white"
                        : hasEvent
                          ? "bg-[#DCE4D8] text-[#334A34] font-bold ring-1 ring-[#334A34]/35"
                          : "text-[#2B352C] hover:bg-[#F3ECE0]"
                    }`}
                  >
                    <span>{cell.day}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Upcoming Events / Timeline */}
        <div
          className={
            viewMode === "calendar" ? "lg:col-span-6 space-y-3" : "lg:col-span-12 space-y-3"
          }
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display text-2xl font-semibold text-[#334A34]">
              {selectedDate
                ? `${t.planning.upcomingEvents} · ${formatShortDate(selectedDate, lang)}`
                : t.planning.upcomingEvents}
            </h3>
            {selectedDate && (
              <button
                type="button"
                onClick={() => setSelectedDate(null)}
                className="text-xs font-medium text-[#334A34] hover:underline cursor-pointer"
              >
                {t.filters.all}
              </button>
            )}
          </div>

          {sortedEvents.length === 0 ? (
            <div className="farhati-card rounded-3xl p-8 text-center">
              <p className="text-sm text-[#6B7468]">{t.planning.noEventsDay}</p>
              <button
                type="button"
                onClick={() => openAdd(selectedDate || undefined)}
                className="mt-4 min-h-[42px] px-5 rounded-full bg-[#334A34] text-white text-xs font-medium cursor-pointer"
              >
                {t.planning.addBtn}
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {sortedEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="farhati-card rounded-2xl p-4 flex items-center gap-4"
                >
                  <ProductPhoto
                    category={ev.photoKey || "decoration"}
                    alt={ev.title}
                    className="w-20 h-20 rounded-2xl"
                  />
                  <div className="min-w-0 flex-1">
                    <h4 className="font-semibold text-sm sm:text-base text-[#2B352C] truncate">
                      {ev.title}
                    </h4>
                    <div className="text-xs text-[#6B7468] mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-[#7A9175]" />
                        {formatShortDate(ev.date, lang)} · {ev.time}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#7A9175]" />
                        {ev.location}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEdit(ev)}
                      aria-label={t.common.edit}
                      className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-full text-[#6B7468] hover:bg-[#EFE7DA] cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteEvent(ev.id)}
                      aria-label={t.common.delete}
                      className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-full text-[#8B5E5E] hover:bg-[#FDF2F2] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Event Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? t.common.edit : t.planning.addBtn}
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
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#5A6559] mb-1.5">
                {t.planning.date}
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full min-h-[44px] px-4 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C] focus:outline-none focus:border-[#334A34]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5A6559] mb-1.5">
                {t.planning.time}
              </label>
              <input
                type="time"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full min-h-[44px] px-4 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C] focus:outline-none focus:border-[#334A34]"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#5A6559] mb-1.5">
                {t.planning.location}
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Alger"
                className="w-full min-h-[44px] px-4 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C] focus:outline-none focus:border-[#334A34]"
              />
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
                <option value="robes">{t.trousseau.photoCategories.robes}</option>
                <option value="vetements">{t.trousseau.photoCategories.vetements}</option>
                <option value="decoration">{t.trousseau.photoCategories.decoration}</option>
                <option value="literie">{t.trousseau.photoCategories.literie}</option>
                <option value="linge">{t.trousseau.photoCategories.linge}</option>
                <option value="maquillage">{t.trousseau.photoCategories.maquillage}</option>
                <option value="bijoux">{t.trousseau.photoCategories.bijoux}</option>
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
