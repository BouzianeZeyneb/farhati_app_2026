import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { Language } from "../types";
import type {
  FarhatiRegisteredBusiness,
  MarketplaceFavoriteRecord,
  MarketplacePlaceItem,
} from "../types/marketplace";
import {
  normalizeBagItemCategory,
  normalizeBagStatus,
} from "../utils/valisesHelpers";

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

export type GuestCategory =
  | "famille"
  | "amis"
  | "collegues"
  | "belle_famille";

export type GuestStatus = "confirme" | "en_attente" | "refuse";

export interface StoreGuestItem {
  id: string;
  lastName: string;
  firstName: string;
  phone: string;
  category: GuestCategory;
  status: GuestStatus;
  companions: number;
  tableId: string;
  photo?: string;
  createdAt: string;
  updatedAt: string;
}

export const FIXED_TABLE_CAPACITY = 8;

export interface StoreGuestTable {
  id: string;
  name: string;
  capacity: number;
  createdAt: string;
}

export type BagContainerType = "valise" | "carton";

export type BagContainerStatus = "en_preparation" | "prete" | "transportee";

export type BagItemCategory =
  | "robe"
  | "pyjama"
  | "foulard"
  | "chaussures"
  | "beaute"
  | "parfums"
  | "maquillage"
  | "bijoux"
  | "sacs_accessoires"
  | "autre";

export interface StoreBagArticle {
  id: string;
  name: string;
  quantity: number;
  category: BagItemCategory;
  checked?: boolean;
}

export interface StoreBagContainer {
  id: string;
  type: BagContainerType;
  codeNumber: string;
  name: string;
  status: BagContainerStatus;
  location?: string;
  notes?: string;
  photo?: string;
  qrCodeId: string;
  articles: StoreBagArticle[];
  createdAt: string;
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
  invites: StoreGuestItem[];
  tables: StoreGuestTable[];
  valises: StoreBagContainer[];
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
  guestsTotalCount: number;
  guestsConfirmedCount: number;
  guestsPendingCount: number;
  guestsRefusedCount: number;
  tablesCount: number;
  valisesTotalCount: number;
  valisesArticlesCount: number;
  valisesToPrepareCount: number;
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
  // Invités & Tables
  activeGuestId: string | null;
  setActiveGuestId: (id: string | null) => void;
  getTableOccupiedSeats: (tableId: string, excludeGuestId?: string) => number;
  addGuest: (
    guest: Omit<StoreGuestItem, "id" | "createdAt" | "updatedAt">
  ) => { ok: true; guest: StoreGuestItem } | { ok: false; error: string };
  updateGuest: (
    id: string,
    patch: Partial<Omit<StoreGuestItem, "id" | "createdAt">>
  ) => { ok: true } | { ok: false; error: string };
  deleteGuest: (id: string) => void;
  addTable: (input: {
    name: string;
    capacity?: number;
  }) => { ok: true; table: StoreGuestTable } | { ok: false; error: string };
  updateTable: (
    id: string,
    patch: Partial<Omit<StoreGuestTable, "id" | "createdAt" | "capacity">>
  ) => { ok: true } | { ok: false; error: string };
  deleteTable: (id: string) => void;
  assignGuestToTable: (
    guestId: string,
    tableId: string
  ) => { ok: true } | { ok: false; error: string };
  // Mes valises & cartons
  activeBagId: string | null;
  setActiveBagId: (id: string | null) => void;
  getNextBagCodeNumber: (type: BagContainerType) => string;
  addBagContainer: (input: {
    type: BagContainerType;
    codeNumber: string;
    name: string;
    status: BagContainerStatus;
    location?: string;
    notes?: string;
    photo?: string;
  }) => { ok: true; container: StoreBagContainer } | { ok: false; error: string };
  updateBagContainer: (
    id: string,
    patch: Partial<
      Omit<StoreBagContainer, "id" | "createdAt" | "qrCodeId" | "articles">
    >
  ) => { ok: true } | { ok: false; error: string };
  deleteBagContainer: (id: string) => void;
  addBagArticle: (
    bagId: string,
    article: Omit<StoreBagArticle, "id">
  ) => { ok: true; article: StoreBagArticle } | { ok: false; error: string };
  updateBagArticle: (
    bagId: string,
    articleId: string,
    patch: Partial<Omit<StoreBagArticle, "id">>
  ) => void;
  deleteBagArticle: (bagId: string, articleId: string) => void;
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
  invites: [],
  tables: [],
  valises: [],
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
      invites: Array.isArray(parsed.invites) ? parsed.invites : [],
      tables: Array.isArray(parsed.tables)
        ? parsed.tables.map((t) => ({
            ...t,
            capacity: FIXED_TABLE_CAPACITY,
          }))
        : [],
      valises: Array.isArray(parsed.valises)
        ? parsed.valises.map((v) => ({
            ...v,
            status: normalizeBagStatus(v.status),
            qrCodeId: v.qrCodeId || `FARHATI:BAG:${v.id}`,
            articles: Array.isArray(v.articles)
              ? v.articles.map((art) => ({
                  ...art,
                  category: normalizeBagItemCategory(art.category),
                }))
              : [],
          }))
        : [],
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
  const [activeGuestId, setActiveGuestId] = useState<string | null>(null);
  const [activeBagId, setActiveBagId] = useState<string | null>(null);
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
      guestsTotalCount: data.invites.length,
      guestsConfirmedCount: data.invites.filter((g) => g.status === "confirme")
        .length,
      guestsPendingCount: data.invites.filter((g) => g.status === "en_attente")
        .length,
      guestsRefusedCount: data.invites.filter((g) => g.status === "refuse")
        .length,
      tablesCount: data.tables.length,
      valisesTotalCount: data.valises.length,
      valisesArticlesCount: data.valises.reduce(
        (sum, v) =>
          sum +
          v.articles.reduce(
            (aSum, art) => aSum + Math.max(1, Math.floor(art.quantity || 1)),
            0
          ),
        0
      ),
      valisesToPrepareCount: data.valises.filter(
        (v) => normalizeBagStatus(v.status) === "en_preparation"
      ).length,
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
      activeGuestId,
      setActiveGuestId,
      getTableOccupiedSeats: (tableId, excludeGuestId) => {
        if (!tableId) return 0;
        return data.invites.reduce((sum, g) => {
          if (g.tableId !== tableId || g.id === excludeGuestId) return sum;
          return sum + 1 + Math.max(0, Math.floor(g.companions || 0));
        }, 0);
      },
      addGuest: (guestInput) => {
        const lastName = guestInput.lastName.trim();
        const firstName = guestInput.firstName.trim();
        const phone = guestInput.phone.trim();
        const companions = Math.max(0, Math.floor(guestInput.companions || 0));
        const tableId = guestInput.tableId.trim();

        if (!lastName || !firstName || !phone) {
          return {
            ok: false,
            error: "Veuillez remplir les champs obligatoires (Nom, Prénom et Téléphone).",
          };
        }

        if (tableId) {
          const table = data.tables.find((t) => t.id === tableId);
          if (!table) {
            return { ok: false, error: "La table sélectionnée est introuvable." };
          }
          const occupied = data.invites.reduce(
            (sum, g) =>
              g.tableId === tableId
                ? sum + 1 + Math.max(0, Math.floor(g.companions || 0))
                : sum,
            0
          );
          const needed = 1 + companions;
          if (needed > FIXED_TABLE_CAPACITY) {
            return {
              ok: false,
              error: `Un invité et ses accompagnants (${needed} personnes) dépassent la capacité maximale de ${FIXED_TABLE_CAPACITY} personnes par table.`,
            };
          }
          if (occupied + needed > FIXED_TABLE_CAPACITY) {
            const remaining = Math.max(0, FIXED_TABLE_CAPACITY - occupied);
            return {
              ok: false,
              error:
                remaining === 0
                  ? `"${table.name}" est une table complète (${FIXED_TABLE_CAPACITY}/${FIXED_TABLE_CAPACITY}).`
                  : `Capacité dépassée pour "${table.name}" : ${remaining} place${remaining > 1 ? "s" : ""} restante${remaining > 1 ? "s" : ""} sur ${FIXED_TABLE_CAPACITY} (${needed} requise${needed > 1 ? "s" : ""}).`,
            };
          }
        }

        const now = new Date().toISOString();
        const created: StoreGuestItem = {
          ...guestInput,
          id: `inv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          lastName,
          firstName,
          phone,
          companions,
          tableId,
          createdAt: now,
          updatedAt: now,
        };
        setData((prev) => ({
          ...prev,
          invites: [created, ...prev.invites],
        }));
        return { ok: true, guest: created };
      },
      updateGuest: (id, patch) => {
        const existing = data.invites.find((g) => g.id === id);
        if (!existing) {
          return { ok: false, error: "Invité introuvable." };
        }
        const nextLastName =
          patch.lastName !== undefined ? patch.lastName.trim() : existing.lastName;
        const nextFirstName =
          patch.firstName !== undefined
            ? patch.firstName.trim()
            : existing.firstName;
        const nextPhone =
          patch.phone !== undefined ? patch.phone.trim() : existing.phone;
        const nextCompanions =
          patch.companions !== undefined
            ? Math.max(0, Math.floor(patch.companions || 0))
            : existing.companions;
        const nextTableId =
          patch.tableId !== undefined ? patch.tableId.trim() : existing.tableId;

        if (!nextLastName || !nextFirstName || !nextPhone) {
          return {
            ok: false,
            error: "Veuillez remplir les champs obligatoires (Nom, Prénom et Téléphone).",
          };
        }

        if (nextTableId) {
          const table = data.tables.find((t) => t.id === nextTableId);
          if (!table) {
            return { ok: false, error: "La table sélectionnée est introuvable." };
          }
          const occupied = data.invites.reduce(
            (sum, g) =>
              g.tableId === nextTableId && g.id !== id
                ? sum + 1 + Math.max(0, Math.floor(g.companions || 0))
                : sum,
            0
          );
          const needed = 1 + nextCompanions;
          if (needed > FIXED_TABLE_CAPACITY) {
            return {
              ok: false,
              error: `Un invité et ses accompagnants (${needed} personnes) dépassent la capacité maximale de ${FIXED_TABLE_CAPACITY} personnes par table.`,
            };
          }
          if (occupied + needed > FIXED_TABLE_CAPACITY) {
            const remaining = Math.max(0, FIXED_TABLE_CAPACITY - occupied);
            return {
              ok: false,
              error:
                remaining === 0
                  ? `"${table.name}" est une table complète (${FIXED_TABLE_CAPACITY}/${FIXED_TABLE_CAPACITY}).`
                  : `Capacité dépassée pour "${table.name}" : ${remaining} place${remaining > 1 ? "s" : ""} restante${remaining > 1 ? "s" : ""} sur ${FIXED_TABLE_CAPACITY} (${needed} requise${needed > 1 ? "s" : ""}).`,
            };
          }
        }

        const updatedGuest: StoreGuestItem = {
          ...existing,
          ...patch,
          lastName: nextLastName,
          firstName: nextFirstName,
          phone: nextPhone,
          companions: nextCompanions,
          tableId: nextTableId,
          updatedAt: new Date().toISOString(),
        };
        setData((prev) => ({
          ...prev,
          invites: prev.invites.map((g) => (g.id === id ? updatedGuest : g)),
        }));
        return { ok: true };
      },
      deleteGuest: (id) => {
        setData((prev) => ({
          ...prev,
          invites: prev.invites.filter((g) => g.id !== id),
        }));
      },
      addTable: (input) => {
        const name = input.name.trim();
        if (!name) {
          return { ok: false, error: "Veuillez saisir un nom ou numéro de table." };
        }
        const duplicate = data.tables.some(
          (t) => t.name.trim().toLowerCase() === name.toLowerCase()
        );
        if (duplicate) {
          return {
            ok: false,
            error: "Une table porte déjà ce nom.",
          };
        }
        const created: StoreGuestTable = {
          id: `tbl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name,
          capacity: FIXED_TABLE_CAPACITY,
          createdAt: new Date().toISOString(),
        };
        setData((prev) => ({
          ...prev,
          tables: [...prev.tables, created],
        }));
        return { ok: true, table: created };
      },
      updateTable: (id, patch) => {
        const existing = data.tables.find((t) => t.id === id);
        if (!existing) {
          return { ok: false, error: "Table introuvable." };
        }
        const nextName =
          patch.name !== undefined ? patch.name.trim() : existing.name;

        if (!nextName) {
          return { ok: false, error: "Veuillez saisir un nom de table." };
        }
        const duplicate = data.tables.some(
          (t) =>
            t.id !== id && t.name.trim().toLowerCase() === nextName.toLowerCase()
        );
        if (duplicate) {
          return {
            ok: false,
            error: "Une autre table porte déjà ce nom.",
          };
        }

        setData((prev) => ({
          ...prev,
          tables: prev.tables.map((t) =>
            t.id === id
              ? { ...t, name: nextName, capacity: FIXED_TABLE_CAPACITY }
              : t
          ),
        }));
        return { ok: true };
      },
      deleteTable: (id) => {
        setData((prev) => ({
          ...prev,
          tables: prev.tables.filter((t) => t.id !== id),
          invites: prev.invites.map((g) =>
            g.tableId === id
              ? { ...g, tableId: "", updatedAt: new Date().toISOString() }
              : g
          ),
        }));
      },
      assignGuestToTable: (guestId, tableId) => {
        const guest = data.invites.find((g) => g.id === guestId);
        if (!guest) {
          return { ok: false, error: "Invité introuvable." };
        }
        const cleanTableId = tableId.trim();
        if (cleanTableId) {
          const table = data.tables.find((t) => t.id === cleanTableId);
          if (!table) {
            return { ok: false, error: "Table introuvable." };
          }
          const occupied = data.invites.reduce(
            (sum, g) =>
              g.tableId === cleanTableId && g.id !== guestId
                ? sum + 1 + Math.max(0, Math.floor(g.companions || 0))
                : sum,
            0
          );
          const needed = 1 + Math.max(0, Math.floor(guest.companions || 0));
          if (needed > FIXED_TABLE_CAPACITY) {
            return {
              ok: false,
              error: `Cet invité et ses accompagnants (${needed} personnes) dépassent la capacité maximale de ${FIXED_TABLE_CAPACITY} personnes par table.`,
            };
          }
          if (occupied + needed > FIXED_TABLE_CAPACITY) {
            const remaining = Math.max(0, FIXED_TABLE_CAPACITY - occupied);
            return {
              ok: false,
              error:
                remaining === 0
                  ? `"${table.name}" est une table complète (${FIXED_TABLE_CAPACITY}/${FIXED_TABLE_CAPACITY}).`
                  : `Capacité dépassée pour "${table.name}" : ${remaining} place${remaining > 1 ? "s" : ""} restante${remaining > 1 ? "s" : ""} sur ${FIXED_TABLE_CAPACITY} (${needed} requise${needed > 1 ? "s" : ""}).`,
            };
          }
        }
        const updatedGuest: StoreGuestItem = {
          ...guest,
          tableId: cleanTableId,
          updatedAt: new Date().toISOString(),
        };
        setData((prev) => ({
          ...prev,
          invites: prev.invites.map((g) =>
            g.id === guestId ? updatedGuest : g
          ),
        }));
        return { ok: true };
      },
      activeBagId,
      setActiveBagId,
      getNextBagCodeNumber: (type) => {
        const prefix = type === "valise" ? "Valise" : "Carton";
        const regex = new RegExp(`^${prefix}\\s*N°?\\s*(\\d+)$`, "i");
        let maxNum = 0;
        for (const item of data.valises) {
          if (item.type !== type) continue;
          const match = regex.exec(item.codeNumber.trim());
          if (match) {
            const parsed = Number.parseInt(match[1], 10);
            if (Number.isFinite(parsed) && parsed > maxNum) {
              maxNum = parsed;
            }
          } else {
            maxNum += 1;
          }
        }
        const nextNum = String(maxNum + 1).padStart(2, "0");
        return `${prefix} N°${nextNum}`;
      },
      addBagContainer: (input) => {
        const codeNumber = input.codeNumber.trim();
        const name = input.name.trim();
        if (!codeNumber) {
          return { ok: false, error: "Veuillez indiquer un numéro de contenant." };
        }
        if (!name) {
          return { ok: false, error: "Veuillez saisir un nom ou une description." };
        }
        const id = `bag-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const now = new Date().toISOString();
        const created: StoreBagContainer = {
          id,
          type: input.type,
          codeNumber,
          name,
          status: input.status,
          notes: input.notes?.trim() || undefined,
          photo: input.photo || undefined,
          qrCodeId: `FARHATI:BAG:${id}`,
          articles: [],
          createdAt: now,
          updatedAt: now,
        };
        setData((prev) => ({
          ...prev,
          valises: [created, ...prev.valises],
        }));
        return { ok: true, container: created };
      },
      updateBagContainer: (id, patch) => {
        const existing = data.valises.find((v) => v.id === id);
        if (!existing) {
          return { ok: false, error: "Contenant introuvable." };
        }
        const nextName =
          patch.name !== undefined ? patch.name.trim() : existing.name;
        const nextCode =
          patch.codeNumber !== undefined
            ? patch.codeNumber.trim()
            : existing.codeNumber;
        if (!nextCode) {
          return { ok: false, error: "Veuillez indiquer un numéro de contenant." };
        }
        if (!nextName) {
          return { ok: false, error: "Veuillez saisir un nom ou une description." };
        }
        const updatedContainer: StoreBagContainer = {
          ...existing,
          ...patch,
          codeNumber: nextCode,
          name: nextName,
          notes:
            patch.notes !== undefined
              ? patch.notes.trim() || undefined
              : existing.notes,
          updatedAt: new Date().toISOString(),
        };
        setData((prev) => ({
          ...prev,
          valises: prev.valises.map((v) =>
            v.id === id ? updatedContainer : v
          ),
        }));
        return { ok: true };
      },
      deleteBagContainer: (id) => {
        setData((prev) => ({
          ...prev,
          valises: prev.valises.filter((v) => v.id !== id),
        }));
        if (activeBagId === id) {
          setActiveBagId(null);
        }
      },
      addBagArticle: (bagId, article) => {
        const cleanName = article.name.trim();
        const qty = Math.max(1, Math.floor(article.quantity || 1));
        if (!cleanName) {
          return { ok: false, error: "Veuillez saisir le nom de l'article." };
        }
        const created: StoreBagArticle = {
          id: `art-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: cleanName,
          quantity: qty,
          category: article.category,
          checked: article.checked ?? false,
        };
        setData((prev) => ({
          ...prev,
          valises: prev.valises.map((v) =>
            v.id === bagId
              ? {
                  ...v,
                  articles: [...v.articles, created],
                  updatedAt: new Date().toISOString(),
                }
              : v
          ),
        }));
        return { ok: true, article: created };
      },
      updateBagArticle: (bagId, articleId, patch) => {
        setData((prev) => ({
          ...prev,
          valises: prev.valises.map((v) =>
            v.id === bagId
              ? {
                  ...v,
                  articles: v.articles.map((a) =>
                    a.id === articleId
                      ? {
                          ...a,
                          ...patch,
                          name:
                            patch.name !== undefined
                              ? patch.name.trim() || a.name
                              : a.name,
                          quantity:
                            patch.quantity !== undefined
                              ? Math.max(1, Math.floor(patch.quantity || 1))
                              : a.quantity,
                        }
                      : a
                  ),
                  updatedAt: new Date().toISOString(),
                }
              : v
          ),
        }));
      },
      deleteBagArticle: (bagId, articleId) => {
        setData((prev) => ({
          ...prev,
          valises: prev.valises.map((v) =>
            v.id === bagId
              ? {
                  ...v,
                  articles: v.articles.filter((a) => a.id !== articleId),
                  updatedAt: new Date().toISOString(),
                }
              : v
          ),
        }));
      },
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
    [data, stats, activeNoteId, aiDraftRequest, activeGuestId, activeBagId]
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
