import React, { useEffect, useMemo, useState } from "react";
import { FarhatiStoreContext } from "./farhatiStoreContext";
import { INITIAL_FARHATI_STATE } from "../data/initialData";
import type {
  AppNotification,
  InspirationItem,
  Language,
} from "../types";
import type { StoreCustomList, StorePersonalPreferences } from "../data/starterData";
import type {
  FarhatiRegisteredBusiness,
  MarketplaceFavoriteRecord,
  MarketplacePlaceItem,
} from "../types/marketplace";
import {
  normalizeBagItemCategory,
  normalizeBagStatus,
} from "../utils/valisesNormalization";
import {
  computeItemBreakdown,
  normalizeVariant,
  type TrousseauVariant,
} from "../utils/trousseauVariants";
import {
  removeTrousseauItemReference,
  updateTrousseauLookRecord,
} from "../utils/trousseauLooks";
import { computeNotifications } from "../utils/notifications";

export type { TrousseauVariant };

// Store context is kept in a stable module across Vite refreshes.
export const FARHATI_STORE_KEY = "farhati_app_store_v1";

export type StoreTrousseauCategory =
  | "tenues"
  | "chaussures_sacs"
  | "bijoux"
  | "beaute"
  | "linge_literie"
  | "maison_decor";

export type TrousseauItemStatus = "a_acheter" | "achete" | "reserve";

export interface TrousseauCategoryDef {
  id: string;
  label: string;
  legacyCategory: StoreTrousseauCategory;
  imageKey: string;
  isBedding?: boolean;
  isCustom?: boolean;
  isRenamed?: boolean;
}

export interface TrousseauBeddingMeasures {
  bedSize: string;
  mattressSize: string;
}

export interface StoreTrousseauItem {
  id: string;
  name: string;
  category: StoreTrousseauCategory;
  categoryId?: string;
  quantity: number;
  recommendedQty?: number;
  ownedQty?: number;
  priceDA: number;
  estimatedPriceDA?: number;
  actualPriceDA?: number;
  purchased: boolean;
  status?: TrousseauItemStatus;
  color?: string;
  colorHex?: string;
  size?: string;
  description?: string;
  variants?: TrousseauVariant[];
  imageUrl?: string;
  notes?: string;
  sharedWithFamily?: boolean;
  createdAt: string;
}

export interface StoreTrousseauLook {
  id: string;
  name: string;
  occasion: string;
  itemIds: string[];
  createdAt: string;
}

export const DEFAULT_TROUSSEAU_CATEGORIES: TrousseauCategoryDef[] = [
  {
    id: "vetements_robes",
    label: "Vêtements & Robes",
    legacyCategory: "tenues",
    imageKey: "vetements_robes",
  },
  {
    id: "tenues_traditionnelles",
    label: "Tenues Traditionnelles",
    legacyCategory: "tenues",
    imageKey: "tenues_traditionnelles",
  },
  {
    id: "hijabs_accessoires",
    label: "Hijabs & Accessoires",
    legacyCategory: "bijoux",
    imageKey: "hijabs_accessoires",
  },
  {
    id: "chaussures_sacs",
    label: "Chaussures & Sacs",
    legacyCategory: "chaussures_sacs",
    imageKey: "chaussures_sacs",
  },
  {
    id: "ma_literie",
    label: "Ma Literie",
    legacyCategory: "linge_literie",
    imageKey: "ma_literie",
    isBedding: true,
  },
  {
    id: "bain_linge",
    label: "Bain & Linge",
    legacyCategory: "linge_literie",
    imageKey: "bain_linge",
  },
  {
    id: "beaute_soins",
    label: "Beauté & Soins",
    legacyCategory: "beaute",
    imageKey: "beaute_soins",
  },
  {
    id: "vaisselle_cuisine",
    label: "Vaisselle & Cuisine",
    legacyCategory: "maison_decor",
    imageKey: "vaisselle_cuisine",
  },
  {
    id: "maison_decoration",
    label: "Maison & Décoration",
    legacyCategory: "maison_decor",
    imageKey: "maison_decoration",
  },
  {
    id: "organisation_rangement",
    label: "Organisation & Rangement",
    legacyCategory: "maison_decor",
    imageKey: "organisation_rangement",
  },
];

export const INITIAL_TROUSSEAU_ITEMS: StoreTrousseauItem[] = [
  // 1. Vêtements & Robes
  {
    id: "tr-init-1",
    name: "Robe quotidienne",
    category: "tenues",
    categoryId: "vetements_robes",
    quantity: 3,
    recommendedQty: 3,
    ownedQty: 1,
    priceDA: 3300,
    estimatedPriceDA: 3300,
    actualPriceDA: 3300,
    purchased: false,
    status: "a_acheter",
    color: "Rose poudré",
    colorHex: "#E8B4B8",
    notes: "Modèle fluide et confortable pour la maison",
    createdAt: "2026-04-10",
  },
  {
    id: "tr-init-2",
    name: "Robe élégante",
    category: "tenues",
    categoryId: "vetements_robes",
    quantity: 2,
    recommendedQty: 2,
    ownedQty: 2,
    priceDA: 7000,
    estimatedPriceDA: 7500,
    actualPriceDA: 7000,
    purchased: true,
    status: "achete",
    color: "Vert sauge",
    colorHex: "#6D8568",
    notes: "Parfaite pour les occasions",
    createdAt: "2026-04-11",
  },
  {
    id: "tr-init-3",
    name: "Abaya",
    category: "tenues",
    categoryId: "vetements_robes",
    quantity: 2,
    recommendedQty: 2,
    ownedQty: 0,
    priceDA: 6000,
    estimatedPriceDA: 6000,
    actualPriceDA: 0,
    purchased: false,
    status: "a_acheter",
    color: "Noir perle",
    colorHex: "#2B352C",
    notes: "Coupe modeste brodée manches",
    createdAt: "2026-04-12",
  },
  {
    id: "tr-init-4",
    name: "Ensemble de sortie",
    category: "tenues",
    categoryId: "vetements_robes",
    quantity: 2,
    recommendedQty: 2,
    ownedQty: 1,
    priceDA: 5500,
    estimatedPriceDA: 5500,
    actualPriceDA: 5200,
    purchased: false,
    status: "reserve",
    color: "Beige doré",
    colorHex: "#D4B996",
    notes: "Réservé à la boutique d'Alger",
    createdAt: "2026-04-13",
  },
  {
    id: "tr-init-5",
    name: "Tenue maison",
    category: "tenues",
    categoryId: "vetements_robes",
    quantity: 3,
    recommendedQty: 3,
    ownedQty: 3,
    priceDA: 2500,
    estimatedPriceDA: 2800,
    actualPriceDA: 2500,
    purchased: true,
    status: "achete",
    color: "Lavande douce",
    colorHex: "#B8B5D8",
    notes: "Coton léger 3 pièces",
    createdAt: "2026-04-14",
  },
  // 2. Hijabs & Accessoires
  {
    id: "tr-init-6",
    name: "Hijab soie de Médine",
    category: "bijoux",
    categoryId: "hijabs_accessoires",
    quantity: 3,
    recommendedQty: 3,
    ownedQty: 2,
    priceDA: 1200,
    estimatedPriceDA: 1200,
    actualPriceDA: 1100,
    purchased: false,
    status: "a_acheter",
    color: "Beige",
    colorHex: "#E8DAC6",
    variants: [
      {
        id: "var-init-6a",
        quantity: 2,
        color: "Beige",
        colorHex: "#E8DAC6",
        status: "achete",
      },
      {
        id: "var-init-6b",
        quantity: 1,
        color: "Rose poudré",
        colorHex: "#E8B4B8",
        status: "a_acheter",
      },
    ],
    notes: "Teintes neutres assorties aux tenues",
    createdAt: "2026-04-15",
  },
  {
    id: "tr-init-7",
    name: "Broches & épingles perles",
    category: "bijoux",
    categoryId: "hijabs_accessoires",
    quantity: 2,
    recommendedQty: 2,
    ownedQty: 2,
    priceDA: 1800,
    estimatedPriceDA: 2000,
    actualPriceDA: 1800,
    purchased: true,
    status: "achete",
    color: "Doré nacré",
    colorHex: "#C9A35A",
    notes: "Coffret aimanté anti-accroc",
    createdAt: "2026-04-15",
  },
  {
    id: "tr-init-8",
    name: "Parure perles d'eau douce",
    category: "bijoux",
    categoryId: "hijabs_accessoires",
    quantity: 1,
    recommendedQty: 1,
    ownedQty: 1,
    priceDA: 18500,
    estimatedPriceDA: 20000,
    actualPriceDA: 18500,
    purchased: true,
    status: "achete",
    color: "Ivoire & Or",
    colorHex: "#DFC37E",
    notes: "Pour les réceptions familiales",
    createdAt: "2026-04-16",
  },
  // 3. Chaussures & Sacs
  {
    id: "tr-init-9",
    name: "Escarpins ivoire perlés",
    category: "chaussures_sacs",
    categoryId: "chaussures_sacs",
    quantity: 1,
    recommendedQty: 1,
    ownedQty: 1,
    priceDA: 9500,
    estimatedPriceDA: 10000,
    actualPriceDA: 9500,
    purchased: true,
    status: "achete",
    color: "Ivoire",
    colorHex: "#F5EFE6",
    notes: "Talon confortable 6 cm",
    createdAt: "2026-04-16",
  },
  {
    id: "tr-init-10",
    name: "Pochette fermoir perles",
    category: "chaussures_sacs",
    categoryId: "chaussures_sacs",
    quantity: 1,
    recommendedQty: 1,
    ownedQty: 0,
    priceDA: 6500,
    estimatedPriceDA: 6500,
    actualPriceDA: 0,
    purchased: false,
    status: "reserve",
    color: "Beige rosé",
    colorHex: "#E8CFCB",
    notes: "Assortie aux escarpins",
    createdAt: "2026-04-17",
  },
  {
    id: "tr-init-11",
    name: "Sac à main quotidien",
    category: "chaussures_sacs",
    categoryId: "chaussures_sacs",
    quantity: 2,
    recommendedQty: 2,
    ownedQty: 1,
    priceDA: 7800,
    estimatedPriceDA: 8000,
    actualPriceDA: 7800,
    purchased: false,
    status: "a_acheter",
    color: "Camel",
    colorHex: "#C49A6C",
    notes: "Format moyen structuré",
    createdAt: "2026-04-17",
  },
  // 4. Beauté & Soins
  {
    id: "tr-init-12",
    name: "Eau de parfum florale",
    category: "beaute",
    categoryId: "beaute_soins",
    quantity: 2,
    recommendedQty: 2,
    ownedQty: 2,
    priceDA: 12000,
    estimatedPriceDA: 12500,
    actualPriceDA: 12000,
    purchased: true,
    status: "achete",
    color: "Cristal doré",
    colorHex: "#E9D9B5",
    notes: "Notes jasmin et rose blanche",
    createdAt: "2026-04-18",
  },
  {
    id: "tr-init-13",
    name: "Coffret soins visage & corps",
    category: "beaute",
    categoryId: "beaute_soins",
    quantity: 1,
    recommendedQty: 1,
    ownedQty: 0,
    priceDA: 8500,
    estimatedPriceDA: 8500,
    actualPriceDA: 0,
    purchased: false,
    status: "a_acheter",
    color: "Rose tendre",
    colorHex: "#F2C9CF",
    notes: "Hydratation et éclat doux",
    createdAt: "2026-04-18",
  },
  {
    id: "tr-init-14",
    name: "Trousse maquillage naturelle",
    category: "beaute",
    categoryId: "beaute_soins",
    quantity: 1,
    recommendedQty: 1,
    ownedQty: 1,
    priceDA: 11000,
    estimatedPriceDA: 12000,
    actualPriceDA: 11000,
    purchased: true,
    status: "achete",
    color: "Nude rosé",
    colorHex: "#D9A89C",
    notes: "Teintes douces pour tous les jours",
    createdAt: "2026-04-19",
  },
  // 5. Ma Literie
  {
    id: "tr-init-15",
    name: "Parure de lit",
    category: "linge_literie",
    categoryId: "ma_literie",
    quantity: 2,
    recommendedQty: 2,
    ownedQty: 2,
    priceDA: 14500,
    estimatedPriceDA: 15000,
    actualPriceDA: 14500,
    purchased: true,
    status: "achete",
    color: "Blanc",
    colorHex: "#FAF8F4",
    notes: "Satin de coton 200 × 160 cm",
    createdAt: "2026-04-19",
  },
  {
    id: "tr-init-16",
    name: "Draps",
    category: "linge_literie",
    categoryId: "ma_literie",
    quantity: 2,
    recommendedQty: 2,
    ownedQty: 0,
    priceDA: 4500,
    estimatedPriceDA: 4500,
    actualPriceDA: 0,
    purchased: false,
    status: "a_acheter",
    color: "Beige",
    colorHex: "#E6D7C3",
    notes: "Coton peigné doux avec housse",
    createdAt: "2026-04-20",
  },
  {
    id: "tr-init-17",
    name: "Couette",
    category: "linge_literie",
    categoryId: "ma_literie",
    quantity: 1,
    recommendedQty: 1,
    ownedQty: 0,
    priceDA: 11000,
    estimatedPriceDA: 11000,
    actualPriceDA: 0,
    purchased: false,
    status: "a_acheter",
    color: "Crème",
    colorHex: "#F5ECE0",
    notes: "Chaude et légère quatre saisons",
    createdAt: "2026-04-20",
  },
  {
    id: "tr-init-18",
    name: "Oreillers",
    category: "linge_literie",
    categoryId: "ma_literie",
    quantity: 2,
    recommendedQty: 2,
    ownedQty: 2,
    priceDA: 3500,
    estimatedPriceDA: 3800,
    actualPriceDA: 3500,
    purchased: true,
    status: "achete",
    color: "Blanc",
    colorHex: "#FFFFFF",
    notes: "Confort ergonomique mi-ferme",
    createdAt: "2026-04-21",
  },
  {
    id: "tr-init-19",
    name: "Taies d'oreiller",
    category: "linge_literie",
    categoryId: "ma_literie",
    quantity: 4,
    recommendedQty: 4,
    ownedQty: 2,
    priceDA: 1200,
    estimatedPriceDA: 1200,
    actualPriceDA: 1200,
    purchased: false,
    status: "reserve",
    color: "Ivoire brodé",
    colorHex: "#F3EADF",
    notes: "Bordure dentelle fine",
    createdAt: "2026-04-21",
  },
  {
    id: "tr-init-20",
    name: "Couverture",
    category: "linge_literie",
    categoryId: "ma_literie",
    quantity: 1,
    recommendedQty: 1,
    ownedQty: 0,
    priceDA: 7500,
    estimatedPriceDA: 7500,
    actualPriceDA: 0,
    purchased: false,
    status: "a_acheter",
    color: "Taupe doux",
    colorHex: "#C7B8A5",
    notes: "Plaid doux pour la chambre",
    createdAt: "2026-04-22",
  },
  // 6. Bain & Linge
  {
    id: "tr-init-21",
    name: "Lot serviettes brodées",
    category: "linge_literie",
    categoryId: "bain_linge",
    quantity: 2,
    recommendedQty: 2,
    ownedQty: 2,
    priceDA: 6500,
    estimatedPriceDA: 7000,
    actualPriceDA: 6500,
    purchased: true,
    status: "achete",
    color: "Sauge & Ivoire",
    colorHex: "#7A9175",
    notes: "Coton épais 6 pièces",
    createdAt: "2026-04-22",
  },
  // 7. Vaisselle & Cuisine
  {
    id: "tr-init-22",
    name: "Service de table grès crème",
    category: "maison_decor",
    categoryId: "vaisselle_cuisine",
    quantity: 1,
    recommendedQty: 1,
    ownedQty: 0,
    priceDA: 18000,
    estimatedPriceDA: 18000,
    actualPriceDA: 0,
    purchased: false,
    status: "a_acheter",
    color: "Grès crème",
    colorHex: "#EDE2D2",
    notes: "18 pièces pour recevoir",
    createdAt: "2026-04-23",
  },
  // 8. Maison & Décoration
  {
    id: "tr-init-23",
    name: "Vase céramique & bougeoirs",
    category: "maison_decor",
    categoryId: "maison_decoration",
    quantity: 1,
    recommendedQty: 1,
    ownedQty: 1,
    priceDA: 6800,
    estimatedPriceDA: 7200,
    actualPriceDA: 6800,
    purchased: true,
    status: "achete",
    color: "Laiton & Crème",
    colorHex: "#C9A35A",
    notes: "Style épuré pour le salon",
    createdAt: "2026-04-23",
  },
  {
    id: "tr-init-24",
    name: "Miroir doré & plateau déco",
    category: "maison_decor",
    categoryId: "maison_decoration",
    quantity: 1,
    recommendedQty: 1,
    ownedQty: 0,
    priceDA: 9200,
    estimatedPriceDA: 9200,
    actualPriceDA: 0,
    purchased: false,
    status: "a_acheter",
    color: "Or doux",
    colorHex: "#DFC37E",
    notes: "Pour la coiffeuse",
    createdAt: "2026-04-24",
  },
  // 9. Tenues Traditionnelles
  {
    id: "tr-init-25",
    name: "Karakou algérois brodé fetla",
    category: "tenues",
    categoryId: "tenues_traditionnelles",
    quantity: 1,
    recommendedQty: 1,
    ownedQty: 0,
    priceDA: 0,
    estimatedPriceDA: 0,
    actualPriceDA: 0,
    purchased: false,
    status: "reserve",
    color: "Vert sauge",
    colorHex: "#7A9175",
    size: "M",
    description: "Veste en velours brodée main avec sarouel chelqa assorti.",
    notes: "Essayage prévu avec la couturière",
    createdAt: "2026-04-25",
  },
  {
    id: "tr-init-26",
    name: "Caftan & Blouza cérémonies",
    category: "tenues",
    categoryId: "tenues_traditionnelles",
    quantity: 2,
    recommendedQty: 2,
    ownedQty: 1,
    priceDA: 0,
    estimatedPriceDA: 0,
    actualPriceDA: 0,
    purchased: false,
    status: "a_acheter",
    color: "Ivoire",
    colorHex: "#FAF8F4",
    variants: [
      {
        id: "var-init-26a",
        quantity: 1,
        color: "Ivoire",
        colorHex: "#FAF8F4",
        size: "M",
        status: "achete",
      },
      {
        id: "var-init-26b",
        quantity: 1,
        color: "Doré",
        colorHex: "#C9A35A",
        size: "M",
        status: "a_acheter",
      },
    ],
    notes: "Pour la Tasdira et les visites familiales",
    createdAt: "2026-04-25",
  },
  // 10. Organisation & Rangement
  {
    id: "tr-init-27",
    name: "Coffrets de rangement satinés",
    category: "maison_decor",
    categoryId: "organisation_rangement",
    quantity: 3,
    recommendedQty: 3,
    ownedQty: 3,
    priceDA: 0,
    estimatedPriceDA: 0,
    actualPriceDA: 0,
    purchased: true,
    status: "achete",
    color: "Beige",
    colorHex: "#E6D7C3",
    notes: "Pour organiser hijabs, bijoux et tenues",
    createdAt: "2026-04-26",
  },
];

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
  notificationsEnabled?: boolean;
  avatar?: string;
  avatarDataUrl?: string;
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

export interface StoreJourJStep {
  id: string;
  time: string;
  title: string;
  responsible: string;
  done: boolean;
}

export interface StoreJourJKitItem {
  id: string;
  label: string;
  packed: boolean;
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

export const DEFAULT_NOTIFICATION_STATE: StoreNotificationsState = {
  readIds: [],
  settings: {
    enabled: true,
    remindDayBefore: true,
    remindSameDay: true,
    reminderTime: "09:00",
  },
};

export interface FarhatiStoreData {
  trousseau: StoreTrousseauItem[];
  trousseauLooks: StoreTrousseauLook[];
  trousseauCategories: TrousseauCategoryDef[];
  trousseauBudgetDA: number;
  beddingMeasures: TrousseauBeddingMeasures;
  trousseauInitialized: boolean;
  trousseauCategoriesInitialized?: boolean;
  budget: StoreBudgetState;
  taches: StoreTaskItem[];
  evenements: StoreEventItem[];
  notes: StoreNoteItem[];
  inspirations: InspirationItem[];
  customInspirationCategories: Array<{ id: string; name: string }>;
  customLists: StoreCustomList[];
  preferences: StorePersonalPreferences;
  collaborators: string[];
  notifications: AppNotification[];
  notificationState: StoreNotificationsState;
  invites: StoreGuestItem[];
  tables: StoreGuestTable[];
  valises: StoreBagContainer[];
  jourJTimeline: StoreJourJStep[];
  jourJKit: StoreJourJKitItem[];
  marketplaceSavedIds: string[];
  profil: StoreProfile;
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
  unreadNotificationsCount: number;
  overallPreparationPercent: number;
}

export interface FarhatiStoreContextValue {
  data: FarhatiStoreData;
  stats: FarhatiComputedStats;
  setCollaboratorIds: (ids: string[]) => void;
  // Trousseau
  addTrousseauItem: (
    item: Omit<StoreTrousseauItem, "id" | "createdAt">
  ) => void;
  updateTrousseauItem: (
    id: string,
    patch: Partial<Omit<StoreTrousseauItem, "id">>
  ) => void;
  toggleTrousseauPurchased: (id: string) => void;
  updateTrousseauVariantStatus: (
    itemId: string,
    variantId: string,
    status: TrousseauItemStatus
  ) => void;
  deleteTrousseauItem: (id: string) => void;
  addTrousseauLook: (look: Omit<StoreTrousseauLook, "id" | "createdAt">) => void;
  updateTrousseauLook: (
    id: string,
    patch: Partial<Pick<StoreTrousseauLook, "name" | "occasion" | "itemIds">>
  ) => void;
  deleteTrousseauLook: (id: string) => void;
  addTrousseauCategory: (label: string) => TrousseauCategoryDef;
  renameTrousseauCategory: (categoryId: string, label: string) => void;
  deleteTrousseauCategory: (categoryId: string) => void;
  moveTrousseauCategory: (categoryId: string, direction: "up" | "down") => void;
  setTrousseauBudgetDA: (amountDA: number) => void;
  updateBeddingMeasures: (measures: TrousseauBeddingMeasures) => void;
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
  // Inspirations
  toggleInspirationSaved: (id: string) => void;
  addInspiration: (
    item: Omit<InspirationItem, "id" | "customCreated" | "createdByUserId">,
    createdByUserId?: string
  ) => boolean;
  updateInspiration: (id: string, patch: Partial<Omit<InspirationItem, "id">>) => boolean;
  deleteInspiration: (id: string, createdByUserId?: string) => boolean;
  updateInspirationNote: (id: string, note: string) => void;
  addCustomInspirationCategory: (name: string) => string | false;
  renameCustomInspirationCategory: (id: string, name: string) => boolean;
  deleteCustomInspirationCategory: (
    id: string,
    moveInspirations: boolean,
    createdByUserId?: string
  ) => boolean;
  addCustomListItem: (listId: string, label: string) => void;
  updatePreferences: (patch: Partial<StorePersonalPreferences>) => void;
  changePassword: (currentPassword: string, newPassword: string) => { ok: true } | { ok: false; error: string };
  // Notifications
  toggleNotificationRead: (id: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: (ids?: string[]) => void;
  markGentleReminderShown: (dateKey: string) => void;
  updateNotificationSettings: (
    patch: Partial<StoreNotificationSettings>
  ) => void;
  addNotification: (n: Omit<AppNotification, "id">) => void;
  deleteNotification: (id: string) => void;
  // Invités & Tables (Module GitHub original)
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
  // Mes valises & cartons (Module GitHub original)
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
  // Mode Jour J
  toggleJourJStep: (id: string) => void;
  addJourJStep: (step: Omit<StoreJourJStep, "id">) => void;
  deleteJourJStep: (id: string) => void;
  toggleJourJKitItem: (id: string) => void;
  addJourJKitItem: (label: string) => void;
  // Marketplace
  toggleMarketplaceSaved: (vendorId: string) => void;
  // Profil
  updateProfile: (patch: Partial<StoreProfile>) => void;
  // Authentification & Session
  registerAccount: (
    input: Omit<StoreAccount, "id" | "createdAt">
  ) => { ok: true; account: StoreAccount } | { ok: false; error: string };
  loginWithCredentials: (
    emailOrPhone: string,
    password: string,
    rememberMe: boolean
  ) => { ok: true; session: StoreSession } | { ok: false; error: string };
  syncExternalSession: (session: StoreSession | null) => void;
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

export const DEFAULT_JOUR_J_TIMELINE: StoreJourJStep[] = [
  {
    id: "jj-1",
    time: "08:30",
    title: "Petit-déjeuner calme & préparation du trousseau",
    responsible: "Mariée & Maman",
    done: false,
  },
  {
    id: "jj-2",
    time: "10:00",
    title: "Coiffure, hijab & mise en beauté",
    responsible: "Maquilleuse & Coiffeuse",
    done: false,
  },
  {
    id: "jj-3",
    time: "13:30",
    title: "Séance photos des détails & famille",
    responsible: "Photographe",
    done: false,
  },
  {
    id: "jj-4",
    time: "16:30",
    title: "Arrivée à la salle & accueil des invités",
    responsible: "Équipe salle & Témoins",
    done: false,
  },
  {
    id: "jj-5",
    time: "18:00",
    title: "Entrée en robe blanche & Tasdira",
    responsible: "Mariée & Neggafa",
    done: false,
  },
];

export const DEFAULT_JOUR_J_KIT: StoreJourJKitItem[] = [
  { id: "kit-1", label: "Épingles à nourrice, fil & aiguille ivoire", packed: true },
  { id: "kit-2", label: "Poudre matifiante, rouge à lèvres & parfum", packed: true },
  { id: "kit-3", label: "Pansements confort pour talons", packed: false },
  { id: "kit-4", label: "Mouchoirs, eau & collation légère", packed: false },
  { id: "kit-5", label: "Batterie externe & numéros des prestataires", packed: true },
];

export const EMPTY_FARHATI_STORE: FarhatiStoreData = {
  trousseau: INITIAL_TROUSSEAU_ITEMS,
  trousseauLooks: [],
  trousseauCategories: DEFAULT_TROUSSEAU_CATEGORIES,
  trousseauBudgetDA: 250000,
  beddingMeasures: {
    bedSize: "200 × 160 cm",
    mattressSize: "200 × 160 cm",
  },
  trousseauInitialized: true,
  trousseauCategoriesInitialized: true,
  budget: {
    totalBudgetDA: 0,
    expenses: [],
    estimatedCosts: [],
    categoryCaps: {},
  },
  taches: [],
  evenements: [],
  notes: [],
  inspirations: INITIAL_FARHATI_STATE.inspirations,
  customInspirationCategories: [],
  customLists: [],
  preferences: { favoriteColors: [], modestStyle: "", skincareHairNote: "" },
  collaborators: [],
  notifications: INITIAL_FARHATI_STATE.notifications,
  notificationState: DEFAULT_NOTIFICATION_STATE,
  invites: [],
  tables: [],
  valises: [],
  jourJTimeline: DEFAULT_JOUR_J_TIMELINE,
  jourJKit: DEFAULT_JOUR_J_KIT,
  marketplaceSavedIds: [],
  profil: {
    brideName: "",
    city: "",
    weddingDate: "",
    language: "fr",
    notificationsEnabled: true,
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

const LEGACY_TO_CATEGORY_ID: Record<StoreTrousseauCategory, string> = {
  tenues: "vetements_robes",
  chaussures_sacs: "chaussures_sacs",
  bijoux: "hijabs_accessoires",
  beaute: "beaute_soins",
  linge_literie: "ma_literie",
  maison_decor: "maison_decoration",
};

function mapLegacyCategoryId(
  catId: string | undefined,
  itemName: string,
  legacyCategory: StoreTrousseauCategory
): string {
  if (catId === "maison") {
    const lower = itemName.toLowerCase();
    if (
      lower.includes("serviette") ||
      lower.includes("bain") ||
      lower.includes("peignoir")
    ) {
      return "bain_linge";
    }
    if (
      lower.includes("service") ||
      lower.includes("assiette") ||
      lower.includes("vaisselle") ||
      lower.includes("cuisine")
    ) {
      return "vaisselle_cuisine";
    }
    return "maison_decoration";
  }
  if (catId === "decoration") {
    return "maison_decoration";
  }
  return catId || LEGACY_TO_CATEGORY_ID[legacyCategory] || "vetements_robes";
}

function normalizeTrousseauItem(raw: StoreTrousseauItem): StoreTrousseauItem {
  const normalizedVariants =
    Array.isArray(raw.variants) && raw.variants.length > 0
      ? raw.variants.map((v) => normalizeVariant(v))
      : undefined;

  const breakdown = computeItemBreakdown({
    quantity: raw.quantity,
    recommendedQty: raw.recommendedQty,
    ownedQty: raw.ownedQty,
    status: raw.status,
    purchased: raw.purchased,
    variants: normalizedVariants,
  });

  const estimatedPriceDA = Math.max(
    0,
    raw.estimatedPriceDA ?? raw.priceDA ?? 0
  );
  const actualPriceDA = Math.max(
    0,
    raw.actualPriceDA ?? (breakdown.purchased ? raw.priceDA ?? 0 : 0)
  );

  const primaryVariant = normalizedVariants?.[0];

  return {
    ...raw,
    categoryId:
      raw.categoryId || LEGACY_TO_CATEGORY_ID[raw.category] || "vetements_robes",
    quantity: breakdown.totalQty,
    recommendedQty: breakdown.totalQty,
    ownedQty: breakdown.acheteQty,
    estimatedPriceDA,
    actualPriceDA,
    priceDA: actualPriceDA > 0 ? actualPriceDA : estimatedPriceDA,
    purchased: breakdown.purchased,
    status: breakdown.status,
    color: primaryVariant?.color || raw.color,
    colorHex: primaryVariant?.colorHex || raw.colorHex,
    size: primaryVariant?.size || raw.size,
    variants: normalizedVariants,
  };
}

function loadStoreFromStorage(): FarhatiStoreData {
  try {
    const raw = localStorage.getItem(FARHATI_STORE_KEY);
    if (!raw) return EMPTY_FARHATI_STORE;
    const parsed = JSON.parse(raw) as Partial<FarhatiStoreData>;

    const rawTrousseau = Array.isArray(parsed.trousseau)
      ? parsed.trousseau
      : [];
    const shouldSeedInitial =
      !parsed.trousseauInitialized && rawTrousseau.length === 0;

    const existingCats = Array.isArray(parsed.trousseauCategories)
      ? parsed.trousseauCategories
      : [];
    const hasMigratedAlgerianCats =
      Boolean(parsed.trousseauCategoriesInitialized) ||
      existingCats.some((c) => c?.id === "tenues_traditionnelles");

    let mergedCats: TrousseauCategoryDef[];
    if (hasMigratedAlgerianCats && existingCats.length > 0) {
      mergedCats = existingCats.filter(
        (cat) => cat && typeof cat.id === "string" && typeof cat.label === "string"
      );
    } else {
      mergedCats = [...DEFAULT_TROUSSEAU_CATEGORIES];
      for (const cat of existingCats) {
        if (
          cat &&
          typeof cat.id === "string" &&
          cat.isCustom &&
          !mergedCats.some((c) => c.id === cat.id)
        ) {
          mergedCats.push(cat);
        }
      }
    }

    const trousseau = shouldSeedInitial
      ? INITIAL_TROUSSEAU_ITEMS
      : rawTrousseau.map((rawItem) => {
          const mappedCategoryId = hasMigratedAlgerianCats
            ? rawItem.categoryId
            : mapLegacyCategoryId(
                rawItem.categoryId,
                rawItem.name || "",
                rawItem.category
              );
          return normalizeTrousseauItem({
            ...rawItem,
            categoryId: mappedCategoryId,
          });
        });

    return {
      trousseau,
      trousseauLooks: Array.isArray(parsed.trousseauLooks)
        ? parsed.trousseauLooks.filter((look) => look && typeof look.id === "string" && Array.isArray(look.itemIds))
        : [],
      trousseauCategories: mergedCats,
      trousseauCategoriesInitialized: true,
      trousseauBudgetDA:
        typeof parsed.trousseauBudgetDA === "number" &&
        Number.isFinite(parsed.trousseauBudgetDA)
          ? Math.max(0, parsed.trousseauBudgetDA)
          : EMPTY_FARHATI_STORE.trousseauBudgetDA,
      beddingMeasures: {
        bedSize:
          parsed.beddingMeasures?.bedSize ||
          EMPTY_FARHATI_STORE.beddingMeasures.bedSize,
        mattressSize:
          parsed.beddingMeasures?.mattressSize ||
          EMPTY_FARHATI_STORE.beddingMeasures.mattressSize,
      },
      trousseauInitialized: true,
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
      inspirations: Array.isArray(parsed.inspirations)
        ? parsed.inspirations
        : INITIAL_FARHATI_STATE.inspirations,
      customInspirationCategories: Array.isArray(parsed.customInspirationCategories)
        ? parsed.customInspirationCategories
        : [],
      customLists: Array.isArray(parsed.customLists) ? parsed.customLists : [],
      collaborators: [],
      preferences: {
        ...EMPTY_FARHATI_STORE.preferences,
        ...(parsed.preferences || {}),
        favoriteColors: Array.isArray(parsed.preferences?.favoriteColors)
          ? parsed.preferences.favoriteColors
          : [],
      },
      notifications: Array.isArray(parsed.notifications)
        ? parsed.notifications
        : EMPTY_FARHATI_STORE.notifications,
      notificationState: {
        readIds: Array.isArray(parsed.notificationState?.readIds)
          ? parsed.notificationState.readIds
          : [],
        lastGentleReminderDate: parsed.notificationState?.lastGentleReminderDate,
        settings: {
          ...DEFAULT_NOTIFICATION_STATE.settings,
          ...(parsed.notificationState?.settings || {}),
        },
      },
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
      jourJTimeline: Array.isArray(parsed.jourJTimeline)
        ? parsed.jourJTimeline
        : EMPTY_FARHATI_STORE.jourJTimeline,
      jourJKit: Array.isArray(parsed.jourJKit)
        ? parsed.jourJKit
        : EMPTY_FARHATI_STORE.jourJKit,
      marketplaceSavedIds: Array.isArray(parsed.marketplaceSavedIds)
        ? parsed.marketplaceSavedIds
        : [],
      profil: {
        ...EMPTY_FARHATI_STORE.profil,
        ...(parsed.profil || {}),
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
        collaborators: [],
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
      (item) => item.purchased || item.status === "achete"
    ).length;
    const trousseauPercent =
      trousseauTotalItems > 0
        ? Math.round((trousseauPurchasedCount / trousseauTotalItems) * 100)
        : 0;

    const trousseauSpentDA = data.trousseau
      .filter((item) => item.purchased || item.status === "achete")
      .reduce((sum, item) => {
        const unitActual =
          item.actualPriceDA && item.actualPriceDA > 0
            ? item.actualPriceDA
            : Math.max(0, item.priceDA);
        const qty = Math.max(1, item.ownedQty || item.quantity || 1);
        return sum + unitActual * qty;
      }, 0);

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
      // Budget readiness rises when spending stays planned within total budget
      activePillars.push(totalSpentDA > 0 ? Math.min(100, budgetUsedPercent) : 0);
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
      favoriteInspirationsCount: data.inspirations.filter((i) => i.saved).length,
      unreadNotificationsCount: computeNotifications(data).filter(
        (notification) => !notification.isRead
      ).length,
      overallPreparationPercent,
    };
  }, [data]);

  const value = useMemo<FarhatiStoreContextValue>(
    () => ({
      data,
      stats,
      setCollaboratorIds: (ids) =>
        setData((prev) =>
          prev.collaborators.length === ids.length &&
          prev.collaborators.every((id, index) => id === ids[index])
            ? prev
            : { ...prev, collaborators: ids }
        ),
      addTrousseauItem: (item) =>
        setData((prev) => {
          const normalized = normalizeTrousseauItem({
            ...item,
            id: `tr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            createdAt: new Date().toISOString().slice(0, 10),
          });
          return {
            ...prev,
            trousseauInitialized: true,
  trousseauCategoriesInitialized: true,
            trousseau: [normalized, ...prev.trousseau],
          };
        }),
      updateTrousseauItem: (id, patch) =>
        setData((prev) => ({
          ...prev,
          trousseau: prev.trousseau.map((item) => {
            if (item.id !== id) return item;
            const merged = { ...item, ...patch };
            if (patch.status !== undefined) {
              merged.purchased = patch.status === "achete";
            } else if (patch.purchased !== undefined) {
              merged.status = patch.purchased ? "achete" : "a_acheter";
            }
            return normalizeTrousseauItem(merged);
          }),
        })),
      toggleTrousseauPurchased: (id) =>
        setData((prev) => ({
          ...prev,
          trousseau: prev.trousseau.map((item) => {
            if (item.id !== id) return item;
            const nextPurchased = !item.purchased;
            const nextStatus: TrousseauItemStatus = nextPurchased
              ? "achete"
              : "a_acheter";
            if (Array.isArray(item.variants) && item.variants.length > 0) {
              return normalizeTrousseauItem({
                ...item,
                status: nextStatus,
                purchased: nextPurchased,
                variants: item.variants.map((v) => ({
                  ...v,
                  status: nextStatus,
                })),
              });
            }
            const recommendedQty = Math.max(
              1,
              item.recommendedQty ?? item.quantity ?? 1
            );
            return normalizeTrousseauItem({
              ...item,
              purchased: nextPurchased,
              status: nextStatus,
              ownedQty: nextPurchased ? recommendedQty : 0,
            });
          }),
        })),
      updateTrousseauVariantStatus: (itemId, variantId, status) =>
        setData((prev) => ({
          ...prev,
          trousseau: prev.trousseau.map((item) => {
            if (item.id !== itemId || !Array.isArray(item.variants)) {
              return item;
            }
            const nextVariants = item.variants.map((v) =>
              v.id === variantId ? { ...v, status } : v
            );
            return normalizeTrousseauItem({
              ...item,
              variants: nextVariants,
            });
          }),
        })),
      deleteTrousseauItem: (id) =>
        setData((prev) => ({
          ...prev,
          trousseau: prev.trousseau.filter((item) => item.id !== id),
          trousseauLooks: removeTrousseauItemReference(prev.trousseauLooks, id),
        })),
      addTrousseauLook: (look) =>
        setData((prev) => ({
          ...prev,
          trousseauLooks: [
            { ...look, id: `look-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, createdAt: new Date().toISOString() },
            ...prev.trousseauLooks,
          ],
        })),
      updateTrousseauLook: (id, patch) =>
        setData((prev) => ({
          ...prev,
          trousseauLooks: updateTrousseauLookRecord(prev.trousseauLooks, id, patch),
        })),
      deleteTrousseauLook: (id) =>
        setData((prev) => ({ ...prev, trousseauLooks: prev.trousseauLooks.filter((look) => look.id !== id) })),
      addTrousseauCategory: (label) => {
        const cleanLabel = label.trim();
        const slug = cleanLabel
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/[^a-z0-9]+/g, "_")
          .replace(/^_|_$/g, "");
        const newCat: TrousseauCategoryDef = {
          id: `custom_${slug || "cat"}_${Date.now().toString(36)}`,
          label: cleanLabel,
          legacyCategory: "maison_decor",
          imageKey: "custom",
          isCustom: true,
        };
        setData((prev) => ({
          ...prev,
          trousseauCategoriesInitialized: true,
          trousseauCategories: [...prev.trousseauCategories, newCat],
        }));
        return newCat;
      },
      renameTrousseauCategory: (categoryId, label) => {
        const clean = label.trim();
        if (!clean) return;
        setData((prev) => ({
          ...prev,
          trousseauCategoriesInitialized: true,
          trousseauCategories: prev.trousseauCategories.map((c) =>
            c.id === categoryId ? { ...c, label: clean, isRenamed: true } : c
          ),
        }));
      },
      deleteTrousseauCategory: (categoryId) =>
        setData((prev) => ({
          ...prev,
          trousseauCategoriesInitialized: true,
          trousseauCategories: prev.trousseauCategories.filter(
            (c) => c.id !== categoryId
          ),
          trousseau: prev.trousseau.filter(
            (item) => item.categoryId !== categoryId
          ),
        })),
      moveTrousseauCategory: (categoryId, direction) =>
        setData((prev) => {
          const list = [...prev.trousseauCategories];
          const idx = list.findIndex((c) => c.id === categoryId);
          if (idx === -1) return prev;
          const targetIdx = direction === "up" ? idx - 1 : idx + 1;
          if (targetIdx < 0 || targetIdx >= list.length) return prev;
          const [moved] = list.splice(idx, 1);
          list.splice(targetIdx, 0, moved);
          return {
            ...prev,
            trousseauCategoriesInitialized: true,
            trousseauCategories: list,
          };
        }),
      setTrousseauBudgetDA: (amountDA) =>
        setData((prev) => ({
          ...prev,
          trousseauBudgetDA: Math.max(0, amountDA),
        })),
      updateBeddingMeasures: (measures) =>
        setData((prev) => ({
          ...prev,
          beddingMeasures: measures,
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
          notificationState: {
            ...prev.notificationState,
            readIds: prev.notificationState.readIds.filter(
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
      toggleInspirationSaved: (id) =>
        setData((prev) => ({
          ...prev,
          inspirations: prev.inspirations.map((item) =>
            item.id === id ? { ...item, saved: !item.saved } : item
          ),
        })),
      addInspiration: (item, createdByUserId) =>
        (setData((prev) => ({
          ...prev,
          inspirations: [
            {
              ...item,
              id: `in-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              customCreated: Boolean(createdByUserId),
              ...(createdByUserId ? { createdByUserId } : {}),
            },
            ...prev.inspirations,
          ],
        })), true),
      updateInspiration: (id, patch) => {
        if (!data.inspirations.some((item) => item.id === id)) return false;
        setData((prev) => ({ ...prev, inspirations: prev.inspirations.map((item) => item.id === id ? { ...item, ...patch } : item) }));
        return true;
      },
      deleteInspiration: (id, createdByUserId) => {
        const item = data.inspirations.find((entry) => entry.id === id);
        if (
          !createdByUserId ||
          item?.createdByUserId !== createdByUserId
        ) {
          return false;
        }
        setData((prev) => ({
          ...prev,
          inspirations: prev.inspirations.filter(
            (entry) =>
              entry.id !== id || entry.createdByUserId !== createdByUserId
          ),
        }));
        return true;
      },
      updateInspirationNote: (id, note) => setData((prev) => ({ ...prev, inspirations: prev.inspirations.map((item) => item.id === id ? { ...item, personalNote: note || undefined } : item) })),
      addCustomInspirationCategory: (name) => {
        const id = `insp-cat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        setData((prev) => ({ ...prev, customInspirationCategories: [...prev.customInspirationCategories, { id, name }] }));
        return id;
      },
      renameCustomInspirationCategory: (id, name) => {
        if (!data.customInspirationCategories.some((item) => item.id === id)) return false;
        setData((prev) => ({ ...prev, customInspirationCategories: prev.customInspirationCategories.map((item) => item.id === id ? { ...item, name } : item) }));
        return true;
      },
      deleteCustomInspirationCategory: (id, moveInspirations, createdByUserId) => {
        if (!data.customInspirationCategories.some((item) => item.id === id)) return false;
        const categoryInspirations = data.inspirations.filter(
          (item) => item.customCategoryId === id
        );
        if (
          !createdByUserId ||
          categoryInspirations.some(
            (item) => item.createdByUserId !== createdByUserId
          )
        ) {
          return false;
        }
        setData((prev) => ({
          ...prev,
          customInspirationCategories: prev.customInspirationCategories.filter((item) => item.id !== id),
          inspirations: moveInspirations
            ? prev.inspirations.map((item) => item.customCategoryId === id ? { ...item, customCategoryId: undefined } : item)
            : prev.inspirations.filter((item) => item.customCategoryId !== id),
        }));
        return true;
      },
      addCustomListItem: (listId, label) => {
        const clean = label.trim();
        if (!clean) return;
        setData((prev) => ({ ...prev, customLists: prev.customLists.map((list) => list.id === listId ? { ...list, items: [...list.items, { id: `list-item-${Date.now()}`, label: clean, checked: false }] } : list) }));
      },
      updatePreferences: (patch) => setData((prev) => ({ ...prev, preferences: { ...prev.preferences, ...patch } })),
      changePassword: (currentPassword, newPassword) => {
        const account = data.accounts.find((item) => item.id === data.session?.accountId);
        if (!account) return { ok: false, error: "Aucun compte actif." };
        if (account.password !== currentPassword) return { ok: false, error: "Mot de passe actuel incorrect." };
        if (newPassword.length < 6) return { ok: false, error: "Le mot de passe doit contenir au moins 6 caractères." };
        setData((prev) => ({ ...prev, accounts: prev.accounts.map((item) => item.id === account.id ? { ...item, password: newPassword } : item) }));
        return { ok: true };
      },
      toggleNotificationRead: (id) =>
        setData((prev) => ({
          ...prev,
          notifications: prev.notifications.map((nf) =>
            nf.id === id ? { ...nf, read: !nf.read } : nf
          ),
        })),
      markNotificationRead: (id) =>
        setData((prev) => {
          if (prev.notificationState.readIds.includes(id)) return prev;
          return {
            ...prev,
            notificationState: {
              ...prev.notificationState,
              readIds: [...prev.notificationState.readIds, id],
            },
          };
        }),
      markAllNotificationsRead: (ids) =>
        setData((prev) => {
          if (Array.isArray(ids)) {
            if (ids.length === 0) return prev;
            const nextSet = new Set([...prev.notificationState.readIds, ...ids]);
            if (nextSet.size === prev.notificationState.readIds.length) {
              return prev;
            }
            return {
              ...prev,
              notificationState: {
                ...prev.notificationState,
                readIds: Array.from(nextSet),
              },
            };
          }
          return {
            ...prev,
            notifications: prev.notifications.map((nf) => ({
              ...nf,
              read: true,
            })),
          };
        }),
      markGentleReminderShown: (dateKey) =>
        setData((prev) => {
          if (prev.notificationState.lastGentleReminderDate === dateKey) {
            return prev;
          }
          return {
            ...prev,
            notificationState: {
              ...prev.notificationState,
              lastGentleReminderDate: dateKey,
            },
          };
        }),
      updateNotificationSettings: (patch) =>
        setData((prev) => ({
          ...prev,
          notificationState: {
            ...prev.notificationState,
            settings: {
              ...prev.notificationState.settings,
              ...patch,
            },
          },
        })),
      addNotification: (n) =>
        setData((prev) => ({
          ...prev,
          notifications: [
            {
              ...n,
              id: `nf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            },
            ...prev.notifications,
          ],
        })),
      deleteNotification: (id) =>
        setData((prev) => ({
          ...prev,
          notifications: prev.notifications.filter((nf) => nf.id !== id),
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
      toggleJourJStep: (id) =>
        setData((prev) => ({
          ...prev,
          jourJTimeline: prev.jourJTimeline.map((step) =>
            step.id === id ? { ...step, done: !step.done } : step
          ),
        })),
      addJourJStep: (step) =>
        setData((prev) => ({
          ...prev,
          jourJTimeline: [
            ...prev.jourJTimeline,
            {
              ...step,
              id: `jj-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            },
          ].sort((a, b) => a.time.localeCompare(b.time)),
        })),
      deleteJourJStep: (id) =>
        setData((prev) => ({
          ...prev,
          jourJTimeline: prev.jourJTimeline.filter((s) => s.id !== id),
        })),
      toggleJourJKitItem: (id) =>
        setData((prev) => ({
          ...prev,
          jourJKit: prev.jourJKit.map((item) =>
            item.id === id ? { ...item, packed: !item.packed } : item
          ),
        })),
      addJourJKitItem: (label) => {
        const clean = label.trim();
        if (!clean) return;
        setData((prev) => ({
          ...prev,
          jourJKit: [
            ...prev.jourJKit,
            {
              id: `kit-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              label: clean,
              packed: false,
            },
          ],
        }));
      },
      toggleMarketplaceSaved: (vendorId) =>
        setData((prev) => {
          const exists = prev.marketplaceSavedIds.includes(vendorId);
          return {
            ...prev,
            marketplaceSavedIds: exists
              ? prev.marketplaceSavedIds.filter((id) => id !== vendorId)
              : [...prev.marketplaceSavedIds, vendorId],
          };
        }),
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
            brideName: prev.profil.brideName || matched.name,
            weddingDate: prev.profil.weddingDate || matched.weddingDate || "",
          },
        }));
        return { ok: true, session };
      },
      syncExternalSession: (session) =>
        setData((prev) => {
          if (
            prev.session?.accountId === session?.accountId &&
            prev.session?.name === session?.name
          ) {
            return prev;
          }
          return {
            ...prev,
            session,
          };
        }),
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
        const wantsPasswordChange =
          !!input.currentPassword || !!input.newPassword;

        if (!currentAccount) {
          if (wantsPasswordChange) {
            return {
              ok: false,
              error:
                "La modification du mot de passe s'effectue via « Mot de passe oublié » pour ce compte.",
              field: "currentPassword",
            };
          }
          setData((prev) => ({
            ...prev,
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
  const ctx = React.useContext(FarhatiStoreContext);
  if (!ctx) {
    throw new Error(
      "useFarhatiStore doit être utilisé à l'intérieur de FarhatiStoreProvider"
    );
  }
  return ctx;
}
