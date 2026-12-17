import React, { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowUp } from "lucide-react";
import { BottomNavBar, type BottomNavTabId } from "./BottomNavBar";

export function MobileShell({
  title,
  showHeader = true,
  showBack = true,
  onBack,
  showBottomNav = true,
  activeTab = "accueil",
  onSelectTab,
  navMode = "bride",
  headerRight,
  shellBgClassName = "bg-[var(--farhati-ivory)]",
  mainClassName,
  phoneViewport = false,
  children,
}: {
  title?: string;
  showHeader?: boolean;
  showBack?: boolean;
  onBack?: () => void;
  showBottomNav?: boolean;
  activeTab?: BottomNavTabId;
  onSelectTab: (tab: BottomNavTabId) => void;
  navMode?: "bride" | "member";
  headerRight?: React.ReactNode;
  shellBgClassName?: string;
  mainClassName?: string;
  phoneViewport?: boolean;
  children: React.ReactNode;
}) {
  const shellRef = useRef<HTMLDivElement>(null);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const defaultMainClassName = `flex-1 overflow-y-auto px-4 py-5 ${
    !showHeader ? "pt-[max(1.25rem,env(safe-area-inset-top,0px))] sm:pt-5" : ""
  } ${
    !showBottomNav ? "pb-[max(1.25rem,env(safe-area-inset-bottom,0px))] sm:pb-5" : ""
  }`;

  useEffect(() => {
    const shell = shellRef.current;
    if (!phoneViewport || !shell) return;

    const handleScroll = (event: Event) => {
      const target = event.target;
      if (target instanceof HTMLElement && shell.contains(target)) {
        setShowBackToTop(target.scrollTop > 120);
      }
    };

    shell.addEventListener("scroll", handleScroll, true);
    return () => shell.removeEventListener("scroll", handleScroll, true);
  }, [phoneViewport]);

  const scrollToTop = () => {
    const shell = shellRef.current;
    if (!shell) return;
    const scrollableElements = Array.from(
      shell.querySelectorAll<HTMLElement>("*"),
    ).filter((element) => element.scrollHeight > element.clientHeight + 1);
    scrollableElements.forEach((element) =>
      element.scrollTo({ top: 0, behavior: "smooth" }),
    );
    shell.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className={phoneViewport
      ? "h-[100dvh] min-h-[100dvh] w-full farhati-silk-bg flex items-center justify-center"
      : "min-h-[100dvh] w-full farhati-silk-bg flex items-center justify-center sm:py-4 sm:px-4"}>
      <div
        ref={shellRef}
        className={`${phoneViewport
          ? "relative flex h-[100dvh] min-h-0 w-full flex-col overflow-hidden sm:h-auto sm:w-[min(390px,94vw,46.2dvh)] sm:aspect-[390/844] sm:rounded-[34px] sm:border sm:border-[var(--farhati-beige-border)] sm:shadow-[0_28px_72px_-20px_rgba(45,66,42,0.20)]"
          : "relative flex min-h-[100dvh] w-full flex-col overflow-hidden sm:h-[min(93dvh,844px)] sm:min-h-0 sm:w-auto sm:aspect-[390/844] sm:max-w-[94vw] sm:rounded-[34px] sm:border sm:border-[var(--farhati-beige-border)] sm:shadow-[0_28px_72px_-20px_rgba(45,66,42,0.20)]"} ${shellBgClassName}`}
      >
        {showHeader && (
          <header className="min-h-14 pt-[env(safe-area-inset-top,0px)] sm:pt-0 px-4 bg-[var(--farhati-cream)]/92 backdrop-blur-md border-b border-[var(--farhati-beige-border)] flex items-center justify-between gap-2 shrink-0">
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

        <main className={mainClassName || defaultMainClassName}>
          {children}
        </main>

        {showBottomNav && (
          <BottomNavBar
            activeTab={activeTab}
            onSelectTab={onSelectTab}
            mode={navMode}
          />
        )}

        {phoneViewport && (
          <button
            type="button"
            aria-label={
              document.documentElement.lang === "ar"
                ? "العودة إلى الأعلى"
                : document.documentElement.lang === "en"
                  ? "Back to top"
                  : "Retour en haut"
            }
            onClick={scrollToTop}
            className={`absolute end-4 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-[#E8D9B8] bg-[#2B3A30] text-white shadow-[0_8px_22px_rgba(43,58,48,0.22)] transition-all duration-300 hover:bg-[#6F8F72] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8D9B8] focus-visible:ring-offset-2 ${
              showBackToTop
                ? showBottomNav
                  ? "bottom-24 translate-y-0 opacity-100"
                  : "bottom-5 translate-y-0 opacity-100"
                : showBottomNav
                  ? "pointer-events-none bottom-[5.25rem] translate-y-2 opacity-0"
                  : "pointer-events-none bottom-5 translate-y-2 opacity-0"
            }`}
          >
            <ArrowUp className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
