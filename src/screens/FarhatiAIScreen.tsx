import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  RotateCcw,
  Send,
  Sparkles,
  Wallet,
  X,
} from "lucide-react";
import farhatiAiRobot from "../assets/images/farhati_ai_robot_1796846154818.jpg";
import { FloralDecor } from "../components/FloralDecor";
import { formatMoneyDA, getModulesCopy } from "../i18n/modules";
import type { RouteId, RouteScreenProps } from "../routes";
import { type AIChatMode, useFarhatiStore } from "../store/farhatiStore";
import { sendFarhatiAIChat } from "../utils/farhatiAiClient";
import { resizeImageFileToDataUrl } from "../utils/imagePicker";

interface BannerSuggestion {
  id: string;
  label: string;
  actionLabel: string;
  targetRoute?: RouteId;
  prompt?: string;
}

export function FarhatiAIScreen({ navigate, goBack }: RouteScreenProps) {
  const {
    data,
    stats,
    addAIMessage,
    clearAIMessages,
    setAISkinProfile,
    aiDraftRequest,
    setAIDraftRequest,
  } = useFarhatiStore();

  const lang = data.profil.language || "fr";
  const copy = getModulesCopy(lang);
  const isRtl = lang === "ar";
  const BackIcon = isRtl ? ChevronRight : ChevronLeft;

  const [inputText, setInputText] = useState("");
  const [attachedPhoto, setAttachedPhoto] = useState<string | undefined>(
    undefined
  );
  const [pendingMode, setPendingMode] = useState<AIChatMode>("general");
  const [loading, setLoading] = useState(false);

  // Skincare selector modal state
  const [skincareOpen, setSkincareOpen] = useState(false);
  const [skinType, setSkinType] = useState<string>(
    () => data.aiSkinProfile?.skinType || copy.ai.skinTypes[0]
  );
  const [skinNeeds, setSkinNeeds] = useState<string[]>(
    () => data.aiSkinProfile?.needs || []
  );
  const [skinPhoto, setSkinPhoto] = useState<string | undefined>(undefined);

  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const morphPhotoInputRef = useRef<HTMLInputElement | null>(null);
  const skinPhotoInputRef = useRef<HTMLInputElement | null>(null);

  const messages = data.aiMessages || [];

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, loading]);

  // Personalized horizontal Suggestions banner based on budget remaining, trousseau & urgent tasks
  const suggestions = useMemo<BannerSuggestion[]>(() => {
    const list: BannerSuggestion[] = [];
    const missingCount = data.trousseau.filter((i) => !i.purchased).length;
    const urgentCount = data.taches.filter(
      (t) => !t.completed && (t.priority || "normale") === "urgente"
    ).length;

    if (stats.totalBudgetDA > 0) {
      const usedPct = Math.round(
        (stats.totalSpentDA / stats.totalBudgetDA) * 100
      );
      list.push({
        id: "sug-budget",
        label:
          lang === "ar"
            ? `المتبقي ${formatMoneyDA(stats.remainingBudgetDA, lang)} (${usedPct}%)`
            : lang === "en"
              ? `Remaining ${formatMoneyDA(stats.remainingBudgetDA, lang)} (${usedPct}%)`
              : `Reste ${formatMoneyDA(stats.remainingBudgetDA, lang)} (${usedPct}% utilisé)`,
        actionLabel:
          lang === "ar" ? "تحسين" : lang === "en" ? "Optimize" : "Optimiser",
        prompt: copy.ai.quickQuestions[1],
      });
    } else {
      list.push({
        id: "sug-set-budget",
        label:
          lang === "ar"
            ? "حددي ميزانيتكِ بالدينار"
            : lang === "en"
              ? "Set your wedding budget"
              : "Définir votre budget DA",
        actionLabel:
          lang === "ar" ? "الميزانية" : lang === "en" ? "Budget" : "Budget",
        targetRoute: "budget",
      });
    }

    list.push({
      id: "sug-trousseau",
      label:
        missingCount > 0
          ? lang === "ar"
            ? `الجهاز: ${missingCount} عناصر متبقية`
            : lang === "en"
              ? `Trousseau: ${missingCount} item(s) left`
              : `Trousseau : ${missingCount} article(s) à prévoir`
          : lang === "ar"
            ? "أضيفي قائمة جهازكِ"
            : lang === "en"
              ? "Plan your trousseau list"
              : "Compléter mon trousseau",
      actionLabel:
        lang === "ar" ? "استشارة" : lang === "en" ? "Ask AI" : "Voir manque",
      prompt: copy.ai.quickQuestions[3],
    });

    list.push({
      id: "sug-tasks",
      label:
        urgentCount > 0
          ? lang === "ar"
            ? `${urgentCount} مهام عاجلة`
            : lang === "en"
              ? `${urgentCount} urgent task(s)`
              : `${urgentCount} tâche(s) urgente(s)`
          : lang === "ar"
            ? "تنظيم أولويات التخطيط"
            : lang === "en"
              ? "Review planning priorities"
              : "Vérifier mes priorités",
      actionLabel:
        lang === "ar" ? "المهام" : lang === "en" ? "Tasks" : "Analyser",
      prompt: copy.ai.quickQuestions[2],
    });

    return list;
  }, [
    stats.totalBudgetDA,
    stats.totalSpentDA,
    stats.remainingBudgetDA,
    data.trousseau,
    data.taches,
    lang,
    copy.ai.quickQuestions,
  ]);

  const executeSend = async (opts: {
    text: string;
    mode?: AIChatMode;
    photo?: string;
    skinTypeVal?: string;
    skinNeedsVal?: string[];
  }) => {
    const cleanText = opts.text.trim();
    if ((!cleanText && !opts.photo) || loading) return;

    const modeToUse = opts.mode || pendingMode || "general";
    const displayMsg = cleanText || copy.ai.photoAttachedLabel;

    addAIMessage({
      role: "user",
      text: displayMsg,
      photo: opts.photo,
      mode: modeToUse,
    });

    setInputText("");
    setAttachedPhoto(undefined);
    setPendingMode("general");
    setLoading(true);

    const reply = await sendFarhatiAIChat({
      data,
      stats,
      message: displayMsg,
      mode: modeToUse,
      imageDataUrl: opts.photo,
      skinType: opts.skinTypeVal,
      skinNeeds: opts.skinNeedsVal,
    });

    addAIMessage({
      role: "assistant",
      text: reply,
      mode: modeToUse,
    });
    setLoading(false);
  };

  // Handle incoming draft requests from Budget / Beauté & Soins / Style screens
  useEffect(() => {
    if (!aiDraftRequest) return;
    const req = aiDraftRequest;
    setAIDraftRequest(null);
    if (req.autoSend) {
      void executeSend({ text: req.text, mode: req.mode || "general" });
    } else {
      setInputText(req.text);
      if (req.mode) setPendingMode(req.mode);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aiDraftRequest]);

  const handleAttachPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const dataUrl = await resizeImageFileToDataUrl(file, 800, 0.82);
      setAttachedPhoto(dataUrl);
    } catch {
      // Ignore invalid image
    }
  };

  const handleMorphologyPhotoPicked = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const dataUrl = await resizeImageFileToDataUrl(file, 800, 0.82);
      await executeSend({
        text: copy.ai.morphologyPromptPrefix,
        mode: "morphology",
        photo: dataUrl,
      });
    } catch {
      // Ignore invalid image
    }
  };

  const handleSkinPhotoPicked = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const dataUrl = await resizeImageFileToDataUrl(file, 800, 0.82);
      setSkinPhoto(dataUrl);
    } catch {
      // Ignore invalid image
    }
  };

  const toggleSkinNeed = (need: string) => {
    setSkinNeeds((prev) =>
      prev.includes(need) ? prev.filter((n) => n !== need) : [...prev, need]
    );
  };

  const handleGenerateSkincare = async (e: React.FormEvent) => {
    e.preventDefault();
    setAISkinProfile({ skinType, needs: skinNeeds });
    const needsText =
      skinNeeds.length > 0 ? ` (${skinNeeds.join(", ")})` : "";
    const promptText =
      lang === "ar"
        ? `روتين العناية بالبشرة لنوع بشرة ${skinType}${needsText} (الصباح، المساء، الأسبوعي، والمكونات النشطة).`
        : lang === "en"
          ? `Build a complete skincare routine for ${skinType} skin${needsText} (morning, evening, weekly, and key actives).`
          : `Génère ma routine skincare complète pour peau ${skinType}${needsText} (matin, soir, hebdomadaire et actifs).`;

    const chosenPhoto = skinPhoto;
    setSkincareOpen(false);
    setSkinPhoto(undefined);

    await executeSend({
      text: promptText,
      mode: "skincare",
      photo: chosenPhoto,
      skinTypeVal: skinType,
      skinNeedsVal: skinNeeds,
    });
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void executeSend({
      text: inputText,
      mode: pendingMode,
      photo: attachedPhoto,
    });
  };

  return (
    <div className="relative grow shrink-0 h-full flex flex-col justify-between gap-2.5 overflow-hidden">
      <FloralDecor variant="blush-shell" />

      {/* Hidden Photo Pickers (no permissions required) */}
      <input
        ref={photoInputRef}
        type="file"
        accept="image/*"
        onChange={handleAttachPhoto}
        className="hidden"
      />
      <input
        ref={morphPhotoInputRef}
        type="file"
        accept="image/*"
        onChange={handleMorphologyPhotoPicked}
        className="hidden"
      />
      <input
        ref={skinPhotoInputRef}
        type="file"
        accept="image/*"
        onChange={handleSkinPhotoPicked}
        className="hidden"
      />

      {/* Top Header + Horizontal Suggestions Banner */}
      <div className="relative z-10 flex flex-col gap-2 shrink-0">
        <header className="flex items-center justify-between pt-0.5">
          <button
            type="button"
            onClick={goBack}
            aria-label={copy.common.back}
            className="w-9 h-9 -ml-1 rounded-full flex items-center justify-center text-[var(--farhati-ink)] hover:bg-white/60 transition-colors cursor-pointer"
          >
            <BackIcon className="w-6 h-6" strokeWidth={1.9} />
          </button>

          <div className="flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#C6A66B]" />
            <h1 className="font-display text-[22px] font-bold text-[var(--farhati-ink)] tracking-tight leading-none">
              {copy.ai.screenTitle}
            </h1>
          </div>

          <button
            type="button"
            onClick={() => {
              clearAIMessages();
              setAttachedPhoto(undefined);
            }}
            title={copy.ai.newChatBtn}
            className="h-8 px-2.5 rounded-full bg-[#FFF9F9]/90 border border-[var(--farhati-card-border)] text-[11px] font-semibold text-[#355B46] inline-flex items-center gap-1 hover:bg-white cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span className="hidden xs:inline">{copy.ai.newChatBtn}</span>
            <span className="xs:hidden">{copy.ai.newChatBtn}</span>
          </button>
        </header>

        {/* Horizontal Personalized Suggestions Banner */}
        <div
          aria-label={copy.ai.suggestionsTitle}
          className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1"
        >
          {suggestions.map((sug) => (
            <div
              key={sug.id}
              className="farhati-blush-card px-3 py-2 flex items-center gap-2.5 shrink-0 max-w-[260px]"
            >
              <Wallet className="w-3.5 h-3.5 text-[#C6A66B] shrink-0" />
              <span className="text-[11.5px] font-medium text-[var(--farhati-ink)] truncate">
                {sug.label}
              </span>
              <button
                type="button"
                onClick={() => {
                  if (sug.targetRoute) {
                    navigate(sug.targetRoute);
                  } else if (sug.prompt) {
                    void executeSend({ text: sug.prompt, mode: "general" });
                  }
                }}
                className="h-6 px-2.5 rounded-full bg-[#355B46] text-white text-[10.5px] font-semibold shrink-0 cursor-pointer hover:bg-[#273B28]"
              >
                {sug.actionLabel}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Chat Messages Area */}
      <div className="relative z-10 flex-1 min-h-0 overflow-y-auto space-y-2.5 pr-0.5 py-1">
        {messages.length === 0 ? (
          <div className="farhati-blush-card p-4 flex items-start gap-3">
            <img
              src={farhatiAiRobot}
              alt="FARHATI AI"
              className="w-12 h-12 rounded-2xl object-cover shrink-0 border border-[var(--farhati-card-border)]"
            />
            <div className="min-w-0">
              <h2 className="text-[14px] font-bold text-[#355B46]">
                {copy.ai.welcomeTitle}
              </h2>
              <p className="text-[12.5px] text-[var(--farhati-ink-muted)] mt-1 leading-relaxed">
                {copy.ai.welcomeBody}
              </p>
            </div>
          </div>
        ) : (
          messages.map((msg) => {
            const isUser = msg.role === "user";
            return (
              <div
                key={msg.id}
                className={`flex ${isUser ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed shadow-xs ${
                    isUser
                      ? "bg-[#355B46] text-white rounded-br-sm"
                      : "bg-[#FFFDF9]/95 border border-[var(--farhati-card-border)] text-[var(--farhati-ink)] rounded-bl-sm"
                  }`}
                >
                  {msg.photo && (
                    <img
                      src={msg.photo}
                      alt={copy.ai.photoAttachedLabel}
                      className="w-full max-h-44 object-cover rounded-xl mb-2 border border-white/20"
                    />
                  )}
                  <p className="whitespace-pre-line">{msg.text}</p>
                </div>
              </div>
            );
          })
        )}

        {loading && (
          <div className="flex justify-start">
            <div className="rounded-2xl rounded-bl-sm px-3.5 py-2.5 bg-[#FFFDF9]/95 border border-[var(--farhati-card-border)] text-[12.5px] text-[var(--farhati-ink-muted)] inline-flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-[#C6A66B] animate-pulse" />
              <span>{copy.ai.thinking}</span>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Bottom Controls: Quick Mode Buttons + Ready Questions + Input Bar */}
      <div className="relative z-10 flex flex-col gap-2 shrink-0 pt-1">
        {/* 2 Quick Action Buttons: Morphology Photo & Skincare */}
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => morphPhotoInputRef.current?.click()}
            className="h-9 px-2.5 rounded-2xl bg-[#FFFDF9]/95 border border-[#C6A66B]/55 text-[11px] font-semibold text-[#355B46] inline-flex items-center justify-center gap-1.5 hover:bg-[#FAF8F2] cursor-pointer"
          >
            <Camera className="w-3.5 h-3.5 text-[#C6A66B] shrink-0" />
            <span className="truncate">{copy.ai.morphologyBtn}</span>
          </button>

          <button
            type="button"
            onClick={() => setSkincareOpen(true)}
            className="h-9 px-2.5 rounded-2xl bg-[#FFFDF9]/95 border border-[#355B46]/30 text-[11px] font-semibold text-[#355B46] inline-flex items-center justify-center gap-1.5 hover:bg-[#FAF8F2] cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#355B46] shrink-0" />
            <span className="truncate">{copy.ai.skincareBtn}</span>
          </button>
        </div>

        {/* Clickable Ready Questions Strip */}
        <div
          aria-label={copy.ai.quickQuestionsTitle}
          className="flex items-center gap-1.5 overflow-x-auto pb-0.5 -mx-1 px-1"
        >
          {copy.ai.quickQuestions.map((q) => (
            <button
              key={q}
              type="button"
              disabled={loading}
              onClick={() => void executeSend({ text: q, mode: "general" })}
              className="h-7 px-3 rounded-full bg-[#F5EAE7]/90 border border-[var(--farhati-card-border)] text-[11px] font-medium text-[var(--farhati-ink)] whitespace-nowrap shrink-0 hover:border-[#C6A66B] hover:bg-white transition-colors cursor-pointer"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Attached Photo Preview above Input */}
        {attachedPhoto && (
          <div className="flex items-center gap-2 px-2 py-1.5 rounded-2xl bg-[#FFFDF9] border border-[var(--farhati-card-border)]">
            <img
              src={attachedPhoto}
              alt={copy.ai.photoAttachedLabel}
              className="w-10 h-10 rounded-xl object-cover shrink-0"
            />
            <span className="flex-1 text-[11.5px] font-medium text-[var(--farhati-ink)] truncate">
              {copy.ai.photoAttachedLabel}
            </span>
            <button
              type="button"
              onClick={() => setAttachedPhoto(undefined)}
              aria-label={copy.common.removePhoto}
              className="w-7 h-7 rounded-full flex items-center justify-center text-[#9A3434] hover:bg-[#9A3434]/10 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Bottom Send Bar: Add Photo + Text Input + Send Button */}
        <form
          onSubmit={handleFormSubmit}
          className="farhati-blush-card px-2 py-1.5 flex items-center gap-1.5"
        >
          <button
            type="button"
            onClick={() => photoInputRef.current?.click()}
            aria-label={copy.ai.addPhotoAria}
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#355B46] hover:bg-[#F5EAE7] shrink-0 cursor-pointer"
          >
            <ImagePlus className="w-[18px] h-[18px]" />
          </button>

          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={copy.ai.inputPlaceholder}
            className="flex-1 min-w-0 bg-transparent text-[13px] text-[var(--farhati-ink)] placeholder:text-[var(--farhati-ink-muted)] focus:outline-none px-1"
          />

          <button
            type="submit"
            disabled={loading || (!inputText.trim() && !attachedPhoto)}
            aria-label={copy.ai.sendAria}
            className="w-9 h-9 rounded-full bg-[#355B46] disabled:opacity-45 text-white flex items-center justify-center shrink-0 hover:bg-[#273B28] transition-colors cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Modal: Skincare Selector (Skin Type + Needs + Optional Photo) */}
      {skincareOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#2B352C]/40 backdrop-blur-[2px] sm:p-4"
          onClick={() => setSkincareOpen(false)}
        >
          <div
            className="w-full max-w-[390px] max-h-[86dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#FFFDF9] border border-[var(--farhati-card-border)] px-5 pt-4 pb-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-[var(--farhati-card-border)] mx-auto mb-3" />
            <div className="flex items-center justify-between mb-3.5">
              <h2 className="font-display text-[21px] font-bold text-[var(--farhati-ink)]">
                {copy.ai.skincareModalTitle}
              </h2>
              <button
                type="button"
                onClick={() => setSkincareOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--farhati-ink-muted)] hover:bg-[#F5EAE7] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleGenerateSkincare} className="space-y-4">
              <div>
                <p className="text-[12px] font-bold text-[var(--farhati-ink)] mb-2">
                  {copy.ai.skinTypeLabel}
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {copy.ai.skinTypes.map((st) => {
                    const selected = skinType === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setSkinType(st)}
                        className={`h-9 px-2 rounded-xl text-[12px] font-semibold border transition-colors cursor-pointer ${
                          selected
                            ? "bg-[#355B46] text-white border-[#355B46]"
                            : "bg-[#FAF8F2] text-[var(--farhati-ink)] border-[var(--farhati-card-border)]"
                        }`}
                      >
                        {st}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-[12px] font-bold text-[var(--farhati-ink)] mb-2">
                  {copy.ai.skinNeedsLabel}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {copy.ai.skinNeeds.map((need) => {
                    const active = skinNeeds.includes(need);
                    return (
                      <button
                        key={need}
                        type="button"
                        onClick={() => toggleSkinNeed(need)}
                        className={`h-8 px-3 rounded-full text-[11.5px] font-medium border transition-colors cursor-pointer ${
                          active
                            ? "bg-[#C6A66B] text-white border-[#C6A66B]"
                            : "bg-[#F5EAE7] text-[var(--farhati-ink)] border-[var(--farhati-card-border)]"
                        }`}
                      >
                        {need}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-[12px] font-bold text-[var(--farhati-ink)] mb-1.5">
                  {copy.ai.skinOptionalPhotoLabel}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => skinPhotoInputRef.current?.click()}
                    className="h-9 px-3.5 rounded-full bg-[#F5EAE7] border border-[var(--farhati-card-border)] text-[12px] font-semibold text-[#355B46] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>{copy.common.choosePhoto}</span>
                  </button>
                  {skinPhoto && (
                    <button
                      type="button"
                      onClick={() => setSkinPhoto(undefined)}
                      className="text-[11.5px] font-semibold text-[#9A3434] cursor-pointer"
                    >
                      {copy.common.removePhoto}
                    </button>
                  )}
                </div>
                {skinPhoto && (
                  <img
                    src={skinPhoto}
                    alt={copy.ai.photoAttachedLabel}
                    className="mt-2 h-24 w-full object-cover rounded-xl border border-[var(--farhati-card-border)]"
                  />
                )}
              </div>

              <button
                type="submit"
                className="farhati-btn-primary w-full h-11 text-[14px] font-semibold cursor-pointer"
              >
                {copy.ai.generateRoutineBtn}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
