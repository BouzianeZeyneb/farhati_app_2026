import React, { useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  BarChart3,
  Camera,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileText,
  Pencil,
  Plus,
  Receipt,
  ShieldAlert,
  SlidersHorizontal,
  Trash2,
  X,
} from "lucide-react";
import { FloralDecor } from "../components/FloralDecor";
import { formatMoneyDA, getModulesCopy } from "../i18n/modules";
import type { RouteScreenProps } from "../routes";
import {
  type StoreBudgetCategory,
  type StoreBudgetExpense,
  type StoreEstimatedCost,
  useFarhatiStore,
} from "../store/farhatiStore";
import { resizeImageFileToDataUrl } from "../utils/imagePicker";
import { BUDGET_CATEGORY_COLORS } from "./BudgetAIScreen";

type BudgetDetailTab =
  | "details"
  | "expenses"
  | "estimated"
  | "categories"
  | "stats"
  | "alerts";

const CATEGORY_ORDER: StoreBudgetCategory[] = [
  "trousseau",
  "beaute",
  "decoration",
  "salle",
  "traiteur",
  "autre",
];

const ALERT_RED = "#9A3434";

export function BudgetDetailScreen({ navigate, goBack }: RouteScreenProps) {
  const {
    data,
    stats,
    addBudgetExpense,
    updateBudgetExpense,
    toggleBudgetExpensePaid,
    deleteBudgetExpense,
    addEstimatedCost,
    updateEstimatedCost,
    deleteEstimatedCost,
    markEstimatedCostPurchased,
    setCategoryCap,
  } = useFarhatiStore();

  const lang = data.profil.language || "fr";
  const copy = getModulesCopy(lang);
  const isRtl = lang === "ar";
  const BackIcon = isRtl ? ChevronRight : ChevronLeft;

  const [activeTab, setActiveTab] = useState<BudgetDetailTab>("details");

  // Expense Add/Edit modal state
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] =
    useState<StoreBudgetExpense | null>(null);
  const [expTitle, setExpTitle] = useState("");
  const [expCategory, setExpCategory] =
    useState<StoreBudgetCategory>("trousseau");
  const [expAmount, setExpAmount] = useState("");
  const [expDate, setExpDate] = useState(new Date().toISOString().slice(0, 10));
  const [expVendor, setExpVendor] = useState("");
  const [expNote, setExpNote] = useState("");
  const [expPaid, setExpPaid] = useState(true);
  const [expReceipt, setExpReceipt] = useState<string | undefined>(undefined);
  const receiptInputRef = useRef<HTMLInputElement | null>(null);

  // Receipt lightbox preview
  const [previewReceipt, setPreviewReceipt] = useState<string | null>(null);

  // Estimated Cost Add/Edit modal state
  const [estModalOpen, setEstModalOpen] = useState(false);
  const [editingEst, setEditingEst] = useState<StoreEstimatedCost | null>(null);
  const [estTitle, setEstTitle] = useState("");
  const [estCategory, setEstCategory] =
    useState<StoreBudgetCategory>("trousseau");
  const [estAmount, setEstAmount] = useState("");
  const [estVendor, setEstVendor] = useState("");
  const [estNote, setEstNote] = useState("");

  // Category Cap Edit modal state
  const [capModalCategory, setCapModalCategory] =
    useState<StoreBudgetCategory | null>(null);
  const [capInput, setCapInput] = useState("");

  const estimatedCosts = data.budget.estimatedCosts || [];
  const categoryCaps = data.budget.categoryCaps || {};

  const unpaidExpenses = useMemo(
    () => data.budget.expenses.filter((e) => !e.paid),
    [data.budget.expenses]
  );
  const unpaidTotalDA = useMemo(
    () => unpaidExpenses.reduce((acc, e) => acc + Math.max(0, e.amountDA), 0),
    [unpaidExpenses]
  );

  const estimatedPendingTotalDA = useMemo(
    () =>
      estimatedCosts
        .filter((e) => !e.purchased)
        .reduce((acc, e) => acc + Math.max(0, e.estimatedAmountDA), 0),
    [estimatedCosts]
  );

  const projectedRemainingDA =
    stats.remainingBudgetDA - estimatedPendingTotalDA - unpaidTotalDA;

  const rawPercent =
    stats.totalBudgetDA > 0
      ? Math.round((stats.totalSpentDA / stats.totalBudgetDA) * 100)
      : 0;
  const isOver50 = stats.totalBudgetDA > 0 && rawPercent > 50;
  const isOver100 =
    stats.totalBudgetDA > 0 && stats.totalSpentDA > stats.totalBudgetDA;

  const categoryStats = useMemo(() => {
    const spentMap: Record<StoreBudgetCategory, number> = {
      trousseau: stats.trousseauSpentDA,
      beaute: 0,
      decoration: 0,
      salle: 0,
      traiteur: 0,
      autre: 0,
    };
    for (const exp of data.budget.expenses) {
      if (exp.paid) {
        spentMap[exp.category] =
          (spentMap[exp.category] || 0) + Math.max(0, exp.amountDA);
      }
    }
    return CATEGORY_ORDER.map((key) => {
      const spent = spentMap[key] || 0;
      const cap = categoryCaps[key] || 0;
      const capExceeded = cap > 0 && spent > cap;
      const sharePercent =
        stats.totalSpentDA > 0
          ? Math.round((spent / stats.totalSpentDA) * 100)
          : 0;
      const capPercent =
        cap > 0 ? Math.min(100, Math.round((spent / cap) * 100)) : sharePercent;
      return {
        key,
        label: copy.budget.categories[key],
        color: BUDGET_CATEGORY_COLORS[key],
        spent,
        cap,
        capExceeded,
        sharePercent,
        capPercent,
      };
    });
  }, [
    data.budget.expenses,
    categoryCaps,
    stats.trousseauSpentDA,
    stats.totalSpentDA,
    copy.budget.categories,
  ]);

  const topCategory = useMemo(() => {
    return [...categoryStats].sort((a, b) => b.spent - a.spent)[0];
  }, [categoryStats]);

  const avgExpenseDA = useMemo(() => {
    if (data.budget.expenses.length === 0) return 0;
    const sum = data.budget.expenses.reduce(
      (acc, e) => acc + Math.max(0, e.amountDA),
      0
    );
    return Math.round(sum / data.budget.expenses.length);
  }, [data.budget.expenses]);

  const alertsList = useMemo(() => {
    const alerts: Array<{
      id: string;
      severity: "critical" | "warning";
      title: string;
      detail: string;
    }> = [];
    if (isOver100) {
      alerts.push({
        id: "over-100",
        severity: "critical",
        title: copy.budget.alert100Title,
        detail: copy.budget.alert100Body,
      });
    } else if (isOver50) {
      alerts.push({
        id: "over-50",
        severity: "warning",
        title: copy.budget.alert50Title,
        detail: copy.budget.alert50Body,
      });
    }
    for (const cat of categoryStats) {
      if (cat.capExceeded) {
        alerts.push({
          id: `cap-${cat.key}`,
          severity: "critical",
          title: `${copy.budget.capAlertPrefix} ${cat.label}`,
          detail: `${formatMoneyDA(cat.spent, lang)} / ${formatMoneyDA(cat.cap, lang)}`,
        });
      }
    }
    for (const exp of unpaidExpenses) {
      alerts.push({
        id: `unpaid-${exp.id}`,
        severity: "warning",
        title: `${copy.budget.unpaidAlertPrefix} : ${exp.title}`,
        detail: `${formatMoneyDA(exp.amountDA, lang)}${exp.date ? ` · ${exp.date}` : ""}`,
      });
    }
    return alerts;
  }, [
    isOver100,
    isOver50,
    categoryStats,
    unpaidExpenses,
    copy.budget,
    lang,
  ]);

  // Expense Modal Helpers
  const openAddExpense = () => {
    setEditingExpense(null);
    setExpTitle("");
    setExpCategory("trousseau");
    setExpAmount("");
    setExpDate(new Date().toISOString().slice(0, 10));
    setExpVendor("");
    setExpNote("");
    setExpPaid(true);
    setExpReceipt(undefined);
    setExpenseModalOpen(true);
  };

  const openEditExpense = (exp: StoreBudgetExpense) => {
    setEditingExpense(exp);
    setExpTitle(exp.title);
    setExpCategory(exp.category);
    setExpAmount(String(exp.amountDA));
    setExpDate(exp.date || new Date().toISOString().slice(0, 10));
    setExpVendor(exp.vendor || "");
    setExpNote(exp.note || "");
    setExpPaid(exp.paid);
    setExpReceipt(exp.receiptPhoto);
    setExpenseModalOpen(true);
  };

  const handleReceiptChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const dataUrl = await resizeImageFileToDataUrl(file, 800, 0.8);
      setExpReceipt(dataUrl);
    } catch {
      // Ignore invalid image file
    }
  };

  const handleSaveExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expTitle.trim()) return;
    const payload = {
      title: expTitle.trim(),
      category: expCategory,
      amountDA: Math.max(0, Number(expAmount) || 0),
      date: expDate || new Date().toISOString().slice(0, 10),
      paid: expPaid,
      vendor: expVendor.trim() || undefined,
      note: expNote.trim() || undefined,
      receiptPhoto: expReceipt,
    };
    if (editingExpense) {
      updateBudgetExpense(editingExpense.id, payload);
    } else {
      addBudgetExpense(payload);
    }
    setExpenseModalOpen(false);
  };

  // Estimated Cost Modal Helpers
  const openAddEstimated = () => {
    setEditingEst(null);
    setEstTitle("");
    setEstCategory("trousseau");
    setEstAmount("");
    setEstVendor("");
    setEstNote("");
    setEstModalOpen(true);
  };

  const openEditEstimated = (item: StoreEstimatedCost) => {
    setEditingEst(item);
    setEstTitle(item.title);
    setEstCategory(item.category);
    setEstAmount(String(item.estimatedAmountDA));
    setEstVendor(item.vendor || "");
    setEstNote(item.note || "");
    setEstModalOpen(true);
  };

  const handleSaveEstimated = (e: React.FormEvent) => {
    e.preventDefault();
    if (!estTitle.trim()) return;
    const payload = {
      title: estTitle.trim(),
      category: estCategory,
      estimatedAmountDA: Math.max(0, Number(estAmount) || 0),
      vendor: estVendor.trim() || undefined,
      note: estNote.trim() || undefined,
      purchased: editingEst ? editingEst.purchased : false,
    };
    if (editingEst) {
      updateEstimatedCost(editingEst.id, payload);
    } else {
      addEstimatedCost(payload);
    }
    setEstModalOpen(false);
  };

  // Category Cap Modal Helpers
  const openCapModal = (cat: StoreBudgetCategory) => {
    setCapModalCategory(cat);
    setCapInput(String(categoryCaps[cat] || ""));
  };

  const handleSaveCap = (e: React.FormEvent) => {
    e.preventDefault();
    if (!capModalCategory) return;
    setCategoryCap(capModalCategory, Math.max(0, Number(capInput) || 0));
    setCapModalCategory(null);
  };

  const TABS: Array<{ id: BudgetDetailTab; label: string }> = [
    { id: "details", label: copy.budget.tabs.details },
    { id: "expenses", label: copy.budget.tabs.expenses },
    { id: "estimated", label: copy.budget.tabs.estimated },
    { id: "categories", label: copy.budget.tabs.categories },
    { id: "stats", label: copy.budget.tabs.stats },
    { id: "alerts", label: copy.budget.tabs.alerts },
  ];

  return (
    <div className="relative grow shrink-0 min-h-full flex flex-col gap-3.5 pb-3">
      <FloralDecor variant="blush-shell" />

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between pt-0.5">
        <button
          type="button"
          onClick={() => (goBack ? goBack() : navigate("budget"))}
          aria-label={copy.common.back}
          className="w-10 h-10 -ml-1 rounded-full flex items-center justify-center text-[var(--farhati-ink)] hover:bg-white/60 transition-colors cursor-pointer"
        >
          <BackIcon className="w-6 h-6" strokeWidth={1.9} />
        </button>

        <h1 className="font-display text-[23px] font-bold text-[var(--farhati-ink)] tracking-tight text-center">
          {copy.budget.detailScreenTitle}
        </h1>

        <button
          type="button"
          onClick={
            activeTab === "estimated" ? openAddEstimated : openAddExpense
          }
          aria-label={copy.common.add}
          className="w-10 h-10 -mr-1 rounded-full bg-[#355B46] text-white flex items-center justify-center shadow-xs hover:bg-[#273B28] transition-colors cursor-pointer"
        >
          <Plus className="w-5 h-5" />
        </button>
      </header>

      {/* 6 Scrollable Pill Tabs */}
      <div
        role="tablist"
        aria-label={copy.budget.detailScreenTitle}
        className="relative z-10 flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1 no-scrollbar"
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          const badgeCount =
            tab.id === "alerts" && alertsList.length > 0
              ? alertsList.length
              : 0;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`h-9 px-3.5 rounded-full text-[12.5px] font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                isActive
                  ? "bg-[#355B46] text-white shadow-xs"
                  : "bg-[#FFF9F9]/85 text-[var(--farhati-ink)] border border-[var(--farhati-card-border)] hover:bg-white"
              }`}
            >
              <span>{tab.label}</span>
              {badgeCount > 0 && (
                <span
                  className={`min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center ${
                    isActive
                      ? "bg-[#9A3434] text-white"
                      : "bg-[#9A3434] text-white"
                  }`}
                >
                  {badgeCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* TAB 1: DÉTAILS */}
      {activeTab === "details" && (
        <div className="relative z-10 flex flex-col gap-3">
          <section className="farhati-blush-card p-4 space-y-2.5">
            <h2 className="text-[15px] font-bold text-[var(--farhati-ink)]">
              {copy.budget.detailsSummaryTitle}
            </h2>
            <div className="space-y-2 text-[13px]">
              <div className="flex items-center justify-between">
                <span className="text-[var(--farhati-ink-muted)]">
                  {copy.budget.totalBudgetLabel}
                </span>
                <span className="font-bold text-[var(--farhati-ink)] tabular-nums">
                  {formatMoneyDA(stats.totalBudgetDA, lang)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--farhati-ink-muted)]">
                  {copy.budget.trousseauSpentLabel}
                </span>
                <span className="font-semibold text-[#355B46] tabular-nums">
                  {formatMoneyDA(stats.trousseauSpentDA, lang)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--farhati-ink-muted)]">
                  {copy.budget.expensesSpentLabel}
                </span>
                <span className="font-semibold text-[#355B46] tabular-nums">
                  {formatMoneyDA(stats.expensesSpentDA, lang)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--farhati-ink-muted)]">
                  {copy.budget.estimatedPendingLabel}
                </span>
                <span className="font-semibold text-[#C6A66B] tabular-nums">
                  {formatMoneyDA(estimatedPendingTotalDA, lang)}
                </span>
              </div>
              <div className="pt-2 border-t border-[var(--farhati-card-border)] flex items-center justify-between">
                <span className="font-semibold text-[var(--farhati-ink)]">
                  {copy.budget.projectedRemainingLabel}
                </span>
                <span
                  className="font-bold tabular-nums"
                  style={{
                    color: projectedRemainingDA < 0 ? ALERT_RED : "#355B46",
                  }}
                >
                  {formatMoneyDA(projectedRemainingDA, lang)}
                </span>
              </div>
            </div>
          </section>

          <section className="farhati-blush-card p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-bold text-[var(--farhati-ink)]">
                {copy.budget.recentActivityTitle}
              </h2>
              <button
                type="button"
                onClick={() => setActiveTab("expenses")}
                className="text-[12px] font-semibold text-[#355B46] hover:underline cursor-pointer"
              >
                {copy.budget.tabs.expenses}
              </button>
            </div>
            {data.budget.expenses.length === 0 ? (
              <p className="text-[12.5px] text-[var(--farhati-ink-muted)] py-2">
                {copy.budget.noExpenses}
              </p>
            ) : (
              <div className="divide-y divide-[var(--farhati-card-border)]/70">
                {data.budget.expenses.slice(0, 5).map((exp) => (
                  <div
                    key={exp.id}
                    className="py-2.5 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-[13.5px] font-semibold text-[var(--farhati-ink)] truncate">
                        {exp.title}
                      </p>
                      <p className="text-[11.5px] text-[var(--farhati-ink-muted)] truncate">
                        {copy.budget.categories[exp.category]}
                        {exp.vendor ? ` · ${exp.vendor}` : ""}
                      </p>
                    </div>
                    <span
                      className="text-[13px] font-bold tabular-nums shrink-0"
                      style={{ color: exp.paid ? "#355B46" : "#C6A66B" }}
                    >
                      {formatMoneyDA(exp.amountDA, lang)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 2: DÉPENSES */}
      {activeTab === "expenses" && (
        <div className="relative z-10 flex flex-col gap-3">
          <button
            type="button"
            onClick={openAddExpense}
            className="farhati-btn-primary h-11 px-5 text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{copy.budget.addExpenseBtn}</span>
          </button>

          {data.budget.expenses.length === 0 ? (
            <div className="farhati-blush-card p-6 text-center text-[13px] text-[var(--farhati-ink-muted)]">
              {copy.budget.noExpenses}
            </div>
          ) : (
            <div className="space-y-2.5">
              {data.budget.expenses.map((exp) => (
                <div
                  key={exp.id}
                  className="farhati-blush-card p-3.5 flex flex-col gap-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5 min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => toggleBudgetExpensePaid(exp.id)}
                        aria-label={
                          exp.paid
                            ? copy.budget.paidLabel
                            : copy.budget.unpaidLabel
                        }
                        className={`mt-0.5 w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                          exp.paid
                            ? "bg-[#355B46] text-white"
                            : "bg-white border border-[var(--farhati-card-border)]"
                        }`}
                      >
                        {exp.paid && <Check className="w-3.5 h-3.5" />}
                      </button>

                      <div className="min-w-0 flex-1">
                        <p className="text-[14px] font-bold text-[var(--farhati-ink)] truncate">
                          {exp.title}
                        </p>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11.5px] text-[var(--farhati-ink-muted)] mt-0.5">
                          <span
                            className="inline-flex items-center gap-1 font-medium"
                            style={{
                              color: BUDGET_CATEGORY_COLORS[exp.category],
                            }}
                          >
                            {copy.budget.categories[exp.category]}
                          </span>
                          {exp.date && <span>· {exp.date}</span>}
                          {exp.vendor && <span>· {exp.vendor}</span>}
                        </div>
                        {exp.note && (
                          <p className="text-[11.5px] text-[var(--farhati-ink-muted)] mt-1 flex items-start gap-1">
                            <FileText className="w-3 h-3 shrink-0 mt-0.5" />
                            <span>{exp.note}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="text-end shrink-0">
                      <span className="block text-[14px] font-bold text-[#355B46] tabular-nums">
                        {formatMoneyDA(exp.amountDA, lang)}
                      </span>
                      <span
                        className={`inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full mt-0.5 ${
                          exp.paid
                            ? "bg-[#DCE4D8] text-[#355B46]"
                            : "bg-[#F5EAE7] text-[#9A3434]"
                        }`}
                      >
                        {exp.paid
                          ? copy.budget.paidLabel
                          : copy.budget.unpaidLabel}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1.5 border-t border-[var(--farhati-card-border)]/60">
                    <div>
                      {exp.receiptPhoto && (
                        <button
                          type="button"
                          onClick={() =>
                            setPreviewReceipt(exp.receiptPhoto || null)
                          }
                          className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[#355B46] hover:underline cursor-pointer"
                        >
                          <Receipt className="w-3.5 h-3.5 text-[#C6A66B]" />
                          <span>{copy.budget.receiptLabel}</span>
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditExpense(exp)}
                        aria-label={copy.common.edit}
                        className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--farhati-ink-muted)] hover:bg-[#F5EAE7] cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteBudgetExpense(exp.id)}
                        aria-label={copy.common.delete}
                        className="w-8 h-8 rounded-full flex items-center justify-center text-[#9A3434] hover:bg-[#9A3434]/10 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: COÛTS ESTIMÉS */}
      {activeTab === "estimated" && (
        <div className="relative z-10 flex flex-col gap-3">
          <button
            type="button"
            onClick={openAddEstimated}
            className="farhati-btn-primary h-11 px-5 text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{copy.budget.addEstimatedBtn}</span>
          </button>

          {estimatedCosts.length === 0 ? (
            <div className="farhati-blush-card p-6 text-center text-[13px] text-[var(--farhati-ink-muted)]">
              {copy.budget.noEstimated}
            </div>
          ) : (
            <div className="space-y-2.5">
              {estimatedCosts.map((item) => (
                <div
                  key={item.id}
                  className="farhati-blush-card p-3.5 flex flex-col gap-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-[14px] font-bold truncate ${
                          item.purchased
                            ? "line-through text-[var(--farhati-ink-muted)]"
                            : "text-[var(--farhati-ink)]"
                        }`}
                      >
                        {item.title}
                      </p>
                      <p className="text-[11.5px] text-[var(--farhati-ink-muted)] mt-0.5">
                        {copy.budget.categories[item.category]}
                        {item.vendor ? ` · ${item.vendor}` : ""}
                      </p>
                      {item.note && (
                        <p className="text-[11.5px] text-[var(--farhati-ink-muted)] mt-0.5">
                          {item.note}
                        </p>
                      )}
                    </div>

                    <span className="text-[14px] font-bold text-[#C6A66B] tabular-nums shrink-0">
                      {formatMoneyDA(item.estimatedAmountDA, lang)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--farhati-card-border)]/60">
                    <button
                      type="button"
                      onClick={() => markEstimatedCostPurchased(item.id)}
                      className={`h-8 px-3 rounded-full text-[12px] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                        item.purchased
                          ? "bg-[#DCE4D8] text-[#355B46]"
                          : "bg-[#355B46] text-white hover:bg-[#273B28]"
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>
                        {item.purchased
                          ? copy.budget.purchasedBadge
                          : copy.budget.markPurchasedBtn}
                      </span>
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditEstimated(item)}
                        aria-label={copy.common.edit}
                        className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--farhati-ink-muted)] hover:bg-[#F5EAE7] cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteEstimatedCost(item.id)}
                        aria-label={copy.common.delete}
                        className="w-8 h-8 rounded-full flex items-center justify-center text-[#9A3434] hover:bg-[#9A3434]/10 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: CATÉGORIES (Plafonds personnalisables) */}
      {activeTab === "categories" && (
        <div className="relative z-10 space-y-2.5">
          {categoryStats.map((cat) => (
            <div
              key={cat.key}
              className="farhati-blush-card p-3.5 flex flex-col gap-2"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-3 h-3 rounded-full shrink-0"
                    style={{ backgroundColor: cat.color }}
                  />
                  <span className="text-[14px] font-bold text-[var(--farhati-ink)] truncate">
                    {cat.label}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => openCapModal(cat.key)}
                  className="h-7 px-2.5 rounded-full bg-[#FAF8F2] border border-[var(--farhati-card-border)] text-[11px] font-semibold text-[#355B46] inline-flex items-center gap-1 hover:border-[#C6A66B] cursor-pointer shrink-0"
                >
                  <SlidersHorizontal className="w-3 h-3" />
                  <span>{copy.budget.editCapBtn}</span>
                </button>
              </div>

              <div className="flex items-center justify-between text-[12px] tabular-nums">
                <span
                  className="font-bold"
                  style={{ color: cat.capExceeded ? ALERT_RED : "#355B46" }}
                >
                  {formatMoneyDA(cat.spent, lang)}
                </span>
                <span className="text-[var(--farhati-ink-muted)]">
                  {cat.cap > 0
                    ? `${copy.budget.categoryCapLabel}: ${formatMoneyDA(cat.cap, lang)}`
                    : copy.budget.noCapSet}
                </span>
              </div>

              <div className="h-2 rounded-full bg-[#EFE3D5] overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${cat.capPercent}%`,
                    backgroundColor: cat.capExceeded ? ALERT_RED : cat.color,
                  }}
                />
              </div>

              {cat.capExceeded && (
                <span className="text-[11px] font-semibold text-[#9A3434] inline-flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>{copy.budget.capExceededBadge}</span>
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      {/* TAB 5: STATISTIQUES */}
      {activeTab === "stats" && (
        <div className="relative z-10 space-y-3">
          <div className="grid grid-cols-2 gap-2.5">
            <div className="farhati-blush-card p-3.5">
              <span className="text-[11px] font-medium text-[var(--farhati-ink-muted)]">
                {copy.budget.statsAvgExpense}
              </span>
              <p className="text-[16px] font-bold text-[#355B46] tabular-nums mt-1">
                {formatMoneyDA(avgExpenseDA, lang)}
              </p>
            </div>
            <div className="farhati-blush-card p-3.5">
              <span className="text-[11px] font-medium text-[var(--farhati-ink-muted)]">
                {copy.budget.statsTrousseauShare}
              </span>
              <p className="text-[16px] font-bold text-[#C6A66B] tabular-nums mt-1">
                {stats.totalSpentDA > 0
                  ? Math.round(
                      (stats.trousseauSpentDA / stats.totalSpentDA) * 100
                    )
                  : 0}
                %
              </p>
            </div>
            <div className="farhati-blush-card p-3.5 col-span-2 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-medium text-[var(--farhati-ink-muted)]">
                  {copy.budget.statsTopCategory}
                </span>
                <p className="text-[15px] font-bold text-[var(--farhati-ink)] mt-0.5">
                  {topCategory && topCategory.spent > 0
                    ? topCategory.label
                    : copy.common.none}
                </p>
              </div>
              <span className="text-[15px] font-bold text-[#355B46] tabular-nums">
                {topCategory && topCategory.spent > 0
                  ? formatMoneyDA(topCategory.spent, lang)
                  : "0 DA"}
              </span>
            </div>
          </div>

          {/* Paid vs Unpaid vs Estimated Visual Bar */}
          <section className="farhati-blush-card p-4 space-y-3">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#355B46]" />
              <h2 className="text-[14.5px] font-bold text-[var(--farhati-ink)]">
                {copy.budget.statsPaidVsUnpaid}
              </h2>
            </div>

            {(() => {
              const totalCommitted =
                stats.totalSpentDA + unpaidTotalDA + estimatedPendingTotalDA;
              const pPaid =
                totalCommitted > 0
                  ? Math.round((stats.totalSpentDA / totalCommitted) * 100)
                  : 0;
              const pUnpaid =
                totalCommitted > 0
                  ? Math.round((unpaidTotalDA / totalCommitted) * 100)
                  : 0;
              const pEst = Math.max(0, 100 - pPaid - pUnpaid);
              return (
                <>
                  <div className="h-3.5 rounded-full bg-[#EFE3D5] overflow-hidden flex">
                    {pPaid > 0 && (
                      <div
                        style={{ width: `${pPaid}%`, backgroundColor: "#355B46" }}
                      />
                    )}
                    {pUnpaid > 0 && (
                      <div
                        style={{
                          width: `${pUnpaid}%`,
                          backgroundColor: "#9A3434",
                        }}
                      />
                    )}
                    {pEst > 0 && (
                      <div
                        style={{ width: `${pEst}%`, backgroundColor: "#C6A66B" }}
                      />
                    )}
                  </div>

                  <div className="space-y-1.5 text-[12px]">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#355B46]" />
                        {copy.budget.paidLabel}
                      </span>
                      <span className="font-semibold tabular-nums">
                        {formatMoneyDA(stats.totalSpentDA, lang)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#9A3434]" />
                        {copy.budget.unpaidLabel}
                      </span>
                      <span className="font-semibold tabular-nums">
                        {formatMoneyDA(unpaidTotalDA, lang)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#C6A66B]" />
                        {copy.budget.tabs.estimated}
                      </span>
                      <span className="font-semibold tabular-nums">
                        {formatMoneyDA(estimatedPendingTotalDA, lang)}
                      </span>
                    </div>
                  </div>
                </>
              );
            })()}
          </section>
        </div>
      )}

      {/* TAB 6: ALERTES */}
      {activeTab === "alerts" && (
        <div className="relative z-10 space-y-2.5">
          {alertsList.length === 0 ? (
            <div className="farhati-blush-card p-6 text-center flex flex-col items-center gap-2">
              <CheckCircle2 className="w-9 h-9 text-[#355B46]" />
              <p className="text-[14.5px] font-bold text-[var(--farhati-ink)]">
                {copy.budget.noAlertsTitle}
              </p>
              <p className="text-[12.5px] text-[var(--farhati-ink-muted)]">
                {copy.budget.noAlertsBody}
              </p>
            </div>
          ) : (
            alertsList.map((alert) => (
              <div
                key={alert.id}
                className={`rounded-2xl p-3.5 border flex items-start gap-2.5 ${
                  alert.severity === "critical"
                    ? "bg-[#9A3434]/10 border-[#9A3434]/40 text-[#9A3434]"
                    : "bg-[#FFFDF9] border-[#C6A66B]/50 text-[var(--farhati-ink)]"
                }`}
              >
                <ShieldAlert
                  className={`w-5 h-5 shrink-0 mt-0.5 ${
                    alert.severity === "critical"
                      ? "text-[#9A3434]"
                      : "text-[#C6A66B]"
                  }`}
                />
                <div className="min-w-0">
                  <p className="text-[13.5px] font-bold leading-snug">
                    {alert.title}
                  </p>
                  <p className="text-[12px] opacity-85 mt-0.5">{alert.detail}</p>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Modal: Add / Edit Expense */}
      {expenseModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#2B352C]/40 backdrop-blur-[2px] sm:p-4"
          onClick={() => setExpenseModalOpen(false)}
        >
          <div
            className="w-full max-w-[390px] max-h-[88dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#FFFDF9] border border-[var(--farhati-card-border)] px-5 pt-4 pb-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-[var(--farhati-card-border)] mx-auto mb-3" />
            <div className="flex items-center justify-between mb-3.5">
              <h2 className="font-display text-[21px] font-bold text-[var(--farhati-ink)]">
                {editingExpense
                  ? copy.budget.editExpenseTitle
                  : copy.budget.newExpenseTitle}
              </h2>
              <button
                type="button"
                onClick={() => setExpenseModalOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--farhati-ink-muted)] hover:bg-[#F5EAE7] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveExpense} className="space-y-3">
              <div>
                <label className="block text-[12px] font-semibold text-[var(--farhati-ink)] mb-1">
                  {copy.budget.expenseTitleLabel} *
                </label>
                <input
                  type="text"
                  required
                  value={expTitle}
                  onChange={(e) => setExpTitle(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-2xl bg-[#FAF8F2] border border-[var(--farhati-card-border)] text-[13.5px] focus:outline-none focus:border-[#355B46]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[12px] font-semibold text-[var(--farhati-ink)] mb-1">
                    {copy.budget.categoryLabel}
                  </label>
                  <select
                    value={expCategory}
                    onChange={(e) =>
                      setExpCategory(e.target.value as StoreBudgetCategory)
                    }
                    className="w-full h-10 px-3 rounded-2xl bg-[#FAF8F2] border border-[var(--farhati-card-border)] text-[13px] focus:outline-none focus:border-[#355B46]"
                  >
                    {CATEGORY_ORDER.map((c) => (
                      <option key={c} value={c}>
                        {copy.budget.categories[c]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[var(--farhati-ink)] mb-1">
                    {copy.budget.amountLabel} *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={expAmount}
                    onChange={(e) => setExpAmount(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-2xl bg-[#FAF8F2] border border-[var(--farhati-card-border)] text-[13.5px] tabular-nums focus:outline-none focus:border-[#355B46]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[12px] font-semibold text-[var(--farhati-ink)] mb-1">
                    {copy.budget.dateLabel}
                  </label>
                  <input
                    type="date"
                    value={expDate}
                    onChange={(e) => setExpDate(e.target.value)}
                    className="w-full h-10 px-3 rounded-2xl bg-[#FAF8F2] border border-[var(--farhati-card-border)] text-[12.5px] focus:outline-none focus:border-[#355B46]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[var(--farhati-ink)] mb-1">
                    {copy.budget.vendorLabel}
                  </label>
                  <input
                    type="text"
                    value={expVendor}
                    onChange={(e) => setExpVendor(e.target.value)}
                    placeholder={copy.common.optional}
                    className="w-full h-10 px-3 rounded-2xl bg-[#FAF8F2] border border-[var(--farhati-card-border)] text-[13px] focus:outline-none focus:border-[#355B46]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[var(--farhati-ink)] mb-1">
                  {copy.budget.noteLabel}
                </label>
                <textarea
                  rows={2}
                  value={expNote}
                  onChange={(e) => setExpNote(e.target.value)}
                  placeholder={copy.common.optional}
                  className="w-full p-3 rounded-2xl bg-[#FAF8F2] border border-[var(--farhati-card-border)] text-[13px] focus:outline-none focus:border-[#355B46]"
                />
              </div>

              {/* Receipt Photo Picker */}
              <div>
                <input
                  ref={receiptInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleReceiptChange}
                  className="hidden"
                />
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => receiptInputRef.current?.click()}
                    className="h-9 px-3.5 rounded-full bg-[#F5EAE7] border border-[var(--farhati-card-border)] text-[12px] font-semibold text-[#355B46] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>{copy.budget.receiptLabel}</span>
                  </button>
                  {expReceipt && (
                    <button
                      type="button"
                      onClick={() => setExpReceipt(undefined)}
                      className="text-[11.5px] font-semibold text-[#9A3434] cursor-pointer"
                    >
                      {copy.common.removePhoto}
                    </button>
                  )}
                </div>
                {expReceipt && (
                  <img
                    src={expReceipt}
                    alt={copy.budget.receiptLabel}
                    className="mt-2 h-24 w-full object-cover rounded-xl border border-[var(--farhati-card-border)]"
                  />
                )}
              </div>

              <label className="flex items-center gap-2 text-[13px] font-medium text-[var(--farhati-ink)] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={expPaid}
                  onChange={(e) => setExpPaid(e.target.checked)}
                  className="accent-[#355B46] w-4 h-4"
                />
                <span>{copy.budget.paidLabel}</span>
              </label>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setExpenseModalOpen(false)}
                  className="h-10 px-4 rounded-full border border-[var(--farhati-card-border)] text-[13px] font-medium text-[var(--farhati-ink-muted)] cursor-pointer"
                >
                  {copy.common.cancel}
                </button>
                <button
                  type="submit"
                  className="farhati-btn-primary h-10 px-6 text-[13.5px] font-semibold cursor-pointer"
                >
                  {copy.common.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add / Edit Estimated Cost */}
      {estModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#2B352C]/40 backdrop-blur-[2px] sm:p-4"
          onClick={() => setEstModalOpen(false)}
        >
          <div
            className="w-full max-w-[390px] rounded-t-3xl sm:rounded-3xl bg-[#FFFDF9] border border-[var(--farhati-card-border)] px-5 pt-4 pb-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-[var(--farhati-card-border)] mx-auto mb-3" />
            <div className="flex items-center justify-between mb-3.5">
              <h2 className="font-display text-[21px] font-bold text-[var(--farhati-ink)]">
                {editingEst
                  ? copy.budget.editEstimatedTitle
                  : copy.budget.newEstimatedTitle}
              </h2>
              <button
                type="button"
                onClick={() => setEstModalOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--farhati-ink-muted)] hover:bg-[#F5EAE7] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEstimated} className="space-y-3">
              <div>
                <label className="block text-[12px] font-semibold text-[var(--farhati-ink)] mb-1">
                  {copy.budget.expenseTitleLabel} *
                </label>
                <input
                  type="text"
                  required
                  value={estTitle}
                  onChange={(e) => setEstTitle(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-2xl bg-[#FAF8F2] border border-[var(--farhati-card-border)] text-[13.5px] focus:outline-none focus:border-[#355B46]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[12px] font-semibold text-[var(--farhati-ink)] mb-1">
                    {copy.budget.categoryLabel}
                  </label>
                  <select
                    value={estCategory}
                    onChange={(e) =>
                      setEstCategory(e.target.value as StoreBudgetCategory)
                    }
                    className="w-full h-10 px-3 rounded-2xl bg-[#FAF8F2] border border-[var(--farhati-card-border)] text-[13px] focus:outline-none focus:border-[#355B46]"
                  >
                    {CATEGORY_ORDER.map((c) => (
                      <option key={c} value={c}>
                        {copy.budget.categories[c]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[var(--farhati-ink)] mb-1">
                    {copy.budget.estimatedAmountLabel} *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={estAmount}
                    onChange={(e) => setEstAmount(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-2xl bg-[#FAF8F2] border border-[var(--farhati-card-border)] text-[13.5px] tabular-nums focus:outline-none focus:border-[#355B46]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[var(--farhati-ink)] mb-1">
                  {copy.budget.vendorLabel}
                </label>
                <input
                  type="text"
                  value={estVendor}
                  onChange={(e) => setEstVendor(e.target.value)}
                  placeholder={copy.common.optional}
                  className="w-full h-10 px-3 rounded-2xl bg-[#FAF8F2] border border-[var(--farhati-card-border)] text-[13px] focus:outline-none focus:border-[#355B46]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[var(--farhati-ink)] mb-1">
                  {copy.budget.noteLabel}
                </label>
                <textarea
                  rows={2}
                  value={estNote}
                  onChange={(e) => setEstNote(e.target.value)}
                  placeholder={copy.common.optional}
                  className="w-full p-3 rounded-2xl bg-[#FAF8F2] border border-[var(--farhati-card-border)] text-[13px] focus:outline-none focus:border-[#355B46]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEstModalOpen(false)}
                  className="h-10 px-4 rounded-full border border-[var(--farhati-card-border)] text-[13px] font-medium text-[var(--farhati-ink-muted)] cursor-pointer"
                >
                  {copy.common.cancel}
                </button>
                <button
                  type="submit"
                  className="farhati-btn-primary h-10 px-6 text-[13.5px] font-semibold cursor-pointer"
                >
                  {copy.common.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Category Cap */}
      {capModalCategory && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#2B352C]/40 backdrop-blur-[2px] sm:p-4"
          onClick={() => setCapModalCategory(null)}
        >
          <div
            className="w-full max-w-[390px] rounded-t-3xl sm:rounded-3xl bg-[#FFFDF9] border border-[var(--farhati-card-border)] px-5 pt-4 pb-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-[var(--farhati-card-border)] mx-auto mb-3" />
            <div className="flex items-center justify-between mb-3.5">
              <h2 className="font-display text-[20px] font-bold text-[var(--farhati-ink)]">
                {copy.budget.categories[capModalCategory]}
              </h2>
              <button
                type="button"
                onClick={() => setCapModalCategory(null)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--farhati-ink-muted)] hover:bg-[#F5EAE7] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveCap} className="space-y-3.5">
              <div>
                <label className="block text-[12px] font-semibold text-[var(--farhati-ink)] mb-1">
                  {copy.budget.categoryCapLabel} ({copy.common.currency})
                </label>
                <input
                  type="number"
                  min={0}
                  step={1000}
                  autoFocus
                  value={capInput}
                  onChange={(e) => setCapInput(e.target.value)}
                  className="w-full h-11 px-4 rounded-2xl bg-[#FAF8F2] border border-[var(--farhati-card-border)] text-[14px] font-semibold tabular-nums focus:outline-none focus:border-[#355B46]"
                />
              </div>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCapModalCategory(null)}
                  className="h-10 px-4 rounded-full border border-[var(--farhati-card-border)] text-[13px] font-medium text-[var(--farhati-ink-muted)] cursor-pointer"
                >
                  {copy.common.cancel}
                </button>
                <button
                  type="submit"
                  className="farhati-btn-primary h-10 px-6 text-[13.5px] font-semibold cursor-pointer"
                >
                  {copy.common.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lightbox: Receipt Photo Preview */}
      {previewReceipt && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          onClick={() => setPreviewReceipt(null)}
        >
          <div
            className="relative max-w-[360px] w-full bg-[#FFFDF9] rounded-3xl p-3"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setPreviewReceipt(null)}
              aria-label={copy.common.close}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-white/90 text-[var(--farhati-ink)] flex items-center justify-center shadow cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <img
              src={previewReceipt}
              alt={copy.budget.receiptLabel}
              className="w-full max-h-[70vh] object-contain rounded-2xl"
            />
          </div>
        </div>
      )}
    </div>
  );
}
