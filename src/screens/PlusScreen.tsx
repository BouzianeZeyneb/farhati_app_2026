import React from "react";
import {
  BedDouble,
  CalendarDays,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  FileText,
  LogOut,
  Luggage,
  Sparkles,
  Store,
  User,
  Users,
  Wallet,
} from "lucide-react";
import { FloralDecor } from "../components/FloralDecor";
import type { RouteId, RouteScreenProps } from "../routes";
import { useFarhatiStore } from "../store/farhatiStore";

interface PlusMenuItem {
  label: string;
  target: RouteId;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}

const PLUS_MENU_ITEMS: PlusMenuItem[] = [
  { label: "Mes tâches", target: "taches", icon: CheckSquare },
  { label: "Mes notes", target: "notes", icon: FileText },
  { label: "Inspiration", target: "inspiration", icon: Sparkles },
  { label: "Budget", target: "budget", icon: Wallet },
  { label: "Planning", target: "planning", icon: CalendarDays },
  { label: "Marketplace", target: "marketplace", icon: Store },
  { label: "Gestion des invités", target: "invites", icon: Users },
  { label: "Literie", target: "literie", icon: BedDouble },
  { label: "Mes valises & cartons", target: "valises", icon: Luggage },
  { label: "Mon espace", target: "mon-espace", icon: Users },
  { label: "Mon profil", target: "profil", icon: User },
];

export function PlusScreen({ navigate, goBack }: RouteScreenProps) {
  const { logout } = useFarhatiStore();

  const handleLogout = () => {
    logout();
    navigate("connexion");
  };

  return (
    <div className="relative grow shrink-0 min-h-full flex flex-col justify-between gap-4 pb-2">
      <FloralDecor variant="blush-shell" />

      <div className="relative z-10 flex flex-col gap-3.5">
        {/* Header: Back | Plus */}
        <header className="flex items-center justify-between pt-0.5">
          <button
            type="button"
            onClick={goBack}
            aria-label="Retour"
            className="w-10 h-10 -ml-1 rounded-full flex items-center justify-center text-[var(--farhati-ink)] hover:bg-white/60 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-6 h-6" strokeWidth={1.9} />
          </button>

          <h1 className="font-display text-[23px] font-bold text-[var(--farhati-ink)] tracking-tight text-center">
            Plus
          </h1>

          <div className="w-10" aria-hidden="true" />
        </header>

        {/* Simple Cream/Blush Rounded Menu Card */}
        <nav
          aria-label="Menu des sections FARHATI"
          className="farhati-blush-card overflow-hidden divide-y divide-[var(--farhati-card-border)]/70"
        >
          {PLUS_MENU_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.target}
                type="button"
                onClick={() => navigate(item.target)}
                className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-[#FFFDFD]/80 active:bg-[#FFF5F5] transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-9 h-9 rounded-full bg-[var(--farhati-sage-soft)]/55 border border-[var(--farhati-sage)]/20 flex items-center justify-center text-[var(--farhati-forest)] shrink-0 group-hover:scale-105 transition-transform">
                    <Icon className="w-[18px] h-[18px]" strokeWidth={1.9} />
                  </span>
                  <span className="text-[14.5px] font-medium text-[var(--farhati-ink)] truncate">
                    {item.label}
                  </span>
                </div>

                <ChevronRight
                  className="w-4 h-4 text-[var(--farhati-ink-muted)] shrink-0 group-hover:translate-x-0.5 transition-transform"
                  strokeWidth={2}
                />
              </button>
            );
          })}
        </nav>

        {/* Logout Card Button */}
        <button
          type="button"
          onClick={handleLogout}
          className="farhati-blush-card w-full px-4 py-3.5 flex items-center justify-center gap-2.5 text-[var(--farhati-error)] hover:bg-[var(--farhati-error)]/10 hover:border-[var(--farhati-error)]/45 active:scale-[0.99] transition-all cursor-pointer"
        >
          <LogOut className="w-[18px] h-[18px]" strokeWidth={2} />
          <span className="text-[14.5px] font-semibold">Se déconnecter</span>
        </button>
      </div>
    </div>
  );
}
