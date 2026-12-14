import React from "react";
import { ChevronLeft, ShieldCheck } from "lucide-react";
import { FloralDecor } from "../components/FloralDecor";
import { HeartDividerFlourish } from "../components/NotesArtwork";
import type { RouteScreenProps } from "../routes";

export function ConfidentialiteScreen({ navigate }: RouteScreenProps) {
  return (
    <main className="min-h-[100dvh] w-full farhati-silk-bg flex items-center justify-center sm:py-4 sm:px-4">
      <section
        aria-label="Confidentialité"
        className="relative w-full h-[100dvh] sm:h-[min(93dvh,844px)] sm:w-auto sm:aspect-[390/844] sm:max-w-[94vw] overflow-hidden sm:rounded-[34px] sm:shadow-[0_28px_72px_-20px_rgba(110,72,78,0.20)] sm:border sm:border-[var(--farhati-card-border)] farhati-blush-bg flex flex-col"
      >
        <FloralDecor variant="default" />

        {/* Header */}
        <header className="relative z-10 px-4 pt-3 pb-2 shrink-0 flex flex-col items-center">
          <div className="w-full flex items-center justify-between">
            <button
              type="button"
              onClick={() => navigate("profil")}
              aria-label="Retour au profil"
              className="w-10 h-10 -ml-1 rounded-full flex items-center justify-center text-[var(--farhati-ink)] hover:bg-white/60 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-6 h-6" strokeWidth={1.9} />
            </button>

            <h1 className="font-display text-[25px] font-semibold text-[var(--farhati-ink)] tracking-tight text-center leading-none">
              Confidentialité
            </h1>

            <span className="w-10" aria-hidden="true" />
          </div>

          <HeartDividerFlourish className="mt-1.5" />
        </header>

        {/* Body */}
        <div className="relative z-10 flex-1 overflow-y-auto px-5 py-6 flex flex-col justify-center">
          <div className="farhati-blush-card p-6 text-center flex flex-col items-center gap-3.5">
            <span className="w-14 h-14 rounded-full bg-[var(--farhati-sage-soft)]/70 border border-[var(--farhati-card-border)] flex items-center justify-center text-[var(--farhati-forest)]">
              <ShieldCheck className="w-7 h-7" strokeWidth={1.8} />
            </span>

            <h2 className="font-display text-[22px] font-bold text-[var(--farhati-ink)]">
              Vos données en sécurité
            </h2>

            <p className="text-[14.5px] text-[var(--farhati-ink)] leading-relaxed">
              Vos données sont enregistrées uniquement sur votre appareil. Rien
              n&apos;est envoyé à un serveur.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
