import React from "react";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  ClipboardCheck,
  Heart,
  Lightbulb,
  Wallet,
} from "lucide-react";
import {
  BienvenueCrownLogo,
  BlushBottomRightFloralsSVG,
} from "../components/BienvenueArtwork";
import farhatiBienvenueGown from "../assets/images/farhati_bienvenue_gown_1796686423130.jpg";
import { Modal } from "../components/Modal";
import { useCollaboration } from "../store/collaborationContext";
import type { RouteId } from "../routes";

interface BienvenueCardConfig {
  label: string;
  target: RouteId;
  icon: React.ComponentType<{ className?: string }>;
}

const BIENVENUE_CARDS: BienvenueCardConfig[] = [
  {
    label: "Organisez votre trousseau",
    target: "trousseau",
    icon: CalendarDays,
  },
  {
    label: "Gérez votre budget",
    target: "budget",
    icon: Wallet,
  },
  {
    label: "Planifiez vos tâches",
    target: "taches",
    icon: ClipboardCheck,
  },
  {
    label: "Recevez des conseils personnalisés",
    target: "farhati-ai",
    icon: Lightbulb,
  },
];

export function BienvenueScreen({
  navigate,
}: {
  navigate: (to: RouteId) => void;
  goBack?: () => void;
}) {
  const { user, sessionRestoring } = useCollaboration();
  const [authChoiceOpen, setAuthChoiceOpen] = useState(false);
  const [pendingFeature, setPendingFeature] = useState<RouteId | null>(null);

  useEffect(() => {
    if (!pendingFeature || sessionRestoring) return;
    if (user && user.accountStatus !== "pending_verification") {
      setPendingFeature(null);
      navigate(pendingFeature);
    } else {
      setAuthChoiceOpen(true);
    }
  }, [navigate, pendingFeature, sessionRestoring, user]);

  const handleFeatureClick = (target: RouteId) => {
    if (sessionRestoring) {
      setPendingFeature(target);
      return;
    }
    if (user && user.accountStatus !== "pending_verification") {
      navigate(target);
      return;
    }
    setPendingFeature(target);
    setAuthChoiceOpen(true);
  };

  const handleAuthChoice = (route: "commencer" | "connexion") => {
    if (pendingFeature) {
      sessionStorage.setItem("farhati:post-auth-feature", pendingFeature);
    }
    setAuthChoiceOpen(false);
    navigate(route);
  };

  return (
    <main className="min-h-[100dvh] w-full farhati-silk-bg flex items-center justify-center sm:py-4 sm:px-4">
      <section
        aria-label="Bienvenue sur FARHATI"
        className="relative w-full min-h-[100dvh] sm:min-h-0 sm:h-[min(93dvh,844px)] sm:w-auto sm:aspect-[390/844] sm:max-w-[94vw] overflow-hidden sm:rounded-[34px] sm:shadow-[0_28px_72px_-20px_rgba(110,72,78,0.20)] sm:border sm:border-[var(--farhati-blush-border)] farhati-blush-bg flex flex-col justify-between px-5 pt-7 pb-5 text-center"
      >
        {/* Subtle floating blush hearts on top-left matching reference */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[14%] left-3 flex flex-col gap-2 opacity-75"
        >
          <Heart className="w-3.5 h-3.5 text-[#E5B8BE] fill-[#F1CFD4] -rotate-12" />
          <Heart className="w-2.5 h-2.5 text-[#E5B8BE] fill-[#F4D9DD] ms-2 rotate-12" />
        </div>

        {/* Soft bottom curve wave + bottom-right rose spray */}
        <svg
          viewBox="0 0 390 90"
          className="pointer-events-none absolute bottom-0 inset-x-0 w-full h-24 opacity-60"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0 24 Q195 -4 390 26 L390 90 L0 90 Z"
            fill="#F9E5E7"
          />
          <path
            d="M0 24 Q195 -4 390 26"
            fill="none"
            stroke="#E7C8CC"
            strokeWidth="1"
          />
        </svg>
        <BlushBottomRightFloralsSVG className="absolute bottom-0 right-0 w-28 h-22 opacity-90" />

        {/* Header: Crown + FARHATI + Tagline */}
        <header className="relative z-10 flex flex-col items-center">
          <BienvenueCrownLogo />

          <p className="mt-2.5 text-[13.5px] sm:text-[14px] text-[#354235] leading-snug max-w-[270px] font-normal">
            Votre alliée pour une
            <span className="block">
              préparation de mariage parfaite{" "}
              <Heart
                className="inline-block w-3.5 h-3.5 text-[var(--farhati-forest)] align-middle ms-0.5 -mt-0.5"
                strokeWidth={1.8}
              />
            </span>
          </p>
        </header>

        {/* Center Visual: Photorealistic Gown on Mannequin + Gift Boxes + Peonies & Roses */}
        <div className="relative z-10 w-full my-1.5">
          <div className="relative w-full aspect-[3/2] rounded-3xl overflow-hidden shadow-[0_12px_28px_-14px_rgba(155,105,110,0.28)]">
            <img
              src={farhatiBienvenueGown}
              alt="Robe de mariée pudique sur mannequin entourée de boîtes cadeaux rose pâle à rubans dorés et de bouquets de roses et pivoines"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-[56%_center] scale-[1.04] select-none pointer-events-none"
            />
            {/* Fondu doux vers le fond rose poudré sur les bords */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-8 bg-gradient-to-b from-[#FCF2F3]/85 via-[#FCF2F3]/35 to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#F8DFE2]/90 via-[#F8DFE2]/40 to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-7 bg-gradient-to-r from-[#F9E3E6]/75 to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-7 bg-gradient-to-l from-[#F9E3E6]/75 to-transparent"
            />
          </div>
        </div>

        {/* 2x2 Feature Cards Grid */}
        <div className="relative z-10 grid grid-cols-2 gap-3 w-full">
          {BIENVENUE_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.target}
                type="button"
                onClick={() => handleFeatureClick(card.target)}
                className="farhati-blush-card min-h-[92px] sm:min-h-[96px] px-3 py-3.5 flex flex-col items-center justify-center gap-2 text-center hover:border-[var(--farhati-champagne)] hover:bg-[#FFFDFD] active:scale-[0.98] transition-all cursor-pointer group"
              >
                <span className="w-8 h-8 rounded-full bg-[var(--farhati-sage-soft)]/55 border border-[var(--farhati-sage)]/20 flex items-center justify-center text-[var(--farhati-forest)] group-hover:scale-105 transition-transform">
                  <Icon className="w-[18px] h-[18px]" />
                </span>
                <span className="text-[12.5px] sm:text-[13px] font-medium text-[#2B352C] leading-tight">
                  {card.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Footer: 4 Pagination Dots + Green Suivant Button + Passer Link */}
        <footer className="relative z-10 flex flex-col items-center pt-3 pb-0.5">
          {/* 4 Pagination Dots */}
          <div
            className="flex items-center justify-center gap-2 mb-3.5"
            aria-label="Progression de présentation"
          >
            <button
              type="button"
              onClick={() => navigate("bienvenue")}
              aria-label="Étape 1 sur 4"
              aria-current="step"
              className="w-2.5 h-2 rounded-full bg-[var(--farhati-forest)] cursor-pointer"
            />
            {[2, 3, 4].map((step) => (
              <button
                key={step}
                type="button"
                onClick={() => navigate("onboarding-2")}
                aria-label={`Étape ${step} sur 4`}
                className="w-2 h-2 rounded-full bg-[#D9C0C2] hover:bg-[var(--farhati-sage)] transition-colors cursor-pointer"
              />
            ))}
          </div>

          {/* Forest Green CTA Pill */}
          <button
            type="button"
            onClick={() => navigate("inscription")}
            className="farhati-btn-primary w-[74%] max-w-[260px] h-[46px] sm:h-[48px] px-6 text-[15px] font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Créer mon compte</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          {/* Existing account link */}
          <button
            type="button"
            onClick={() => navigate("connexion")}
            className="mt-2.5 min-h-[32px] px-4 text-[13px] font-medium text-[#2B352C] hover:text-[var(--farhati-forest)] hover:underline transition-colors cursor-pointer"
          >
            J&apos;ai déjà un compte ? Se connecter
          </button>
        </footer>
      </section>
      <Modal
        open={authChoiceOpen}
        onClose={() => {
          setAuthChoiceOpen(false);
          setPendingFeature(null);
        }}
        title="Continuer sur FARHATI"
      >
        <div className="space-y-3 text-center">
          <p className="text-sm text-[#4E5A4E]">
            Créez un compte ou connectez-vous pour accéder à cette fonctionnalité.
          </p>
          <button
            type="button"
            onClick={() => handleAuthChoice("commencer")}
            className="farhati-btn-primary w-full min-h-[48px] px-5 text-sm font-medium inline-flex items-center justify-center cursor-pointer"
          >
            Créer mon compte
          </button>
          <button
            type="button"
            onClick={() => handleAuthChoice("connexion")}
            className="w-full min-h-[46px] rounded-full border border-[var(--farhati-blush-border)] bg-[#FFFDFB] px-5 text-sm font-semibold text-[#334A34] inline-flex items-center justify-center cursor-pointer"
          >
            Se connecter
          </button>
        </div>
      </Modal>
    </main>
  );
}
