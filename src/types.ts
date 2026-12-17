import type { ArtworkType } from "./components/FarhatiArtwork";

export type Language = "fr" | "ar" | "en";

export type PhotoCategory =
  | "robes"
  | "vetements"
  | "chaussures"
  | "sacs"
  | "bijoux"
  | "beaute"
  | "maquillage"
  | "parfums"
  | "linge"
  | "literie"
  | "decoration"
  | "menager";

export type ScreenId =
  | "splash"
  | "welcome"
  | "dashboard"
  | "checklist"
  | "trousseau"
  | "budget"
  | "planning"
  | "notes"
  | "inspiration"
  | "collaborators"
  | "profile"
  | "language"
  | "notifications"
  | "confirmation";

export interface ChecklistTask {
  id: string;
  title: string;
  dueDate: string;
  category: "venue" | "outfits" | "catering" | "decor" | "beauty" | "admin";
  completed: boolean;
}

export type TrousseauCategory =
  | "outfits"
  | "shoes_bags"
  | "jewelry"
  | "beauty"
  | "home_linens"
  | "home_decor";

export interface TrousseauItem {
  id: string;
  name: string;
  category: TrousseauCategory;
  quantity: number;
  priceDA: number;
  purchased: boolean;
  artwork: ArtworkType;
  photoKey: PhotoCategory;
}

export type BudgetCategory =
  | "outfits"
  | "venue"
  | "catering"
  | "decor"
  | "beauty"
  | "other";

export interface BudgetExpense {
  id: string;
  title: string;
  category: BudgetCategory;
  amountDA: number;
  date: string;
  paid: boolean;
}

export interface WeddingEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  time: string;
  location: string;
  artwork: ArtworkType;
  photoKey?: PhotoCategory;
}

export interface PersonalNote {
  id: string;
  title: string;
  content: string;
  updatedAt: string;
  categoryLabel: string;
  artwork?: ArtworkType;
  photoKey?: PhotoCategory;
}

export interface InspirationItem {
  id: string;
  title: string;
  category:
    | "decor" | "dresses" | "makeup" | "traditions"
    | "robes_pudiques" | "tenues_elegantes" | "hijabs_accessoires"
    | "chaussures_sacs" | "deco_mariage" | "deco_chambre"
    | "fleurs_bouquets" | "organisation_maison";
  paletteNote: string;
  titleTranslations?: Partial<Record<Language, string>>;
  descriptionTranslations?: Partial<Record<Language, string>>;
  imageUrl?: string;
  artwork?: ArtworkType;
  photoKey: PhotoCategory;
  customPhotoDataUrl?: string;
  personalNote?: string;
  customCategoryId?: string;
  customCreated?: boolean;
  createdByUserId?: string;
  saved: boolean;
}

export type CollaboratorRole = "owner" | "admin" | "editor" | "viewer";

export interface CollaboratorMember {
  id: string;
  name: string;
  relation: string;
  role: CollaboratorRole;
  avatar: "bride" | "mom" | "sister" | "aunt";
  sharedLists: Array<"trousseau" | "budget" | "planning" | "checklist">;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  date: string;
  read: boolean;
  type: "reminder" | "budget" | "family";
}

export interface BrideProfile {
  name: string;
  city: string;
  weddingDate: string;
  totalBudgetDA: number;
  notificationsEnabled: boolean;
}

export interface AIRecommendation {
  title: string;
  category: string;
  description: string;
  estimatedImpactDA?: string;
}

export interface AIRecommendationsResult {
  summary: string;
  recommendations: AIRecommendation[];
  closingTip: string;
}

export interface FarhatiState {
  language: Language;
  profile: BrideProfile;
  tasks: ChecklistTask[];
  trousseau: TrousseauItem[];
  expenses: BudgetExpense[];
  events: WeddingEvent[];
  notes: PersonalNote[];
  inspirations: InspirationItem[];
  collaborators: CollaboratorMember[];
  notifications: AppNotification[];
}
