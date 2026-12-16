import React, { useEffect, useMemo, useState } from "react";
import {
  Bell,
  Calendar as CalendarIcon,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  Heart,
  MapPin,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { FloralDecor } from "../components/FloralDecor";
import { HeartDividerFlourish } from "../components/NotesArtwork";
import { getModulesCopy } from "../i18n/modules";
import type { RouteScreenProps } from "../routes";
import {
  type StoreEventItem,
  type StoreTaskCategory,
  type StoreTaskItem,
  type StoreTaskPriority,
  useFarhatiStore,
} from "../store/farhatiStore";
import { parseLocalCalendarDate } from "../utils/notifications";

type PlanningTab =
  | "overview"
  | "calendar"
  | "tasks"
  | "priority"
  | "completed"
  | "reminders"
  | "countdown";

const TASK_CATEGORIES: StoreTaskCategory[] = [
  "trousseau",
  "salle",
  "traiteur",
  "decoration",
  "beaute",
  "administratif",
];

const PRIORITIES: StoreTaskPriority[] = ["urgente", "normale", "basse"];

function priorityBadgeStyle(priority: StoreTaskPriority = "normale"): string {
  switch (priority) {
    case "urgente":
      return "bg-[#9A3434]/12 text-[#9A3434] border-[#9A3434]/30";
    case "basse":
      return "bg-[#DCE4D8]/60 text-[#6B7A6F] border-[#DCE4D8]";
    default:
      return "bg-[#C6A66B]/18 text-[#8D6C2C] border-[#C6A66B]/35";
  }
}

function getCountdownParts(targetIso: string, nowMs: number) {
  const parsed = parseLocalCalendarDate(targetIso);
  if (!parsed) return null;
  const targetMs = new Date(
    parsed.getFullYear(),
    parsed.getMonth(),
    parsed.getDate(),
    9,
    0,
    0
  ).getTime();
  const diff = targetMs - nowMs;
  if (diff <= 0) {
    return { reached: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  const days = Math.floor(diff / 86_400_000);
  const hours = Math.floor((diff % 86_400_000) / 3_600_000);
  const minutes = Math.floor((diff % 3_600_000) / 60_000);
  const seconds = Math.floor((diff % 60_000) / 1000);
  return { reached: false, days, hours, minutes, seconds };
}

export function SmartPlanningScreen({ goBack }: RouteScreenProps) {
  const {
    data,
    stats,
    updateProfile,
    addTask,
    updateTask,
    toggleTaskCompleted,
    deleteTask,
    addEvent,
    updateEvent,
    deleteEvent,
    updateNotificationSettings,
  } = useFarhatiStore();

  const lang = data.profil.language || "fr";
  const copy = getModulesCopy(lang);
  const isRtl = lang === "ar";
  const BackIcon = isRtl ? ChevronRight : ChevronLeft;
  const PrevIcon = isRtl ? ChevronRight : ChevronLeft;
  const NextIcon = isRtl ? ChevronLeft : ChevronRight;

  const [activeTab, setActiveTab] = useState<PlanningTab>("overview");
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (activeTab !== "countdown" && activeTab !== "overview") return;
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [activeTab]);

  // Wedding date picker modal
  const [weddingModalOpen, setWeddingModalOpen] = useState(false);
  const [weddingDateInput, setWeddingDateInput] = useState(
    data.profil.weddingDate || ""
  );

  // Calendar state
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const parsed = data.profil.weddingDate
      ? parseLocalCalendarDate(data.profil.weddingDate)
      : null;
    const base = parsed || new Date();
    return new Date(base.getFullYear(), base.getMonth(), 1);
  });
  const [selectedDayIso, setSelectedDayIso] = useState<string | null>(null);

  // Event Add/Edit modal
  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<StoreEventItem | null>(null);
  const [evTitle, setEvTitle] = useState("");
  const [evDate, setEvDate] = useState(new Date().toISOString().slice(0, 10));
  const [evTime, setEvTime] = useState("15:00");
  const [evLocation, setEvLocation] = useState("");
  const [evNotes, setEvNotes] = useState("");
  const [evReminder, setEvReminder] = useState(true);

  // Task Search / Filters / Modal
  const [taskSearch, setTaskSearch] = useState("");
  const [taskStatusFilter, setTaskStatusFilter] = useState<
    "all" | "pending" | "done"
  >("all");
  const [taskCatFilter, setTaskCatFilter] = useState<StoreTaskCategory | "all">(
    "all"
  );
  const [taskPrioFilter, setTaskPrioFilter] = useState<
    StoreTaskPriority | "all"
  >("all");

  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<StoreTaskItem | null>(null);
  const [tkTitle, setTkTitle] = useState("");
  const [tkDueDate, setTkDueDate] = useState("");
  const [tkCategory, setTkCategory] = useState<StoreTaskCategory>("trousseau");
  const [tkPriority, setTkPriority] = useState<StoreTaskPriority>("normale");
  const [tkReminder, setTkReminder] = useState(true);

  const countdown = useMemo(() => {
    if (!data.profil.weddingDate) return null;
    return getCountdownParts(data.profil.weddingDate, nowMs);
  }, [data.profil.weddingDate, nowMs]);

  const urgentPendingTasks = useMemo(
    () =>
      data.taches.filter(
        (t) => !t.completed && (t.priority || "normale") === "urgente"
      ),
    [data.taches]
  );

  const completedTasks = useMemo(
    () => data.taches.filter((t) => t.completed),
    [data.taches]
  );

  const filteredTasks = useMemo(() => {
    const q = taskSearch.trim().toLowerCase();
    return data.taches.filter((t) => {
      if (taskStatusFilter === "pending" && t.completed) return false;
      if (taskStatusFilter === "done" && !t.completed) return false;
      if (taskCatFilter !== "all" && t.category !== taskCatFilter) return false;
      const prio = t.priority || "normale";
      if (taskPrioFilter !== "all" && prio !== taskPrioFilter) return false;
      if (q && !t.title.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [
    data.taches,
    taskSearch,
    taskStatusFilter,
    taskCatFilter,
    taskPrioFilter,
  ]);

  const importantReminders = useMemo(() => {
    const items: Array<{
      id: string;
      kind: "event" | "task";
      title: string;
      date: string;
      subtitle?: string;
    }> = [];
    for (const ev of data.evenements) {
      items.push({
        id: `ev-${ev.id}`,
        kind: "event",
        title: ev.title,
        date: ev.date,
        subtitle: `${ev.time}${ev.location ? ` · ${ev.location}` : ""}`,
      });
    }
    for (const t of data.taches) {
      if (!t.completed && t.dueDate) {
        items.push({
          id: `tk-${t.id}`,
          kind: "task",
          title: t.title,
          date: t.dueDate,
          subtitle: copy.planning.taskCategories[t.category],
        });
      }
    }
    return items.sort((a, b) => a.date.localeCompare(b.date));
  }, [data.evenements, data.taches, copy.planning.taskCategories]);

  // Calendar grid computation
  const locale = lang === "ar" ? "ar-DZ" : lang === "en" ? "en-US" : "fr-FR";
  const monthLabel = calendarMonth.toLocaleDateString(locale, {
    month: "long",
    year: "numeric",
  });
  const weekdays = useMemo(() => {
    if (lang === "ar") return ["أح", "إث", "ثل", "أر", "خم", "جم", "سب"];
    if (lang === "en") return ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
    return ["Di", "Lu", "Ma", "Me", "Je", "Ve", "Sa"];
  }, [lang]);

  const calendarCells = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: Array<{ day: number | null; iso: string | null }> = [];
    for (let i = 0; i < firstDay; i++) cells.push({ day: null, iso: null });
    for (let d = 1; d <= daysInMonth; d++) {
      const mm = String(month + 1).padStart(2, "0");
      const dd = String(d).padStart(2, "0");
      cells.push({ day: d, iso: `${year}-${mm}-${dd}` });
    }
    return cells;
  }, [calendarMonth]);

  const eventDateSet = useMemo(() => {
    const set = new Set<string>();
    for (const ev of data.evenements) {
      if (ev.date) set.add(ev.date);
    }
    for (const tk of data.taches) {
      if (!tk.completed && tk.dueDate) set.add(tk.dueDate);
    }
    return set;
  }, [data.evenements, data.taches]);

  const calendarDayEvents = useMemo(() => {
    const sorted = [...data.evenements].sort((a, b) =>
      a.date.localeCompare(b.date)
    );
    if (selectedDayIso) {
      return sorted.filter((ev) => ev.date === selectedDayIso);
    }
    const ym = `${calendarMonth.getFullYear()}-${String(
      calendarMonth.getMonth() + 1
    ).padStart(2, "0")}`;
    return sorted.filter((ev) => ev.date.startsWith(ym));
  }, [data.evenements, selectedDayIso, calendarMonth]);

  const calendarDayTasks = useMemo(() => {
    if (!selectedDayIso) return [];
    return data.taches.filter((t) => t.dueDate === selectedDayIso);
  }, [data.taches, selectedDayIso]);

  // Modal Handlers
  const openWeddingDatePicker = () => {
    setWeddingDateInput(data.profil.weddingDate || "");
    setWeddingModalOpen(true);
  };

  const handleSaveWeddingDate = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ weddingDate: weddingDateInput.trim() });
    setWeddingModalOpen(false);
  };

  const openAddEvent = (presetIso?: string) => {
    setEditingEvent(null);
    setEvTitle("");
    setEvDate(presetIso || selectedDayIso || new Date().toISOString().slice(0, 10));
    setEvTime("15:00");
    setEvLocation("");
    setEvNotes("");
    setEvReminder(true);
    setEventModalOpen(true);
  };

  const openEditEvent = (ev: StoreEventItem) => {
    setEditingEvent(ev);
    setEvTitle(ev.title);
    setEvDate(ev.date);
    setEvTime(ev.time);
    setEvLocation(ev.location);
    setEvNotes(ev.notes || "");
    setEvReminder(ev.reminderEnabled ?? true);
    setEventModalOpen(true);
  };

  const handleSaveEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evTitle.trim()) return;
    const payload = {
      title: evTitle.trim(),
      date: evDate || new Date().toISOString().slice(0, 10),
      time: evTime || "15:00",
      location: evLocation.trim() || "Alger",
      notes: evNotes.trim() || undefined,
      reminderEnabled: evReminder,
    };
    if (editingEvent) {
      updateEvent(editingEvent.id, payload);
    } else {
      addEvent(payload);
    }
    setEventModalOpen(false);
  };

  const openAddTask = (presetPriority: StoreTaskPriority = "normale") => {
    setEditingTask(null);
    setTkTitle("");
    setTkDueDate("");
    setTkCategory("trousseau");
    setTkPriority(presetPriority);
    setTkReminder(true);
    setTaskModalOpen(true);
  };

  const openEditTask = (tk: StoreTaskItem) => {
    setEditingTask(tk);
    setTkTitle(tk.title);
    setTkDueDate(tk.dueDate || "");
    setTkCategory(tk.category);
    setTkPriority(tk.priority || "normale");
    setTkReminder(tk.reminderEnabled ?? true);
    setTaskModalOpen(true);
  };

  const handleSaveTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tkTitle.trim()) return;
    const payload = {
      title: tkTitle.trim(),
      dueDate: tkDueDate.trim(),
      category: tkCategory,
      priority: tkPriority,
      reminderEnabled: tkReminder,
      completed: editingTask ? editingTask.completed : false,
    };
    if (editingTask) {
      updateTask(editingTask.id, payload);
    } else {
      addTask(payload);
    }
    setTaskModalOpen(false);
  };

  const TABS: Array<{ id: PlanningTab; label: string }> = [
    { id: "overview", label: copy.planning.tabs.overview },
    { id: "calendar", label: copy.planning.tabs.calendar },
    { id: "tasks", label: copy.planning.tabs.tasks },
    { id: "priority", label: copy.planning.tabs.priority },
    { id: "completed", label: copy.planning.tabs.completed },
    { id: "reminders", label: copy.planning.tabs.reminders },
    { id: "countdown", label: copy.planning.tabs.countdown },
  ];

  const milestones = [120, 90, 60, 30, 15, 7, 1, 0];

  return (
    <div className="relative grow shrink-0 min-h-full flex flex-col gap-3.5 pb-3">
      <FloralDecor variant="blush-shell" />

      {/* Header */}
      <header className="relative z-10 pt-0.5 flex flex-col items-center">
        <div className="w-full flex items-center justify-between">
          <button
            type="button"
            onClick={goBack}
            aria-label={copy.common.back}
            className="w-10 h-10 -ml-1 rounded-full flex items-center justify-center text-[var(--farhati-ink)] hover:bg-white/60 transition-colors cursor-pointer"
          >
            <BackIcon className="w-6 h-6" strokeWidth={1.9} />
          </button>

          <h1 className="font-display text-[24px] font-bold text-[var(--farhati-ink)] tracking-tight text-center leading-none">
            {copy.planning.screenTitle}
          </h1>

          <button
            type="button"
            onClick={() =>
              activeTab === "calendar"
                ? openAddEvent()
                : openAddTask(activeTab === "priority" ? "urgente" : "normale")
            }
            aria-label={copy.common.add}
            className="w-10 h-10 -mr-1 rounded-full bg-[#355B46] text-white flex items-center justify-center shadow-xs hover:bg-[#273B28] transition-colors cursor-pointer"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>
        <HeartDividerFlourish className="mt-1" />
      </header>

      {/* 7 Scrollable Pill Tabs */}
      <div
        role="tablist"
        aria-label={copy.planning.screenTitle}
        className="relative z-10 flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1"
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`h-9 px-3.5 rounded-full text-[12.5px] font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                isActive
                  ? "bg-[#355B46] text-white shadow-xs"
                  : "bg-[#FFF9F9]/85 text-[var(--farhati-ink)] border border-[var(--farhati-card-border)] hover:bg-white"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: APERÇU */}
      {activeTab === "overview" && (
        <div className="relative z-10 flex flex-col gap-3">
          {/* Wedding Date Card (Clickable DatePicker) */}
          <button
            type="button"
            onClick={openWeddingDatePicker}
            className="farhati-blush-card w-full px-4 py-3.5 flex items-center justify-between gap-3 text-start hover:border-[var(--farhati-champagne)] cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-11 h-11 rounded-2xl bg-[#355B46] text-[#F5EAE7] flex items-center justify-center shrink-0">
                <Heart className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <span className="block text-[11.5px] font-medium text-[var(--farhati-ink-muted)]">
                  {copy.planning.weddingDateLabel}
                </span>
                <span className="block text-[16px] font-bold text-[var(--farhati-ink)] truncate mt-0.5">
                  {data.profil.weddingDate || copy.planning.weddingDateNotSet}
                </span>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full bg-[#F5EAE7] border border-[var(--farhati-card-border)] text-[11.5px] font-semibold text-[#355B46] shrink-0">
              {copy.planning.setWeddingDateBtn}
            </span>
          </button>

          {/* Global Progress Bar */}
          <section className="farhati-blush-card p-4 space-y-2">
            <div className="flex items-center justify-between">
              <h2 className="text-[14.5px] font-bold text-[var(--farhati-ink)]">
                {copy.planning.globalProgressTitle}
              </h2>
              <span className="text-[14px] font-bold text-[#355B46] tabular-nums">
                {stats.tasksPercent}%
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-[#EFE3D5] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#355B46] transition-all duration-500"
                style={{ width: `${stats.tasksPercent}%` }}
              />
            </div>
            <p className="text-[12px] text-[var(--farhati-ink-muted)] tabular-nums">
              {stats.tasksCompletedCount} / {stats.tasksTotalCount}{" "}
              {copy.planning.tabs.tasks.toLowerCase()}
              {countdown && !countdown.reached
                ? ` · ${copy.planning.daysLeftPrefix}${countdown.days}`
                : ""}
            </p>
          </section>

          {/* Priority Tasks */}
          <section className="farhati-blush-card p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-[14.5px] font-bold text-[var(--farhati-ink)]">
                {copy.planning.priorityTasksTitle}
              </h2>
              <button
                type="button"
                onClick={() => setActiveTab("priority")}
                className="text-[12px] font-semibold text-[#355B46] hover:underline cursor-pointer"
              >
                {copy.common.all}
              </button>
            </div>
            {urgentPendingTasks.length === 0 ? (
              <p className="text-[12.5px] text-[var(--farhati-ink-muted)]">
                {copy.planning.noPriorityTasks}
              </p>
            ) : (
              <ul className="space-y-2">
                {urgentPendingTasks.slice(0, 3).map((tk) => (
                  <li
                    key={tk.id}
                    className="flex items-center justify-between gap-2 rounded-xl bg-[#FAF8F2] px-3 py-2 border border-[var(--farhati-card-border)]"
                  >
                    <button
                      type="button"
                      onClick={() => toggleTaskCompleted(tk.id)}
                      className="w-5 h-5 rounded-full border border-[#9A3434] shrink-0 cursor-pointer"
                      aria-label={tk.title}
                    />
                    <span className="flex-1 text-[13px] font-medium text-[var(--farhati-ink)] truncate">
                      {tk.title}
                    </span>
                    <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-[#9A3434]/12 text-[#9A3434]">
                      {copy.planning.priorities.urgente}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Important Reminders */}
          <section className="farhati-blush-card p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-[14.5px] font-bold text-[var(--farhati-ink)]">
                {copy.planning.importantRemindersTitle}
              </h2>
              <button
                type="button"
                onClick={() => setActiveTab("reminders")}
                className="text-[12px] font-semibold text-[#355B46] hover:underline cursor-pointer"
              >
                {copy.common.all}
              </button>
            </div>
            {importantReminders.length === 0 ? (
              <p className="text-[12.5px] text-[var(--farhati-ink-muted)]">
                {copy.planning.noReminders}
              </p>
            ) : (
              <ul className="space-y-2">
                {importantReminders.slice(0, 3).map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-2 text-[12.5px] py-1 border-b border-[var(--farhati-card-border)]/60 last:border-0"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-[var(--farhati-ink)] truncate">
                        {item.title}
                      </p>
                      {item.subtitle && (
                        <p className="text-[11px] text-[var(--farhati-ink-muted)] truncate">
                          {item.subtitle}
                        </p>
                      )}
                    </div>
                    <span className="text-[11px] font-semibold text-[#C6A66B] tabular-nums shrink-0">
                      {item.date}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}

      {/* TAB 2: CALENDRIER MENSUEL INTERACTIF */}
      {activeTab === "calendar" && (
        <div className="relative z-10 flex flex-col gap-3">
          <div className="farhati-blush-card p-3.5">
            <div className="flex items-center justify-between mb-3">
              <button
                type="button"
                onClick={() =>
                  setCalendarMonth(
                    new Date(
                      calendarMonth.getFullYear(),
                      calendarMonth.getMonth() - 1,
                      1
                    )
                  )
                }
                aria-label="Previous month"
                className="w-9 h-9 rounded-full flex items-center justify-center text-[#355B46] hover:bg-[#F5EAE7] cursor-pointer"
              >
                <PrevIcon className="w-5 h-5" />
              </button>
              <h2 className="font-display text-[20px] font-bold text-[var(--farhati-ink)] capitalize">
                {monthLabel}
              </h2>
              <button
                type="button"
                onClick={() =>
                  setCalendarMonth(
                    new Date(
                      calendarMonth.getFullYear(),
                      calendarMonth.getMonth() + 1,
                      1
                    )
                  )
                }
                aria-label="Next month"
                className="w-9 h-9 rounded-full flex items-center justify-center text-[#355B46] hover:bg-[#F5EAE7] cursor-pointer"
              >
                <NextIcon className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-[#7A9175] mb-1.5">
              {weekdays.map((wd) => (
                <div key={wd} className="py-1">
                  {wd}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {calendarCells.map((cell, idx) => {
                if (!cell.day || !cell.iso) {
                  return <div key={`empty-${idx}`} className="h-9" />;
                }
                const isWeddingDay = data.profil.weddingDate === cell.iso;
                const hasItem = eventDateSet.has(cell.iso);
                const isSelected = selectedDayIso === cell.iso;
                return (
                  <button
                    key={cell.iso}
                    type="button"
                    onClick={() =>
                      setSelectedDayIso(isSelected ? null : cell.iso)
                    }
                    className={`relative h-9 rounded-full text-[13px] font-medium tabular-nums flex items-center justify-center transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-[#355B46] text-white font-bold"
                        : isWeddingDay
                          ? "bg-[#C6A66B] text-white font-bold"
                          : hasItem
                            ? "bg-[#DCE4D8] text-[#355B46] font-bold"
                            : "text-[var(--farhati-ink)] hover:bg-[#F5EAE7]"
                    }`}
                  >
                    <span>{cell.day}</span>
                    {hasItem && !isSelected && (
                      <span className="absolute bottom-1 w-1 h-1 rounded-full bg-[#355B46]" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[14.5px] font-bold text-[var(--farhati-ink)]">
              {selectedDayIso || monthLabel}
            </h3>
            <div className="flex items-center gap-2">
              {selectedDayIso && (
                <button
                  type="button"
                  onClick={() => setSelectedDayIso(null)}
                  className="text-[12px] font-semibold text-[#355B46] hover:underline cursor-pointer"
                >
                  {copy.planning.allEventsLabel}
                </button>
              )}
              <button
                type="button"
                onClick={() => openAddEvent(selectedDayIso || undefined)}
                className="h-8 px-3 rounded-full bg-[#355B46] text-white text-[12px] font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{copy.planning.addEventBtn}</span>
              </button>
            </div>
          </div>

          {calendarDayEvents.length === 0 && calendarDayTasks.length === 0 ? (
            <div className="farhati-blush-card p-5 text-center text-[12.5px] text-[var(--farhati-ink-muted)]">
              {copy.planning.noEventsDay}
            </div>
          ) : (
            <div className="space-y-2">
              {calendarDayEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="farhati-blush-card p-3.5 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-[14px] font-bold text-[var(--farhati-ink)] truncate">
                      {ev.title}
                    </p>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11.5px] text-[var(--farhati-ink-muted)] mt-0.5">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3 text-[#355B46]" />
                        {ev.date} · {ev.time}
                      </span>
                      {ev.location && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-[#C6A66B]" />
                          {ev.location}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditEvent(ev)}
                      aria-label={copy.common.edit}
                      className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--farhati-ink-muted)] hover:bg-[#F5EAE7] cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteEvent(ev.id)}
                      aria-label={copy.common.delete}
                      className="w-8 h-8 rounded-full flex items-center justify-center text-[#9A3434] hover:bg-[#9A3434]/10 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
              {calendarDayTasks.map((tk) => (
                <div
                  key={tk.id}
                  className="farhati-blush-card p-3 flex items-center justify-between gap-2"
                >
                  <span className="text-[13px] font-medium text-[var(--farhati-ink)] truncate">
                    {tk.title}
                  </span>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#F5EAE7] text-[#355B46]">
                    {copy.planning.taskCategories[tk.category]}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: TÂCHES (Search + Filters + Priority + Category) */}
      {activeTab === "tasks" && (
        <div className="relative z-10 flex flex-col gap-3">
          <div className="farhati-blush-card px-3.5 py-2 flex items-center gap-2">
            <Search className="w-4 h-4 text-[var(--farhati-ink-muted)] shrink-0" />
            <input
              type="text"
              value={taskSearch}
              onChange={(e) => setTaskSearch(e.target.value)}
              placeholder={copy.planning.searchTasksPlaceholder}
              className="w-full bg-transparent text-[13px] text-[var(--farhati-ink)] placeholder:text-[var(--farhati-ink-muted)] focus:outline-none"
            />
            {taskSearch && (
              <button
                type="button"
                onClick={() => setTaskSearch("")}
                className="w-6 h-6 rounded-full flex items-center justify-center text-[var(--farhati-ink-muted)] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Status Filter Row */}
          <div className="grid grid-cols-3 gap-2">
            {(["all", "pending", "done"] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setTaskStatusFilter(status)}
                className={`h-8 rounded-full text-[12px] font-semibold transition-colors cursor-pointer ${
                  taskStatusFilter === status
                    ? "bg-[#355B46] text-white"
                    : "bg-[#FFF9F9]/85 border border-[var(--farhati-card-border)] text-[var(--farhati-ink)]"
                }`}
              >
                {copy.planning.statusFilters[status]}
              </button>
            ))}
          </div>

          {/* Priority + Category Filters */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            <select
              value={taskPrioFilter}
              onChange={(e) =>
                setTaskPrioFilter(e.target.value as StoreTaskPriority | "all")
              }
              className="h-8 px-3 rounded-full bg-[#FFF9F9] border border-[var(--farhati-card-border)] text-[11.5px] font-semibold text-[var(--farhati-ink)] focus:outline-none"
            >
              <option value="all">
                {copy.planning.taskPriorityLabel}: {copy.common.all}
              </option>
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {copy.planning.priorities[p]}
                </option>
              ))}
            </select>

            <select
              value={taskCatFilter}
              onChange={(e) =>
                setTaskCatFilter(e.target.value as StoreTaskCategory | "all")
              }
              className="h-8 px-3 rounded-full bg-[#FFF9F9] border border-[var(--farhati-card-border)] text-[11.5px] font-semibold text-[var(--farhati-ink)] focus:outline-none"
            >
              <option value="all">
                {copy.planning.taskCategoryLabel}: {copy.common.all}
              </option>
              {TASK_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {copy.planning.taskCategories[c]}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => openAddTask()}
            className="farhati-btn-primary h-11 px-5 text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{copy.planning.addTaskBtn}</span>
          </button>

          {filteredTasks.length === 0 ? (
            <div className="farhati-blush-card p-6 text-center text-[13px] text-[var(--farhati-ink-muted)]">
              {copy.planning.noTasksMatch}
            </div>
          ) : (
            <div className="space-y-2">
              {filteredTasks.map((tk) => {
                const prio = tk.priority || "normale";
                return (
                  <div
                    key={tk.id}
                    className="farhati-blush-card px-3.5 py-3 flex items-center gap-2.5"
                  >
                    <button
                      type="button"
                      onClick={() => toggleTaskCompleted(tk.id)}
                      className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 cursor-pointer ${
                        tk.completed
                          ? "bg-[#355B46] text-white"
                          : "bg-white border border-[var(--farhati-card-border)]"
                      }`}
                    >
                      {tk.completed && <Check className="w-3.5 h-3.5" />}
                    </button>

                    <button
                      type="button"
                      onClick={() => openEditTask(tk)}
                      className="flex-1 min-w-0 text-start cursor-pointer"
                    >
                      <p
                        className={`text-[13.5px] font-semibold truncate ${
                          tk.completed
                            ? "line-through text-[var(--farhati-ink-muted)]"
                            : "text-[var(--farhati-ink)]"
                        }`}
                      >
                        {tk.title}
                      </p>
                      <div className="flex flex-wrap items-center gap-1.5 mt-1">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${priorityBadgeStyle(prio)}`}
                        >
                          {copy.planning.priorities[prio]}
                        </span>
                        <span className="text-[10.5px] font-medium text-[var(--farhati-ink-muted)]">
                          {copy.planning.taskCategories[tk.category]}
                        </span>
                        {tk.dueDate && (
                          <span className="text-[10.5px] text-[var(--farhati-ink-muted)] tabular-nums">
                            · {tk.dueDate}
                          </span>
                        )}
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => deleteTask(tk.id)}
                      aria-label={copy.common.delete}
                      className="w-8 h-8 rounded-full flex items-center justify-center text-[#9A3434] hover:bg-[#9A3434]/10 shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: PRIORITAIRES */}
      {activeTab === "priority" && (
        <div className="relative z-10 flex flex-col gap-3">
          <button
            type="button"
            onClick={() => openAddTask("urgente")}
            className="farhati-btn-primary h-11 px-5 text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Flag className="w-4 h-4" />
            <span>{copy.planning.addTaskBtn}</span>
          </button>

          {urgentPendingTasks.length === 0 ? (
            <div className="farhati-blush-card p-6 text-center text-[13px] text-[var(--farhati-ink-muted)]">
              {copy.planning.noPriorityTasks}
            </div>
          ) : (
            <div className="space-y-2">
              {urgentPendingTasks.map((tk) => (
                <div
                  key={tk.id}
                  className="farhati-blush-card px-3.5 py-3 flex items-center gap-2.5 border-[#9A3434]/35"
                >
                  <button
                    type="button"
                    onClick={() => toggleTaskCompleted(tk.id)}
                    className="w-6 h-6 rounded-full border-2 border-[#9A3434] shrink-0 cursor-pointer"
                    aria-label={tk.title}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-[14px] font-bold text-[var(--farhati-ink)] truncate">
                      {tk.title}
                    </p>
                    <p className="text-[11.5px] text-[var(--farhati-ink-muted)] mt-0.5">
                      {copy.planning.taskCategories[tk.category]}
                      {tk.dueDate ? ` · ${tk.dueDate}` : ""}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openEditTask(tk)}
                    className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--farhati-ink-muted)] hover:bg-[#F5EAE7] cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 5: TERMINÉES */}
      {activeTab === "completed" && (
        <div className="relative z-10 flex flex-col gap-3">
          <div className="farhati-blush-card px-4 py-3 flex items-center justify-between">
            <span className="text-[13.5px] font-bold text-[var(--farhati-ink)]">
              {completedTasks.length} {copy.planning.completedCountLabel}
            </span>
            <CheckCircle2 className="w-5 h-5 text-[#355B46]" />
          </div>

          {completedTasks.length === 0 ? (
            <div className="farhati-blush-card p-6 text-center text-[13px] text-[var(--farhati-ink-muted)]">
              {copy.planning.noCompletedTasks}
            </div>
          ) : (
            <div className="space-y-2">
              {completedTasks.map((tk) => (
                <div
                  key={tk.id}
                  className="farhati-blush-card px-3.5 py-3 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-[13.5px] line-through text-[var(--farhati-ink-muted)] truncate">
                      {tk.title}
                    </p>
                    <p className="text-[11px] text-[var(--farhati-ink-muted)]">
                      {copy.planning.taskCategories[tk.category]}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleTaskCompleted(tk.id)}
                    className="h-8 px-3 rounded-full bg-[#DCE4D8] text-[#355B46] text-[11.5px] font-semibold cursor-pointer shrink-0"
                  >
                    {copy.planning.restoreTask}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 6: RAPPELS */}
      {activeTab === "reminders" && (
        <div className="relative z-10 flex flex-col gap-3">
          <section className="farhati-blush-card p-4 space-y-2.5">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#355B46]" />
              <h2 className="text-[14.5px] font-bold text-[var(--farhati-ink)]">
                {copy.planning.remindersSettingsTitle}
              </h2>
            </div>

            <label className="flex items-center justify-between text-[13px] text-[var(--farhati-ink)] cursor-pointer">
              <span>{copy.planning.remindDayBefore}</span>
              <input
                type="checkbox"
                checked={data.notificationState.settings.remindDayBefore}
                onChange={(e) =>
                  updateNotificationSettings({
                    remindDayBefore: e.target.checked,
                  })
                }
                className="accent-[#355B46] w-4 h-4"
              />
            </label>

            <label className="flex items-center justify-between text-[13px] text-[var(--farhati-ink)] cursor-pointer">
              <span>{copy.planning.remindSameDay}</span>
              <input
                type="checkbox"
                checked={data.notificationState.settings.remindSameDay}
                onChange={(e) =>
                  updateNotificationSettings({
                    remindSameDay: e.target.checked,
                  })
                }
                className="accent-[#355B46] w-4 h-4"
              />
            </label>

            <div className="flex items-center justify-between text-[13px] text-[var(--farhati-ink)]">
              <span>{copy.planning.reminderTime}</span>
              <input
                type="time"
                value={data.notificationState.settings.reminderTime}
                onChange={(e) =>
                  updateNotificationSettings({ reminderTime: e.target.value })
                }
                className="h-8 px-2.5 rounded-xl bg-[#FAF8F2] border border-[var(--farhati-card-border)] text-[12.5px]"
              />
            </div>
          </section>

          <section className="farhati-blush-card p-4 space-y-2.5">
            <h2 className="text-[14.5px] font-bold text-[var(--farhati-ink)]">
              {copy.planning.upcomingItemsTitle}
            </h2>
            {importantReminders.length === 0 ? (
              <p className="text-[12.5px] text-[var(--farhati-ink-muted)]">
                {copy.planning.noReminders}
              </p>
            ) : (
              <div className="divide-y divide-[var(--farhati-card-border)]/60">
                {importantReminders.map((r) => (
                  <div
                    key={r.id}
                    className="py-2 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-[var(--farhati-ink)] truncate">
                        {r.title}
                      </p>
                      {r.subtitle && (
                        <p className="text-[11px] text-[var(--farhati-ink-muted)] truncate">
                          {r.subtitle}
                        </p>
                      )}
                    </div>
                    <span className="text-[11.5px] font-bold text-[#355B46] tabular-nums shrink-0">
                      {r.date}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 7: COMPTE À REBOURS JUSQU'AU JOUR J */}
      {activeTab === "countdown" && (
        <div className="relative z-10 flex flex-col gap-3">
          <section className="farhati-blush-card p-5 text-center space-y-3 bg-gradient-to-br from-[#FFFDF9] to-[#F5EAE7]">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#355B46]/10 text-[#355B46] text-[11.5px] font-bold">
              <Sparkles className="w-3.5 h-3.5 text-[#C6A66B]" />
              <span>{copy.planning.countdownTitle}</span>
            </div>

            {!data.profil.weddingDate || !countdown ? (
              <div className="py-4 space-y-3">
                <p className="text-[13.5px] text-[var(--farhati-ink-muted)]">
                  {copy.planning.weddingDateNotSet}
                </p>
                <button
                  type="button"
                  onClick={openWeddingDatePicker}
                  className="farhati-btn-primary h-10 px-6 text-[13px] font-semibold cursor-pointer"
                >
                  {copy.planning.setWeddingDateBtn}
                </button>
              </div>
            ) : countdown.reached ? (
              <div className="py-4">
                <p className="font-display text-[22px] font-bold text-[#355B46]">
                  {copy.planning.weddingDayReached}
                </p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-4 gap-2 pt-1">
                  {[
                    { value: countdown.days, label: copy.planning.daysLabel },
                    { value: countdown.hours, label: copy.planning.hoursLabel },
                    {
                      value: countdown.minutes,
                      label: copy.planning.minutesLabel,
                    },
                    {
                      value: countdown.seconds,
                      label: copy.planning.secondsLabel,
                    },
                  ].map((box) => (
                    <div
                      key={box.label}
                      className="rounded-2xl bg-[#FFFDF9] border border-[var(--farhati-card-border)] py-2.5 px-1 shadow-xs"
                    >
                      <span className="block font-display text-[24px] font-bold text-[#355B46] tabular-nums leading-none">
                        {String(box.value).padStart(2, "0")}
                      </span>
                      <span className="block text-[10.5px] font-medium text-[var(--farhati-ink-muted)] mt-1">
                        {box.label}
                      </span>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={openWeddingDatePicker}
                  className="text-[12px] font-semibold text-[#C6A66B] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <CalendarIcon className="w-3.5 h-3.5" />
                  <span>{data.profil.weddingDate}</span>
                </button>
              </>
            )}
          </section>

          {countdown && !countdown.reached && (
            <section className="farhati-blush-card p-4 space-y-2.5">
              <h2 className="text-[14.5px] font-bold text-[var(--farhati-ink)]">
                {copy.planning.milestonesTitle}
              </h2>
              <div className="grid grid-cols-4 gap-2">
                {milestones.map((m) => {
                  const passed = countdown.days <= m;
                  return (
                    <div
                      key={m}
                      className={`rounded-xl p-2 text-center border text-[11.5px] ${
                        passed
                          ? "bg-[#355B46] text-white border-[#355B46]"
                          : "bg-[#FAF8F2] text-[var(--farhati-ink)] border-[var(--farhati-card-border)]"
                      }`}
                    >
                      <span className="block font-bold tabular-nums">
                        {m === 0 ? "Jour J" : `J-${m}`}
                      </span>
                      <span className="block text-[9.5px] opacity-85 mt-0.5">
                        {passed
                          ? copy.planning.milestoneDone
                          : copy.planning.milestoneUpcoming}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Modal: Wedding Date Picker */}
      {weddingModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#2B352C]/40 backdrop-blur-[2px] sm:p-4"
          onClick={() => setWeddingModalOpen(false)}
        >
          <div
            className="w-full max-w-[390px] rounded-t-3xl sm:rounded-3xl bg-[#FFFDF9] border border-[var(--farhati-card-border)] px-5 pt-4 pb-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-[var(--farhati-card-border)] mx-auto mb-3" />
            <div className="flex items-center justify-between mb-3.5">
              <h2 className="font-display text-[21px] font-bold text-[var(--farhati-ink)]">
                {copy.planning.editWeddingDateTitle}
              </h2>
              <button
                type="button"
                onClick={() => setWeddingModalOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--farhati-ink-muted)] hover:bg-[#F5EAE7] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveWeddingDate} className="space-y-4">
              <input
                type="date"
                value={weddingDateInput}
                onChange={(e) => setWeddingDateInput(e.target.value)}
                className="w-full h-11 px-4 rounded-2xl bg-[#FAF8F2] border border-[var(--farhati-card-border)] text-[14px] text-[var(--farhati-ink)] focus:outline-none focus:border-[#355B46]"
              />
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setWeddingModalOpen(false)}
                  className="h-10 px-4 rounded-full border border-[var(--farhati-card-border)] text-[13px] font-medium text-[var(--farhati-ink-muted)] cursor-pointer"
                >
                  {copy.common.cancel}
                </button>
                <button
                  type="submit"
                  className="farhati-btn-primary h-10 px-6 text-[13.5px] font-semibold cursor-pointer"
                >
                  {copy.common.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add / Edit Event */}
      {eventModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#2B352C]/40 backdrop-blur-[2px] sm:p-4"
          onClick={() => setEventModalOpen(false)}
        >
          <div
            className="w-full max-w-[390px] rounded-t-3xl sm:rounded-3xl bg-[#FFFDF9] border border-[var(--farhati-card-border)] px-5 pt-4 pb-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-[var(--farhati-card-border)] mx-auto mb-3" />
            <div className="flex items-center justify-between mb-3.5">
              <h2 className="font-display text-[21px] font-bold text-[var(--farhati-ink)]">
                {editingEvent
                  ? copy.planning.editEventTitle
                  : copy.planning.newEventTitle}
              </h2>
              <button
                type="button"
                onClick={() => setEventModalOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--farhati-ink-muted)] hover:bg-[#F5EAE7] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveEvent} className="space-y-3">
              <div>
                <label className="block text-[12px] font-semibold text-[var(--farhati-ink)] mb-1">
                  {copy.planning.eventTitleLabel} *
                </label>
                <input
                  type="text"
                  required
                  value={evTitle}
                  onChange={(e) => setEvTitle(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-2xl bg-[#FAF8F2] border border-[var(--farhati-card-border)] text-[13.5px] focus:outline-none focus:border-[#355B46]"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[12px] font-semibold text-[var(--farhati-ink)] mb-1">
                    {copy.planning.eventDateLabel}
                  </label>
                  <input
                    type="date"
                    required
                    value={evDate}
                    onChange={(e) => setEvDate(e.target.value)}
                    className="w-full h-10 px-3 rounded-2xl bg-[#FAF8F2] border border-[var(--farhati-card-border)] text-[12.5px] focus:outline-none focus:border-[#355B46]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[var(--farhati-ink)] mb-1">
                    {copy.planning.eventTimeLabel}
                  </label>
                  <input
                    type="time"
                    value={evTime}
                    onChange={(e) => setEvTime(e.target.value)}
                    className="w-full h-10 px-3 rounded-2xl bg-[#FAF8F2] border border-[var(--farhati-card-border)] text-[12.5px] focus:outline-none focus:border-[#355B46]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-[var(--farhati-ink)] mb-1">
                  {copy.planning.eventLocationLabel}
                </label>
                <input
                  type="text"
                  value={evLocation}
                  onChange={(e) => setEvLocation(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-2xl bg-[#FAF8F2] border border-[var(--farhati-card-border)] text-[13px] focus:outline-none focus:border-[#355B46]"
                />
              </div>
              <label className="flex items-center gap-2 text-[12.5px] font-medium text-[var(--farhati-ink)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={evReminder}
                  onChange={(e) => setEvReminder(e.target.checked)}
                  className="accent-[#355B46] w-4 h-4"
                />
                <span>{copy.planning.taskReminderLabel}</span>
              </label>
              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setEventModalOpen(false)}
                  className="h-10 px-4 rounded-full border border-[var(--farhati-card-border)] text-[13px] font-medium text-[var(--farhati-ink-muted)] cursor-pointer"
                >
                  {copy.common.cancel}
                </button>
                <button
                  type="submit"
                  className="farhati-btn-primary h-10 px-6 text-[13.5px] font-semibold cursor-pointer"
                >
                  {copy.common.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add / Edit Task */}
      {taskModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#2B352C]/40 backdrop-blur-[2px] sm:p-4"
          onClick={() => setTaskModalOpen(false)}
        >
          <div
            className="w-full max-w-[390px] rounded-t-3xl sm:rounded-3xl bg-[#FFFDF9] border border-[var(--farhati-card-border)] px-5 pt-4 pb-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-[var(--farhati-card-border)] mx-auto mb-3" />
            <div className="flex items-center justify-between mb-3.5">
              <h2 className="font-display text-[21px] font-bold text-[var(--farhati-ink)]">
                {editingTask
                  ? copy.planning.editTaskTitle
                  : copy.planning.newTaskTitle}
              </h2>
              <button
                type="button"
                onClick={() => setTaskModalOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--farhati-ink-muted)] hover:bg-[#F5EAE7] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveTask} className="space-y-3">
              <div>
                <label className="block text-[12px] font-semibold text-[var(--farhati-ink)] mb-1">
                  {copy.planning.taskTitleLabel} *
                </label>
                <input
                  type="text"
                  required
                  value={tkTitle}
                  onChange={(e) => setTkTitle(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-2xl bg-[#FAF8F2] border border-[var(--farhati-card-border)] text-[13.5px] focus:outline-none focus:border-[#355B46]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[12px] font-semibold text-[var(--farhati-ink)] mb-1">
                    {copy.planning.taskPriorityLabel}
                  </label>
                  <select
                    value={tkPriority}
                    onChange={(e) =>
                      setTkPriority(e.target.value as StoreTaskPriority)
                    }
                    className="w-full h-10 px-3 rounded-2xl bg-[#FAF8F2] border border-[var(--farhati-card-border)] text-[13px] focus:outline-none focus:border-[#355B46]"
                  >
                    {PRIORITIES.map((p) => (
                      <option key={p} value={p}>
                        {copy.planning.priorities[p]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[var(--farhati-ink)] mb-1">
                    {copy.planning.taskCategoryLabel}
                  </label>
                  <select
                    value={tkCategory}
                    onChange={(e) =>
                      setTkCategory(e.target.value as StoreTaskCategory)
                    }
                    className="w-full h-10 px-3 rounded-2xl bg-[#FAF8F2] border border-[var(--farhati-card-border)] text-[13px] focus:outline-none focus:border-[#355B46]"
                  >
                    {TASK_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {copy.planning.taskCategories[c]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[var(--farhati-ink)] mb-1">
                  {copy.planning.taskDueDateLabel}
                </label>
                <input
                  type="date"
                  value={tkDueDate}
                  onChange={(e) => setTkDueDate(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-2xl bg-[#FAF8F2] border border-[var(--farhati-card-border)] text-[13px] focus:outline-none focus:border-[#355B46]"
                />
              </div>

              <label className="flex items-center gap-2 text-[12.5px] font-medium text-[var(--farhati-ink)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={tkReminder}
                  onChange={(e) => setTkReminder(e.target.checked)}
                  className="accent-[#355B46] w-4 h-4"
                />
                <span>{copy.planning.taskReminderLabel}</span>
              </label>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setTaskModalOpen(false)}
                  className="h-10 px-4 rounded-full border border-[var(--farhati-card-border)] text-[13px] font-medium text-[var(--farhati-ink-muted)] cursor-pointer"
                >
                  {copy.common.cancel}
                </button>
                <button
                  type="submit"
                  className="farhati-btn-primary h-10 px-6 text-[13.5px] font-semibold cursor-pointer"
                >
                  {copy.common.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
