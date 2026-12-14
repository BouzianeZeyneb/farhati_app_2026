import React from "react";
import { ArrowLeft, Sparkles } from "lucide-react";
import { FloralDecor } from "./FloralDecor";

export function ComingSoonScreen({
  title,
  description,
  onBack,
  secondaryActionLabel,
  onSecondaryAction,
}: {
  title: string;
  description?: string;
  onBack: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
}) {
  return (
    <div className="relative grow shrink-0 min-h-full -mx-4 -my-5 px-6 py-6 overflow-hidden flex flex-col items-center justify-center">
      <FloralDecor variant="default" />
      <div className="relative z-10 farhati-card w-full p-7 text-center flex flex-col items-center">
        <div className="w-14 h-14 rounded-full bg-[var(--farhati-sage-soft)]/70 border border-[var(--farhati-champagne)]/40 flex items-center justify-center text-[var(--farhati-forest)] mb-4">
          <Sparkles className="w-6 h-6" />
        </div>

        <span className="inline-block px-3.5 py-1 rounded-full bg-[var(--farhati-blush-soft)] border border-[var(--farhati-blush)] text-[11px] font-semibold tracking-wide text-[var(--farhati-forest)] uppercase mb-3">
          Bientôt disponible
        </span>

        <h2 className="font-display text-2xl font-semibold text-[var(--farhati-forest)]">
          {title}
        </h2>

        <p className="mt-2 text-sm text-[var(--farhati-ink-muted)] leading-relaxed max-w-[270px]">
          {description ||
            "Cet espace de votre préparation de mariage est en cours de finition."}
        </p>

        <div className="mt-7 w-full flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onBack}
            className="farhati-btn-primary w-full min-h-[46px] px-6 py-2.5 text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Retour</span>
          </button>

          {secondaryActionLabel && onSecondaryAction && (
            <button
              type="button"
              onClick={onSecondaryAction}
              className="farhati-btn-secondary w-full min-h-[44px] px-6 py-2.5 text-sm font-medium cursor-pointer"
            >
              {secondaryActionLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
