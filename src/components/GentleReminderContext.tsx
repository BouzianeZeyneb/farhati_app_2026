
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { type RouteId, useNavigation } from "../routes";
import { useCollaboration } from "../store/collaborationContext";
import { useFarhatiStore } from "../store/farhatiStore";
import {
  computeDailyGentleReminder,
  getTodayLocalKey,
  isDateStringToday,
} from "../utils/notifications";
import { GentleReminderModal } from "./GentleReminderModal";

interface ActiveGentleReminder {
  message: string;
  isExample: boolean;
}

interface GentleReminderContextValue {
  showGentleReminder: (options: { message: string; isExample?: boolean }) => void;
  triggerTaskReminderIfEligible: (task: {
    title: string;
    dueDate: string;
    completed: boolean;
  }) => void;
  clearTaskReminder: (title: string) => void;
  closeGentleReminder: () => void;
}

const PRE_AUTH_ROUTES = new Set<RouteId>([
  "splash",
  "bienvenue",
  "onboarding-2",
  "onboarding-3",
  "onboarding-4",
  "commencer",
  "connexion",
  "mot-de-passe-oublie",
  "lien-envoye",
  "creation-mot-de-passe",
  "reinitialisation",
  "verification-email",
  "verification-telephone",
  "confirmation-compte",
  "rejoindre-espace",
  "inscription",
]);

const GentleReminderContext = createContext<GentleReminderContextValue | null>(
  null
);

export function GentleReminderProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data, markGentleReminderShown } = useFarhatiStore();
  const { user: collabUser } = useCollaboration();
  const { currentRoute, navigate } = useNavigation();

  const [activeReminder, setActiveReminder] =
    useState<ActiveGentleReminder | null>(null);
  const hasShownOnOpeningRef = useRef(false);

  // Trigger once per app opening once user is authenticated inside the app (Mariée only)
  useEffect(() => {
    if (!data.session && !collabUser) {
      hasShownOnOpeningRef.current = false;
      return;
    }

    if (collabUser?.profileType === "MEMBRE") {
      return;
    }

    if (PRE_AUTH_ROUTES.has(currentRoute.id)) {
      return;
    }

    if (hasShownOnOpeningRef.current) {
      return;
    }

    hasShownOnOpeningRef.current = true;
    const message = computeDailyGentleReminder(data);
    if (message) {
      setActiveReminder({ message, isExample: false });
      markGentleReminderShown(getTodayLocalKey());
    }
  }, [collabUser, currentRoute.id, data, markGentleReminderShown]);

  const showGentleReminder = useCallback(
    (options: { message: string; isExample?: boolean }) => {
      setActiveReminder({
        message: options.message,
        isExample: Boolean(options.isExample),
      });
    },
    []
  );

  const triggerTaskReminderIfEligible = useCallback(
    (task: { title: string; dueDate: string; completed: boolean }) => {
      if (!data.notificationState.settings.enabled) return;
      if (task.completed) return;
      if (!isDateStringToday(task.dueDate)) return;

      const cleanTitle = task.title.trim() || task.title;
      setActiveReminder({
        message: `N'oubliez pas : ${cleanTitle} aujourd'hui !`,
        isExample: false,
      });
    },
    [data.notificationState.settings.enabled]
  );

  const clearTaskReminder = useCallback((title: string) => {
    const clean = title.trim() || title;
    setActiveReminder((prev) => {
      if (!prev || prev.isExample) return prev;
      if (prev.message.includes(clean)) {
        return null;
      }
      return prev;
    });
  }, []);

  const closeGentleReminder = useCallback(() => {
    setActiveReminder(null);
  }, []);

  const handleMessageClick = useCallback(() => {
    const wasExample = activeReminder?.isExample;
    setActiveReminder(null);
    if (!wasExample && currentRoute.id !== "taches") {
      navigate("taches");
    }
  }, [activeReminder?.isExample, currentRoute.id, navigate]);

  const value = useMemo<GentleReminderContextValue>(
    () => ({
      showGentleReminder,
      triggerTaskReminderIfEligible,
      clearTaskReminder,
      closeGentleReminder,
    }),
    [
      showGentleReminder,
      triggerTaskReminderIfEligible,
      clearTaskReminder,
      closeGentleReminder,
    ]
  );

  return (
    <GentleReminderContext.Provider value={value}>
      {children}
      <GentleReminderModal
        isOpen={Boolean(activeReminder)}
        message={activeReminder?.message || ""}
        isExample={Boolean(activeReminder?.isExample)}
        onMessageClick={handleMessageClick}
        onClose={closeGentleReminder}
      />
    </GentleReminderContext.Provider>
  );
}

export function useGentleReminder(): GentleReminderContextValue {
  const ctx = useContext(GentleReminderContext);
  if (!ctx) {
    throw new Error(
      "useGentleReminder doit être utilisé à l'intérieur de GentleReminderProvider"
    );
  }
  return ctx;
}
