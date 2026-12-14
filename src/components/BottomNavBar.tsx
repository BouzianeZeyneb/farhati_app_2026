import React from "react";
import {
  Bot,
  CalendarCheck,
  Home,
  LayoutGrid,
} from "lucide-react";

export type BottomNavTabId =
  | "accueil"
  | "trousseau"
  | "farhati-ai"
  | "plus";

export interface BottomNavItem {
  id: BottomNavTabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const BOTTOM_NAV_ITEMS: BottomNavItem[] = [
  { id: "accueil", label: "Accueil", icon: Home },
  { id: "trousseau", label: "Trousseau", icon: CalendarCheck },
  { id: "farhati-ai", label: "IA", icon: Bot },
  { id: "plus", label: "Plus", icon: LayoutGrid },
];

export function BottomNavBar({
  activeTab,
  onSelectTab,
}: {
  activeTab: BottomNavTabId;
  onSelectTab: (tab: BottomNavTabId) => void;
}) {
  return (
    <nav
      aria-label="Navigation principale"
      className="relative z-20 w-full bg-[var(--farhati-cream)]/95 backdrop-blur-md border-t border-[var(--farhati-card-border)] px-3 py-1.5 grid grid-cols-4 items-center shrink-0"
    >
      {BOTTOM_NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectTab(item.id)}
            aria-current={isActive ? "page" : undefined}
            className={`min-h-[48px] py-1 px-1 rounded-2xl flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
              isActive
                ? "text-[var(--farhati-forest)] font-semibold"
                : "text-[var(--farhati-ink-muted)] hover:text-[var(--farhati-forest)] font-medium"
            }`}
          >
            <span
              className={`w-10 h-7 rounded-full flex items-center justify-center transition-colors ${
                isActive
                  ? "bg-[var(--farhati-forest)] text-[var(--farhati-on-primary)] shadow-xs"
                  : "bg-transparent"
              }`}
            >
              <Icon className="w-[18px] h-[18px]" />
            </span>
            <span className="text-[11px] leading-tight tracking-tight truncate max-w-full">
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
