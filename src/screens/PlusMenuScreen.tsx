import React from "react";
import {
  Bell,
  CalendarDays,
  CalendarHeart,
  CheckSquare,
  ChevronRight,
  Image as ImageIcon,
  LockKeyhole,
  Luggage,
  NotebookPen,
  Settings,
  Store,
  UserCheck,
  UserRound,
  Users,
  Wallet,
} from "lucide-react";
import { MonEspaceFloralCorner } from "../components/MonEspaceArtwork";
import type { RouteId, RouteScreenProps } from "../routes";
import { useFarhatiStore } from "../store/farhatiStore";
import { useMonEspace } from "../store/monEspaceContext";

export interface PlusMenuEntry {
  route: RouteId;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const PLUS_MENU_ITEMS: PlusMenuEntry[] = [
  {
    route: "collaboration",
    title: "Collaboration",
    subtitle: "Préparez votre mariage avec vos proches",
    icon: Users,
  },
  {
    route: "budget",
    title: "Budget",
    subtitle: "Suivez vos dépenses et le restant en DA",
    icon: Wallet,
  },
  {
    route: "planning",
    title: "Planning",
    subtitle: "Vos rendez-vous, essayages et cérémonies",
    icon: CalendarDays,
  },
  {
    route: "taches",
    title: "Tâches",
    subtitle: "Checklist détaillée de vos préparatifs",
    icon: CheckSquare,
  },
  {
    route: "inspiration",
    title: "Inspiration",
    subtitle: "Tenues modestes, décoration et ambiances",
    icon: ImageIcon,
  },
  {
    route: "marketplace",
    title: "Marketplace",
    subtitle: "Ateliers, salles et prestataires de confiance",
    icon: Store,
  },
  {
    route: "invites",
    title: "Invités",
    subtitle: "Liste des invités, confirmations et tables",
    icon: UserCheck,
  },
  {
    route: "mode-jour-j",
    title: "Mode Jour J",
    subtitle: "Déroulé heure par heure et trousse d'urgence",
    icon: CalendarHeart,
  },
  {
    route: "mon-espace",
    title: "Mon Espace",
    subtitle: "Espace personnel privé · Code PIN & biométrie",
    icon: LockKeyhole,
  },
  {
    route: "notifications",
    title: "Notifications",
    subtitle: "Rappels, rendez-vous et alertes budget",
    icon: Bell,
  },
];

export const PLUS_UTILITY_ITEMS: PlusMenuEntry[] = [
  {
    route: "valises",
    title: "Mes valises & cartons",
    subtitle: "Valises, cartons, catégories, quantités & statuts",
    icon: Luggage,
  },
  {
    route: "notes",
    title: "Notes",
    subtitle: "Idées générales, adresses et mesures",
    icon: NotebookPen,
  },
  {
    route: "profil",
    title: "Profil",
    subtitle: "Compte, langue et préférences générales",
    icon: UserRound,
  },
  {
    route: "parametres",
    title: "Paramètres",
    subtitle: "Langue, sécurité, notifications et données",
    icon: Settings,
  },
];

export function PlusMenuScreen({ navigate }: RouteScreenProps) {
  const { hasPinConfigured, isLocked } = useMonEspace();
  const { data } = useFarhatiStore();
  const unreadNotifs = data.notifications.filter((n) => !n.read).length;

  const monEspaceEntry = PLUS_MENU_ITEMS.find((i) => i.route === "mon-espace")!;
  const coreMenuItems = PLUS_MENU_ITEMS.filter(
    (i) => i.route !== "mon-espace"
  );

  return (
    <div
      className="relative -mx-4 -my-5 px-4 pt-4 pb-8 min-h-[calc(100%+2.5rem)] overflow-x-hidden"
      style={{
        background:
          "radial-gradient(circle at 50% 10%, rgba(255, 253, 250, 0.94) 0%, transparent 48%), linear-gradient(180deg, #FDF9F4 0%, #FAF2EB 55%, #FAF6EF 100%)",
      }}
    >
      <MonEspaceFloralCorner
        position="bottom-right"
        className="w-24 h-20 opacity-65"
      />

      <div className="relative z-10 space-y-4">
        {/* Highlighted Private Entry: Mon Espace (single entry, no duplicate) */}
        <button
          type="button"
          onClick={() => navigate(monEspaceEntry.route)}
          data-plus-route={monEspaceEntry.route}
          className="w-full rounded-[22px] bg-gradient-to-br from-[#FBF0F1] via-[#FDF7F5] to-[#F6E4E6] border border-[#ECCBD0] hover:border-[var(--farhati-champagne)] p-4 flex items-center justify-between gap-3.5 text-start shadow-[0_10px_24px_-12px_rgba(140,88,94,0.24)] transition-all cursor-pointer group"
        >
          <div className="flex items-center gap-3.5 min-w-0 flex-1">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#3B5439] to-[#2B402C] text-[#FBF4DF] border border-[#C9A35A]/50 flex items-center justify-center shrink-0 shadow-sm group-hover:scale-[1.03] transition-transform">
              <LockKeyhole className="w-5 h-5" />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="font-display text-[20px] font-semibold text-[#222D23] leading-tight">
                  {monEspaceEntry.title}
                </span>
              </div>
              <p className="text-[12px] text-[#5A6559] mt-0.5 leading-snug">
                {hasPinConfigured
                  ? isLocked
                    ? "Espace personnel privé · Verrouillé par code PIN"
                    : "Espace personnel privé · Actuellement ouvert"
                  : "Votre coffre intime · Journal, inspirations & souvenirs"}
              </p>
            </div>
          </div>

          <ChevronRight className="w-5 h-5 text-[#334A34] shrink-0" />
        </button>

        {/* Core FARHATI Plus Menu Entries */}
        <div className="space-y-2">
          <h2 className="text-xs font-semibold text-[#6A7468] px-1">
            Outils &amp; rubriques FARHATI
          </h2>

          <div className="rounded-[22px] bg-[#FFFDF9]/95 border border-[#E8DCD2] divide-y divide-[#F0E6DC] overflow-hidden shadow-[0_8px_20px_-14px_rgba(51,74,52,0.14)]">
            {coreMenuItems.map((item) => {
              const Icon = item.icon;
              const badge =
                item.route === "notifications" && unreadNotifs > 0
                  ? unreadNotifs
                  : null;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => navigate(item.route)}
                  data-plus-route={item.route}
                  className="w-full min-h-[56px] px-4 py-3 flex items-center justify-between gap-3 hover:bg-[#FAF4EE] transition-colors text-start cursor-pointer"
                >
                  <div className="flex items-center gap-3.5 min-w-0 flex-1">
                    <div className="w-10 h-10 rounded-xl bg-[#EEF3EC] text-[#334A34] flex items-center justify-center shrink-0">
                      <Icon className="w-[18px] h-[18px]" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[14px] font-semibold text-[#222D23]">
                        {item.title}
                      </div>
                      <div className="text-[11.5px] text-[#6A7468] truncate">
                        {item.subtitle}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {badge !== null && (
                      <span className="px-2 py-0.5 rounded-full bg-[#334A34] text-white text-[10px] font-bold tabular-nums">
                        {badge}
                      </span>
                    )}
                    <ChevronRight className="w-4 h-4 text-[#7A9175]" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Preserved Notes & Profile Links */}
        <div className="space-y-2">
          <h2 className="text-xs font-semibold text-[#6A7468] px-1">
            Carnet &amp; compte
          </h2>

          <div className="rounded-[22px] bg-[#FFFDF9]/95 border border-[#E8DCD2] divide-y divide-[#F0E6DC] overflow-hidden shadow-[0_8px_20px_-14px_rgba(51,74,52,0.14)]">
            {PLUS_UTILITY_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => navigate(item.route)}
                  data-plus-route={item.route}
                  className="w-full min-h-[54px] px-4 py-3 flex items-center justify-between gap-3 hover:bg-[#FAF4EE] transition-colors text-start cursor-pointer"
                >
                  <div className="flex items-center gap-3.5 min-w-0 flex-1">
                    <div className="w-10 h-10 rounded-xl bg-[#F5EFE6] text-[#334A34] flex items-center justify-center shrink-0">
                      <Icon className="w-[18px] h-[18px]" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[14px] font-semibold text-[#222D23]">
                        {item.title}
                      </div>
                      <div className="text-[11.5px] text-[#6A7468] truncate">
                        {item.subtitle}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#7A9175] shrink-0" />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}