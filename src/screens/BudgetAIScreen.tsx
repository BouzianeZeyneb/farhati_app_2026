import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  Pencil,
  Sparkles,
  Wallet,
  X,
} from "lucide-react";
import { FloralDecor } from "../components/FloralDecor";
import { HeartDividerFlourish } from "../components/NotesArtwork";
import { formatMoneyDA, getModulesCopy } from "../i18n/modules";
import type { RouteScreenProps } from "../routes";
import {
  type StoreBudgetCategory,
  useFarhatiStore,
} from "../store/farhatiStore";

export const BUDGET_CATEGORY_COLORS: Record<StoreBudgetCategory, string> = {
  trousseau: "#355B46",
  beaute: "#C6A66B",
  decoration: "#B5546A",
  salle: "#7A9175",
  traiteur: "#C27D5C",
  autre: "#6B7A6F",
};

const CATEGORY_ORDER: StoreBudgetCategory[] = [
  "trousseau",
  "beaute",
  "decoration",
  "salle",
  "traiteur",
  "autre",
];

export function BudgetAIScreen({ navigate, goBack }: RouteScreenProps) {
  const { data, stats, setTotalBudgetDA, setAIDraftRequest } =
    useFarhatiStore();
  const lang = data.profil.language || "fr";
  const copy = getModulesCopy(lang);
  const isRtl = lang === "ar";

  const [budgetModalOpen, setBudgetModalOpen] = useState(false);
  const [budgetInput, setBudgetInput] = useState(
    String(stats.totalBudgetDA || "")
  );
  const [mountedAnim, setMountedAnim] = useState(false);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => setMountedAnim(true));
    return () => window.cancelAnimationFrame(id);
  }, []);

  const rawPercent =
    stats.totalBudgetDA > 0
      ? Math.round((stats.totalSpentDA / stats.totalBudgetDA) * 100)
      : 0;
  const isOver50 = stats.totalBudgetDA > 0 && rawPercent > 50;
  const isOver100 =
    stats.totalBudgetDA > 0 && stats.totalSpentDA > stats.totalBudgetDA;
  const clampedDonutRatio =
    stats.totalBudgetDA > 0
      ? Math.min(1, stats.totalSpentDA / stats.totalBudgetDA)
      : 0;

  const categoryTotals = useMemo(() => {
    const map: Record<StoreBudgetCategory, number> = {
      trousseau: stats.trousseauSpentDA,
      beaute: 0,
      decoration: 0,
      salle: 0,
      traiteur: 0,
      autre: 0,
    };
    for (const exp of data.budget.expenses) {
      if (exp.paid) {
        map[exp.category] = (map[exp.category] || 0) + Math.max(0, exp.amountDA);
      }
    }
    const caps = data.budget.categoryCaps || {};
    return CATEGORY_ORDER.map((key) => {
      const spent = map[key] || 0;
      const cap = caps[key] || 0;
      const denominator =
        cap > 0
          ? cap
          : stats.totalSpentDA > 0
            ? stats.totalSpentDA
            : stats.totalBudgetDA || 1;
      const barPercent = Math.min(100, Math.round((spent / denominator) * 100));
      const sharePercent =
        stats.totalSpentDA > 0
          ? Math.round((spent / stats.totalSpentDA) * 100)
          : 0;
      return {
        key,
        label: copy.budget.categories[key],
        color: BUDGET_CATEGORY_COLORS[key],
        spent,
        cap,
        barPercent,
        sharePercent,
      };
    });
  }, [
    data.budget.expenses,
    data.budget.categoryCaps,
    stats.trousseauSpentDA,
    stats.totalSpentDA,
    stats.totalBudgetDA,
    copy.budget.categories,
  ]);

  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const animatedStroke = mountedAnim
    ? clampedDonutRatio * circumference
    : 0;

  const alertRed = "#9A3434";
  const arcColor = isOver50 ? alertRed : "#355B46";

  const openBudgetModal = () => {
    setBudgetInput(String(stats.totalBudgetDA || ""));
    setBudgetModalOpen(true);
  };

  const handleSaveTotalBudget = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(budgetInput.replace(/[^\d.]/g, ""));
    setTotalBudgetDA(Number.isFinite(numeric) ? Math.max(0, numeric) : 0);
    setBudgetModalOpen(false);
  };

  const handleAskAIAdvice = () => {
    setAIDraftRequest({
      text:
        lang === "ar"
          ? "كيف يمكنني تحسين وتوزيع ميزانيتي الحالية وتوفير 15% على الأقل؟"
          : lang === "en"
            ? "How can I optimize my current wedding budget and save at least 15%?"
            : "Comment optimiser mon budget actuel et économiser 15% sur mes achats ?",
      mode: "general",
      autoSend: true,
    });
    navigate("farhati-ai");
  };

  const BackIcon = isRtl ? ChevronRight : ChevronLeft;
  const ForwardIcon = isRtl ? ChevronLeft : ChevronRight;
  const ArrowIcon = ArrowRight;

  return (
    <div className="relative grow shrink-0 min-h-full flex flex-col justify-between gap-3.5 pb-2">
      <FloralDecor variant="blush-shell" />

      <div className="relative z-10 flex flex-col gap-3.5">
        {/* Header */}
        <header className="pt-0.5 flex flex-col items-center">
          <div className="w-full flex items-center justify-between">
            <button
              type="button"
              onClick={goBack}
              aria-label={copy.common.back}
              className="w-10 h-10 -ml-1 rounded-full flex items-center justify-center text-[var(--farhati-ink)] hover:bg-white/60 transition-colors cursor-pointer"
            >
              <BackIcon className="w-6 h-6" strokeWidth={1.9} />
            </button>

            <h1 className="font-display text-[25px] font-bold text-[var(--farhati-ink)] tracking-tight text-center leading-none">
              {copy.budget.screenTitle}
            </h1>

            <button
              type="button"
              onClick={() => navigate("budget-detail")}
              aria-label={copy.budget.detailScreenTitle}
              className="w-10 h-10 -mr-1 rounded-full flex items-center justify-center text-[var(--farhati-forest)] hover:bg-white/60 transition-colors cursor-pointer"
            >
              <Pencil className="w-[18px] h-[18px]" strokeWidth={1.9} />
            </button>
          </div>
          <HeartDividerFlourish className="mt-1" />
        </header>

        {/* Automatic Red Alert Banner when > 50% or >= 100% */}
        {isOver50 && (
          <div
            role="alert"
            className="rounded-2xl px-3.5 py-3 bg-[#9A3434] text-white shadow-[0_10px_24px_-10px_rgba(154,52,52,0.55)] flex items-start gap-2.5"
          >
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" strokeWidth={2.1} />
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-bold leading-snug">
                {isOver100 ? copy.budget.alert100Title : copy.budget.alert50Title}
              </p>
              <p className="text-[11.5px] text-white/90 mt-0.5 leading-relaxed">
                {isOver100 ? copy.budget.alert100Body : copy.budget.alert50Body}
              </p>
            </div>
          </div>
        )}

        {/* Clickable Total Budget Card with Wallet Icon */}
        <button
          type="button"
          onClick={openBudgetModal}
          className="farhati-blush-card w-full px-4 py-3.5 flex items-center justify-between gap-3 text-start hover:border-[var(--farhati-champagne)] active:scale-[0.99] transition-all cursor-pointer group"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-11 h-11 rounded-2xl bg-[#355B46] text-[#F5EAE7] flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
              <Wallet className="w-5 h-5" strokeWidth={1.9} />
            </span>
            <div className="min-w-0">
              <span className="block text-[12px] font-medium text-[var(--farhati-ink-muted)]">
                {copy.budget.totalBudgetLabel}
              </span>
              <span className="block text-[20px] font-bold text-[var(--farhati-ink)] tabular-nums leading-tight mt-0.5">
                {formatMoneyDA(stats.totalBudgetDA, lang)}
              </span>
            </div>
          </div>

          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F5EAE7] border border-[var(--farhati-card-border)] text-[11px] font-semibold text-[#355B46] shrink-0">
            <Pencil className="w-3 h-3" />
            <span>{copy.budget.editTotalHint}</span>
          </span>
        </button>

        {/* Animated Donut Ring + Right Amounts ("Dépensés >" & "Reste") */}
        <section
          aria-label={copy.budget.screenTitle}
          className="farhati-blush-card px-4 py-4 flex items-center gap-4"
        >
          {/* Animated Circular Donut */}
          <div className="relative w-[116px] h-[116px] shrink-0 flex items-center justify-center">
            <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
              <circle
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                stroke="#EFE3D5"
                strokeWidth="12"
              />
              <circle
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                stroke={arcColor}
                strokeWidth="12"
                strokeDasharray={`${animatedStroke} ${circumference}`}
                strokeLinecap="round"
                className="transition-all duration-700 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-2">
              <span
                className="text-[22px] font-bold tabular-nums leading-none transition-colors"
                style={{ color: isOver50 ? alertRed : "#2B3A30" }}
              >
                {rawPercent}%
              </span>
              <span className="text-[10.5px] font-medium text-[var(--farhati-ink-muted)] mt-1">
                {copy.budget.usedPercentSuffix}
              </span>
            </div>
          </div>

          {/* Right side: Dépensés > (clickable) & Reste */}
          <div className="flex-1 min-w-0 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => navigate("budget-detail")}
              className="w-full rounded-2xl px-3 py-2 bg-[#FAF8F2] border border-[var(--farhati-card-border)] hover:border-[var(--farhati-champagne)] text-start transition-colors cursor-pointer group"
            >
              <div className="flex items-center justify-between gap-1 text-[11.5px] font-medium text-[var(--farhati-ink-muted)]">
                <span>{copy.budget.spentLabel}</span>
                <ForwardIcon className="w-3.5 h-3.5 text-[var(--farhati-ink-muted)] group-hover:translate-x-0.5 transition-transform" />
              </div>
              <div
                className="text-[16px] font-bold tabular-nums mt-0.5"
                style={{ color: isOver50 ? alertRed : "#355B46" }}
              >
                {formatMoneyDA(stats.totalSpentDA, lang)}
              </div>
            </button>

            <div className="rounded-2xl px-3 py-2 bg-[#FAF8F2] border border-[var(--farhati-card-border)]">
              <div className="text-[11.5px] font-medium text-[var(--farhati-ink-muted)]">
                {copy.budget.remainingLabel}
              </div>
              <div
                className="text-[16px] font-bold tabular-nums mt-0.5"
                style={{
                  color: stats.remainingBudgetDA < 0 ? alertRed : "#C6A66B",
                }}
              >
                {formatMoneyDA(stats.remainingBudgetDA, lang)}
              </div>
            </div>
          </div>
        </section>

        {/* Répartition par catégorie */}
        <section
          aria-label={copy.budget.breakdownTitle}
          className="farhati-blush-card px-4 py-3.5"
        >
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[15.5px] font-bold text-[var(--farhati-ink)]">
              {copy.budget.breakdownTitle}
            </h2>
            <span className="text-[11px] text-[var(--farhati-ink-muted)]">
              {copy.budget.includesTrousseauNote}
            </span>
          </div>

          <div className="space-y-3">
            {categoryTotals.map((cat) => (
              <div key={cat.key}>
                <div className="flex items-center justify-between text-[12.5px] mb-1">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: cat.color }}
                    />
                    <span className="font-medium text-[var(--farhati-ink)] truncate">
                      {cat.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 tabular-nums shrink-0">
                    <span className="text-[12px] font-semibold text-[var(--farhati-ink)]">
                      {formatMoneyDA(cat.spent, lang)}
                    </span>
                    <span className="text-[11px] font-medium text-[var(--farhati-ink-muted)] w-8 text-end">
                      {cat.sharePercent}%
                    </span>
                  </div>
                </div>

                <div className="h-2 rounded-full bg-[#EFE3D5] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700 ease-out"
                    style={{
                      width: `${mountedAnim ? cat.barPercent : 0}%`,
                      backgroundColor:
                        cat.cap > 0 && cat.spent > cat.cap
                          ? alertRed
                          : cat.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Carte Mes conseils */}
        <section
          aria-label={copy.budget.tipsTitle}
          className="farhati-blush-card px-4 py-3.5 bg-gradient-to-br from-[#FFFDF9] to-[#F5EAE7]/90"
        >
          <div className="flex items-start gap-3">
            <span className="w-9 h-9 rounded-full bg-[#C6A66B]/20 border border-[#C6A66B]/45 flex items-center justify-center text-[#9B7835] shrink-0">
              <Lightbulb className="w-4 h-4" strokeWidth={2} />
            </span>
            <div className="min-w-0 flex-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#9B7835]">
                {copy.budget.tipsTitle}
              </span>
              <h3 className="text-[14px] font-bold text-[var(--farhati-ink)] mt-0.5 leading-snug">
                {copy.budget.tipsDefaultTitle}
              </h3>
              <p className="text-[12px] text-[var(--farhati-ink-muted)] mt-1 leading-relaxed">
                {copy.budget.tipsDefaultBody}
              </p>
              <button
                type="button"
                onClick={handleAskAIAdvice}
                className="mt-2.5 inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#355B46] hover:underline cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#C6A66B]" />
                <span>{copy.budget.tipsAction}</span>
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Primary CTA Button: Voir le détail -> */}
      <div className="relative z-10 pt-1">
        <button
          type="button"
          onClick={() => navigate("budget-detail")}
          className="farhati-btn-primary w-full h-[48px] px-6 text-[15px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>{copy.budget.viewDetailBtn}</span>
          <ArrowIcon className="w-4 h-4" strokeWidth={2.2} />
        </button>
      </div>

      {/* Modal: Edit Total Budget */}
      {budgetModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={copy.budget.editTotalTitle}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#2B352C]/40 backdrop-blur-[2px] sm:p-4"
          onClick={() => setBudgetModalOpen(false)}
        >
          <div
            className="w-full max-w-[390px] rounded-t-3xl sm:rounded-3xl bg-[#FFFDF9] border border-[var(--farhati-card-border)] px-5 pt-4 pb-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-[var(--farhati-card-border)] mx-auto mb-3.5" />
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-[22px] font-bold text-[var(--farhati-ink)]">
                {copy.budget.editTotalTitle}
              </h2>
              <button
                type="button"
                onClick={() => setBudgetModalOpen(false)}
                aria-label={copy.common.close}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--farhati-ink-muted)] hover:bg-[#F5EAE7] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveTotalBudget} className="space-y-4">
              <div>
                <label
                  htmlFor="total-budget-da"
                  className="block text-[12.5px] font-semibold text-[var(--farhati-ink)] mb-1.5"
                >
                  {copy.budget.totalBudgetInputLabel}
                </label>
                <input
                  id="total-budget-da"
                  type="number"
                  min={0}
                  step={1000}
                  autoFocus
                  value={budgetInput}
                  onChange={(e) => setBudgetInput(e.target.value)}
                  placeholder="Ex: 1500000"
                  className="w-full h-11 px-4 rounded-2xl bg-[#FAF8F2] border border-[var(--farhati-card-border)] text-[15px] font-semibold text-[var(--farhati-ink)] tabular-nums focus:outline-none focus:border-[#355B46]"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setBudgetModalOpen(false)}
                  className="h-10 px-4 rounded-full border border-[var(--farhati-card-border)] text-[13px] font-medium text-[var(--farhati-ink-muted)] hover:bg-[#F5EAE7] cursor-pointer"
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
    </div>
  );
}
