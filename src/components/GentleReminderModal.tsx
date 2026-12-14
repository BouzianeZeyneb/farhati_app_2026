import React, { useEffect } from "react";
import gentleReminderBackdrop from "../assets/images/gentle_reminder_backdrop_1797115645473.jpg";

interface GentleReminderModalProps {
  isOpen: boolean;
  message: string;
  isExample?: boolean;
  onMessageClick?: () => void;
  onClose: () => void;
}

export function GentleReminderModal({
  isOpen,
  message,
  isExample = false,
  onMessageClick,
  onClose,
}: GentleReminderModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Rappel doux"
      className="fixed inset-0 z-50 flex items-center justify-center sm:py-4 sm:px-4"
    >
      <div className="relative w-full h-[100dvh] sm:h-[min(93dvh,844px)] sm:w-auto sm:aspect-[390/844] sm:max-w-[94vw] overflow-hidden sm:rounded-[34px] sm:shadow-[0_28px_72px_-20px_rgba(45,66,42,0.28)] sm:border sm:border-[var(--farhati-card-border)] flex items-center justify-center px-6">
        {/* Bright luminous full-bleed background photo without blur or darkening */}
        <img
          src={gentleReminderBackdrop}
          alt="Roses crème, lanterne dorée avec bougie et carnet ouvert"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center select-none pointer-events-none"
        />

        {/* Center Cream Rounded Card */}
        <div className="relative z-10 w-full max-w-[320px] rounded-[26px] bg-[var(--farhati-cream)] border border-[var(--farhati-card-border)]/75 shadow-[0_22px_50px_-14px_rgba(92,68,54,0.28)] px-6 pt-11 pb-6 text-center">
          {/* Forest-green bell inside cream circle straddling the top border */}
          <div
            aria-hidden="true"
            className="absolute -top-9 left-1/2 -translate-x-1/2 w-[72px] h-[72px] rounded-full bg-[var(--farhati-cream)] flex items-center justify-center"
          >
            <svg
              viewBox="0 0 40 40"
              className="w-10 h-10 text-[var(--farhati-forest)]"
            >
              {/* Top ring */}
              <circle cx="20" cy="6.5" r="2.1" fill="currentColor" />
              {/* Bell body */}
              <path
                d="M20 8.2 C13.8 8.2, 10.6 12.6, 10.6 18.8 L10.6 23.2 C10.6 25.1, 9.2 26.8, 7.6 27.9 C7.1 28.3, 7.4 29.2, 8.1 29.2 L31.9 29.2 C32.6 29.2, 32.9 28.3, 32.4 27.9 C30.8 26.8, 29.4 25.1, 29.4 23.2 L29.4 18.8 C29.4 12.6, 26.2 8.2, 20 8.2 Z"
                fill="currentColor"
              />
              {/* Clapper */}
              <path
                d="M16.8 31.2 C17.3 32.9, 18.5 34, 20 34 C21.5 34, 22.7 32.9, 23.2 31.2 Z"
                fill="currentColor"
              />
            </svg>
          </div>

          {isExample && (
            <p className="text-[11px] font-semibold tracking-wide text-[var(--farhati-ink-muted)] mb-1">
              Exemple
            </p>
          )}

          <h2 className="font-display text-[25px] font-bold text-[var(--farhati-ink)] leading-snug">
            Rappel doux ♡
          </h2>

          {onMessageClick ? (
            <button
              type="button"
              onClick={onMessageClick}
              className="mt-2.5 w-full text-[15px] font-medium text-[var(--farhati-ink)] leading-relaxed hover:text-[var(--farhati-forest)] transition-colors cursor-pointer"
            >
              {message}
            </button>
          ) : (
            <p className="mt-2.5 text-[15px] font-medium text-[var(--farhati-ink)] leading-relaxed">
              {message}
            </p>
          )}

          <button
            type="button"
            onClick={onClose}
            className="mt-5 w-full h-[46px] rounded-full bg-[var(--farhati-forest)] hover:bg-[var(--farhati-forest-hover)] text-[var(--farhati-on-primary)] text-[15px] font-semibold shadow-[0_8px_18px_-8px_rgba(42,62,39,0.45)] active:scale-[0.98] transition-all cursor-pointer"
          >
            D&apos;accord
          </button>
        </div>
      </div>
    </div>
  );
}
