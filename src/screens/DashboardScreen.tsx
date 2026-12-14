import React, { useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck2,
  CalendarDays,
  ShoppingBag,
  Sparkles,
  Wallet,
  Plus,
  Check,
} from "lucide-react";
import type {
  FarhatiState,
  PhotoCategory,
  ScreenId,
  TrousseauCategory,
  TrousseauItem,
} from "../types";
import { TRANSLATIONS, formatDA, formatShortDate } from "../i18n";
import { CATEGORY_SHOWCASE, PRODUCT_SUGGESTIONS } from "../data/initialData";
import { FloralCorner } from "../components/FarhatiArtwork";
import { ProductPhoto } from "../components/ProductPhoto";
import { FarhatiAIPanel } from "../components/FarhatiAIPanel";

interface DashboardScreenProps {
  state: FarhatiState;
  spentDA: number;
  remainingDA: number;
  progressPercent: number;
  onNavigate: (screen: ScreenId, trousseauCat?: TrousseauCategory) => void;
  onAddChecklistTask: (title: string) => void;
  onAddSuggestedTrousseau: (item: Omit<TrousseauItem, "id">) => void;
}

export function DashboardScreen({
  state,
  spentDA,
  remainingDA,
  progressPercent,
  onNavigate,
  onAddChecklistTask,
  onAddSuggestedTrousseau,
}: DashboardScreenProps) {
  const lang = state.language;
  const t = TRANSLATIONS[lang];
  const isRtl = lang === "ar";
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const [heroSlide, setHeroSlide] = useState(0);
  const [addedSug, setAddedSug] = useState<Record<string, boolean>>({});
  const aiSectionRef = useRef<HTMLDivElement>(null);

  const heroPhotos: Array<{ key: PhotoCategory; label: string }> = [
    { key: "robes", label: t.trousseau.photoCategories.robes },
    { key: "decoration", label: t.trousseau.photoCategories.decoration },
    { key: "bijoux", label: t.trousseau.photoCategories.bijoux },
  ];

  const sortedEvents = [...state.events].sort((a, b) =>
    a.date.localeCompare(b.date)
  );
  const nextEvent = sortedEvents[0] || null;

  const completedTasks = state.tasks.filter((item) => item.completed).length;
  const purchasedTrousseau = state.trousseau.filter(
    (item) => item.purchased
  ).length;

  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset =
    circumference -
    (Math.min(100, Math.max(0, progressPercent)) / 100) * circumference;

  const scrollToAI = () => {
    aiSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const heroCards = [
    {
      title: t.welcomeCards[0].title,
      icon: ShoppingBag,
      onClick: () => onNavigate("trousseau"),
    },
    {
      title: t.welcomeCards[1].title,
      icon: Wallet,
      onClick: () => onNavigate("budget"),
    },
    {
      title: t.welcomeCards[2].title,
      icon: CalendarCheck2,
      onClick: () => onNavigate("checklist"),
    },
    {
      title: t.welcomeCards[3].title,
      icon: Sparkles,
      onClick: scrollToAI,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Main Home Hero — Faithful Reproduction of the Reference "Bienvenue sur FARHATI" Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Primary Showcase Card (matches reference proportions, photography, 3 dots, 2x2 grid & green pill CTA) */}
        <div className="lg:col-span-7 relative farhati-card rounded-[2rem] p-6 sm:p-8 overflow-hidden flex flex-col items-center text-center justify-between">
          <FloralCorner
            position="bottom-left"
            className="absolute w-32 h-28 opacity-75 pointer-events-none"
          />
          <FloralCorner
            position="bottom-right"
            className="absolute w-32 h-28 opacity-75 pointer-events-none"
          />

          <div className="relative z-10 w-full max-w-lg flex flex-col items-center">
            <div className="text-xs text-[#7A9175] font-medium flex items-center gap-2 mb-1">
              <span>
                {t.helloBride}, {state.profile.name}
              </span>
              <span aria-hidden="true">·</span>
              <span>{state.profile.city}</span>
              <span aria-hidden="true">·</span>
              <span>{formatShortDate(state.profile.weddingDate, lang)}</span>
            </div>

            <h1 className="text-[#2B352C] leading-tight">
              <span className="block text-xl sm:text-2xl font-normal text-[#3D4A3D]">
                {t.welcomePrefix}
              </span>
              <span className="block font-display text-3xl sm:text-4xl font-semibold tracking-wider text-[#334A34]">
                {t.welcomeTitle}
              </span>
            </h1>

            <p className="mt-2 text-xs sm:text-sm text-[#4F594E] max-w-sm leading-relaxed">
              {t.welcomeSub}
            </p>

            {/* Real Wedding Gown & Roses Photo Frame with Gift Accents */}
            <div className="relative w-full max-w-[360px] mt-5">
              <div className="relative rounded-3xl overflow-hidden aspect-[4/3] border border-[#E2D5BE] bg-[#FAF6EF] shadow-sm">
                <ProductPhoto
                  category={heroPhotos[heroSlide].key}
                  alt={heroPhotos[heroSlide].label}
                  className="w-full h-full rounded-none border-0"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#FAF6EF]/45 via-transparent to-transparent"
                />
              </div>

              {/* Gift Box Accents matching Reference */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-2 start-3 w-11 h-9 rounded-lg bg-[#FFFDF9] border border-[#C7A35A]/60 shadow-sm flex items-center justify-center"
              >
                <div className="w-1.5 h-full bg-[#C7A35A]/45" />
                <div className="absolute inset-x-0 top-2 h-1.5 bg-[#C7A35A]/45" />
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-2 end-3 w-10 h-8 rounded-lg bg-[#FFFDF9] border border-[#C7A35A]/60 shadow-sm flex items-center justify-center"
              >
                <div className="w-1.5 h-full bg-[#7A9175]/45" />
                <div className="absolute inset-x-0 top-2 h-1.5 bg-[#7A9175]/45" />
              </div>
            </div>

            {/* 3 Indicator Dots */}
            <div className="flex items-center justify-center gap-2 mt-5">
              {heroPhotos.map((p, idx) => (
                <button
                  key={p.key}
                  type="button"
                  aria-label={p.label}
                  onClick={() => setHeroSlide(idx)}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    heroSlide === idx
                      ? "w-6 bg-[#3D523A]"
                      : "w-2 bg-[#D3C7B3] hover:bg-[#A6B3A2]"
                  }`}
                />
              ))}
            </div>

            {/* Exact 2x2 Grid of 4 Rounded Cream Feature Cards */}
            <div className="grid grid-cols-2 gap-3.5 w-full mt-5">
              {heroCards.map((card) => {
                const Icon = card.icon;
                return (
                  <button
                    key={card.title}
                    type="button"
                    onClick={card.onClick}
                    className="rounded-2xl bg-[#FBF6EE] hover:bg-[#F4EBDD] border border-[#E6DDD0] shadow-[0_4px_14px_-6px_rgba(51,74,52,0.12)] p-4 flex flex-col items-center justify-center text-center gap-2 min-h-[104px] transition-all hover:border-[#3D523A]/40 cursor-pointer group"
                  >
                    <div className="w-8 h-8 text-[#3D523A] flex items-center justify-center group-hover:scale-105 transition-transform">
                      <Icon className="w-6 h-6 stroke-[1.75]" />
                    </div>
                    <span className="text-xs sm:text-sm font-medium text-[#2B352C] leading-snug">
                      {card.title}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Primary Forest Green Pill CTA Button */}
            <button
              type="button"
              onClick={() => onNavigate("trousseau")}
              className="mt-6 w-full min-h-[50px] px-7 py-3 rounded-full bg-[#3D523A] hover:bg-[#2F422C] text-white font-medium text-base inline-flex items-center justify-center gap-2.5 shadow-md shadow-[#3D523A]/20 transition-transform active:scale-[0.98] cursor-pointer whitespace-nowrap"
            >
              <span>{t.getStarted}</span>
              <ArrowIcon className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Complementary Right Column: Progress Ring, Next Event & Live DA Budget */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          {/* Progress Ring Card */}
          <div className="farhati-card rounded-3xl p-6 flex items-center gap-5">
            <div className="relative w-28 h-28 flex items-center justify-center shrink-0">
              <svg viewBox="0 0 112 112" className="w-full h-full -rotate-90">
                <circle
                  cx="56"
                  cy="56"
                  r={radius}
                  fill="none"
                  stroke="#E8DFCF"
                  strokeWidth="9"
                />
                <circle
                  cx="56"
                  cy="56"
                  r={radius}
                  fill="none"
                  stroke="#3D523A"
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeOffset}
                  className="transition-all duration-500"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xl font-bold text-[#334A34] tabular-nums">
                  {progressPercent}%
                </span>
              </div>
            </div>

            <div className="min-w-0 flex-1">
              <p className="font-display text-2xl font-semibold text-[#2B352C] leading-snug">
                {t.journeyOnTrack}
              </p>
              <p className="text-xs text-[#6B7468] mt-1 tabular-nums">
                {completedTasks}/{state.tasks.length} {t.common.tasks} ·{" "}
                {purchasedTrousseau}/{state.trousseau.length} {t.common.items}
              </p>
              <button
                type="button"
                onClick={() => onNavigate("checklist")}
                className="mt-3 min-h-[38px] px-4 py-1.5 rounded-full bg-[#3D523A] hover:bg-[#2F422C] text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>{t.viewDetails}</span>
                <ArrowIcon className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Next Event Card with Real Photo */}
          <button
            type="button"
            onClick={() => onNavigate("planning")}
            className="farhati-card rounded-3xl p-5 text-start hover:border-[#C7A35A]/60 transition-colors cursor-pointer flex-1 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between gap-2 w-full">
              <span className="text-xs font-semibold tracking-wide text-[#7A9175]">
                {t.nextEvent}
              </span>
              <CalendarDays className="w-4 h-4 text-[#7A9175]" />
            </div>

            {nextEvent ? (
              <div className="flex items-center gap-4 mt-4">
                <ProductPhoto
                  category={nextEvent.photoKey || "robes"}
                  alt={nextEvent.title}
                  className="w-20 h-20 rounded-2xl"
                />
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-base text-[#2B352C] truncate">
                    {nextEvent.title}
                  </h3>
                  <p className="text-xs text-[#6B7468] mt-1">
                    {formatShortDate(nextEvent.date, lang)} · {nextEvent.time}
                  </p>
                  <p className="text-xs text-[#7A9175] mt-0.5 truncate">
                    {nextEvent.location}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-[#6B7468] mt-4">{t.noUpcomingEvent}</p>
            )}
          </button>

          {/* Budget Snapshot Card in DA */}
          <button
            type="button"
            onClick={() => onNavigate("budget")}
            className="farhati-card rounded-3xl p-5 text-start hover:border-[#C7A35A]/60 transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#7A9175]">
                {t.budget.title}
              </span>
              <span className="text-xs font-medium text-[#334A34]">
                {t.viewDetails}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-3 mt-3 pt-3 border-t border-[#E6DDD0]">
              <div>
                <div className="text-[11px] text-[#6B7468]">
                  {t.budget.totalBudget}
                </div>
                <div className="text-sm font-bold text-[#2B352C] tabular-nums mt-0.5">
                  {formatDA(state.profile.totalBudgetDA, lang)}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#6B7468]">
                  {t.budget.spent}
                </div>
                <div className="text-sm font-bold text-[#8F6F30] tabular-nums mt-0.5">
                  {formatDA(spentDA, lang)}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#6B7468]">
                  {t.budget.remaining}
                </div>
                <div
                  className={`text-sm font-bold tabular-nums mt-0.5 ${
                    remainingDA < 0 ? "text-[#9A3434]" : "text-[#334A34]"
                  }`}
                >
                  {formatDA(remainingDA, lang)}
                </div>
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Photographic Category Showcase (12 Distinct Real Photos) */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-display text-2xl font-semibold text-[#334A34]">
            {t.categoryShowcaseTitle}
          </h3>
          <button
            type="button"
            onClick={() => onNavigate("trousseau")}
            className="min-h-[40px] px-3 text-xs font-medium text-[#334A34] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <span>{t.nav.trousseau}</span>
            <ArrowIcon className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5">
          {CATEGORY_SHOWCASE.map((cat) => {
            const label = t.trousseau.photoCategories[cat.photoKey];
            return (
              <button
                key={cat.photoKey}
                type="button"
                onClick={() => onNavigate("trousseau", cat.trousseauCategory)}
                className="farhati-card rounded-2xl overflow-hidden text-start hover:border-[#334A34]/50 transition-all group cursor-pointer flex flex-col"
              >
                <div className="overflow-hidden w-full aspect-[4/3]">
                  <ProductPhoto
                    category={cat.photoKey}
                    alt={label}
                    className="w-full h-full rounded-none border-0 group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-2.5">
                  <div className="text-xs font-semibold text-[#2B352C] line-clamp-1">
                    {label}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Curated Product Suggestions with Real Photos */}
      <div>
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
                    className="w-full h-36 rounded-none border-0 border-b border-[#E6DDD0]"
                  />
                  <div className="p-4 pb-2">
                    <div className="text-[11px] text-[#7A9175] font-medium">
                      {t.trousseau.photoCategories[sug.photoKey]}
                    </div>
                    <h4 className="font-semibold text-sm text-[#2B352C] mt-0.5 line-clamp-2">
                      {sug.name}
                    </h4>
                    <div className="text-sm font-bold text-[#334A34] tabular-nums mt-1.5">
                      {formatDA(sug.priceDA, lang)}
                    </div>
                  </div>
                </div>

                <div className="p-4 pt-2">
                  <button
                    type="button"
                    disabled={added}
                    onClick={() => {
                      onAddSuggestedTrousseau({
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
                    className={`min-h-[38px] w-full px-3 rounded-full text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      added
                        ? "bg-[#DCE4D8] text-[#334A34]"
                        : "bg-[#3D523A] hover:bg-[#2F422C] text-white"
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

      {/* FARHATI AI Smart Recommendations */}
      <div ref={aiSectionRef}>
        <FarhatiAIPanel
          state={state}
          spentDA={spentDA}
          remainingDA={remainingDA}
          onAddRecommendationToChecklist={onAddChecklistTask}
        />
      </div>
    </div>
  );
}
