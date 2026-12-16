import React from "react";
import { ArrowLeft, Heart } from "lucide-react";
import { FloralDecor } from "./FloralDecor";

/**
 * Conteneur plein écran partagé pour harmoniser Mon Espace, Mon Jour J et Collaboration
 * avec exactement le même fond rose poudré (.farhati-blush-bg via App.tsx), les mêmes
 * marges et les mêmes décorations florales aquarelle que l'écran Accueil.
 */
export function FarhatiBlushSurface({
  children,
  className = "",
  floralPlacement = "default",
  tabIndex,
  onKeyDown,
}: {
  children: React.ReactNode;
  className?: string;
  floralPlacement?: "default" | "profil";
  tabIndex?: number;
  onKeyDown?: React.KeyboardEventHandler<HTMLDivElement>;
}) {
  return (
    <div
      tabIndex={tabIndex}
      onKeyDown={onKeyDown}
      className={`relative grow shrink-0 min-h-full flex flex-col gap-3.5 pb-2 focus:outline-none ${className}`}
    >
      <FloralDecor variant="blush-shell" placement={floralPlacement} />
      {children}
    </div>
  );
}

/**
 * Barre d'en-tête harmonisée avec les boutons ronds translucides et la typographie d'Accueil.
 */
export function FarhatiBlushHeader({
  title,
  onBack,
  backAriaLabel = "Retour",
  rightSlot,
  subtitle,
}: {
  title: string;
  onBack?: () => void;
  backAriaLabel?: string;
  rightSlot?: React.ReactNode;
  subtitle?: string;
}) {
  return (
    <header className="relative z-10 flex items-center justify-between gap-2 pt-0.5">
      <div className="min-w-9 flex items-center justify-start">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            aria-label={backAriaLabel}
            className="w-9 h-9 rounded-full border border-[var(--farhati-blush-border)] bg-[var(--farhati-cream)]/80 flex items-center justify-center text-[var(--farhati-forest)] hover:bg-[var(--farhati-cream)] hover:border-[var(--farhati-champagne)] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-[18px] h-[18px]" strokeWidth={1.9} />
          </button>
        )}
      </div>

      <div className="min-w-0 flex-1 text-center">
        <h1 className="font-display text-[23px] font-semibold text-[var(--farhati-ink)] tracking-tight leading-tight truncate">
          {title}
        </h1>
        {subtitle && (
          <p className="text-[11.5px] text-[var(--farhati-ink-muted)] truncate mt-0.5">
            {subtitle}
          </p>
        )}
      </div>

      <div className="min-w-9 flex items-center justify-end gap-1.5">
        {rightSlot}
      </div>
    </header>
  );
}

/**
 * Bouton icône rond harmonisé avec le header d'Accueil.
 */
export function FarhatiBlushIconButton({
  onClick,
  ariaLabel,
  active = false,
  children,
}: {
  onClick: () => void;
  ariaLabel: string;
  active?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
        active
          ? "bg-[var(--farhati-forest)] border-[var(--farhati-forest)] text-white"
          : "border-[var(--farhati-blush-border)] bg-[var(--farhati-cream)]/80 text-[var(--farhati-forest)] hover:bg-[var(--farhati-cream)] hover:border-[var(--farhati-champagne)]"
      }`}
    >
      {children}
    </button>
  );
}

/**
 * Jauge circulaire bicolore identique à celle de la carte Progression globale d'Accueil.
 */
export function FarhatiBlushProgressRing({
  percent,
  sizeClassName = "w-[96px] h-[96px]",
}: {
  percent: number;
  sizeClassName?: string;
}) {
  const safePercent = Math.max(0, Math.min(100, percent));
  const ringRadius = 42;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - safePercent / 100);

  return (
    <div
      className={`relative ${sizeClassName} shrink-0 flex items-center justify-center`}
    >
      <svg viewBox="0 0 110 110" className="w-full h-full" aria-hidden="true">
        <circle
          cx="55"
          cy="55"
          r={ringRadius}
          fill="none"
          stroke="#EBC6A6"
          strokeWidth="10"
        />
        {safePercent > 0 && (
          <circle
            cx="55"
            cy="55"
            r={ringRadius}
            fill="none"
            stroke="var(--farhati-forest)"
            strokeWidth="10"
            strokeLinecap="butt"
            strokeDasharray={ringCircumference}
            strokeDashoffset={ringOffset}
            transform="rotate(-90 55 55)"
          />
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center pt-1">
        <span className="text-[21px] font-bold text-[var(--farhati-ink)] leading-none tabular-nums">
          {safePercent}%
        </span>
        <Heart
          className="mt-1 w-3.5 h-3.5 text-[var(--farhati-champagne)]"
          strokeWidth={1.9}
        />
      </div>
    </div>
  );
}
