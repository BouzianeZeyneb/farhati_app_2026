import type {
  AppNotification,
  CollaboratorMember,
  PhotoCategory,
} from "../types";

export type StoreTrousseauCategory =
  | "vetements"
  | "hijabs"
  | "chaussures_sacs"
  | "beaute"
  | "literie"
  | "maison";

export type TrousseauItemStatus = "a_acheter" | "achete" | "reserve";

export interface StoreTrousseauItem {
  id: string;
  name: string;
  category: StoreTrousseauCategory;
  subCategory?: string;
  recommendedQty: number;
  ownedQty: number;
  /** @deprecated kept for compatibility, equals ownedQty */
  quantity: number;
  color: string;
  estimatedPriceDA: number;
  actualPriceDA: number;
  /** @deprecated kept for compatibility, equals estimatedPriceDA or actualPriceDA */
  priceDA: number;
  status: TrousseauItemStatus;
  /** @deprecated kept for compatibility, equals status === 'achete' */
  purchased: boolean;
  photoKey?: PhotoCategory;
  customPhotoDataUrl?: string;
  notes?: string;
  sharedWithFamily?: boolean;
  createdAt: string;
}

export type StoreBudgetCategory =
  | "vetements"
  | "hijabs"
  | "chaussures_sacs"
  | "beaute"
  | "literie"
  | "maison"
  | "salle"
  | "traiteur"
  | "decoration"
  | "autre";

export interface StoreBudgetExpense {
  id: string;
  title: string;
  category: StoreBudgetCategory;
  estimatedAmountDA: number;
  actualAmountDA: number;
  /** @deprecated kept for compatibility */
  amountDA: number;
  date: string;
  paid: boolean;
  notes?: string;
}

export interface StoreBeddingDimensions {
  bedLengthCm: string;
  bedWidthCm: string;
  mattressSize: string;
  pillowSize: string;
  blanketSize: string;
  notes?: string;
}

export type StoreTaskCategory =
  | "trousseau"
  | "salle"
  | "traiteur"
  | "decoration"
  | "beaute"
  | "literie"
  | "administratif";

export interface StoreTaskItem {
  id: string;
  title: string;
  description?: string;
  dueDate: string;
  category: StoreTaskCategory;
  priority: "haute" | "moyenne" | "basse";
  status: "a_faire" | "en_cours" | "terminee";
  completed: boolean;
  sharedWithFamily?: boolean;
  createdAt: string;
}

export type StoreEventType =
  | "rendez_vous"
  | "achat"
  | "essayage"
  | "echeance"
  | "ceremonie";

export interface StoreEventItem {
  id: string;
  title: string;
  type: StoreEventType;
  date: string;
  time: string;
  location: string;
  priority: "haute" | "moyenne" | "basse";
  reminderEnabled: boolean;
  photoKey?: PhotoCategory;
  notes?: string;
}

export interface StoreNoteItem {
  id: string;
  title: string;
  content: string;
  category: string;
  date: string;
  updatedAt: string;
}

export type InspirationCategoryId =
  | "makeup"
  | "robes_pudiques"
  | "tenues_elegantes"
  | "hijabs_accessoires"
  | "chaussures_sacs"
  | "deco_mariage"
  | "deco_chambre"
  | "fleurs_bouquets"
  | "organisation_maison";

export interface StoreInspirationItem {
  id: string;
  title: string;
  category: InspirationCategoryId;
  paletteNote: string;
  photoKey: PhotoCategory;
  customPhotoDataUrl?: string;
  saved: boolean;
  personalNote?: string;
}

export interface StoreGoalItem {
  id: string;
  title: string;
  completed: boolean;
  targetDate?: string;
}

export interface StoreCustomList {
  id: string;
  title: string;
  items: Array<{ id: string; label: string; checked: boolean }>;
}

export interface StorePersonalPreferences {
  favoriteColors: string[];
  modestStyle: string;
  skincareHairNote: string;
}

export interface StoreAIMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  recommendations?: Array<{
    title: string;
    category: string;
    description: string;
    estimatedImpactDA?: string;
  }>;
  closingTip?: string;
}

export interface StoreActivityItem {
  id: string;
  label: string;
  category: string;
  date: string;
}

export const MOTIVATIONAL_QUOTES: Array<{ fr: string; ar: string }> = [
  {
    fr: "Chaque détail de ton trousseau raconte une histoire de bonheur et le début d'une plus belle vie.",
    ar: "كل تفصيل في جهازك يحكي قصة سعادة وبداية أجمل حياة جديدة.",
  },
  {
    fr: "Une nouvelle histoire de joie commence avec un sourire et de la sérénité.",
    ar: "حكاية فرح جديدة تبدأ بابتسامة وطمأنينة قلب.",
  },
  {
    fr: "Ton trousseau, ton style, ton bonheur.",
    ar: "جهازك، أناقتك، وفرحتك.",
  },
  {
    fr: "Chaque étape accomplie te rapproche de ton grand jour.",
    ar: "كل خطوة تنجزينها تقرّبك أكثر إلى يومك الكبير.",
  },
];

export const TROUSSEAU_CATEGORY_META: Array<{
  id: StoreTrousseauCategory;
  code: string;
  labelFr: string;
  labelAr: string;
  photoKey: PhotoCategory;
}> = [
  {
    id: "vetements",
    code: "A",
    labelFr: "Vêtements",
    labelAr: "الألبسة",
    photoKey: "vetements",
  },
  {
    id: "hijabs",
    code: "B",
    labelFr: "Hijabs & accessoires",
    labelAr: "الحجاب والإكسسوارات",
    photoKey: "bijoux",
  },
  {
    id: "chaussures_sacs",
    code: "C",
    labelFr: "Chaussures & sacs",
    labelAr: "الأحذية والحقائب",
    photoKey: "chaussures",
  },
  {
    id: "beaute",
    code: "D",
    labelFr: "Beauté & soins",
    labelAr: "الجمال والعناية",
    photoKey: "beaute",
  },
  {
    id: "literie",
    code: "E",
    labelFr: "Literie",
    labelAr: "الأفرشة",
    photoKey: "literie",
  },
  {
    id: "maison",
    code: "F",
    labelFr: "Maison & organisation",
    labelAr: "المنزل والتنظيم",
    photoKey: "decoration",
  },
];

export const INSPIRATION_CATEGORY_META: Array<{
  id: InspirationCategoryId;
  labelFr: string;
  labelAr: string;
}> = [
  { id: "makeup", labelFr: "Beauté & maquillage", labelAr: "الجمال والمكياج" },
  { id: "robes_pudiques", labelFr: "Robes de mariée pudiques", labelAr: "فساتين زفاف محتشمة" },
  { id: "tenues_elegantes", labelFr: "Tenues élégantes", labelAr: "إطلالات أنيقة" },
  { id: "hijabs_accessoires", labelFr: "Hijabs & accessoires", labelAr: "الحجاب والإكسسوارات" },
  { id: "chaussures_sacs", labelFr: "Chaussures & sacs", labelAr: "الأحذية والحقائب" },
  { id: "deco_mariage", labelFr: "Décoration de mariage", labelAr: "ديكور الزفاف" },
  { id: "deco_chambre", labelFr: "Décoration de chambre", labelAr: "ديكور الغرفة" },
  { id: "fleurs_bouquets", labelFr: "Fleurs & bouquets", labelAr: "الورود والباقات" },
  { id: "organisation_maison", labelFr: "Organisation de la maison", labelAr: "تنظيم المنزل" },
];

export const DEFAULT_BEDDING_DIMENSIONS: StoreBeddingDimensions = {
  bedLengthCm: "200",
  bedWidthCm: "180",
  mattressSize: "180 x 200 cm",
  pillowSize: "50 x 70 cm",
  blanketSize: "240 x 260 cm",
  notes: "Dimensions standards lit King / deux places — vérifier avant chaque achat de parure.",
};

export function createStarterTrousseauItems(): StoreTrousseauItem[] {
  const today = new Date().toISOString().slice(0, 10);
  const raw: Array<
    Omit<
      StoreTrousseauItem,
      "quantity" | "priceDA" | "purchased" | "createdAt"
    >
  > = [
    // A. Vêtements
    {
      id: "st-v1",
      name: "Robes quotidiennes pudiques",
      category: "vetements",
      subCategory: "Robes quotidiennes",
      recommendedQty: 4,
      ownedQty: 2,
      color: "Vert sauge & Beige",
      estimatedPriceDA: 6500,
      actualPriceDA: 6200,
      status: "a_acheter",
      photoKey: "vetements",
      notes: "Tissus fluides et respirants pour le quotidien.",
      sharedWithFamily: true,
    },
    {
      id: "st-v2",
      name: "Robes élégantes de réception",
      category: "vetements",
      subCategory: "Robes élégantes",
      recommendedQty: 3,
      ownedQty: 1,
      color: "Rose poudré & Ivoire",
      estimatedPriceDA: 18000,
      actualPriceDA: 17500,
      status: "a_acheter",
      photoKey: "robes",
      notes: "Manches longues, coupe modeste et raffinée.",
      sharedWithFamily: true,
    },
    {
      id: "st-v3",
      name: "Robe de mariée & tenue de cérémonie (Karakou / Caftan)",
      category: "vetements",
      subCategory: "Robes de cérémonie",
      recommendedQty: 2,
      ownedQty: 1,
      color: "Ivoire & Or champagne",
      estimatedPriceDA: 120000,
      actualPriceDA: 115000,
      status: "reserve",
      photoKey: "robes",
      notes: "Essayage final à planifier 3 semaines avant le jour J.",
      sharedWithFamily: true,
    },
    {
      id: "st-v4",
      name: "Abayas brodées élégantes",
      category: "vetements",
      subCategory: "Abayas",
      recommendedQty: 3,
      ownedQty: 2,
      color: "Crème & Vert forêt",
      estimatedPriceDA: 9500,
      actualPriceDA: 9000,
      status: "a_acheter",
      photoKey: "vetements",
      notes: "Pour les sorties familiales et visites.",
      sharedWithFamily: true,
    },
    {
      id: "st-v5",
      name: "Ensembles de sortie coordonnés",
      category: "vetements",
      subCategory: "Ensembles de sortie",
      recommendedQty: 3,
      ownedQty: 1,
      color: "Beige sable",
      estimatedPriceDA: 11000,
      actualPriceDA: 0,
      status: "a_acheter",
      photoKey: "vetements",
      notes: "Tailleurs modestes amples ou tuniques longues.",
      sharedWithFamily: false,
    },
    {
      id: "st-v6",
      name: "Vêtements confortables de maison",
      category: "vetements",
      subCategory: "Vêtements confortables",
      recommendedQty: 4,
      ownedQty: 3,
      color: "Pastel doux",
      estimatedPriceDA: 4500,
      actualPriceDA: 4200,
      status: "a_acheter",
      photoKey: "vetements",
      notes: "Coton peigné doux et confortable.",
      sharedWithFamily: false,
    },
    {
      id: "st-v7",
      name: "Tenues saisonnières (manteau léger / gilet long)",
      category: "vetements",
      subCategory: "Tenues saisonnières",
      recommendedQty: 2,
      ownedQty: 1,
      color: "Camel & Écru",
      estimatedPriceDA: 14000,
      actualPriceDA: 13500,
      status: "a_acheter",
      photoKey: "vetements",
      notes: "Adaptées à la saison de la cérémonie.",
      sharedWithFamily: false,
    },

    // B. Hijabs et accessoires
    {
      id: "st-h1",
      name: "Hijabs quotidiens (mousseline / jersey)",
      category: "hijabs",
      subCategory: "Hijabs quotidiens",
      recommendedQty: 10,
      ownedQty: 6,
      color: "Assortis neutres & sauge",
      estimatedPriceDA: 1200,
      actualPriceDA: 1100,
      status: "a_acheter",
      photoKey: "vetements",
      notes: "Privilégier des tons faciles à assortir.",
      sharedWithFamily: true,
    },
    {
      id: "st-h2",
      name: "Hijabs élégants en soie de Médine / satin",
      category: "hijabs",
      subCategory: "Hijabs élégants",
      recommendedQty: 5,
      ownedQty: 3,
      color: "Ivoire, Champagne, Rose poudré",
      estimatedPriceDA: 2400,
      actualPriceDA: 2200,
      status: "a_acheter",
      photoKey: "robes",
      notes: "Pour les cérémonies et réceptions.",
      sharedWithFamily: true,
    },
    {
      id: "st-h3",
      name: "Bonnets de hijab en coton",
      category: "hijabs",
      subCategory: "Bonnets de hijab",
      recommendedQty: 8,
      ownedQty: 8,
      color: "Blanc, Beige, Noir, Sauge",
      estimatedPriceDA: 450,
      actualPriceDA: 450,
      status: "achete",
      photoKey: "vetements",
      notes: "Modèles croisés anti-glisse.",
      sharedWithFamily: false,
    },
    {
      id: "st-h4",
      name: "Épingles magnétiques et accessoires de hijab",
      category: "hijabs",
      subCategory: "Épingles et accessoires",
      recommendedQty: 4,
      ownedQty: 2,
      color: "Or champagne & Perles",
      estimatedPriceDA: 1500,
      actualPriceDA: 1400,
      status: "a_acheter",
      photoKey: "bijoux",
      notes: "Aimants discrets pour ne pas abîmer la soie.",
      sharedWithFamily: false,
    },
    {
      id: "st-h5",
      name: "Ceintures fines et ceintures de cérémonie",
      category: "hijabs",
      subCategory: "Ceintures",
      recommendedQty: 2,
      ownedQty: 1,
      color: "Doré & Cuir beige",
      estimatedPriceDA: 3500,
      actualPriceDA: 3200,
      status: "a_acheter",
      photoKey: "sacs",
      notes: "Pour structurer les robes fluides et caftans.",
      sharedWithFamily: false,
    },
    {
      id: "st-h6",
      name: "Parure de bijoux & montre élégante",
      category: "hijabs",
      subCategory: "Bijoux et montres",
      recommendedQty: 2,
      ownedQty: 2,
      color: "Or champagne & Perles",
      estimatedPriceDA: 95000,
      actualPriceDA: 92000,
      status: "achete",
      photoKey: "bijoux",
      notes: "Coffret conservé avec la famille.",
      sharedWithFamily: true,
    },

    // C. Chaussures et sacs
    {
      id: "st-c1",
      name: "Chaussures quotidiennes confortables",
      category: "chaussures_sacs",
      subCategory: "Chaussures quotidiennes",
      recommendedQty: 2,
      ownedQty: 2,
      color: "Beige & Taupe",
      estimatedPriceDA: 6500,
      actualPriceDA: 6000,
      status: "achete",
      photoKey: "chaussures",
      notes: "Mocassins et ballerines souples.",
      sharedWithFamily: false,
    },
    {
      id: "st-c2",
      name: "Chaussures élégantes & escarpins de cérémonie",
      category: "chaussures_sacs",
      subCategory: "Chaussures élégantes",
      recommendedQty: 2,
      ownedQty: 1,
      color: "Ivoire nacré",
      estimatedPriceDA: 14500,
      actualPriceDA: 14000,
      status: "a_acheter",
      photoKey: "chaussures",
      notes: "Talon confortable pour la soirée.",
      sharedWithFamily: true,
    },
    {
      id: "st-c3",
      name: "Baskets blanches minimalistes",
      category: "chaussures_sacs",
      subCategory: "Baskets",
      recommendedQty: 1,
      ownedQty: 1,
      color: "Blanc & Sauge",
      estimatedPriceDA: 8500,
      actualPriceDA: 8200,
      status: "achete",
      photoKey: "chaussures",
      notes: "Pour les déplacements et sorties décontractées.",
      sharedWithFamily: false,
    },
    {
      id: "st-c4",
      name: "Sacs quotidiens structurés",
      category: "chaussures_sacs",
      subCategory: "Sacs quotidiens",
      recommendedQty: 2,
      ownedQty: 1,
      color: "Crème & Vert forêt",
      estimatedPriceDA: 9500,
      actualPriceDA: 9000,
      status: "a_acheter",
      photoKey: "sacs",
      notes: "Format moyen pratique avec bandoulière.",
      sharedWithFamily: false,
    },
    {
      id: "st-c5",
      name: "Pochette / Sac de cérémonie perlée",
      category: "chaussures_sacs",
      subCategory: "Sacs de cérémonie",
      recommendedQty: 2,
      ownedQty: 0,
      color: "Or champagne & Ivoire",
      estimatedPriceDA: 7500,
      actualPriceDA: 0,
      status: "a_acheter",
      photoKey: "sacs",
      notes: "À assortir aux escarpins de réception.",
      sharedWithFamily: true,
    },

    // D. Beauté et soins
    {
      id: "st-b1",
      name: "Routine soin de la peau (nettoyant, sérum, crème, SPF)",
      category: "beaute",
      subCategory: "Produits de soin de la peau",
      recommendedQty: 1,
      ownedQty: 1,
      color: "Coffret botanique",
      estimatedPriceDA: 16500,
      actualPriceDA: 15800,
      status: "achete",
      photoKey: "beaute",
      notes: "Hydratation quotidienne matin et soir.",
      sharedWithFamily: false,
    },
    {
      id: "st-b2",
      name: "Soins capillaires (shampoing doux, masque, sérum)",
      category: "beaute",
      subCategory: "Produits capillaires",
      recommendedQty: 1,
      ownedQty: 1,
      color: "Gamme argan & kératine",
      estimatedPriceDA: 9000,
      actualPriceDA: 8500,
      status: "achete",
      photoKey: "beaute",
      notes: "Soin hebdomadaire pour brillance et douceur.",
      sharedWithFamily: false,
    },
    {
      id: "st-b3",
      name: "Coffret maquillage teintes naturelles",
      category: "beaute",
      subCategory: "Produits de maquillage",
      recommendedQty: 1,
      ownedQty: 0,
      color: "Rose poudré & Nude",
      estimatedPriceDA: 22000,
      actualPriceDA: 0,
      status: "a_acheter",
      photoKey: "maquillage",
      notes: "Teint lumineux, palette yeux neutre.",
      sharedWithFamily: true,
    },
    {
      id: "st-b4",
      name: "Parfums floraux et musc blanc",
      category: "beaute",
      subCategory: "Parfums",
      recommendedQty: 2,
      ownedQty: 1,
      color: "Flacons cristal & or",
      estimatedPriceDA: 18500,
      actualPriceDA: 18000,
      status: "a_acheter",
      photoKey: "parfums",
      notes: "Un parfum léger de jour et un parfum de soirée.",
      sharedWithFamily: true,
    },
    {
      id: "st-b5",
      name: "Accessoires de beauté (pinceaux, miroir, trousse)",
      category: "beaute",
      subCategory: "Accessoires de beauté",
      recommendedQty: 1,
      ownedQty: 1,
      color: "Crème & Doré",
      estimatedPriceDA: 6500,
      actualPriceDA: 6200,
      status: "achete",
      photoKey: "maquillage",
      notes: "Trousse compartimentée.",
      sharedWithFamily: false,
    },

    // E. Literie (également affichée dans Ma Literie)
    {
      id: "st-l1",
      name: "Parures de lit en satin de coton",
      category: "literie",
      subCategory: "Parures de lit",
      recommendedQty: 3,
      ownedQty: 2,
      color: "Ivoire & Vert sauge",
      estimatedPriceDA: 28000,
      actualPriceDA: 26500,
      status: "a_acheter",
      photoKey: "literie",
      notes: "Vérifier dimensions matelas 180x200 cm.",
      sharedWithFamily: true,
    },
    {
      id: "st-l2",
      name: "Draps housse & draps plats en coton",
      category: "literie",
      subCategory: "Draps",
      recommendedQty: 4,
      ownedQty: 2,
      color: "Blanc & Beige lin",
      estimatedPriceDA: 6500,
      actualPriceDA: 6000,
      status: "a_acheter",
      photoKey: "linge",
      notes: "100% coton peigné doux.",
      sharedWithFamily: true,
    },
    {
      id: "st-l3",
      name: "Housses de couette brodées",
      category: "literie",
      subCategory: "Housses de couette",
      recommendedQty: 2,
      ownedQty: 1,
      color: "Crème & Champagne",
      estimatedPriceDA: 16000,
      actualPriceDA: 15500,
      status: "a_acheter",
      photoKey: "literie",
      notes: "Format 240x260 cm.",
      sharedWithFamily: true,
    },
    {
      id: "st-l4",
      name: "Couvertures douces toutes saisons",
      category: "literie",
      subCategory: "Couvertures",
      recommendedQty: 2,
      ownedQty: 1,
      color: "Beige sable",
      estimatedPriceDA: 12000,
      actualPriceDA: 0,
      status: "reserve",
      photoKey: "literie",
      notes: "Couverture légère + couverture d'hiver.",
      sharedWithFamily: true,
    },
    {
      id: "st-l5",
      name: "Couette matelassée microfibre",
      category: "literie",
      subCategory: "Couettes",
      recommendedQty: 2,
      ownedQty: 1,
      color: "Blanc pur",
      estimatedPriceDA: 15000,
      actualPriceDA: 14500,
      status: "a_acheter",
      photoKey: "literie",
      notes: "Dimensions 240x260 cm.",
      sharedWithFamily: true,
    },
    {
      id: "st-l6",
      name: "Oreillers ergonomiques",
      category: "literie",
      subCategory: "Oreillers",
      recommendedQty: 4,
      ownedQty: 4,
      color: "Blanc",
      estimatedPriceDA: 3500,
      actualPriceDA: 3400,
      status: "achete",
      photoKey: "literie",
      notes: "Format standard 50x70 cm.",
      sharedWithFamily: false,
    },
    {
      id: "st-l7",
      name: "Taies d'oreiller supplémentaires",
      category: "literie",
      subCategory: "Taies d'oreiller",
      recommendedQty: 6,
      ownedQty: 4,
      color: "Ivoire & Rose poudré",
      estimatedPriceDA: 1200,
      actualPriceDA: 1200,
      status: "a_acheter",
      photoKey: "linge",
      notes: "Assorties aux draps 50x70 cm.",
      sharedWithFamily: false,
    },
    {
      id: "st-l8",
      name: "Protège-matelas imperméable respirant",
      category: "literie",
      subCategory: "Protège-matelas",
      recommendedQty: 2,
      ownedQty: 1,
      color: "Blanc",
      estimatedPriceDA: 5500,
      actualPriceDA: 5200,
      status: "a_acheter",
      photoKey: "literie",
      notes: "Indispensable pour 180x200 cm.",
      sharedWithFamily: false,
    },

    // F. Maison et organisation
    {
      id: "st-m1",
      name: "Accessoires et séparateurs de rangement",
      category: "maison",
      subCategory: "Accessoires de rangement",
      recommendedQty: 4,
      ownedQty: 2,
      color: "Beige lin",
      estimatedPriceDA: 2800,
      actualPriceDA: 2600,
      status: "a_acheter",
      photoKey: "menager",
      notes: "Pour tiroirs de dressing et hijabs.",
      sharedWithFamily: false,
    },
    {
      id: "st-m2",
      name: "Boîtes de rangement habillées",
      category: "maison",
      subCategory: "Boîtes de rangement",
      recommendedQty: 4,
      ownedQty: 2,
      color: "Crème & Doré",
      estimatedPriceDA: 3200,
      actualPriceDA: 3000,
      status: "a_acheter",
      photoKey: "decoration",
      notes: "Rangement organisé des accessoires.",
      sharedWithFamily: false,
    },
    {
      id: "st-m3",
      name: "Cintres en velours antidérapants (lot)",
      category: "maison",
      subCategory: "Cintres",
      recommendedQty: 3,
      ownedQty: 2,
      color: "Beige & Crochet doré",
      estimatedPriceDA: 2200,
      actualPriceDA: 2100,
      status: "a_acheter",
      photoKey: "vetements",
      notes: "Pour préserver abayas et robes.",
      sharedWithFamily: false,
    },
    {
      id: "st-m4",
      name: "Paniers tressés & linge de salle de bain",
      category: "maison",
      subCategory: "Paniers",
      recommendedQty: 2,
      ownedQty: 1,
      color: "Osier naturel & Sauge",
      estimatedPriceDA: 4800,
      actualPriceDA: 4500,
      status: "a_acheter",
      photoKey: "linge",
      notes: "Esthétique et pratique.",
      sharedWithFamily: false,
    },
    {
      id: "st-m5",
      name: "Accessoires de salle de bain en céramique",
      category: "maison",
      subCategory: "Accessoires de salle de bain",
      recommendedQty: 1,
      ownedQty: 1,
      color: "Ivoire & Or",
      estimatedPriceDA: 7500,
      actualPriceDA: 7200,
      status: "achete",
      photoKey: "menager",
      notes: "Distributeur, porte-brosses et plateau.",
      sharedWithFamily: true,
    },
    {
      id: "st-m6",
      name: "Miroir de coiffeuse cadre doré",
      category: "maison",
      subCategory: "Miroir",
      recommendedQty: 1,
      ownedQty: 0,
      color: "Or champagne",
      estimatedPriceDA: 11000,
      actualPriceDA: 0,
      status: "a_acheter",
      photoKey: "decoration",
      notes: "Pour l'espace beauté.",
      sharedWithFamily: true,
    },
    {
      id: "st-m7",
      name: "Décoration de chambre (vases, bougies, fleurs)",
      category: "maison",
      subCategory: "Décoration de chambre",
      recommendedQty: 2,
      ownedQty: 1,
      color: "Blanc & Eucalyptus",
      estimatedPriceDA: 8500,
      actualPriceDA: 8000,
      status: "a_acheter",
      photoKey: "decoration",
      notes: "Ambiance douce et apaisante.",
      sharedWithFamily: true,
    },
  ];

  return raw.map((item) => ({
    ...item,
    quantity: item.ownedQty,
    priceDA: item.actualPriceDA > 0 ? item.actualPriceDA : item.estimatedPriceDA,
    purchased: item.status === "achete",
    createdAt: today,
  }));
}

export function createStarterInspirations(): StoreInspirationItem[] {
  return [
    {
      id: "ins-1",
      title: "Robe de mariée modeste en dentelle & manches longues",
      category: "robes_pudiques",
      paletteNote: "Ivoire · Dentelle fine · Hijab assorti",
      photoKey: "robes",
      saved: true,
      personalNote: "Modèle coup de cœur avec traîne fluide et col montant délicat.",
    },
    {
      id: "ins-2",
      title: "Karakou & Caftan brodé fil d'or",
      category: "tenues_elegantes",
      paletteNote: "Vert sauge · Or champagne",
      photoKey: "vetements",
      saved: true,
      personalNote: "Pour la soirée du henné et la réception familiale.",
    },
    {
      id: "ins-3",
      title: "Parure nacrée & diadème de hijab discret",
      category: "hijabs_accessoires",
      paletteNote: "Perles d'eau douce · Or doux",
      photoKey: "bijoux",
      saved: true,
    },
    {
      id: "ins-4",
      title: "Escarpins satin ivoire & pochette perlée",
      category: "chaussures_sacs",
      paletteNote: "Satin crème · Fermoir perles",
      photoKey: "chaussures",
      saved: false,
    },
    {
      id: "ins-5",
      title: "Sac de cérémonie structuré ton crème",
      category: "chaussures_sacs",
      paletteNote: "Cuir ivoire · Détails dorés",
      photoKey: "sacs",
      saved: false,
    },
    {
      id: "ins-6",
      title: "Table de réception florale & bougeoirs laiton",
      category: "deco_mariage",
      paletteNote: "Roses blanches · Vert sauge",
      photoKey: "decoration",
      saved: true,
    },
    {
      id: "ins-7",
      title: "Chambre nuptiale lin naturel & tons pastel",
      category: "deco_chambre",
      paletteNote: "Lin beige · Lumière chaleureuse",
      photoKey: "literie",
      saved: true,
    },
    {
      id: "ins-8",
      title: "Bouquet de mariée roses blanches & pivoines",
      category: "fleurs_bouquets",
      paletteNote: "Blanc · Rose poudré · Eucalyptus",
      photoKey: "beaute",
      saved: true,
    },
    {
      id: "ins-9",
      title: "Organisation du dressing & boîtes en lin",
      category: "organisation_maison",
      paletteNote: "Beige · Crème · Étiquettes dorées",
      photoKey: "linge",
      saved: false,
    },
    {
      id: "ins-10",
      title: "Art de la table en céramique artisanale",
      category: "organisation_maison",
      paletteNote: "Grès crème · Finition mate",
      photoKey: "menager",
      saved: false,
    },
  ];
}

export function createStarterTasks(): StoreTaskItem[] {
  const today = new Date().toISOString().slice(0, 10);
  return [
    {
      id: "tsk-1",
      title: "Finaliser le choix des robes de cérémonie",
      description: "Comparer les ateliers et planifier les essayages avec Maman.",
      dueDate: "2026-05-15",
      category: "trousseau",
      priority: "haute",
      status: "en_cours",
      completed: false,
      sharedWithFamily: true,
      createdAt: today,
    },
    {
      id: "tsk-2",
      title: "Prendre les mesures exactes de la literie",
      description: "Confirmer longueur, largeur du lit et taille des oreillers.",
      dueDate: "2026-05-20",
      category: "literie",
      priority: "haute",
      status: "terminee",
      completed: true,
      sharedWithFamily: true,
      createdAt: today,
    },
    {
      id: "tsk-3",
      title: "Choisir la décoration florale blanche et sauge",
      description: "Sélectionner le bouquet de mariée et les centres de table.",
      dueDate: "2026-06-05",
      category: "decoration",
      priority: "moyenne",
      status: "a_faire",
      completed: false,
      sharedWithFamily: true,
      createdAt: today,
    },
    {
      id: "tsk-4",
      title: "Réserver la coiffeuse et maquilleuse",
      description: "Prévoir un essai coiffure hijab et maquillage naturel.",
      dueDate: "2026-06-12",
      category: "beaute",
      priority: "haute",
      status: "a_faire",
      completed: false,
      sharedWithFamily: false,
      createdAt: today,
    },
    {
      id: "tsk-5",
      title: "Préparer les boîtes de rangement du trousseau",
      description: "Classer par catégorie (vêtements, hijabs, beauté, literie).",
      dueDate: "2026-06-25",
      category: "trousseau",
      priority: "basse",
      status: "a_faire",
      completed: false,
      sharedWithFamily: true,
      createdAt: today,
    },
  ];
}

export function createStarterEvents(): StoreEventItem[] {
  return [
    {
      id: "evt-1",
      title: "Essayage Robe de mariée & Hijab assorti",
      type: "essayage",
      date: "2026-05-18",
      time: "14:30",
      location: "Atelier Yasmina, Alger",
      priority: "haute",
      reminderEnabled: true,
      photoKey: "robes",
      notes: "Apporter les escarpins ivoire pour ajuster la longueur.",
    },
    {
      id: "evt-2",
      title: "Achat parures de lit & couettes",
      type: "achat",
      date: "2026-05-24",
      time: "11:00",
      location: "Maison El Yamama",
      priority: "moyenne",
      reminderEnabled: true,
      photoKey: "literie",
      notes: "Vérifier les dimensions enregistrées (180x200 cm).",
    },
    {
      id: "evt-3",
      title: "Rendez-vous décoratrice & fleuriste",
      type: "rendez_vous",
      date: "2026-06-04",
      time: "16:00",
      location: "Salle des fêtes El Bahia",
      priority: "haute",
      reminderEnabled: true,
      photoKey: "decoration",
      notes: "Palette Ivoire, Vert sauge et Rose poudré.",
    },
  ];
}

export function createStarterNotes(): StoreNoteItem[] {
  const today = new Date().toISOString().slice(0, 10);
  return [
    {
      id: "not-1",
      title: "Palette couleurs du mariage",
      content: "• Principal : Vert forêt & Ivoire\n• Secondaire : Vert sauge & Crème\n• Douceur : Rose poudré & Or champagne",
      category: "Décor",
      date: today,
      updatedAt: today,
    },
    {
      id: "not-2",
      title: "Conseils beauté & hydratation",
      content: "• Routine douce matin et soir\n• Masque capillaire hebdomadaire\n• Prévoir un essai maquillage naturel 3 semaines avant.",
      category: "Beauté",
      date: today,
      updatedAt: today,
    },
  ];
}

export function createStarterCollaborators(brideName = "Amina"): CollaboratorMember[] {
  return [
    {
      id: "col-1",
      name: brideName || "Amina",
      relation: "Mariée",
      role: "owner",
      avatar: "bride",
      sharedLists: ["trousseau", "budget", "planning", "checklist"],
    },
    {
      id: "col-2",
      name: "Maman",
      relation: "Mère de la mariée",
      role: "admin",
      avatar: "mom",
      sharedLists: ["trousseau", "planning", "checklist"],
    },
    {
      id: "col-3",
      name: "Yasmine",
      relation: "Sœur",
      role: "editor",
      avatar: "sister",
      sharedLists: ["trousseau", "checklist"],
    },
  ];
}

export function createStarterNotifications(): AppNotification[] {
  const today = new Date().toISOString().slice(0, 10);
  return [
    {
      id: "nf-1",
      title: "Bienvenue sur FARHATI",
      message: "Votre liste essentielle de trousseau et vos dimensions de literie sont prêtes à être personnalisées.",
      date: today,
      read: false,
      type: "reminder",
    },
    {
      id: "nf-2",
      title: "Rappel essayage",
      message: "Pensez à confirmer votre rendez-vous d'essayage dans votre Planning.",
      date: today,
      read: false,
      type: "reminder",
    },
  ];
}

export function createStarterGoals(): StoreGoalItem[] {
  return [
    { id: "g-1", title: "Compléter les tenues de cérémonie modestes", completed: false },
    { id: "g-2", title: "Finaliser les mesures et achats de literie", completed: false },
    { id: "g-3", title: "Maintenir les dépenses dans le budget en DA", completed: true },
  ];
}

export function createStarterCustomLists(): StoreCustomList[] {
  return [
    {
      id: "cl-1",
      title: "Valise du jour J",
      items: [
        { id: "cli-1", label: "Robe blanche & hijab en soie", checked: true },
        { id: "cli-2", label: "Épingles magnétiques & broche", checked: false },
        { id: "cli-3", label: "Chaussures confortables de rechange", checked: false },
        { id: "cli-4", label: "Trousse retouche maquillage & parfum", checked: false },
      ],
    },
  ];
}
