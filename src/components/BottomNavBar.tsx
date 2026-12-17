import React from "react";
import {
  Home,
  MoreHorizontal,
  ShoppingBag,
  Sparkles,
  Users,
} from "lucide-react";
import { TRANSLATIONS } from "../i18n";
import { useFarhatiStore } from "../store/farhatiStore";

export type BottomNavTabId =
  | "accueil"
  | "trousseau"
  | "farhati-ai"
  | "collaboration"
  | "plus";

export interface BottomNavItem {
  id: BottomNavTabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const BOTTOM_NAV_ITEMS: BottomNavItem[] = [
  { id: "accueil", label: "Accueil", icon: Home },
  { id: "trousseau", label: "Trousseau", icon: ShoppingBag },
  { id: "farhati-ai", label: "IA", icon: Sparkles },
  { id: "plus", label: "Plus", icon: MoreHorizontal },
];

export const MEMBER_BOTTOM_NAV_ITEMS: BottomNavItem[] = [
  { id: "accueil", label: "Accueil", icon: Home },
  { id: "trousseau", label: "Trousseau", icon: ShoppingBag },
  { id: "collaboration", label: "Collaboration", icon: Users },
  { id: "plus", label: "Plus", icon: MoreHorizontal },
];

export function BottomNavBar({
  activeTab,
  onSelectTab,
  mode = "bride",
}: {
  activeTab: BottomNavTabId;
  onSelectTab: (tab: BottomNavTabId) => void;
  mode?: "bride" | "member";
}) {
  const items = mode === "member" ? MEMBER_BOTTOM_NAV_ITEMS : BOTTOM_NAV_ITEMS;
  const { data } = useFarhatiStore();
  const copy = TRANSLATIONS[data.profil.language || "fr"].nav;
  const translatedLabels: Record<BottomNavTabId, string> = {
    accueil: copy.dashboard,
    trousseau: copy.trousseau,
    "farhati-ai": copy.ai,
    collaboration: copy.collaborators,
    plus: data.profil.language === "ar" ? "المزيد" : data.profil.language === "en" ? "More" : "Plus",
  };

  return (
    <nav
      aria-label="Navigation principale"
      className="w-full bg-[var(--farhati-cream)]/95 backdrop-blur-md border-t border-[var(--farhati-beige-border)] px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom,0px))] sm:pb-2 grid grid-cols-4 items-center shrink-0 shadow-[0_-6px_20px_-14px_rgba(51,74,52,0.14)]"
    >
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectTab(item.id)}
            aria-current={isActive ? "page" : undefined}
            data-nav-tab={item.id}
            className={`relative min-h-[52px] py-1 px-1 rounded-2xl flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
              isActive
                ? "text-[var(--farhati-forest)] font-semibold"
                : "text-[var(--farhati-ink-muted)] hover:text-[var(--farhati-forest)] font-medium"
            }`}
          >
            <span
              className={`w-11 h-7 rounded-full flex items-center justify-center transition-all ${
                isActive
                  ? "bg-[var(--farhati-forest)] text-white shadow-xs ring-2 ring-[var(--farhati-champagne)]/35"
                  : "bg-transparent"
              }`}
            >
              <Icon className="w-[18px] h-[18px]" />
            </span>
            <span className="text-[10.5px] leading-tight tracking-tight whitespace-nowrap truncate max-w-full">
              {translatedLabels[item.id]}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
