import React from "react";
import { ArrowLeft } from "lucide-react";
import { BottomNavBar, type BottomNavTabId } from "./BottomNavBar";

export function MobileShell({
  title,
  showHeader = true,
  showBack = true,
  onBack,
  showBottomNav = true,
  activeTab = "accueil",
  onSelectTab,
  headerRight,
  shellBgClassName = "bg-[var(--farhati-ivory)]",
  mainClassName = "relative flex-1 flex flex-col overflow-y-auto overflow-x-hidden px-4 py-5",
  children,
}: {
  title?: string;
  showHeader?: boolean;
  showBack?: boolean;
  onBack?: () => void;
  showBottomNav?: boolean;
  activeTab?: BottomNavTabId;
  onSelectTab: (tab: BottomNavTabId) => void;
  headerRight?: React.ReactNode;
  shellBgClassName?: string;
  mainClassName?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-[100dvh] w-full farhati-silk-bg flex items-center justify-center sm:py-4 sm:px-4">
      <div
        className={`relative w-full h-[100dvh] sm:h-[min(93dvh,844px)] sm:w-auto sm:aspect-[390/844] sm:max-w-[94vw] flex flex-col overflow-hidden sm:rounded-[34px] sm:shadow-[0_28px_72px_-20px_rgba(45,66,42,0.20)] sm:border sm:border-[var(--farhati-card-border)] ${shellBgClassName}`}
      >
        {showHeader && (
          <header className="h-14 px-4 bg-[var(--farhati-cream)]/92 backdrop-blur-md border-b border-[var(--farhati-beige-border)] flex items-center justify-between gap-2 shrink-0">
            <div className="w-10 flex items-center justify-start">
              {showBack && onBack && (
                <button
                  type="button"
                  onClick={onBack}
                  aria-label="Retour"
                  className="w-10 h-10 rounded-full flex items-center justify-center text-[var(--farhati-forest)] hover:bg-[var(--farhati-beige)]/60 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
              )}
            </div>

            <h1 className="font-display text-xl font-semibold text-[var(--farhati-forest)] tracking-wide truncate text-center">
              {title || "FARHATI"}
            </h1>

            <div className="w-10 flex items-center justify-end">
              {headerRight}
            </div>
          </header>
        )}

        <main className={mainClassName}>{children}</main>

        {showBottomNav && (
          <BottomNavBar activeTab={activeTab} onSelectTab={onSelectTab} />
        )}
      </div>
    </div>
  );
}
