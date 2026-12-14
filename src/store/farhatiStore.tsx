import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { Language } from "../types";
import type {
  FarhatiRegisteredBusiness,
  MarketplaceFavoriteRecord,
  MarketplacePlaceItem,
} from "../types/marketplace";

export const FARHATI_STORE_KEY = "farhati_app_store_v1";

export type StoreTrousseauCategory =
  | "tenues"
  | "chaussures_sacs"
  | "bijoux"
  | "beaute"
  | "linge_literie"
  | "maison_decor";

export interface StoreTrousseauItem {
  id: string;
  name: string;
  category: StoreTrousseauCategory;
  quantity: number;
  priceDA: number;
  purchased: boolean;
  notes?: string;
  createdAt: string;
}

export type StoreBudgetCategory =
  | "trousseau"
  | "salle"
  | "traiteur"
  | "decoration"
  | "beaute"
  | "autre";

export interface StoreBudgetExpense {
  id: string;
  title: string;
  category: StoreBudgetCategory;
  amountDA: number;
  date: string;
  paid: boolean;
  vendor?: string;
  note?: string;
  receiptPhoto?: string;
}

export interface StoreEstimatedCost {
  id: string;
  title: string;
  category: StoreBudgetCategory;
  estimatedAmountDA: number;
  vendor?: string;
  note?: string;
  purchased: boolean;
  linkedExpenseId?: string;
  createdAt: string;
}

export interface StoreBudgetState {
  totalBudgetDA: number;
  expenses: StoreBudgetExpense[];
  estimatedCosts?: StoreEstimatedCost[];
  categoryCaps?: Partial<Record<StoreBudgetCategory, number>>;
}

export type StoreTaskCategory =
  | "trousseau"
  | "salle"
  | "traiteur"
  | "decoration"
  | "beaute"
  | "administratif";

export type StoreTaskPriority = "urgente" | "normale" | "basse";

export interface StoreTaskItem {
  id: string;
  title: string;
  dueDate: string;
  category: StoreTaskCategory;
  completed: boolean;
  createdAt: string;
  priority?: StoreTaskPriority;
  reminderEnabled?: boolean;
  notes?: string;
}

export interface StoreEventItem {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  notes?: string;
  category?: StoreTaskCategory;
  reminderEnabled?: boolean;
}

export type AIChatMode = "general" | "morphology" | "skincare";

export interface StoreAIChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  photo?: string;
  mode?: AIChatMode;
  createdAt: string;
}

export interface StoreAISkinProfile {
  skinType: string;
  needs: string[];
}

export interface AIDraftRequest {
  text: string;
  mode?: AIChatMode;
  autoSend?: boolean;
}

export interface StoreNoteItem {
  id: string;
  title: string;
  content: string;
  category: string;
  photo?: string;
  updatedAt: string;
}

export interface StoreProfile {
  brideName: string;
  city: string;
  weddingDate: string;
  language: Language;
  avatar?: string;
}

export interface StoreAccount {
  id: string;
  name: string;
  emailOrPhone: string;
  email?: string;
  phone?: string;
  password: string;
  city?: string;
  weddingDate?: string;
  avatar?: string;
  createdAt: string;
}

export interface StoreSession {
  accountId: string;
  emailOrPhone: string;
  name: string;
  rememberMe: boolean;
  loggedInAt: string;
}

export interface StoreNotificationSettings {
  enabled: boolean;
  remindDayBefore: boolean;
  remindSameDay: boolean;
  reminderTime: string;
}

export interface StoreNotificationsState {
  readIds: string[];
  lastGentleReminderDate?: string;
  settings: StoreNotificationSettings;
}

export interface FarhatiStoreData {
  trousseau: StoreTrousseauItem[];
  budget: StoreBudgetState;
  taches: StoreTaskItem[];
  evenements: StoreEventItem[];
  notes: StoreNoteItem[];
  favoriteInspirationIds: string[];
  profil: StoreProfile;
  notifications: StoreNotificationsState;
  accounts: StoreAccount[];
  session: StoreSession | null;
  aiMessages?: StoreAIChatMessage[];
  aiSkinProfile?: StoreAISkinProfile;
  marketplaceFavorites?: MarketplaceFavoriteRecord[];
  marketplaceBusinesses?: FarhatiRegisteredBusiness[];
}

export interface FarhatiComputedStats {
  trousseauTotalItems: number;
  trousseauPurchasedCount: number;
  trousseauPercent: number;
  trousseauSpentDA: number;
  expensesSpentDA: number;
  totalSpentDA: number;
  totalBudgetDA: number;
  remainingBudgetDA: number;
  budgetUsedPercent: number;
  tasksTotalCount: number;
  tasksCompletedCount: number;
  tasksPercent: number;
  eventsCount: number;
  notesCount: number;
  favoriteInspirationsCount: number;
  overallPreparationPercent: number;
}

export interface FarhatiStoreContextValue {
  data: FarhatiStoreData;
  stats: FarhatiComputedStats;
  // Trousseau
  addTrousseauItem: (
    item: Omit<StoreTrousseauItem, "id" | "createdAt">
  ) => void;
  updateTrousseauItem: (
    id: string,
    patch: Partial<Omit<StoreTrousseauItem, "id">>
  ) => void;
  toggleTrousseauPurchased: (id: string) => void;
  deleteTrousseauItem: (id: string) => void;
  // Budget
  setTotalBudgetDA: (amountDA: number) => void;
  addBudgetExpense: (expense: Omit<StoreBudgetExpense, "id">) => void;
  updateBudgetExpense: (
    id: string,
    patch: Partial<Omit<StoreBudgetExpense, "id">>
  ) => void;
  toggleBudgetExpensePaid: (id: string) => void;
  deleteBudgetExpense: (id: string) => void;
  addEstimatedCost: (
    item: Omit<StoreEstimatedCost, "id" | "createdAt">
  ) => void;
  updateEstimatedCost: (
    id: string,
    patch: Partial<Omit<StoreEstimatedCost, "id">>
  ) => void;
  deleteEstimatedCost: (id: string) => void;
  markEstimatedCostPurchased: (id: string) => void;
  setCategoryCap: (category: StoreBudgetCategory, amountDA: number) => void;
  // FARHATI AI
  addAIMessage: (
    msg: Omit<StoreAIChatMessage, "id" | "createdAt">
  ) => StoreAIChatMessage;
  clearAIMessages: () => void;
  setAISkinProfile: (profile: StoreAISkinProfile) => void;
  aiDraftRequest: AIDraftRequest | null;
  setAIDraftRequest: (req: AIDraftRequest | null) => void;
  // Marketplace
  userMarketplaceFavorites: MarketplaceFavoriteRecord[];
  isMarketplaceFavorite: (placeId: string) => boolean;
  toggleMarketplaceFavorite: (place: MarketplacePlaceItem) => void;
  upsertMarketplaceBusiness: (biz: FarhatiRegisteredBusiness) => void;
  deleteMarketplaceBusiness: (id: string) => void;
  setMarketplaceBusinesses: (list: FarhatiRegisteredBusiness[]) => void;
  // Tâches
  addTask: (task: Omit<StoreTaskItem, "id" | "createdAt">) => void;
  updateTask: (id: string, patch: Partial<Omit<StoreTaskItem, "id">>) => void;
  toggleTaskCompleted: (id: string) => void;
  deleteTask: (id: string) => void;
  // Événements
  addEvent: (event: Omit<StoreEventItem, "id">) => void;
  updateEvent: (id: string, patch: Partial<Omit<StoreEventItem, "id">>) => void;
  deleteEvent: (id: string) => void;
  // Notes
  activeNoteId: string | null;
  setActiveNoteId: (id: string | null) => void;
  addNote: (note: Omit<StoreNoteItem, "id" | "updatedAt">) => StoreNoteItem;
  updateNote: (id: string, patch: Partial<Omit<StoreNoteItem, "id">>) => void;
  deleteNote: (id: string) => void;
  // Profil
  updateProfile: (patch: Partial<StoreProfile>) => void;
  // Notifications
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: (ids: string[]) => void;
  markGentleReminderShown: (dateKey: string) => void;
  updateNotificationSettings: (
    patch: Partial<StoreNotificationSettings>
  ) => void;
  // Authentification & Session
  registerAccount: (
    input: Omit<StoreAccount, "id" | "createdAt">
  ) => { ok: true; account: StoreAccount } | { ok: false; error: string };
  loginWithCredentials: (
    emailOrPhone: string,
    password: string,
    rememberMe: boolean
  ) => { ok: true; session: StoreSession } | { ok: false; error: string };
  updateAccountInfo: (input: {
    name: string;
    email: string;
    phone: string;
    weddingDate: string;
    currentPassword?: string;
    newPassword?: string;
  }) => { ok: true } | { ok: false; error: string; field?: string };
  logout: () => void;
  // Reset
  resetStore: () => void;
}

export const EMPTY_FARHATI_STORE: FarhatiStoreData = {
  trousseau: [],
  budget: {
    totalBudgetDA: 0,
    expenses: [],
    estimatedCosts: [],
    categoryCaps: {},
  },
  taches: [],
  evenements: [],
  notes: [],
  favoriteInspirationIds: [],
  profil: {
    brideName: "",
    city: "",
    weddingDate: "",
    language: "fr",
    avatar: "",
  },
  notifications: {
    readIds: [],
    lastGentleReminderDate: "",
    settings: {
      enabled: true,
      remindDayBefore: true,
      remindSameDay: true,
      reminderTime: "09:00",
    },
  },
  accounts: [],
  session: null,
  aiMessages: [],
  aiSkinProfile: { skinType: "Mixte", needs: [] },
  marketplaceFavorites: [],
  marketplaceBusinesses: [],
};

export function formatDA(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `${new Intl.NumberFormat("fr-DZ").format(safe)} DA`;
}

function loadStoreFromStorage(): FarhatiStoreData {
  try {
    const raw = localStorage.getItem(FARHATI_STORE_KEY);
    if (!raw) return EMPTY_FARHATI_STORE;
    const parsed = JSON.parse(raw) as Partial<FarhatiStoreData>;
    return {
      trousseau: Array.isArray(parsed.trousseau) ? parsed.trousseau : [],
      budget: {
        totalBudgetDA:
          typeof parsed.budget?.totalBudgetDA === "number" &&
          Number.isFinite(parsed.budget.totalBudgetDA)
            ? Math.max(0, parsed.budget.totalBudgetDA)
            : 0,
        expenses: Array.isArray(parsed.budget?.expenses)
          ? parsed.budget.expenses
          : [],
        estimatedCosts: Array.isArray(parsed.budget?.estimatedCosts)
          ? parsed.budget.estimatedCosts
          : [],
        categoryCaps:
          parsed.budget?.categoryCaps &&
          typeof parsed.budget.categoryCaps === "object"
            ? parsed.budget.categoryCaps
            : {},
      },
      taches: Array.isArray(parsed.taches) ? parsed.taches : [],
      evenements: Array.isArray(parsed.evenements) ? parsed.evenements : [],
      notes: Array.isArray(parsed.notes) ? parsed.notes : [],
      favoriteInspirationIds: Array.isArray(parsed.favoriteInspirationIds)
        ? parsed.favoriteInspirationIds.filter(
            (id): id is string => typeof id === "string"
          )
        : [],
      profil: {
        ...EMPTY_FARHATI_STORE.profil,
        ...(parsed.profil || {}),
      },
      notifications: {
        readIds: Array.isArray(parsed.notifications?.readIds)
          ? parsed.notifications.readIds.filter(
              (id): id is string => typeof id === "string"
            )
          : [],
        lastGentleReminderDate:
          typeof parsed.notifications?.lastGentleReminderDate === "string"
            ? parsed.notifications.lastGentleReminderDate
            : "",
        settings: {
          ...EMPTY_FARHATI_STORE.notifications.settings,
          ...(parsed.notifications?.settings || {}),
        },
      },
      accounts: Array.isArray(parsed.accounts) ? parsed.accounts : [],
      session:
        parsed.session && parsed.session.rememberMe ? parsed.session : null,
      aiMessages: Array.isArray(parsed.aiMessages) ? parsed.aiMessages : [],
      aiSkinProfile:
        parsed.aiSkinProfile && typeof parsed.aiSkinProfile === "object"
          ? parsed.aiSkinProfile
          : { skinType: "Mixte", needs: [] },
      marketplaceFavorites: Array.isArray(parsed.marketplaceFavorites)
        ? parsed.marketplaceFavorites
        : [],
      marketplaceBusinesses: Array.isArray(parsed.marketplaceBusinesses)
        ? parsed.marketplaceBusinesses
        : [],
    };
  } catch {
    return EMPTY_FARHATI_STORE;
  }
}

const FarhatiStoreContext = createContext<FarhatiStoreContextValue | null>(null);

export function FarhatiStoreProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [data, setData] = useState<FarhatiStoreData>(loadStoreFromStorage);
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [aiDraftRequest, setAIDraftRequest] = useState<AIDraftRequest | null>(
    null
  );

  useEffect(() => {
    try {
      const dataToPersist: FarhatiStoreData = {
        ...data,
        session: data.session?.rememberMe ? data.session : null,
      };
      localStorage.setItem(FARHATI_STORE_KEY, JSON.stringify(dataToPersist));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [data]);

  useEffect(() => {
    const lang = data.profil.language || "fr";
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = lang;
  }, [data.profil.language]);

  const stats = useMemo<FarhatiComputedStats>(() => {
    const trousseauTotalItems = data.trousseau.length;
    const trousseauPurchasedCount = data.trousseau.filter(
      (item) => item.purchased
    ).length;
    const trousseauPercent =
      trousseauTotalItems > 0
        ? Math.round((trousseauPurchasedCount / trousseauTotalItems) * 100)
        : 0;

    const trousseauSpentDA = data.trousseau
      .filter((item) => item.purchased)
      .reduce(
        (sum, item) =>
          sum + Math.max(0, item.priceDA) * Math.max(1, item.quantity),
        0
      );

    const expensesSpentDA = data.budget.expenses
      .filter((exp) => exp.paid)
      .reduce((sum, exp) => sum + Math.max(0, exp.amountDA), 0);

    const totalSpentDA = trousseauSpentDA + expensesSpentDA;
    const totalBudgetDA = Math.max(0, data.budget.totalBudgetDA);
    const remainingBudgetDA = totalBudgetDA - totalSpentDA;
    const budgetUsedPercent =
      totalBudgetDA > 0
        ? Math.min(100, Math.round((totalSpentDA / totalBudgetDA) * 100))
        : 0;

    const tasksTotalCount = data.taches.length;
    const tasksCompletedCount = data.taches.filter(
      (task) => task.completed
    ).length;
    const tasksPercent =
      tasksTotalCount > 0
        ? Math.round((tasksCompletedCount / tasksTotalCount) * 100)
        : 0;

    const activePillars: number[] = [];
    if (trousseauTotalItems > 0) activePillars.push(trousseauPercent);
    if (tasksTotalCount > 0) activePillars.push(tasksPercent);
    if (totalBudgetDA > 0) {
      activePillars.push(totalSpentDA > 0 ? Math.min(100, budgetUsedPercent) : 0);
    } else if (data.budget.expenses.length > 0) {
      const paidCount = data.budget.expenses.filter((exp) => exp.paid).length;
      activePillars.push(
        Math.round((paidCount / data.budget.expenses.length) * 100)
      );
    }

    const overallPreparationPercent =
      activePillars.length > 0
        ? Math.round(
            activePillars.reduce((acc, v) => acc + v, 0) / activePillars.length
          )
        : 0;

    return {
      trousseauTotalItems,
      trousseauPurchasedCount,
      trousseauPercent,
      trousseauSpentDA,
      expensesSpentDA,
      totalSpentDA,
      totalBudgetDA,
      remainingBudgetDA,
      budgetUsedPercent,
      tasksTotalCount,
      tasksCompletedCount,
      tasksPercent,
      eventsCount: data.evenements.length,
      notesCount: data.notes.length,
      favoriteInspirationsCount: data.favoriteInspirationIds.length,
      overallPreparationPercent,
    };
  }, [data]);

  const value = useMemo<FarhatiStoreContextValue>(
    () => ({
      data,
      stats,
      addTrousseauItem: (item) =>
        setData((prev) => ({
          ...prev,
          trousseau: [
            {
              ...item,
              id: `tr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              createdAt: new Date().toISOString().slice(0, 10),
            },
            ...prev.trousseau,
          ],
        })),
      updateTrousseauItem: (id, patch) =>
        setData((prev) => ({
          ...prev,
          trousseau: prev.trousseau.map((item) =>
            item.id === id ? { ...item, ...patch } : item
          ),
        })),
      toggleTrousseauPurchased: (id) =>
        setData((prev) => ({
          ...prev,
          trousseau: prev.trousseau.map((item) =>
            item.id === id ? { ...item, purchased: !item.purchased } : item
          ),
        })),
      deleteTrousseauItem: (id) =>
        setData((prev) => ({
          ...prev,
          trousseau: prev.trousseau.filter((item) => item.id !== id),
        })),
      setTotalBudgetDA: (amountDA) =>
        setData((prev) => ({
          ...prev,
          budget: {
            ...prev.budget,
            totalBudgetDA: Math.max(0, amountDA),
          },
        })),
      addBudgetExpense: (expense) =>
        setData((prev) => ({
          ...prev,
          budget: {
            ...prev.budget,
            expenses: [
              {
                ...expense,
                id: `exp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              },
              ...prev.budget.expenses,
            ],
          },
        })),
      updateBudgetExpense: (id, patch) =>
        setData((prev) => ({
          ...prev,
          budget: {
            ...prev.budget,
            expenses: prev.budget.expenses.map((exp) =>
              exp.id === id ? { ...exp, ...patch } : exp
            ),
          },
        })),
      toggleBudgetExpensePaid: (id) =>
        setData((prev) => ({
          ...prev,
          budget: {
            ...prev.budget,
            expenses: prev.budget.expenses.map((exp) =>
              exp.id === id ? { ...exp, paid: !exp.paid } : exp
            ),
          },
        })),
      deleteBudgetExpense: (id) =>
        setData((prev) => ({
          ...prev,
          budget: {
            ...prev.budget,
            expenses: prev.budget.expenses.filter((exp) => exp.id !== id),
          },
        })),
      addEstimatedCost: (item) =>
        setData((prev) => ({
          ...prev,
          budget: {
            ...prev.budget,
            estimatedCosts: [
              {
                ...item,
                id: `est-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                createdAt: new Date().toISOString().slice(0, 10),
              },
              ...(prev.budget.estimatedCosts || []),
            ],
          },
        })),
      updateEstimatedCost: (id, patch) =>
        setData((prev) => ({
          ...prev,
          budget: {
            ...prev.budget,
            estimatedCosts: (prev.budget.estimatedCosts || []).map((item) =>
              item.id === id ? { ...item, ...patch } : item
            ),
          },
        })),
      deleteEstimatedCost: (id) =>
        setData((prev) => ({
          ...prev,
          budget: {
            ...prev.budget,
            estimatedCosts: (prev.budget.estimatedCosts || []).filter(
              (item) => item.id !== id
            ),
          },
        })),
      markEstimatedCostPurchased: (id) =>
        setData((prev) => {
          const list = prev.budget.estimatedCosts || [];
          const target = list.find((item) => item.id === id);
          if (!target) return prev;
          if (target.purchased) {
            return {
              ...prev,
              budget: {
                ...prev.budget,
                estimatedCosts: list.map((item) =>
                  item.id === id ? { ...item, purchased: false } : item
                ),
                expenses: target.linkedExpenseId
                  ? prev.budget.expenses.filter(
                      (exp) => exp.id !== target.linkedExpenseId
                    )
                  : prev.budget.expenses,
              },
            };
          }
          const newExpId = `exp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
          const newExpense: StoreBudgetExpense = {
            id: newExpId,
            title: target.title,
            category: target.category,
            amountDA: Math.max(0, target.estimatedAmountDA),
            date: new Date().toISOString().slice(0, 10),
            paid: true,
            vendor: target.vendor,
            note: target.note,
          };
          return {
            ...prev,
            budget: {
              ...prev.budget,
              estimatedCosts: list.map((item) =>
                item.id === id
                  ? { ...item, purchased: true, linkedExpenseId: newExpId }
                  : item
              ),
              expenses: [newExpense, ...prev.budget.expenses],
            },
          };
        }),
      setCategoryCap: (category, amountDA) =>
        setData((prev) => ({
          ...prev,
          budget: {
            ...prev.budget,
            categoryCaps: {
              ...(prev.budget.categoryCaps || {}),
              [category]: Math.max(0, amountDA),
            },
          },
        })),
      addAIMessage: (msg) => {
        const created: StoreAIChatMessage = {
          ...msg,
          id: `ai-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          createdAt: new Date().toISOString(),
        };
        setData((prev) => ({
          ...prev,
          aiMessages: [...(prev.aiMessages || []), created],
        }));
        return created;
      },
      clearAIMessages: () =>
        setData((prev) => ({
          ...prev,
          aiMessages: [],
        })),
      setAISkinProfile: (profile) =>
        setData((prev) => ({
          ...prev,
          aiSkinProfile: profile,
        })),
      aiDraftRequest,
      setAIDraftRequest,
      userMarketplaceFavorites: (data.marketplaceFavorites || []).filter(
        (fav) => fav.accountId === (data.session?.accountId || "guest")
      ),
      isMarketplaceFavorite: (placeId) => {
        const accountId = data.session?.accountId || "guest";
        return (data.marketplaceFavorites || []).some(
          (fav) => fav.accountId === accountId && fav.place.id === placeId
        );
      },
      toggleMarketplaceFavorite: (place) =>
        setData((prev) => {
          const accountId = prev.session?.accountId || "guest";
          const current = prev.marketplaceFavorites || [];
          const exists = current.some(
            (fav) => fav.accountId === accountId && fav.place.id === place.id
          );
          if (exists) {
            return {
              ...prev,
              marketplaceFavorites: current.filter(
                (fav) =>
                  !(fav.accountId === accountId && fav.place.id === place.id)
              ),
            };
          }
          return {
            ...prev,
            marketplaceFavorites: [
              {
                accountId,
                savedAt: new Date().toISOString(),
                place,
              },
              ...current,
            ],
          };
        }),
      upsertMarketplaceBusiness: (biz) =>
        setData((prev) => {
          const current = prev.marketplaceBusinesses || [];
          const exists = current.some((b) => b.id === biz.id);
          return {
            ...prev,
            marketplaceBusinesses: exists
              ? current.map((b) => (b.id === biz.id ? biz : b))
              : [biz, ...current],
          };
        }),
      deleteMarketplaceBusiness: (id) =>
        setData((prev) => ({
          ...prev,
          marketplaceBusinesses: (prev.marketplaceBusinesses || []).filter(
            (b) => b.id !== id
          ),
        })),
      setMarketplaceBusinesses: (list) =>
        setData((prev) => ({
          ...prev,
          marketplaceBusinesses: list,
        })),
      addTask: (task) =>
        setData((prev) => ({
          ...prev,
          taches: [
            {
              ...task,
              id: `tsk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              createdAt: new Date().toISOString().slice(0, 10),
            },
            ...prev.taches,
          ],
        })),
      updateTask: (id, patch) =>
        setData((prev) => ({
          ...prev,
          taches: prev.taches.map((task) =>
            task.id === id ? { ...task, ...patch } : task
          ),
        })),
      toggleTaskCompleted: (id) =>
        setData((prev) => ({
          ...prev,
          taches: prev.taches.map((task) =>
            task.id === id ? { ...task, completed: !task.completed } : task
          ),
        })),
      deleteTask: (id) =>
        setData((prev) => ({
          ...prev,
          taches: prev.taches.filter((task) => task.id !== id),
          notifications: {
            ...prev.notifications,
            readIds: prev.notifications.readIds.filter(
              (readId) =>
                !readId.startsWith(`task-overdue-${id}-`) &&
                !readId.startsWith(`task-today-${id}-`) &&
                !readId.startsWith(`task-tomorrow-${id}-`)
            ),
          },
        })),
      addEvent: (event) =>
        setData((prev) => ({
          ...prev,
          evenements: [
            ...prev.evenements,
            {
              ...event,
              id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            },
          ],
        })),
      updateEvent: (id, patch) =>
        setData((prev) => ({
          ...prev,
          evenements: prev.evenements.map((evt) =>
            evt.id === id ? { ...evt, ...patch } : evt
          ),
        })),
      deleteEvent: (id) =>
        setData((prev) => ({
          ...prev,
          evenements: prev.evenements.filter((evt) => evt.id !== id),
        })),
      activeNoteId,
      setActiveNoteId,
      addNote: (note) => {
        const created: StoreNoteItem = {
          ...note,
          id: `not-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          updatedAt: new Date().toISOString(),
        };
        setData((prev) => ({
          ...prev,
          notes: [created, ...prev.notes],
        }));
        return created;
      },
      updateNote: (id, patch) =>
        setData((prev) => ({
          ...prev,
          notes: prev.notes.map((n) =>
            n.id === id
              ? { ...n, ...patch, updatedAt: new Date().toISOString() }
              : n
          ),
        })),
      deleteNote: (id) =>
        setData((prev) => ({
          ...prev,
          notes: prev.notes.filter((n) => n.id !== id),
        })),
      updateProfile: (patch) =>
        setData((prev) => ({
          ...prev,
          profil: { ...prev.profil, ...patch },
          accounts:
            patch.avatar !== undefined && prev.session
              ? prev.accounts.map((acc) =>
                  acc.id === prev.session?.accountId
                    ? { ...acc, avatar: patch.avatar }
                    : acc
                )
              : prev.accounts,
        })),
      markNotificationRead: (id) =>
        setData((prev) => {
          if (prev.notifications.readIds.includes(id)) return prev;
          return {
            ...prev,
            notifications: {
              ...prev.notifications,
              readIds: [...prev.notifications.readIds, id],
            },
          };
        }),
      markAllNotificationsRead: (ids) =>
        setData((prev) => {
          if (ids.length === 0) return prev;
          const nextSet = new Set([...prev.notifications.readIds, ...ids]);
          if (nextSet.size === prev.notifications.readIds.length) return prev;
          return {
            ...prev,
            notifications: {
              ...prev.notifications,
              readIds: Array.from(nextSet),
            },
          };
        }),
      markGentleReminderShown: (dateKey) =>
        setData((prev) => {
          if (prev.notifications.lastGentleReminderDate === dateKey) {
            return prev;
          }
          return {
            ...prev,
            notifications: {
              ...prev.notifications,
              lastGentleReminderDate: dateKey,
            },
          };
        }),
      updateNotificationSettings: (patch) =>
        setData((prev) => ({
          ...prev,
          notifications: {
            ...prev.notifications,
            settings: {
              ...prev.notifications.settings,
              ...patch,
            },
          },
        })),
      registerAccount: (input) => {
        const cleanEmail = (input.email || input.emailOrPhone).trim().toLowerCase();
        const cleanPhone = (input.phone || "").trim();
        if (!cleanEmail || !input.password || !input.name.trim()) {
          return { ok: false, error: "Veuillez remplir tous les champs" };
        }
        const duplicate = data.accounts.some(
          (acc) =>
            (acc.email || acc.emailOrPhone).trim().toLowerCase() === cleanEmail
        );
        if (duplicate) {
          return { ok: false, error: "Cet email est déjà utilisé" };
        }
        const account: StoreAccount = {
          ...input,
          id: `acc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: input.name.trim(),
          emailOrPhone: cleanEmail,
          email: cleanEmail,
          phone: cleanPhone || undefined,
          weddingDate: input.weddingDate?.trim() || undefined,
          createdAt: new Date().toISOString().slice(0, 10),
        };
        const session: StoreSession = {
          accountId: account.id,
          emailOrPhone: account.email || account.emailOrPhone,
          name: account.name,
          rememberMe: true,
          loggedInAt: new Date().toISOString(),
        };
        setData((prev) => ({
          ...prev,
          accounts: [account, ...prev.accounts],
          session,
          profil: {
            ...prev.profil,
            brideName: account.name,
            city: prev.profil.city || account.city || "",
            weddingDate: account.weddingDate || prev.profil.weddingDate || "",
            avatar: account.avatar || "",
          },
        }));
        return { ok: true, account };
      },
      loginWithCredentials: (emailOrPhone, password, rememberMe) => {
        const cleanId = emailOrPhone.trim().toLowerCase();
        const normalizedPhone = cleanId.replace(/\s+/g, "");
        if (!cleanId || !password.trim()) {
          return { ok: false, error: "Veuillez remplir tous les champs" };
        }
        const matched = data.accounts.find((acc) => {
          const emailMatch =
            (acc.email || acc.emailOrPhone).trim().toLowerCase() === cleanId;
          const phoneMatch =
            !!acc.phone &&
            acc.phone.trim().toLowerCase().replace(/\s+/g, "") === normalizedPhone;
          return (emailMatch || phoneMatch) && acc.password === password;
        });
        if (!matched) {
          return { ok: false, error: "Email ou mot de passe incorrect" };
        }
        const session: StoreSession = {
          accountId: matched.id,
          emailOrPhone: matched.email || matched.emailOrPhone,
          name: matched.name,
          rememberMe,
          loggedInAt: new Date().toISOString(),
        };
        setData((prev) => ({
          ...prev,
          session,
          profil: {
            ...prev.profil,
            brideName: matched.name,
            weddingDate: matched.weddingDate || "",
            avatar: matched.avatar || "",
          },
        }));
        return { ok: true, session };
      },
      updateAccountInfo: (input) => {
        if (!data.session) {
          return { ok: false, error: "Aucune session active" };
        }
        const cleanName = input.name.trim();
        const cleanEmail = input.email.trim().toLowerCase();
        const cleanPhone = input.phone.trim();
        const cleanWeddingDate = input.weddingDate.trim();
        if (!cleanName) {
          return {
            ok: false,
            error: "Veuillez saisir votre nom complet",
            field: "fullName",
          };
        }
        if (!cleanEmail) {
          return {
            ok: false,
            error: "Veuillez saisir votre adresse email",
            field: "email",
          };
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
          return {
            ok: false,
            error: "Veuillez saisir un email valide",
            field: "email",
          };
        }
        if (!cleanPhone) {
          return {
            ok: false,
            error: "Veuillez saisir votre numéro de téléphone",
            field: "phone",
          };
        }

        const currentAccount = data.accounts.find(
          (acc) => acc.id === data.session?.accountId
        );
        if (!currentAccount) {
          return { ok: false, error: "Compte introuvable" };
        }

        const emailInUse = data.accounts.some(
          (acc) =>
            acc.id !== currentAccount.id &&
            (acc.email || acc.emailOrPhone).trim().toLowerCase() === cleanEmail
        );
        if (emailInUse) {
          return {
            ok: false,
            error: "Cet email est déjà utilisé",
            field: "email",
          };
        }

        let nextPassword = currentAccount.password;
        const wantsPasswordChange =
          !!input.currentPassword || !!input.newPassword;
        if (wantsPasswordChange) {
          if (!input.currentPassword) {
            return {
              ok: false,
              error: "Veuillez saisir votre mot de passe actuel",
              field: "currentPassword",
            };
          }
          if (input.currentPassword !== currentAccount.password) {
            return {
              ok: false,
              error: "Mot de passe actuel incorrect",
              field: "currentPassword",
            };
          }
          if (!input.newPassword || input.newPassword.length < 6) {
            return {
              ok: false,
              error: "Le mot de passe doit contenir au moins 6 caractères",
              field: "newPassword",
            };
          }
          nextPassword = input.newPassword;
        }

        setData((prev) => ({
          ...prev,
          accounts: prev.accounts.map((acc) =>
            acc.id === currentAccount.id
              ? {
                  ...acc,
                  name: cleanName,
                  email: cleanEmail,
                  emailOrPhone: cleanEmail,
                  phone: cleanPhone,
                  weddingDate: cleanWeddingDate || undefined,
                  password: nextPassword,
                }
              : acc
          ),
          session: prev.session
            ? {
                ...prev.session,
                name: cleanName,
                emailOrPhone: cleanEmail,
              }
            : null,
          profil: {
            ...prev.profil,
            brideName: cleanName,
            weddingDate: cleanWeddingDate,
          },
        }));

        return { ok: true };
      },
      logout: () =>
        setData((prev) => ({
          ...prev,
          session: null,
        })),
      resetStore: () => setData(EMPTY_FARHATI_STORE),
    }),
    [data, stats, activeNoteId, aiDraftRequest]
  );

  return (
    <FarhatiStoreContext.Provider value={value}>
      {children}
    </FarhatiStoreContext.Provider>
  );
}

export function useFarhatiStore(): FarhatiStoreContextValue {
  const ctx = useContext(FarhatiStoreContext);
  if (!ctx) {
    throw new Error(
      "useFarhatiStore doit être utilisé à l'intérieur de FarhatiStoreProvider"
    );
  }
  return ctx;
}
