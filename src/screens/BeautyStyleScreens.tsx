import React from "react";
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Palette,
  Shirt,
  Sparkles,
} from "lucide-react";
import { FloralDecor } from "../components/FloralDecor";
import { HeartDividerFlourish } from "../components/NotesArtwork";
import { getModulesCopy } from "../i18n/modules";
import type { RouteScreenProps } from "../routes";
import { useFarhatiStore } from "../store/farhatiStore";

export function BeauteSoinsScreen({ navigate, goBack }: RouteScreenProps) {
  const { data, setAIDraftRequest } = useFarhatiStore();
  const lang = data.profil.language || "fr";
  const copy = getModulesCopy(lang);
  const BackIcon = lang === "ar" ? ChevronRight : ChevronLeft;

  const askSkincare = (skin: string) => {
    setAIDraftRequest({
      text:
        lang === "ar"
          ? `اقترحي لي روتين عناية كامل لبشرة ${skin} قبل الزفاف (صباح، مساء، وأسبوعي).`
          : lang === "en"
            ? `Build a complete pre-wedding skincare routine for ${skin} skin (morning, evening, weekly).`
            : `Propose-moi une routine beauté & soins complète pour peau ${skin} avant le mariage (matin, soir, hebdomadaire).`,
      mode: "skincare",
      autoSend: true,
    });
    navigate("farhati-ai");
  };

  return (
    <div className="relative grow shrink-0 min-h-full flex flex-col gap-3.5 pb-3">
      <FloralDecor variant="blush-shell" />

      <header className="relative z-10 pt-0.5 flex flex-col items-center">
        <div className="w-full flex items-center justify-between">
          <button
            type="button"
            onClick={goBack}
            aria-label={copy.common.back}
            className="w-10 h-10 -ml-1 rounded-full flex items-center justify-center text-[var(--farhati-ink)] hover:bg-white/60 cursor-pointer"
          >
            <BackIcon className="w-6 h-6" strokeWidth={1.9} />
          </button>
          <h1 className="font-display text-[24px] font-bold text-[var(--farhati-ink)] tracking-tight text-center leading-none">
            {copy.ai.beautyScreenTitle}
          </h1>
          <div className="w-10" aria-hidden="true" />
        </div>
        <HeartDividerFlourish className="mt-1" />
      </header>

      <section className="relative z-10 farhati-blush-card p-4 space-y-3">
        <div className="flex items-center gap-2.5">
          <span className="w-10 h-10 rounded-2xl bg-[#355B46] text-white flex items-center justify-center shrink-0">
            <Droplets className="w-5 h-5" />
          </span>
          <div>
            <h2 className="text-[15px] font-bold text-[var(--farhati-ink)]">
              {copy.ai.skincareBtn}
            </h2>
            <p className="text-[12px] text-[var(--farhati-ink-muted)]">
              {copy.ai.skinTypeLabel}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {copy.ai.skinTypes.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => askSkincare(st)}
              className="h-10 px-3 rounded-2xl bg-[#FAF8F2] border border-[var(--farhati-card-border)] text-[13px] font-semibold text-[#355B46] hover:border-[#C6A66B] cursor-pointer"
            >
              {st}
            </button>
          ))}
        </div>
      </section>

      <button
        type="button"
        onClick={() => navigate("farhati-ai")}
        className="relative z-10 farhati-btn-primary h-11 px-6 text-[14px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
      >
        <Sparkles className="w-4 h-4" />
        <span>{copy.budget.tipsAction}</span>
      </button>
    </div>
  );
}

export function StyleScreen({ navigate, goBack }: RouteScreenProps) {
  const { data, setAIDraftRequest } = useFarhatiStore();
  const lang = data.profil.language || "fr";
  const copy = getModulesCopy(lang);
  const BackIcon = lang === "ar" ? ChevronRight : ChevronLeft;

  const askStyleTopic = (topic: string) => {
    setAIDraftRequest({
      text: topic,
      mode: "morphology",
      autoSend: true,
    });
    navigate("farhati-ai");
  };

  const styleCards =
    lang === "ar"
      ? [
          {
            title: "الكراكو والقفطان",
            desc: "اختيار القصة والألوان المناسبة لإطلالة محتشمة وفخمة",
            prompt: "ما هي قصات الكراكو والقفطان والفساتين المحتشمة الأنسب لي؟",
          },
          {
            title: "لوحة الألوان المثالية",
            desc: "تناسق الألوان مع لون البشرة والمجوهرات",
            prompt: "اقترحي عليّ لوحة الألوان المثالية لفساتيني ومكياجي.",
          },
          {
            title: "لون الشعر والتسريحة",
            desc: "اختيار الدرجة المناسبة ليوم الزفاف",
            prompt: copy.ai.quickQuestions[4],
          },
        ]
      : lang === "en"
        ? [
            {
              title: "Karakou, Caftan & White Gown",
              desc: "Modest cuts tailored to your silhouette",
              prompt:
                "Which modest cuts for Karakou, Caftan and white wedding gown suit me best?",
            },
            {
              title: "Color Palette",
              desc: "Harmonize dress colors with your skin tone",
              prompt: "Suggest an ideal bridal color palette for my outfits.",
            },
            {
              title: "Hair Color & Styling",
              desc: "Flattering tones for wedding photography",
              prompt: copy.ai.quickQuestions[4],
            },
          ]
        : [
            {
              title: "Karakou, Caftan & Robe blanche",
              desc: "Coupes modestes et élégantes adaptées à votre morphologie",
              prompt:
                "Quelles coupes modestes de Karakou, Caftan et robe blanche me conseilles-tu selon ma morphologie ?",
            },
            {
              title: "Palette de couleurs idéale",
              desc: "Sublimer votre teint et vos tenues de cérémonie",
              prompt:
                "Quelles couleurs de tenues et de maquillage subliment le mieux mon teint ?",
            },
            {
              title: "Couleur de cheveux",
              desc: "Nuances lumineuses et naturelles pour le Jour J",
              prompt: copy.ai.quickQuestions[4],
            },
          ];

  return (
    <div className="relative grow shrink-0 min-h-full flex flex-col gap-3.5 pb-3">
      <FloralDecor variant="blush-shell" />

      <header className="relative z-10 pt-0.5 flex flex-col items-center">
        <div className="w-full flex items-center justify-between">
          <button
            type="button"
            onClick={goBack}
            aria-label={copy.common.back}
            className="w-10 h-10 -ml-1 rounded-full flex items-center justify-center text-[var(--farhati-ink)] hover:bg-white/60 cursor-pointer"
          >
            <BackIcon className="w-6 h-6" strokeWidth={1.9} />
          </button>
          <h1 className="font-display text-[24px] font-bold text-[var(--farhati-ink)] tracking-tight text-center leading-none">
            {copy.ai.styleScreenTitle}
          </h1>
          <div className="w-10" aria-hidden="true" />
        </div>
        <HeartDividerFlourish className="mt-1" />
      </header>

      <div className="relative z-10 space-y-2.5">
        {styleCards.map((card, i) => {
          const Icon = i === 0 ? Shirt : i === 1 ? Palette : Camera;
          return (
            <button
              key={card.title}
              type="button"
              onClick={() => askStyleTopic(card.prompt)}
              className="farhati-blush-card w-full p-4 flex items-center gap-3 text-start hover:border-[#C6A66B] cursor-pointer"
            >
              <span className="w-10 h-10 rounded-2xl bg-[#355B46] text-[#F5EAE7] flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" />
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="text-[14px] font-bold text-[var(--farhati-ink)]">
                  {card.title}
                </h2>
                <p className="text-[12px] text-[var(--farhati-ink-muted)] mt-0.5">
                  {card.desc}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => navigate("farhati-ai")}
        className="relative z-10 farhati-btn-primary h-11 px-6 text-[14px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
      >
        <Sparkles className="w-4 h-4" />
        <span>{copy.ai.morphologyBtn}</span>
      </button>
    </div>
  );
}
