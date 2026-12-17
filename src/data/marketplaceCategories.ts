import type { PhotoCategory } from "../types";
import type {
  StoreBudgetCategory,
  StoreTrousseauCategory,
} from "../store/farhatiStore";

export type MarketplaceCategoryId =
  | "dresses_outfits"
  | "karakou_caftan"
  | "beauty_makeup"
  | "hairdressers"
  | "wedding_halls"
  | "photographers"
  | "florists"
  | "decorations"
  | "cake_pastry"
  | "caterers"
  | "jewelry"
  | "furniture_appliances"
  | "trousseau_shops"
  | "wedding_planners"
  | "artisans";

export interface MarketplaceCategoryDef {
  id: MarketplaceCategoryId;
  labels: {
    fr: string;
    en: string;
    ar: string;
  };
  /** Search terms used when querying Google Places API */
  placesQuery: string;
  markerColor: string;
  photoCategory: PhotoCategory;
  budgetCategory: StoreBudgetCategory;
  trousseauCategory: StoreTrousseauCategory;
}

export const MARKETPLACE_CATEGORIES: MarketplaceCategoryDef[] = [
  {
    id: "dresses_outfits",
    labels: {
      fr: "Robes de mariée & soirée",
      en: "Wedding & Evening Dresses",
      ar: "فساتين الزفاف والسهرة",
    },
    placesQuery: "robe de mariée robe soiree boutique mariage",
    markerColor: "#B5546A",
    photoCategory: "robes",
    budgetCategory: "trousseau",
    trousseauCategory: "tenues",
  },
  {
    id: "karakou_caftan",
    labels: {
      fr: "Karakou, Caftan & Tasdira",
      en: "Karakou, Caftan & Tasdira",
      ar: "الكراكو، القفطان والتصديرة",
    },
    placesQuery: "karakou caftan tasdira tenue traditionnelle algerienne",
    markerColor: "#9A3434",
    photoCategory: "vetements",
    budgetCategory: "trousseau",
    trousseauCategory: "tenues",
  },
  {
    id: "beauty_makeup",
    labels: {
      fr: "Beauté & Maquillage",
      en: "Beauty & Makeup Artists",
      ar: "صالونات التجميل والمكياج",
    },
    placesQuery: "salon de beauté maquillage mariée",
    markerColor: "#C86E7C",
    photoCategory: "maquillage",
    budgetCategory: "beaute",
    trousseauCategory: "beaute",
  },
  {
    id: "hairdressers",
    labels: {
      fr: "Coiffure",
      en: "Hairdressers",
      ar: "تصفيف الشعر",
    },
    placesQuery: "coiffure femme mariée salon coiffure",
    markerColor: "#9E5D76",
    photoCategory: "beaute",
    budgetCategory: "beaute",
    trousseauCategory: "beaute",
  },
  {
    id: "wedding_halls",
    labels: {
      fr: "Salles des fêtes",
      en: "Wedding Halls",
      ar: "قاعات الأفراح",
    },
    placesQuery: "salle des fetes mariage reception",
    markerColor: "#355B46",
    photoCategory: "decoration",
    budgetCategory: "salle",
    trousseauCategory: "maison_decor",
  },
  {
    id: "photographers",
    labels: {
      fr: "Photo & Vidéo",
      en: "Photographers & Video",
      ar: "التصوير الفوتوغرافي والفيديو",
    },
    placesQuery: "photographe mariage studio photo video",
    markerColor: "#4A6B5C",
    photoCategory: "decoration",
    budgetCategory: "autre",
    trousseauCategory: "maison_decor",
  },
  {
    id: "florists",
    labels: {
      fr: "Fleuristes",
      en: "Florists",
      ar: "محلات الزهور",
    },
    placesQuery: "fleuriste bouquet mariage fleurs",
    markerColor: "#6F8F72",
    photoCategory: "decoration",
    budgetCategory: "decoration",
    trousseauCategory: "maison_decor",
  },
  {
    id: "decorations",
    labels: {
      fr: "Décoration mariage",
      en: "Wedding Decorations",
      ar: "ديكور الزفاف",
    },
    placesQuery: "decoration mariage evenementiel",
    markerColor: "#C6A66B",
    photoCategory: "decoration",
    budgetCategory: "decoration",
    trousseauCategory: "maison_decor",
  },
  {
    id: "cake_pastry",
    labels: {
      fr: "Pâtisserie & Gâteaux",
      en: "Cake & Pastry Shops",
      ar: "الحلويات وكعك الزفاف",
    },
    placesQuery: "patisserie gateaux traditionnels mariage piece montee",
    markerColor: "#C27D5C",
    photoCategory: "menager",
    budgetCategory: "traiteur",
    trousseauCategory: "maison_decor",
  },
  {
    id: "caterers",
    labels: {
      fr: "Traiteurs",
      en: "Caterers",
      ar: "متعهدو الطعام",
    },
    placesQuery: "traiteur mariage reception",
    markerColor: "#A66A3E",
    photoCategory: "menager",
    budgetCategory: "traiteur",
    trousseauCategory: "maison_decor",
  },
  {
    id: "jewelry",
    labels: {
      fr: "Bijoux & Accessoires",
      en: "Jewelry & Accessories",
      ar: "المجوهرات والإكسسوارات",
    },
    placesQuery: "bijouterie or parure mariage",
    markerColor: "#B6893F",
    photoCategory: "bijoux",
    budgetCategory: "trousseau",
    trousseauCategory: "bijoux",
  },
  {
    id: "furniture_appliances",
    labels: {
      fr: "Meubles & Électroménager",
      en: "Furniture & Appliances",
      ar: "الأثاث والأجهزة المنزلية",
    },
    placesQuery: "meubles electromenager maison",
    markerColor: "#5B6F63",
    photoCategory: "literie",
    budgetCategory: "decoration",
    trousseauCategory: "linge_literie",
  },
  {
    id: "trousseau_shops",
    labels: {
      fr: "Boutiques Trousseau",
      en: "Trousseau Shops",
      ar: "محلات جهاز العروس",
    },
    placesQuery: "trousseau mariée linge de maison literie",
    markerColor: "#7A9175",
    photoCategory: "linge",
    budgetCategory: "trousseau",
    trousseauCategory: "linge_literie",
  },
  {
    id: "wedding_planners",
    labels: {
      fr: "Wedding Planners",
      en: "Wedding Planners",
      ar: "منظمو حفلات الزفاف",
    },
    placesQuery: "wedding planner organisateur mariage",
    markerColor: "#334A34",
    photoCategory: "decoration",
    budgetCategory: "autre",
    trousseauCategory: "maison_decor",
  },
  {
    id: "artisans",
    labels: {
      fr: "Artisans locaux",
      en: "Handmade & Local Artisans",
      ar: "الحرفيون المحليون",
    },
    placesQuery: "artisanat traditionnel broderie fetla handmade",
    markerColor: "#8F6F30",
    photoCategory: "vetements",
    budgetCategory: "trousseau",
    trousseauCategory: "tenues",
  },
];

export const MARKETPLACE_CATEGORY_MAP: Record<
  MarketplaceCategoryId,
  MarketplaceCategoryDef
> = MARKETPLACE_CATEGORIES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<MarketplaceCategoryId, MarketplaceCategoryDef>
);
