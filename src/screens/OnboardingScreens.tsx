import React, { useState } from "react";
import {
  ArrowRight,
  ArrowLeft,
  CalendarCheck2,
  Check,
  ShoppingBag,
  Sparkles,
  Wallet,
} from "lucide-react";
import type { Language, ScreenId } from "../types";
import { TRANSLATIONS } from "../i18n";
import {
  FarhatiCalligraphyLockup,
  FloralCorner,
} from "../components/FarhatiArtwork";
import farhatiBrideHero from "../assets/images/farhati_bride_hero_1796331756252.jpg";

/* Page 1: Accueil / Splash Screen (faithful 1:1 to visual reference with photorealistic bridal photo) */
export function SplashScreen({
  onStart,
}: {
  lang?: Language;
  onChangeLang?: (l: Language) => void;
  onStart?: () => void;
}) {
  const [activated, setActivated] = useState(false);

  const handlePress = () => {
    setActivated(true);
    onStart?.();
    window.setTimeout(() => setActivated(false), 2600);
  };

  return (
    <main className="min-h-[100dvh] w-full farhati-silk-bg flex items-center justify-center sm:py-4 sm:px-4">
      <section
        aria-label="FARHATI Page d'accueil"
        className="relative w-full min-h-[100dvh] sm:min-h-0 sm:h-[min(93dvh,844px)] sm:w-auto sm:aspect-[390/844] sm:max-w-[94vw] overflow-hidden sm:rounded-[34px] sm:shadow-[0_28px_72px_-20px_rgba(45,66,42,0.22)] sm:border sm:border-[var(--farhati-card-border)] bg-[#FBF4E8]"
      >
        {/* Full-canvas Photorealistic Bridal Studio Photograph */}
        <img
          src={farhatiBrideHero}
          alt="Mariée FARHATI élégante portant un hijab blanc et une tenue de mariée raffinée devant une arche dorée, des lanternes et des roses blanches"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-top pointer-events-none select-none"
        />

        {/* Subtle centered luminance wash behind typography while keeping corner roses & gown crisp */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[58%] farhati-hero-scrim"
        />

        {/* Foreground Typography & Forest-Green Gold-Ring Pill Button */}
        <div className="absolute inset-x-0 top-[46.5%] bottom-[8.2%] z-10 flex flex-col items-center justify-between px-5 text-center">
          <div className="flex flex-col items-center">
            <FarhatiCalligraphyLockup />

            <p
              dir="rtl"
              className="font-arabic-sans mt-2.5 text-[14px] sm:text-[15px] font-medium text-[var(--farhati-ink)] tracking-normal leading-snug drop-shadow-[0_1px_4px_rgba(255,253,249,0.9)]"
            >
              كل خطوة أقرب إلى يومك الجميل ♡
            </p>
          </div>

          <div className="w-full flex flex-col items-center">
            <button
              type="button"
              onClick={handlePress}
              aria-label="Commencer FARHATI"
              className={`group relative w-[57%] max-w-[222px] h-[46px] sm:h-[48px] rounded-full bg-gradient-to-b from-[#496144] via-[#3B5137] to-[#2C402A] shadow-[0_12px_24px_-8px_rgba(42,62,39,0.5)] hover:shadow-[0_14px_28px_-8px_rgba(42,62,39,0.6)] flex items-center justify-center transition-all duration-200 active:scale-[0.97] cursor-pointer ${
                activated ? "ring-2 ring-[#DFC484]/75 ring-offset-2 ring-offset-[#F6EBD9]" : ""
              }`}
            >
              <span
                aria-hidden="true"
                className={`w-[26px] h-[26px] rounded-full border-[1.75px] border-[#DFC484] transition-transform duration-200 group-hover:scale-105 ${
                  activated ? "scale-110 bg-[#DFC484]/20" : ""
                }`}
              />
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}

/* Screen 2: Welcome Screen (faithful to right panel of reference image) */
export function WelcomeScreen({
  lang,
  onNext,
  onSkip,
}: {
  lang: Language;
  onNext: (target?: ScreenId) => void;
  onSkip: () => void;
}) {
  const t = TRANSLATIONS[lang];
  const isRtl = lang === "ar";
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;
  const [slide, setSlide] = useState(0);

  const slidePhotos = [
    {
      src: "/src/assets/images/cat_robe_ceremonie.jpg",
      alt: "Robe de mariée blanche FARHATI",
    },
    {
      src: "/src/assets/images/cat_decoration.jpg",
      alt: "Décoration florale roses blanches",
    },
    {
      src: "/src/assets/images/cat_linge_maison.jpg",
      alt: "Trousseau linge de maison",
    },
  ];

  const cardActions: Array<{
    target: ScreenId;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { target: "trousseau", icon: ShoppingBag },
    { target: "budget", icon: Wallet },
    { target: "checklist", icon: CalendarCheck2 },
    { target: "dashboard", icon: Sparkles },
  ];

  const handleAdvance = () => {
    if (slide < 2) {
      setSlide((s) => s + 1);
    } else {
      onNext("dashboard");
    }
  };

  return (
    <div className="relative min-h-screen farhati-silk-bg flex flex-col justify-between overflow-hidden px-4 py-6 sm:px-8 sm:py-8">
      <FloralCorner
        position="bottom-left"
        className="absolute w-36 h-32 sm:w-52 sm:h-48 opacity-85"
      />
      <FloralCorner
        position="bottom-right"
        className="absolute w-36 h-32 sm:w-52 sm:h-48 opacity-85"
      />

      {/* Top subtle navigation bar */}
      <div className="relative z-10 max-w-5xl w-full mx-auto flex items-center justify-end">
        <button
          type="button"
          onClick={onSkip}
          className="min-h-[40px] px-4 text-xs sm:text-sm font-medium text-[#3D523A] hover:underline cursor-pointer whitespace-nowrap"
        >
          {t.skipToApp}
        </button>
      </div>

      {/* Centered "Bienvenue sur FARHATI" Card Composition matching Reference */}
      <div className="relative z-10 max-w-md lg:max-w-4xl w-full mx-auto my-auto py-2">
        <div className="farhati-card rounded-[2rem] p-6 sm:p-9 lg:grid lg:grid-cols-12 lg:gap-9 lg:items-center">
          {/* Left / Top Column: Title + Real Gown Photograph + Gift Box Accents + 3 Dots */}
          <div className="lg:col-span-6 flex flex-col items-center text-center">
            <h1 className="text-[#2B352C] leading-tight">
              <span className="block text-xl sm:text-2xl font-normal text-[#3D4A3D]">
                {t.welcomePrefix}
              </span>
              <span className="block font-display text-3xl sm:text-4xl font-semibold tracking-wider text-[#334A34] mt-0.5">
                {t.welcomeTitle}
              </span>
            </h1>

            <p className="mt-2.5 text-xs sm:text-sm text-[#4F594E] max-w-xs leading-relaxed">
              {t.welcomeSub}
            </p>

            {/* Real Studio Gown Showcase matching Reference Center Visual */}
            <div className="relative w-full max-w-[300px] sm:max-w-[340px] mt-5">
              <div className="relative rounded-3xl overflow-hidden aspect-[4/3.6] border border-[#E2D5BE] bg-[#FAF6EF] shadow-sm">
                <img
                  src={slidePhotos[slide].src}
                  alt={slidePhotos[slide].alt}
                  className="w-full h-full object-cover object-center transition-all duration-300"
                />
                {/* Soft cream vignette blending edges into card */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#FAF6EF]/55 via-transparent to-transparent"
                />
              </div>

              {/* Delicate Cream & Gold Gift Box Accents at base corners */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-2 start-2 w-12 h-10 rounded-lg bg-[#FFFDF9] border border-[#C7A35A]/60 shadow-sm flex items-center justify-center"
              >
                <div className="w-1.5 h-full bg-[#C7A35A]/45" />
                <div className="absolute inset-x-0 top-2.5 h-1.5 bg-[#C7A35A]/45" />
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-2 end-2 w-10 h-9 rounded-lg bg-[#FFFDF9] border border-[#C7A35A]/60 shadow-sm flex items-center justify-center"
              >
                <div className="w-1.5 h-full bg-[#7A9175]/45" />
                <div className="absolute inset-x-0 top-2 h-1.5 bg-[#7A9175]/45" />
              </div>
            </div>

            {/* 3 Carousel Dots matching reference */}
            <div className="flex items-center justify-center gap-2 mt-5">
              {[0, 1, 2].map((idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Slide ${idx + 1}`}
                  onClick={() => setSlide(idx)}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    slide === idx
                      ? "w-6 bg-[#3D523A]"
                      : "w-2 bg-[#D3C7B3] hover:bg-[#A6B3A2]"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Right / Bottom Column: Exact 2x2 Grid of 4 Cream Cards + Commencer CTA */}
          <div className="lg:col-span-6 mt-6 lg:mt-0 flex flex-col">
            <div className="grid grid-cols-2 gap-3.5">
              {t.welcomeCards.map((card, idx) => {
                const action = cardActions[idx];
                const Icon = action.icon;
                return (
                  <button
                    key={card.title}
                    type="button"
                    onClick={() => onNext(action.target)}
                    className="rounded-2xl bg-[#FBF6EE] hover:bg-[#F5ECE0] border border-[#E6DDD0] shadow-[0_4px_14px_-6px_rgba(51,74,52,0.12)] p-4 sm:p-5 flex flex-col items-center justify-center text-center gap-2.5 min-h-[108px] transition-all hover:border-[#3D523A]/40 cursor-pointer group"
                  >
                    <div className="w-9 h-9 rounded-xl text-[#3D523A] flex items-center justify-center group-hover:scale-105 transition-transform">
                      <Icon className="w-6 h-6 stroke-[1.75]" />
                    </div>
                    <span className="text-xs sm:text-sm font-medium text-[#2B352C] leading-snug">
                      {card.title}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleAdvance}
              className="mt-6 w-full min-h-[50px] px-7 py-3 rounded-full bg-[#3D523A] hover:bg-[#2F422C] text-white font-medium text-base inline-flex items-center justify-center gap-2.5 shadow-md shadow-[#3D523A]/20 transition-transform active:scale-[0.98] cursor-pointer whitespace-nowrap"
            >
              <span>{t.getStarted}</span>
              <ArrowIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="relative z-10 h-2" />
    </div>
  );
}

/* Screen 14: Confirmation & Success Screen */
export function ConfirmationScreen({
  lang,
  message,
  onBackHome,
  onContinue,
}: {
  lang: Language;
  message?: string;
  onBackHome: () => void;
  onContinue?: () => void;
}) {
  const t = TRANSLATIONS[lang];
  const isRtl = lang === "ar";
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  return (
    <div className="relative min-h-[75vh] flex items-center justify-center px-4 py-8">
      <div className="relative farhati-card rounded-3xl max-w-lg w-full p-8 sm:p-12 text-center overflow-hidden">
        <FloralCorner
          position="top-right"
          className="absolute w-32 h-28 opacity-70"
        />
        <FloralCorner
          position="bottom-left"
          className="absolute w-32 h-28 opacity-70"
        />

        <div className="relative z-10 flex flex-col items-center">
          <div className="relative w-28 h-28 flex items-center justify-center">
            <svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">
              <path
                d="M26 78 C14 58, 18 32, 36 20 M26 78 C32 88, 42 94, 52 96"
                fill="none"
                stroke="#C7A35A"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <path
                d="M94 78 C106 58, 102 32, 84 20 M94 78 C88 88, 78 94, 68 96"
                fill="none"
                stroke="#C7A35A"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <ellipse
                cx="22"
                cy="52"
                rx="6"
                ry="3"
                transform="rotate(-25 22 52)"
                fill="#C7A35A"
              />
              <ellipse
                cx="26"
                cy="36"
                rx="6"
                ry="3"
                transform="rotate(10 26 36)"
                fill="#C7A35A"
              />
              <ellipse
                cx="98"
                cy="52"
                rx="6"
                ry="3"
                transform="rotate(25 98 52)"
                fill="#C7A35A"
              />
              <ellipse
                cx="94"
                cy="36"
                rx="6"
                ry="3"
                transform="rotate(-10 94 36)"
                fill="#C7A35A"
              />
              <circle cx="60" cy="58" r="28" fill="#334A34" />
            </svg>
            <Check className="w-9 h-9 text-white absolute" strokeWidth={2.5} />
          </div>

          <p className="font-display italic text-xl text-[#C7A35A] mt-3">
            {t.confirmation.quote}
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#334A34] mt-2">
            {t.confirmation.title}
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#6B7468] max-w-sm">
            {message || t.confirmation.subtitle}
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 w-full">
            <button
              type="button"
              onClick={onBackHome}
              className="w-full sm:w-auto min-h-[48px] px-8 py-3 rounded-full bg-[#334A34] hover:bg-[#283C29] text-white font-medium text-sm transition-transform active:scale-[0.98] cursor-pointer whitespace-nowrap"
            >
              {t.confirmation.backHome}
            </button>
            {onContinue && (
              <button
                type="button"
                onClick={onContinue}
                className="w-full sm:w-auto min-h-[48px] px-7 py-3 rounded-full border border-[#334A34]/30 text-[#334A34] hover:bg-[#F3ECE0] font-medium text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>{t.confirmation.continueBtn}</span>
                <ArrowIcon className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
