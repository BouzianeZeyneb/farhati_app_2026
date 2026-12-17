import React, { useState } from "react";
import { Sparkles, Plus, AlertCircle, Send } from "lucide-react";
import type {
  AIRecommendation,
  AIRecommendationsResult,
  FarhatiState,
  PhotoCategory,
} from "../types";
import { TRANSLATIONS } from "../i18n";
import { ProductPhoto } from "./ProductPhoto";
import { apiUrl } from "../utils/apiConfig";

interface FarhatiAIPanelProps {
  state: FarhatiState;
  spentDA: number;
  remainingDA: number;
  onAddRecommendationToChecklist: (title: string) => void;
}

function inferRecommendationPhoto(rec: AIRecommendation): PhotoCategory {
  const text = `${rec.category} ${rec.title} ${rec.description}`.toLowerCase();
  if (text.includes("parfum") || text.includes("perfume") || text.includes("عطر"))
    return "parfums";
  if (text.includes("maquill") || text.includes("makeup") || text.includes("مكياج"))
    return "maquillage";
  if (text.includes("beauté") || text.includes("beauty") || text.includes("soin"))
    return "beaute";
  if (text.includes("bijou") || text.includes("or") || text.includes("jewel") || text.includes("مجوهرات"))
    return "bijoux";
  if (text.includes("chaussur") || text.includes("shoe") || text.includes("أحذية"))
    return "chaussures";
  if (text.includes("sac") || text.includes("pochette") || text.includes("bag") || text.includes("حقيبة"))
    return "sacs";
  if (text.includes("robe") || text.includes("dress") || text.includes("فستان"))
    return "robes";
  if (text.includes("caftan") || text.includes("karakou") || text.includes("tenue") || text.includes("outfit"))
    return "vetements";
  if (text.includes("literie") || text.includes("lit") || text.includes("bed") || text.includes("أفرشة"))
    return "literie";
  if (text.includes("linge") || text.includes("serviette") || text.includes("linen") || text.includes("بياضات"))
    return "linge";
  if (text.includes("vaisselle") || text.includes("ménager") || text.includes("cuisine") || text.includes("homeware"))
    return "menager";
  return "decoration";
}

export function FarhatiAIPanel({
  state,
  spentDA,
  remainingDA,
  onAddRecommendationToChecklist,
}: FarhatiAIPanelProps) {
  const t = TRANSLATIONS[state.language];
  const [focus, setFocus] = useState<
    "general" | "budget" | "trousseau" | "planning"
  >("general");
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AIRecommendationsResult | null>(null);
  const [addedTitles, setAddedTitles] = useState<Record<string, boolean>>({});

  const fetchRecommendations = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(apiUrl("/api/ai/recommendations"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language: state.language,
          focus,
          question,
          brideName: state.profile.name,
          weddingDate: state.profile.weddingDate,
          totalBudgetDA: state.profile.totalBudgetDA,
          spentDA,
          remainingDA,
          completedTasks: state.tasks.filter((item) => item.completed).length,
          totalTasks: state.tasks.length,
          trousseauPurchased: state.trousseau.filter((item) => item.purchased)
            .length,
          trousseauTotal: state.trousseau.length,
          upcomingEvents: state.events.map((ev) => ({
            title: ev.title,
            date: ev.date,
          })),
          pendingTasks: state.tasks
            .filter((x) => !x.completed)
            .map((x) => x.title),
          pendingTrousseau: state.trousseau
            .filter((x) => !x.purchased)
            .map((x) => x.name),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Unable to fetch AI recommendations");
      }
      setResult(data as AIRecommendationsResult);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Network error";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleAddTask = (rec: AIRecommendation) => {
    onAddRecommendationToChecklist(rec.title);
    setAddedTitles((prev) => ({ ...prev, [rec.title]: true }));
  };

  return (
    <section className="farhati-card rounded-3xl p-6 sm:p-7">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-[#334A34] text-[#DFC37E] flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display text-2xl font-semibold text-[#334A34]">
              {t.aiAssistantTitle}
            </h3>
            <p className="text-sm text-[#6B7468] mt-0.5">{t.aiAssistantSub}</p>
          </div>
        </div>

        {/* Focus selector segmented control */}
        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-2xl bg-[#F3ECE0] border border-[#E6DDD0]">
          {(["general", "budget", "trousseau", "planning"] as const).map(
            (key) => (
              <button
                key={key}
                type="button"
                onClick={() => setFocus(key)}
                className={`min-h-[36px] px-3 rounded-xl text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  focus === key
                    ? "bg-[#334A34] text-white shadow-sm"
                    : "text-[#5A6559] hover:text-[#334A34]"
                }`}
              >
                {t.aiFocus[key]}
              </button>
            )
          )}
        </div>
      </div>

      {/* Question Input + Generate Button */}
      <form
        onSubmit={fetchRecommendations}
        className="mt-5 flex flex-col sm:flex-row gap-3"
      >
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder={t.aiAskPlaceholder}
          className="flex-1 min-h-[46px] px-4 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C] placeholder:text-[#8E958B] focus:outline-none focus:border-[#334A34]"
        />
        <button
          type="submit"
          disabled={loading}
          className="min-h-[46px] px-6 py-2.5 rounded-full bg-[#334A34] hover:bg-[#283C29] disabled:opacity-60 text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Send className="w-4 h-4" />
          <span>{loading ? t.aiGenerating : t.aiGenerateBtn}</span>
        </button>
      </form>

      {/* Loading Skeleton */}
      {loading && (
        <div className="mt-5 space-y-3" aria-busy="true">
          <div className="h-4 w-3/4 rounded-full bg-[#EFE7DA] animate-pulse" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-44 rounded-2xl bg-[#F5EFE4] animate-pulse"
              />
            ))}
          </div>
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div className="mt-5 p-4 rounded-2xl bg-[#FDF2F2] border border-[#E5B8B8] text-[#8B2E2E] text-sm flex items-start gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-medium">{error}</p>
          </div>
        </div>
      )}

      {/* Populated Recommendations with Contextual Real Photographs */}
      {result && !loading && (
        <div className="mt-6 space-y-4">
          <p className="text-sm text-[#2B352C] leading-relaxed bg-[#FAF6EF] p-4 rounded-2xl border border-[#E6DDD0]">
            {result.summary}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {result.recommendations.map((rec, idx) => {
              const isAdded = Boolean(addedTitles[rec.title]);
              const photoCat = inferRecommendationPhoto(rec);
              return (
                <div
                  key={`${rec.title}-${idx}`}
                  className="rounded-2xl overflow-hidden bg-[#FAF6EF] border border-[#E2D6C3] flex flex-col justify-between"
                >
                  <div>
                    <ProductPhoto
                      category={photoCat}
                      alt={rec.title}
                      className="w-full h-32 border-0 border-b border-[#E2D6C3] rounded-none"
                    />
                    <div className="p-4 pb-2">
                      <div className="text-xs text-[#7A9175] font-medium flex items-center gap-1.5">
                        <span>{rec.category}</span>
                        {rec.estimatedImpactDA && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums text-[#8F6F30]">
                              {rec.estimatedImpactDA}
                            </span>
                          </>
                        )}
                      </div>
                      <h4 className="font-semibold text-sm text-[#2B352C] mt-1.5">
                        {rec.title}
                      </h4>
                      <p className="text-xs text-[#6B7468] mt-1.5 leading-relaxed">
                        {rec.description}
                      </p>
                    </div>
                  </div>

                  <div className="p-4 pt-2">
                    <button
                      type="button"
                      disabled={isAdded}
                      onClick={() => handleAddTask(rec)}
                      className={`min-h-[38px] w-full px-3 py-1.5 rounded-full text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                        isAdded
                          ? "bg-[#DCE4D8] text-[#334A34]"
                          : "bg-white border border-[#334A34]/25 text-[#334A34] hover:bg-[#334A34] hover:text-white"
                      }`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>
                        {isAdded
                          ? state.language === "ar"
                            ? "تمت الإضافة للمهام"
                            : state.language === "en"
                              ? "Added to Checklist"
                              : "Ajouté à la Checklist"
                          : state.language === "ar"
                            ? "إضافة لقائمة المهام"
                            : state.language === "en"
                              ? "Add to Checklist"
                              : "Ajouter à la Checklist"}
                      </span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {result.closingTip && (
            <p className="text-xs text-[#6B7468] italic text-center pt-1">
              {result.closingTip}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
