import React, { useEffect, useMemo } from "react";
import {
  ArrowRight,
  Bell,
  CalendarCheck,
  CalendarDays,
  Droplets,
  Heart,
  Lightbulb,
  Menu,
  Palette,
  Plus,
  Sparkles,
  Wallet,
} from "lucide-react";
import farhatiAiRobot from "../assets/images/farhati_ai_robot_1796846154818.jpg";
import farhatiBrideHero from "../assets/images/farhati_bride_hero_1796331756252.jpg";
import { FloralDecor } from "../components/FloralDecor";
import type { RouteId, RouteScreenProps } from "../routes";
import { useCollaboration } from "../store/collaborationContext";
import { useFarhatiStore } from "../store/farhatiStore";
import { computeNotifications } from "../utils/notifications";

interface ShortcutItem {
  label: string;
  target: RouteId;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}

const SHORTCUTS: ShortcutItem[] = [
  { label: "Trousseau", target: "trousseau", icon: CalendarCheck },
  { label: "Budget", target: "budget", icon: Wallet },
  { label: "Planning", target: "planning", icon: CalendarDays },
  { label: "Conseils", target: "farhati-ai", icon: Lightbulb },
];

function formatShortDueDate(raw: string): string {
  const clean = raw.trim();
  if (!clean) return "";
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(clean);
  if (isoMatch) {
    return `${isoMatch[3]}/${isoMatch[2]}`;
  }
  const parsed = Date.parse(clean);
  if (!Number.isNaN(parsed)) {
    const d = new Date(parsed);
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    return `${dd}/${mm}`;
  }
  return clean;
}

function parseSortableDueDate(raw: string): number {
  const clean = raw.trim();
  if (!clean) return Number.MAX_SAFE_INTEGER;
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(clean);
  if (isoMatch) {
    return Date.UTC(
      Number(isoMatch[1]),
      Number(isoMatch[2]) - 1,
      Number(isoMatch[3])
    );
  }
  const parsed = Date.parse(clean);
  return Number.isNaN(parsed) ? Number.MAX_SAFE_INTEGER : parsed;
}

export function AccueilScreen({ navigate }: RouteScreenProps) {
  const { data, stats } = useFarhatiStore();
  const { user: collabUser, sessionRestoring } = useCollaboration();
  const isAuthenticated = Boolean(data.session || collabUser);

  useEffect(() => {
    if (!sessionRestoring && !isAuthenticated) {
      navigate("connexion");
    }
  }, [isAuthenticated, navigate, sessionRestoring]);

  const upcomingTasks = useMemo(() => {
    return [...data.taches]
      .filter((task) => !task.completed)
      .sort(
        (a, b) =>
          parseSortableDueDate(a.dueDate) - parseSortableDueDate(b.dueDate)
      )
      .slice(0, 2);
  }, [data.taches]);

  const unreadNotificationsCount = useMemo(() => {
    return computeNotifications(data).filter((n) => !n.isRead).length;
  }, [data]);

  if (!isAuthenticated) {
    return null;
  }

  const activeAccount =
    data.accounts.find((acc) => acc.id === data.session?.accountId) || null;
  const profileAvatar = data.profil.avatar || activeAccount?.avatar || "";
  const rawName = (
    data.session?.name ||
    collabUser?.name ||
    data.profil.brideName ||
    ""
  ).trim();
  const firstName = rawName ? rawName.split(/\s+/)[0] : "";

  const percent = Math.max(0, Math.min(100, stats.overallPreparationPercent));
  const remainingPercent = Math.max(0, 100 - percent);

  const ringRadius = 42;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - percent / 100);
  const barFillWidth = Math.round((percent / 100) * 160);

  return (
    <div className="relative grow shrink-0 min-h-full flex flex-col justify-between gap-3.5 pb-1">
      {/* Shared watercolor rose floral decor */}
      <FloralDecor variant="blush-shell" />

      {/* Header bar: Emblem left | Round Avatar center | Bell + Menu right */}
      <div className="relative z-10 flex items-start justify-between pt-0.5">
        <button
          type="button"
          onClick={() => navigate("farhati-ai")}
          aria-label="FARHATI AI"
          className="w-9 h-9 rounded-full border border-[var(--farhati-forest)]/25 bg-[var(--farhati-cream)]/70 flex items-center justify-center text-[var(--farhati-forest)] hover:bg-[var(--farhati-cream)] transition-colors cursor-pointer"
        >
          <Sparkles className="w-4 h-4" strokeWidth={1.8} />
        </button>

        <button
          type="button"
          onClick={() => navigate("profil")}
          aria-label="Ouvrir mon profil"
          className="w-[58px] h-[58px] rounded-full overflow-hidden border-2 border-[#FFFDFC] shadow-[0_8px_18px_-6px_rgba(120,74,80,0.35)] ring-1 ring-[var(--farhati-champagne)]/40 hover:scale-[1.03] active:scale-[0.98] transition-transform cursor-pointer shrink-0"
        >
          {profileAvatar ? (
            <img
              src={profileAvatar}
              alt="Photo de profil"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center select-none pointer-events-none"
            />
          ) : (
            <img
              src={farhatiBrideHero}
              alt="Photo de profil FARHATI"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-[56%_18%] scale-[1.35] select-none pointer-events-none"
            />
          )}
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => navigate("notifications")}
            aria-label={
              unreadNotificationsCount > 0
                ? `Notifications (${unreadNotificationsCount} non lues)`
                : "Notifications"
            }
            className="relative w-9 h-9 rounded-full flex items-center justify-center text-[var(--farhati-forest)] hover:bg-white/60 transition-colors cursor-pointer"
          >
            <Bell className="w-[19px] h-[19px]" strokeWidth={1.9} />
            {unreadNotificationsCount > 0 && (
              <span
                aria-hidden="true"
                className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[var(--farhati-error)] text-[var(--farhati-on-primary)] text-[10px] font-bold leading-none flex items-center justify-center tabular-nums shadow-xs border border-[var(--farhati-on-primary)]"
              >
                {unreadNotificationsCount > 99
                  ? "99+"
                  : unreadNotificationsCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => navigate("plus")}
            aria-label="Menu Plus"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--farhati-forest)] hover:bg-white/60 transition-colors cursor-pointer"
          >
            <Menu className="w-[20px] h-[20px]" strokeWidth={2} />
          </button>
        </div>
      </div>

      {/* Greeting Section */}
      <header className="relative z-10 text-center -mt-1">
        <div className="relative inline-flex items-center justify-center gap-1.5">
          <h1 className="text-[22px] sm:text-[23px] font-bold text-[var(--farhati-ink)] tracking-tight leading-tight">
            {firstName ? `Bonjour ${firstName}` : "Bonjour"}
          </h1>
          <span className="text-[20px] leading-none" aria-hidden="true">
            👋
          </span>
        </div>
        <p className="mt-0.5 text-[13px] text-[var(--farhati-ink-muted)] font-normal flex items-center justify-center gap-1">
          <span>Ma préparation, en toute sérénité</span>
          <Heart
            className="w-3.5 h-3.5 text-[var(--farhati-forest)] shrink-0"
            strokeWidth={1.8}
          />
        </p>
      </header>

      {/* Card: Progression globale */}
      <section
        aria-label="Progression globale"
        className="relative z-10 farhati-blush-card px-4 py-3.5 flex items-center gap-4"
      >
        {/* Dual-tone circular donut gauge */}
        <div className="relative w-[104px] h-[104px] shrink-0 flex items-center justify-center">
          <svg
            viewBox="0 0 110 110"
            className="w-full h-full"
            aria-hidden="true"
          >
            <circle
              cx="55"
              cy="55"
              r={ringRadius}
              fill="none"
              stroke="#EBC6A6"
              strokeWidth="10"
            />
            {percent > 0 && (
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
            <span className="text-[23px] font-bold text-[var(--farhati-ink)] leading-none tabular-nums">
              {percent}%
            </span>
            <Heart
              className="mt-1 w-3.5 h-3.5 text-[var(--farhati-champagne)]"
              strokeWidth={1.9}
            />
          </div>
        </div>

        {/* Right Summary Column */}
        <div className="flex-1 min-w-0">
          <h2 className="text-[15.5px] font-bold text-[var(--farhati-ink)] leading-snug">
            Progression globale
          </h2>

          <div
            aria-hidden="true"
            className="mt-1 flex items-center gap-1.5 text-[var(--farhati-forest)]"
          >
            <Heart className="w-3.5 h-3.5" strokeWidth={1.9} />
            <Heart className="w-3 h-3 text-[#E6B88D]/70" strokeWidth={1.8} />
            <Heart className="w-3 h-3 text-[#E7C6C9]" strokeWidth={1.8} />
            <Heart className="w-3 h-3 text-[#DFC592]/75" strokeWidth={1.8} />
          </div>

          <div className="mt-2.5 w-full" aria-hidden="true">
            <svg
              viewBox="0 0 160 8"
              className="w-full h-2 block"
              preserveAspectRatio="none"
            >
              <rect
                x="0"
                y="0"
                width="160"
                height="8"
                rx="4"
                fill="#F2D7D0"
              />
              {barFillWidth > 0 && (
                <rect
                  x="0"
                  y="0"
                  width={barFillWidth}
                  height="8"
                  rx="4"
                  fill="#E4B488"
                />
              )}
            </svg>
          </div>

          <p className="mt-2 text-[12.5px] font-medium text-[var(--farhati-ink-muted)] tabular-nums">
            Encore {remainingPercent}% à compléter
          </p>
        </div>
      </section>

      {/* 4 Shortcuts Row: Trousseau, Budget, Planning, Conseils */}
      <section aria-label="Raccourcis" className="relative z-10 grid grid-cols-4 gap-2">
        {SHORTCUTS.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.label}
              type="button"
              onClick={() => navigate(item.target)}
              className="farhati-blush-card min-h-[78px] px-1.5 py-2.5 flex flex-col items-center justify-center gap-1.5 text-center hover:border-[var(--farhati-champagne)] hover:bg-[#FFFDFD] active:scale-[0.97] transition-all cursor-pointer group"
            >
              <span className="w-8 h-8 rounded-full bg-[var(--farhati-sage-soft)]/55 border border-[var(--farhati-sage)]/20 flex items-center justify-center text-[var(--farhati-forest)] group-hover:scale-105 transition-transform">
                <Icon className="w-[17px] h-[17px]" strokeWidth={1.9} />
              </span>
              <span className="text-[11.5px] font-medium text-[var(--farhati-ink)] leading-tight truncate max-w-full">
                {item.label}
              </span>
            </button>
          );
        })}
      </section>

      {/* Direct Shortcuts: Beauté & Soins & Style */}
      <section aria-label="Beauté et Style" className="relative z-10 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => navigate("beaute-soins")}
          className="farhati-blush-card px-3 py-2 flex items-center gap-2.5 text-left hover:border-[var(--farhati-champagne)] hover:bg-[#FFFDFD] active:scale-[0.98] transition-all cursor-pointer"
        >
          <span className="w-7 h-7 rounded-full bg-[var(--farhati-sage-soft)]/55 border border-[var(--farhati-sage)]/20 flex items-center justify-center text-[var(--farhati-forest)] shrink-0">
            <Droplets className="w-3.5 h-3.5" strokeWidth={1.9} />
          </span>
          <span className="text-[12px] font-semibold text-[var(--farhati-ink)] truncate">
            Beauté & Soins
          </span>
        </button>

        <button
          type="button"
          onClick={() => navigate("style")}
          className="farhati-blush-card px-3 py-2 flex items-center gap-2.5 text-left hover:border-[var(--farhati-champagne)] hover:bg-[#FFFDFD] active:scale-[0.98] transition-all cursor-pointer"
        >
          <span className="w-7 h-7 rounded-full bg-[var(--farhati-champagne-soft)]/55 border border-[var(--farhati-champagne)]/30 flex items-center justify-center text-[var(--farhati-forest)] shrink-0">
            <Palette className="w-3.5 h-3.5" strokeWidth={1.9} />
          </span>
          <span className="text-[12px] font-semibold text-[var(--farhati-ink)] truncate">
            Style
          </span>
        </button>
      </section>

      {/* Section: Prochaines tâches */}
      <section aria-label="Prochaines tâches" className="relative z-10">
        <div className="flex items-center justify-between mb-2 px-0.5">
          <h2 className="text-[16px] font-bold text-[var(--farhati-ink)]">
            Prochaines tâches
          </h2>
          <button
            type="button"
            onClick={() => navigate("taches")}
            className="text-[13px] font-semibold text-[var(--farhati-forest)] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <span>Voir tout</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="farhati-blush-card overflow-hidden">
          {upcomingTasks.length > 0 ? (
            <div className="divide-y divide-[var(--farhati-card-border)]/70">
              {upcomingTasks.map((task) => {
                const formattedDate = formatShortDueDate(task.dueDate);
                return (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => navigate("taches")}
                    className="w-full px-3.5 py-3 flex items-center gap-3 text-left hover:bg-[#FFFDFD]/80 transition-colors cursor-pointer"
                  >
                    <span className="w-9 h-9 rounded-full bg-[#FADEE1] border border-[#EFBDC4] flex items-center justify-center text-[#C86E7C] shrink-0">
                      <Heart className="w-4 h-4 fill-[#F4B9C1]" strokeWidth={1.8} />
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-[14px] font-semibold text-[var(--farhati-ink)] truncate">
                        {task.title}
                      </p>
                      <p className="text-[12.5px] text-[var(--farhati-ink-muted)] flex items-center gap-1 mt-0.5">
                        <span>
                          {formattedDate
                            ? `(avant le ${formattedDate})`
                            : "À planifier"}
                        </span>
                        <Heart
                          className="w-3 h-3 text-[var(--farhati-champagne)] shrink-0"
                          strokeWidth={1.9}
                        />
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="px-4 py-4 flex flex-col items-center justify-center text-center gap-2.5">
              <p className="text-[13.5px] font-medium text-[var(--farhati-ink-muted)]">
                Aucune tâche pour le moment
              </p>
              <button
                type="button"
                onClick={() => navigate("taches")}
                className="farhati-btn-primary h-9 px-4 text-[13px] font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Ajouter une tâche</span>
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Card: FARHATI AI */}
      <button
        type="button"
        onClick={() => navigate("farhati-ai")}
        className="relative z-10 w-full farhati-blush-card overflow-hidden px-3 py-2 flex items-center gap-3 text-left hover:border-[var(--farhati-champagne)] hover:bg-[#FFFDFD] active:scale-[0.99] transition-all cursor-pointer"
      >
        <div className="relative w-[92px] h-[86px] rounded-2xl overflow-hidden shrink-0">
          <img
            src={farhatiAiRobot}
            alt="FARHATI AI — Votre assistant intelligent"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center select-none pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-[#FFF9F9]/75"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-4 bg-gradient-to-t from-[#FFF5F5]/80 to-transparent"
          />
        </div>

        <div className="flex-1 min-w-0 py-1 pr-1">
          <span className="block text-[18px] font-bold text-[var(--farhati-ink)] tracking-tight leading-tight">
            FARHATI AI
          </span>
          <span className="mt-1 text-[13px] text-[var(--farhati-ink-muted)] font-medium inline-flex items-center gap-1 leading-snug">
            <span>Votre assistant intelligent</span>
            <Heart
              className="w-3.5 h-3.5 text-[var(--farhati-forest)] shrink-0"
              strokeWidth={1.8}
            />
          </span>
        </div>
      </button>
    </div>
  );
}
