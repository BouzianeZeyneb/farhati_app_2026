import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  Bell,
  CalendarCheck,
  CalendarDays,
  ChevronLeft,
  Clock,
  Heart,
  Settings,
  X,
} from "lucide-react";
import { FloralDecor } from "../components/FloralDecor";
import { useGentleReminder } from "../components/GentleReminderContext";
import type { RouteScreenProps } from "../routes";
import { useFarhatiStore } from "../store/farhatiStore";
import {
  computeNotifications,
  type GeneratedNotification,
  type NotificationKind,
} from "../utils/notifications";

function NotificationIcon({ kind }: { kind: NotificationKind }) {
  switch (kind) {
    case "task_overdue":
      return (
        <span className="w-10 h-10 rounded-full bg-[var(--farhati-error)]/12 border border-[var(--farhati-error)]/30 flex items-center justify-center text-[var(--farhati-error)] shrink-0">
          <AlertCircle className="w-[18px] h-[18px]" strokeWidth={1.9} />
        </span>
      );
    case "task_today":
    case "task_tomorrow":
      return (
        <span className="w-10 h-10 rounded-full bg-[var(--farhati-sage-soft)]/70 border border-[var(--farhati-sage)]/25 flex items-center justify-center text-[var(--farhati-forest)] shrink-0">
          <CalendarCheck className="w-[18px] h-[18px]" strokeWidth={1.9} />
        </span>
      );
    case "event_soon":
      return (
        <span className="w-10 h-10 rounded-full bg-[var(--farhati-sage-soft)]/70 border border-[var(--farhati-sage)]/25 flex items-center justify-center text-[var(--farhati-forest)] shrink-0">
          <CalendarDays className="w-[18px] h-[18px]" strokeWidth={1.9} />
        </span>
      );
    case "wedding_milestone":
      return (
        <span className="w-10 h-10 rounded-full bg-[var(--farhati-champagne-soft)]/60 border border-[var(--farhati-champagne)]/40 flex items-center justify-center text-[var(--farhati-champagne)] shrink-0">
          <Heart className="w-[18px] h-[18px]" strokeWidth={1.9} />
        </span>
      );
  }
}

interface SettingToggleRowProps {
  id: string;
  label: string;
  checked: boolean;
  disabled?: boolean;
  onToggle: () => void;
}

function SettingToggleRow({
  id,
  label,
  checked,
  disabled = false,
  onToggle,
}: SettingToggleRowProps) {
  return (
    <div
      className={`flex items-center justify-between gap-3 py-2.5 ${
        disabled ? "opacity-55" : ""
      }`}
    >
      <label
        htmlFor={id}
        className="text-[14px] font-medium text-[var(--farhati-ink)] cursor-pointer select-none"
      >
        {label}
      </label>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={onToggle}
        className={`relative w-12 h-7 rounded-full transition-colors shrink-0 cursor-pointer disabled:cursor-not-allowed ${
          checked
            ? "bg-[var(--farhati-forest)]"
            : "bg-[var(--farhati-card-border)]"
        }`}
      >
        <span
          aria-hidden="true"
          className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-[var(--farhati-on-primary)] shadow-xs transition-transform ${
            checked ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </button>
    </div>
  );
}

export function NotificationsScreen({ navigate }: RouteScreenProps) {
  const {
    data,
    markNotificationRead,
    markAllNotificationsRead,
    updateNotificationSettings,
  } = useFarhatiStore();

  const { showGentleReminder } = useGentleReminder();
  const [settingsOpen, setSettingsOpen] = useState(false);

  const notifications = useMemo(() => computeNotifications(data), [data]);

  const unreadIds = useMemo(
    () => notifications.filter((n) => !n.isRead).map((n) => n.id),
    [notifications]
  );

  const unreadCount = unreadIds.length;
  const { settings } = data.notifications;

  const handleCardClick = (item: GeneratedNotification) => {
    markNotificationRead(item.id);
    if (item.targetRoute) {
      navigate(item.targetRoute);
    }
  };

  const handleMarkAllRead = () => {
    if (unreadIds.length > 0) {
      markAllNotificationsRead(unreadIds);
    }
  };

  return (
    <main className="min-h-[100dvh] w-full farhati-silk-bg flex items-center justify-center sm:py-4 sm:px-4">
      <section
        aria-label="Notifications"
        className="relative w-full h-[100dvh] sm:h-[min(93dvh,844px)] sm:w-auto sm:aspect-[390/844] sm:max-w-[94vw] overflow-hidden sm:rounded-[34px] sm:shadow-[0_28px_72px_-20px_rgba(110,72,78,0.20)] sm:border sm:border-[var(--farhati-card-border)] farhati-blush-bg flex flex-col"
      >
        <FloralDecor variant="default" />

        {/* Header: Back to accueil | Title | Gear icon + Mark all read link */}
        <header className="relative z-10 px-4 pt-3 pb-2 shrink-0 flex flex-col gap-1">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => navigate("accueil")}
              aria-label="Retour à l'accueil"
              className="w-11 h-11 -ml-1.5 rounded-full flex items-center justify-center text-[var(--farhati-ink)] hover:bg-white/60 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-6 h-6" strokeWidth={1.9} />
            </button>

            <h1 className="font-display text-[23px] font-bold text-[var(--farhati-ink)] tracking-tight text-center">
              Notifications
            </h1>

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label="Réglages des notifications"
              className="w-11 h-11 -mr-1.5 rounded-full flex items-center justify-center text-[var(--farhati-forest)] hover:bg-white/60 transition-colors cursor-pointer"
            >
              <Settings className="w-[20px] h-[20px]" strokeWidth={1.9} />
            </button>
          </div>

          <div className="flex items-center justify-between px-0.5">
            <span className="text-[12px] font-medium text-[var(--farhati-ink-muted)] tabular-nums">
              {unreadCount > 0
                ? `${unreadCount} non lue${unreadCount > 1 ? "s" : ""}`
                : "Tout est à jour"}
            </span>

            <button
              type="button"
              onClick={handleMarkAllRead}
              disabled={unreadCount === 0}
              className={`text-[12.5px] font-semibold py-1 px-1.5 rounded-lg transition-colors ${
                unreadCount > 0
                  ? "text-[var(--farhati-forest)] hover:underline cursor-pointer"
                  : "text-[var(--farhati-ink-muted)]/65 cursor-default"
              }`}
            >
              Tout marquer comme lu
            </button>
          </div>
        </header>

        {/* Scrollable Notifications Feed */}
        <div className="relative z-10 flex-1 overflow-y-auto px-4 pt-1 pb-6">
          {notifications.length > 0 ? (
            <div className="flex flex-col gap-2.5">
              {notifications.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleCardClick(item)}
                  className={`farhati-blush-card w-full p-3.5 flex items-center gap-3 text-left transition-all cursor-pointer hover:border-[var(--farhati-champagne)] hover:bg-[#FFFDFD] active:scale-[0.99] ${
                    item.isRead ? "opacity-85" : ""
                  }`}
                >
                  <NotificationIcon kind={item.kind} />

                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-[13.5px] leading-snug ${
                        item.isRead
                          ? "font-normal text-[var(--farhati-ink-muted)]"
                          : "font-semibold text-[var(--farhati-ink)]"
                      }`}
                    >
                      {item.text}
                    </p>
                    <p className="mt-1 text-[11.5px] font-medium text-[var(--farhati-ink-muted)]">
                      {item.relativeDate}
                    </p>
                  </div>

                  {!item.isRead && (
                    <span
                      aria-label="Notification non lue"
                      className="w-2.5 h-2.5 rounded-full bg-[var(--farhati-success)] shrink-0"
                    />
                  )}
                </button>
              ))}
            </div>
          ) : (
            <div className="farhati-blush-card px-5 py-12 text-center flex flex-col items-center justify-center gap-2.5 mt-2">
              <span className="w-12 h-12 rounded-full bg-[var(--farhati-sage-soft)]/70 border border-[var(--farhati-sage)]/25 flex items-center justify-center text-[var(--farhati-forest)]">
                <Bell className="w-5 h-5" strokeWidth={1.8} />
              </span>
              <p className="text-[15px] font-semibold text-[var(--farhati-ink)]">
                Aucune notification pour le moment
              </p>
              <p className="text-[13px] text-[var(--farhati-ink-muted)] max-w-[245px] leading-relaxed">
                {settings.enabled
                  ? "Ajoutez des tâches avec échéance, des rendez-vous ou la date de votre mariage pour suivre vos rappels ici."
                  : "Les rappels sont désactivés. Ouvrez les réglages en haut à droite pour les réactiver."}
              </p>
            </div>
          )}
        </div>

        {/* Bottom Sheet: Réglages des notifications */}
        {settingsOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Réglages des notifications"
            className="absolute inset-0 z-40 flex items-end sm:items-end justify-center bg-[#2B352C]/35 backdrop-blur-[2px]"
            onClick={() => setSettingsOpen(false)}
          >
            <div
              className="w-full rounded-t-3xl bg-[#FFFDFB] border-t border-[var(--farhati-card-border)] px-5 pt-3.5 pb-6 shadow-[0_-18px_40px_-14px_rgba(45,66,42,0.25)]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-10 h-1 rounded-full bg-[var(--farhati-card-border)] mx-auto mb-3.5" />

              <div className="flex items-center justify-between mb-3">
                <h2 className="font-display text-[21px] font-bold text-[var(--farhati-ink)]">
                  Réglages des rappels
                </h2>
                <button
                  type="button"
                  onClick={() => setSettingsOpen(false)}
                  aria-label="Fermer les réglages"
                  className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--farhati-ink-muted)] hover:bg-[var(--farhati-blush-soft)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="divide-y divide-[var(--farhati-card-border)]/70">
                <SettingToggleRow
                  id="notif-enabled"
                  label="Activer les rappels"
                  checked={settings.enabled}
                  onToggle={() =>
                    updateNotificationSettings({ enabled: !settings.enabled })
                  }
                />

                <SettingToggleRow
                  id="notif-day-before"
                  label="Rappel la veille"
                  checked={settings.remindDayBefore}
                  disabled={!settings.enabled}
                  onToggle={() =>
                    updateNotificationSettings({
                      remindDayBefore: !settings.remindDayBefore,
                    })
                  }
                />

                <SettingToggleRow
                  id="notif-same-day"
                  label="Rappel le jour même"
                  checked={settings.remindSameDay}
                  disabled={!settings.enabled}
                  onToggle={() =>
                    updateNotificationSettings({
                      remindSameDay: !settings.remindSameDay,
                    })
                  }
                />

                <div
                  className={`flex items-center justify-between gap-3 py-3 ${
                    !settings.enabled ? "opacity-55" : ""
                  }`}
                >
                  <label
                    htmlFor="notif-reminder-time"
                    className="text-[14px] font-medium text-[var(--farhati-ink)] inline-flex items-center gap-2"
                  >
                    <Clock
                      className="w-4 h-4 text-[var(--farhati-forest)]"
                      strokeWidth={1.9}
                    />
                    <span>Heure du rappel</span>
                  </label>

                  <input
                    id="notif-reminder-time"
                    type="time"
                    value={settings.reminderTime || "09:00"}
                    disabled={!settings.enabled}
                    onChange={(e) =>
                      updateNotificationSettings({
                        reminderTime: e.target.value || "09:00",
                      })
                    }
                    className="h-10 px-3 rounded-2xl bg-[var(--farhati-blush-soft)]/55 border border-[var(--farhati-card-border)] text-[14px] font-medium text-[var(--farhati-ink)] tabular-nums focus:outline-none focus:border-[var(--farhati-forest)] disabled:cursor-not-allowed"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  showGentleReminder({
                    message: "N'oubliez pas : Choisir la robe aujourd'hui !",
                    isExample: true,
                  })
                }
                className="h-11 w-full rounded-full bg-[var(--farhati-cream)] border border-[var(--farhati-card-border)] text-[var(--farhati-forest)] text-[14px] font-semibold mt-4 inline-flex items-center justify-center gap-2 hover:border-[var(--farhati-champagne)] hover:bg-[var(--farhati-blush-soft)]/50 transition-colors cursor-pointer"
              >
                <Bell className="w-4 h-4" strokeWidth={1.9} />
                <span>Voir un exemple de rappel</span>
              </button>

              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="farhati-btn-primary h-11 w-full text-[14.5px] font-medium mt-2.5 cursor-pointer"
              >
                Fermer
              </button>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
