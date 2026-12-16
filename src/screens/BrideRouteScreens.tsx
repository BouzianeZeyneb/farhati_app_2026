import React, { useMemo, useState } from "react";
import { FarhatiAIPanel } from "../components/FarhatiAIPanel";
import type { RouteId, RouteScreenProps } from "../routes";
import { useCollaboration } from "../store/collaborationContext";
import {
  useFarhatiStore,
  type StoreBudgetCategory,
  type StoreTaskCategory,
  type StoreTrousseauCategory,
} from "../store/farhatiStore";
import type {
  BudgetCategory,
  ChecklistTask,
  FarhatiState,
  PhotoCategory,
  ScreenId,
  TrousseauCategory,
} from "../types";
import { BudgetScreen, PlanningScreen } from "./BudgetPlanningScreens";
import { ChecklistScreen } from "./ChecklistTrousseauScreens";
import { DashboardScreen } from "./DashboardScreen";
import {
  LanguageScreen,
  NotificationsScreen,
  ProfileScreen,
} from "./FamilyProfileScreens";
import { InspirationScreen, NotesScreen } from "./NotesInspirationScreens";

function mapStoreBudgetCategoryToLegacy(
  cat: StoreBudgetCategory
): BudgetCategory {
  switch (cat) {
    case "trousseau":
      return "outfits";
    case "salle":
      return "venue";
    case "traiteur":
      return "catering";
    case "decoration":
      return "decor";
    case "beaute":
      return "beauty";
    default:
      return "other";
  }
}

function mapLegacyBudgetCategoryToStore(
  cat: BudgetCategory
): StoreBudgetCategory {
  switch (cat) {
    case "outfits":
      return "trousseau";
    case "venue":
      return "salle";
    case "catering":
      return "traiteur";
    case "decor":
      return "decoration";
    case "beauty":
      return "beaute";
    default:
      return "autre";
  }
}

function mapStoreTaskCategoryToLegacy(
  cat: StoreTaskCategory
): ChecklistTask["category"] {
  switch (cat) {
    case "trousseau":
      return "outfits";
    case "salle":
      return "venue";
    case "traiteur":
      return "catering";
    case "decoration":
      return "decor";
    case "beaute":
      return "beauty";
    default:
      return "admin";
  }
}

function mapLegacyTaskCategoryToStore(
  cat: ChecklistTask["category"]
): StoreTaskCategory {
  switch (cat) {
    case "outfits":
      return "trousseau";
    case "venue":
      return "salle";
    case "catering":
      return "traiteur";
    case "decor":
      return "decoration";
    case "beauty":
      return "beaute";
    default:
      return "administratif";
  }
}

function mapStoreTrousseauCategoryToLegacy(
  cat: StoreTrousseauCategory
): TrousseauCategory {
  switch (cat) {
    case "tenues":
      return "outfits";
    case "chaussures_sacs":
      return "shoes_bags";
    case "bijoux":
      return "jewelry";
    case "beaute":
      return "beauty";
    case "linge_literie":
      return "home_linens";
    default:
      return "home_decor";
  }
}

function mapLegacyTrousseauCategoryToStore(
  cat: TrousseauCategory
): StoreTrousseauCategory {
  switch (cat) {
    case "outfits":
      return "tenues";
    case "shoes_bags":
      return "chaussures_sacs";
    case "jewelry":
      return "bijoux";
    case "beauty":
      return "beaute";
    case "home_linens":
      return "linge_literie";
    default:
      return "maison_decor";
  }
}

function mapCategoryIdToPhotoKey(categoryId?: string): PhotoCategory {
  switch (categoryId) {
    case "vetements_robes":
      return "robes";
    case "hijabs_accessoires":
      return "bijoux";
    case "chaussures_sacs":
      return "chaussures";
    case "beaute_soins":
      return "beaute";
    case "ma_literie":
      return "literie";
    case "maison":
      return "linge";
    case "decoration":
      return "decoration";
    default:
      return "robes";
  }
}

function mapScreenIdToRouteId(screen: ScreenId): RouteId {
  switch (screen) {
    case "dashboard":
      return "accueil";
    case "checklist":
      return "taches";
    case "trousseau":
      return "trousseau";
    case "budget":
      return "budget";
    case "planning":
      return "planning";
    case "notes":
      return "notes";
    case "inspiration":
      return "inspiration";
    case "collaborators":
      return "collaboration";
    case "profile":
      return "profil";
    case "language":
      return "langue";
    case "notifications":
      return "notifications";
    case "welcome":
      return "bienvenue";
    case "splash":
      return "splash";
    default:
      return "accueil";
  }
}

function useFarhatiLegacyBridge() {
  const store = useFarhatiStore();
  const { user } = useCollaboration();
  const { data, stats } = store;

  const legacyState: FarhatiState = useMemo(
    () => ({
      language: data.profil.language || "fr",
      profile: {
        name: data.profil.brideName || user?.name || "Mariée",
        city: data.profil.city || "Alger",
        weddingDate: data.profil.weddingDate || "2026-07-18",
        totalBudgetDA: data.budget.totalBudgetDA,
        notificationsEnabled: data.profil.notificationsEnabled ?? true,
      },
      tasks: data.taches.map((task) => ({
        id: task.id,
        title: task.title,
        dueDate: task.dueDate,
        category: mapStoreTaskCategoryToLegacy(task.category),
        completed: task.completed,
      })),
      trousseau: data.trousseau.map((item) => ({
        id: item.id,
        name: item.name,
        category: mapStoreTrousseauCategoryToLegacy(item.category),
        quantity: item.quantity,
        priceDA: item.priceDA,
        purchased: item.purchased,
        artwork: "wedding_dress",
        photoKey: mapCategoryIdToPhotoKey(item.categoryId),
      })),
      expenses: data.budget.expenses.map((exp) => ({
        id: exp.id,
        title: exp.title,
        category: mapStoreBudgetCategoryToLegacy(exp.category),
        amountDA: exp.amountDA,
        date: exp.date,
        paid: exp.paid,
      })),
      events: data.evenements.map((ev) => ({
        id: ev.id,
        title: ev.title,
        date: ev.date,
        time: ev.time,
        location: ev.location,
        artwork: "venue",
        photoKey: "decoration",
      })),
      notes: data.notes.map((n) => ({
        id: n.id,
        title: n.title,
        content: n.content,
        updatedAt: n.updatedAt,
        categoryLabel: n.category || "Général",
      })),
      inspirations: data.inspirations,
      collaborators: [],
      notifications: data.notifications,
    }),
    [data, user?.name]
  );

  return {
    store,
    legacyState,
    spentDA: stats.totalSpentDA,
    remainingDA: stats.remainingBudgetDA,
    progressPercent: stats.overallPreparationPercent,
  };
}

export function AccueilRouteScreen({ navigate }: RouteScreenProps) {
  const { store, legacyState, spentDA, remainingDA, progressPercent } =
    useFarhatiLegacyBridge();

  return (
    <DashboardScreen
      state={legacyState}
      spentDA={spentDA}
      remainingDA={remainingDA}
      progressPercent={progressPercent}
      onNavigate={(screen) => navigate(mapScreenIdToRouteId(screen))}
      onAddChecklistTask={(title) =>
        store.addTask({
          title,
          dueDate:
            legacyState.profile.weddingDate ||
            new Date().toISOString().slice(0, 10),
          category: "trousseau",
          completed: false,
        })
      }
      onAddSuggestedTrousseau={(item) =>
        store.addTrousseauItem({
          name: item.name,
          category: mapLegacyTrousseauCategoryToStore(item.category),
          quantity: item.quantity,
          priceDA: item.priceDA,
          purchased: item.purchased,
        })
      }
    />
  );
}

export function FarhatiAIRouteScreen(_props: RouteScreenProps) {
  const { store, legacyState, spentDA, remainingDA } =
    useFarhatiLegacyBridge();

  return (
    <div className="pb-4">
      <FarhatiAIPanel
        state={legacyState}
        spentDA={spentDA}
        remainingDA={remainingDA}
        onAddRecommendationToChecklist={(title) =>
          store.addTask({
            title,
            dueDate:
              legacyState.profile.weddingDate ||
              new Date().toISOString().slice(0, 10),
            category: "trousseau",
            completed: false,
          })
        }
      />
    </div>
  );
}

export function TachesRouteScreen(_props: RouteScreenProps) {
  const { store, legacyState } = useFarhatiLegacyBridge();

  return (
    <ChecklistScreen
      lang={legacyState.language}
      tasks={legacyState.tasks}
      onToggleTask={(id) => store.toggleTaskCompleted(id)}
      onSaveTask={(task) => {
        if (task.id) {
          store.updateTask(task.id, {
            title: task.title,
            dueDate: task.dueDate,
            category: mapLegacyTaskCategoryToStore(task.category),
            completed: task.completed,
          });
        } else {
          store.addTask({
            title: task.title,
            dueDate: task.dueDate,
            category: mapLegacyTaskCategoryToStore(task.category),
            completed: task.completed,
          });
        }
      }}
      onDeleteTask={(id) => store.deleteTask(id)}
    />
  );
}

export function BudgetRouteScreen(_props: RouteScreenProps) {
  const { store, legacyState } = useFarhatiLegacyBridge();

  return (
    <BudgetScreen
      lang={legacyState.language}
      totalBudgetDA={legacyState.profile.totalBudgetDA}
      expenses={legacyState.expenses}
      trousseau={legacyState.trousseau}
      onUpdateTotalBudget={(amountDA) => store.setTotalBudgetDA(amountDA)}
      onSaveExpense={(exp) => {
        if (exp.id) {
          store.updateBudgetExpense(exp.id, {
            title: exp.title,
            category: mapLegacyBudgetCategoryToStore(exp.category),
            amountDA: exp.amountDA,
            date: exp.date,
            paid: exp.paid,
          });
        } else {
          store.addBudgetExpense({
            title: exp.title,
            category: mapLegacyBudgetCategoryToStore(exp.category),
            amountDA: exp.amountDA,
            date: exp.date,
            paid: exp.paid,
          });
        }
      }}
      onDeleteExpense={(id) => store.deleteBudgetExpense(id)}
    />
  );
}

export function PlanningRouteScreen(_props: RouteScreenProps) {
  const { store, legacyState } = useFarhatiLegacyBridge();

  return (
    <PlanningScreen
      lang={legacyState.language}
      events={legacyState.events}
      onSaveEvent={(ev) => {
        if (ev.id) {
          store.updateEvent(ev.id, {
            title: ev.title,
            date: ev.date,
            time: ev.time,
            location: ev.location,
          });
        } else {
          store.addEvent({
            title: ev.title,
            date: ev.date,
            time: ev.time,
            location: ev.location,
          });
        }
      }}
      onDeleteEvent={(id) => store.deleteEvent(id)}
    />
  );
}

export function NotesRouteScreen(_props: RouteScreenProps) {
  const { store, legacyState } = useFarhatiLegacyBridge();

  return (
    <NotesScreen
      lang={legacyState.language}
      notes={legacyState.notes}
      onSaveNote={(note) => {
        if (note.id) {
          store.updateNote(note.id, {
            title: note.title,
            content: note.content,
            category: note.categoryLabel,
          });
        } else {
          store.addNote({
            title: note.title,
            content: note.content,
            category: note.categoryLabel,
          });
        }
      }}
      onDeleteNote={(id) => store.deleteNote(id)}
    />
  );
}

export function InspirationRouteScreen(_props: RouteScreenProps) {
  const { store, legacyState } = useFarhatiLegacyBridge();
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  return (
    <div className="space-y-3">
      {savedNotice && (
        <div className="rounded-2xl bg-[#EEF3EC] border border-[#C6D5C2] px-4 py-2.5 text-xs font-semibold text-[#334A34]">
          {savedNotice}
        </div>
      )}
      <InspirationScreen
        lang={legacyState.language}
        items={legacyState.inspirations}
        onToggleSaved={(id) => store.toggleInspirationSaved(id)}
        onSaveToNotes={(item) => {
          store.addNote({
            title: item.title,
            content: `${item.paletteNote}`,
            category: "Inspiration",
          });
          setSavedNotice(`Enregistré dans vos Notes : ${item.title}`);
          window.setTimeout(() => setSavedNotice(null), 2500);
        }}
        onAddInspiration={(item) => store.addInspiration(item)}
      />
    </div>
  );
}

export function NotificationsRouteScreen(_props: RouteScreenProps) {
  const { store, legacyState } = useFarhatiLegacyBridge();

  return (
    <NotificationsScreen
      lang={legacyState.language}
      notifications={legacyState.notifications}
      onToggleRead={(id) => store.toggleNotificationRead(id)}
      onMarkAllRead={() => store.markAllNotificationsRead()}
      onAddReminder={(n) => store.addNotification(n)}
      onDeleteNotification={(id) => store.deleteNotification(id)}
    />
  );
}

export function ProfilRouteScreen({ navigate }: RouteScreenProps) {
  const { store, legacyState } = useFarhatiLegacyBridge();
  const [confirmation, setConfirmation] = useState<string | null>(null);

  return (
    <div className="space-y-3">
      {confirmation && (
        <div className="rounded-2xl bg-[#EEF3EC] border border-[#C6D5C2] px-4 py-2.5 text-xs font-semibold text-[#334A34]">
          {confirmation}
        </div>
      )}
      <ProfileScreen
        state={legacyState}
        onUpdateProfile={(profile) => {
          store.updateProfile({
            brideName: profile.name,
            city: profile.city,
            weddingDate: profile.weddingDate,
            notificationsEnabled: profile.notificationsEnabled,
          });
          store.setTotalBudgetDA(profile.totalBudgetDA);
        }}
        onNavigate={(screen) => navigate(mapScreenIdToRouteId(screen))}
        onResetDemo={() => store.resetStore()}
        onShowConfirmation={(msg) => {
          setConfirmation(msg);
          window.setTimeout(() => setConfirmation(null), 2500);
        }}
      />
    </div>
  );
}

export function LanguageRouteScreen({ goBack }: RouteScreenProps) {
  const { store, legacyState } = useFarhatiLegacyBridge();

  return (
    <LanguageScreen
      lang={legacyState.language}
      onSelectLanguage={(l) => store.updateProfile({ language: l })}
      onConfirm={goBack}
    />
  );
}
