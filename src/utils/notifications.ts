import type { RouteId } from "../routes";
import type { FarhatiStoreData } from "../store/farhatiStore";

export type NotificationKind =
  | "task_overdue"
  | "task_today"
  | "task_tomorrow"
  | "event_soon"
  | "wedding_milestone";

export interface GeneratedNotification {
  id: string;
  kind: NotificationKind;
  text: string;
  relativeDate: string;
  isRead: boolean;
  targetRoute: RouteId | null;
  sortOrder: number;
}

const MS_PER_DAY = 86_400_000;

export function parseLocalCalendarDate(raw: string): Date | null {
  const clean = raw.trim();
  if (!clean) return null;

  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(clean);
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const month = Number(isoMatch[2]) - 1;
    const day = Number(isoMatch[3]);
    const dt = new Date(year, month, day);
    if (
      dt.getFullYear() === year &&
      dt.getMonth() === month &&
      dt.getDate() === day
    ) {
      return dt;
    }
    return null;
  }

  const frMatch = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(clean);
  if (frMatch) {
    const day = Number(frMatch[1]);
    const month = Number(frMatch[2]) - 1;
    const year = Number(frMatch[3]);
    const dt = new Date(year, month, day);
    if (
      dt.getFullYear() === year &&
      dt.getMonth() === month &&
      dt.getDate() === day
    ) {
      return dt;
    }
    return null;
  }

  const parsed = Date.parse(clean);
  if (Number.isNaN(parsed)) return null;
  const d = new Date(parsed);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function parseReminderTimeParts(rawTime: string): { hours: number; minutes: number } {
  const match = /^(\d{1,2}):(\d{2})$/.exec(rawTime.trim());
  if (!match) return { hours: 9, minutes: 0 };
  const hours = Math.min(23, Math.max(0, Number(match[1])));
  const minutes = Math.min(59, Math.max(0, Number(match[2])));
  return { hours, minutes };
}

function formatTodayRelativeLabel(now: Date, reminderTime: string): string {
  const { hours, minutes } = parseReminderTimeParts(reminderTime);
  const reminderMoment = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    hours,
    minutes,
    0,
    0
  );

  const diffMs = now.getTime() - reminderMoment.getTime();
  if (diffMs < 0) {
    return "Aujourd'hui";
  }

  const diffMinutes = Math.floor(diffMs / 60_000);
  if (diffMinutes < 5) {
    return "À l'instant";
  }
  if (diffMinutes < 60) {
    return `Il y a ${diffMinutes} min`;
  }
  const diffHours = Math.floor(diffMinutes / 60);
  return `Il y a ${diffHours} h`;
}

function formatPastDaysRelativeLabel(daysAgo: number): string {
  if (daysAgo <= 1) return "Hier";
  return `Il y a ${daysAgo} j`;
}

export function computeNotifications(
  data: FarhatiStoreData,
  now: Date = new Date()
): GeneratedNotification[] {
  const { settings, readIds } = data.notificationState;
  if (!settings.enabled) {
    return [];
  }

  const readSet = new Set(readIds);
  const todayStart = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );
  const todayMs = todayStart.getTime();
  const todayRelative = formatTodayRelativeLabel(now, settings.reminderTime);

  const items: GeneratedNotification[] = [];

  // 1. Wedding countdown milestones (J-100, J-30, J-7, J-1, Jour J)
  if (data.profil.weddingDate) {
    const weddingDate = parseLocalCalendarDate(data.profil.weddingDate);
    if (weddingDate) {
      const daysUntilWedding = Math.round(
        (weddingDate.getTime() - todayMs) / MS_PER_DAY
      );

      let milestoneText: string | null = null;
      if (daysUntilWedding === 100) {
        milestoneText =
          "J-100 avant votre mariage ! Plus que 100 jours pour savourer chaque préparatif.";
      } else if (daysUntilWedding === 30) {
        milestoneText =
          "J-30 avant votre mariage ! Un mois vous sépare de votre grand jour.";
      } else if (daysUntilWedding === 7) {
        milestoneText =
          "J-7 avant votre mariage ! Une belle semaine de derniers préparatifs commence.";
      } else if (daysUntilWedding === 1 && settings.remindDayBefore) {
        milestoneText =
          "J-1 avant votre mariage ! Demain est votre grand jour, reposez-vous sereinement.";
      } else if (daysUntilWedding === 0 && settings.remindSameDay) {
        milestoneText =
          "Jour J ! Félicitations, nous vous souhaitons un mariage rempli de joie et de sérénité.";
      }

      if (milestoneText) {
        const id = `wedding-j${daysUntilWedding}-${data.profil.weddingDate}`;
        items.push({
          id,
          kind: "wedding_milestone",
          text: milestoneText,
          relativeDate: todayRelative,
          isRead: readSet.has(id),
          targetRoute: null,
          sortOrder: 0,
        });
      }
    }
  }

  // 2. Tasks: overdue, today, tomorrow
  for (const task of data.taches) {
    if (task.completed || !task.dueDate) continue;
    const dueDate = parseLocalCalendarDate(task.dueDate);
    if (!dueDate) continue;

    const diffDays = Math.round((dueDate.getTime() - todayMs) / MS_PER_DAY);

    if (diffDays < 0) {
      const id = `task-overdue-${task.id}-${task.dueDate}`;
      items.push({
        id,
        kind: "task_overdue",
        text: `Tâche en retard : ${task.title}`,
        relativeDate: formatPastDaysRelativeLabel(Math.abs(diffDays)),
        isRead: readSet.has(id),
        targetRoute: "taches",
        sortOrder: 10 + Math.min(365, Math.abs(diffDays)),
      });
    } else if (diffDays === 0 && settings.remindSameDay) {
      const id = `task-today-${task.id}-${task.dueDate}`;
      items.push({
        id,
        kind: "task_today",
        text: `Aujourd'hui : ${task.title}`,
        relativeDate: todayRelative,
        isRead: readSet.has(id),
        targetRoute: "taches",
        sortOrder: 1,
      });
    } else if (diffDays === 1 && settings.remindDayBefore) {
      const id = `task-tomorrow-${task.id}-${task.dueDate}`;
      items.push({
        id,
        kind: "task_tomorrow",
        text: `Demain : ${task.title}`,
        relativeDate: todayRelative,
        isRead: readSet.has(id),
        targetRoute: "taches",
        sortOrder: 5,
      });
    }
  }

  // 3. Planning events within the next 3 days
  for (const evt of data.evenements) {
    const evtDate = parseLocalCalendarDate(evt.date);
    if (!evtDate) continue;

    const diffDays = Math.round((evtDate.getTime() - todayMs) / MS_PER_DAY);
    if (diffDays < 0 || diffDays > 3) continue;
    if (diffDays === 0 && !settings.remindSameDay) continue;
    if (diffDays === 1 && !settings.remindDayBefore) continue;

    const timeSuffix = evt.time.trim() ? ` à ${evt.time.trim()}` : "";
    let text = "";
    if (diffDays === 0) {
      text = `Événement aujourd'hui : ${evt.title}${timeSuffix}`;
    } else if (diffDays === 1) {
      text = `Événement demain : ${evt.title}${timeSuffix}`;
    } else {
      text = `Événement dans ${diffDays} jours : ${evt.title}${timeSuffix}`;
    }

    const id = `event-${evt.id}-${evt.date}-d${diffDays}`;
    items.push({
      id,
      kind: "event_soon",
      text,
      relativeDate: todayRelative,
      isRead: readSet.has(id),
      targetRoute: "planning",
      sortOrder: 2 + diffDays * 2,
    });
  }

  items.sort((a, b) => a.sortOrder - b.sortOrder);
  return items;
}

export function getTodayLocalKey(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function isDateStringToday(
  raw: string,
  now: Date = new Date()
): boolean {
  const clean = raw.trim();
  if (!clean) return false;
  const todayStr = getTodayLocalKey(now);
  if (/^\d{4}-\d{2}-\d{2}$/.test(clean)) {
    return clean === todayStr;
  }
  const parsed = parseLocalCalendarDate(clean);
  if (!parsed) return false;
  return getTodayLocalKey(parsed) === todayStr;
}

export function compareDateStringToToday(
  raw: string,
  now: Date = new Date()
): -1 | 0 | 1 | null {
  const clean = raw.trim();
  if (!clean) return null;
  const todayStr = getTodayLocalKey(now);
  if (/^\d{4}-\d{2}-\d{2}$/.test(clean)) {
    if (clean === todayStr) return 0;
    return clean < todayStr ? -1 : 1;
  }
  const parsed = parseLocalCalendarDate(clean);
  if (!parsed) return null;
  const parsedKey = getTodayLocalKey(parsed);
  if (parsedKey === todayStr) return 0;
  return parsedKey < todayStr ? -1 : 1;
}

export function computeDailyGentleReminder(
  data: FarhatiStoreData,
  now: Date = new Date()
): string | null {
  if (!data.notificationState.settings.enabled) {
    return null;
  }

  const todayTasks: { title: string }[] = [];
  const overdueTasks: { title: string; dateKey: string }[] = [];

  for (const task of data.taches) {
    if (task.completed || !task.dueDate) continue;
    const cmp = compareDateStringToToday(task.dueDate, now);
    if (cmp === null) continue;

    if (cmp === 0) {
      todayTasks.push({ title: task.title.trim() || task.title });
    } else if (cmp < 0) {
      const clean = task.dueDate.trim();
      const dateKey = /^\d{4}-\d{2}-\d{2}$/.test(clean)
        ? clean
        : getTodayLocalKey(parseLocalCalendarDate(clean) || now);
      overdueTasks.push({
        title: task.title.trim() || task.title,
        dateKey,
      });
    }
  }

  if (todayTasks.length === 1) {
    return `N'oubliez pas : ${todayTasks[0].title} aujourd'hui !`;
  }

  if (todayTasks.length > 1) {
    return `Vous avez ${todayTasks.length} tâches aujourd'hui, dont : ${todayTasks[0].title}`;
  }

  if (overdueTasks.length > 0) {
    overdueTasks.sort((a, b) => (a.dateKey < b.dateKey ? 1 : a.dateKey > b.dateKey ? -1 : 0));
    return `Une tâche est en retard : ${overdueTasks[0].title}`;
  }

  return null;
}
