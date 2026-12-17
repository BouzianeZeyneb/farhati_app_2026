import express from "express";
import type { Request, Response } from "express";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";
import { createCollabRouter } from "./server/collabRoutes.ts";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === "production";
const DATA_DIR = path.resolve(__dirname, "data");
const BUSINESSES_FILE = path.join(DATA_DIR, "farhati-businesses.json");

interface ServerFarhatiBusiness {
  id: string;
  ownerAccountId?: string;
  name: string;
  description: string;
  categories: string[];
  priceDA?: number;
  listingType?: "vente" | "location" | "service";
  sellerName?: string;
  wilaya: string;
  commune?: string;
  address: string;
  lat: number;
  lng: number;
  phone: string;
  whatsapp?: string;
  email?: string;
  website?: string;
  openingHours?: string;
  photos: string[];
  verified: boolean;
  createdAt: string;
  updatedAt: string;
}

function getInitialMarketplaceSeed(): ServerFarhatiBusiness[] {
  const now = new Date().toISOString();
  return [
    {
      id: "farhati_seed_tlemcen_karakou_1",
      ownerAccountId: "demo_seed",
      name: "Karakou Tlemcénien Velours & Fetla Dorée",
      description:
        "Karakou traditionnel brodé à la main avec sarouel chelqa fluide. Exemple d'annonce pour tester la recherche et les filtres à Tlemcen.",
      categories: ["karakou_caftan"],
      priceDA: 28000,
      listingType: "location",
      sellerName: "Maison Exemple Tasdira · Tlemcen",
      wilaya: "Tlemcen",
      commune: "Tlemcen Centre",
      address: "Boulevard Kiffane, Tlemcen",
      lat: 34.8783,
      lng: -1.315,
      phone: "0550 00 01 01",
      openingHours: "Sam-Jeu 09h30-18h30",
      photos: ["/src/assets/images/farhati_ceremonial_dresses_1796311305236.jpg"],
      verified: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "farhati_seed_tlemcen_chedda_2",
      ownerAccountId: "demo_seed",
      name: "Chedda Tlemcénienne & Caftan Brodé (Location)",
      description:
        "Tenue complète Chedda de Tlemcen avec caftan satin et accessoires traditionnels. Annonce exemple.",
      categories: ["karakou_caftan", "dresses_outfits"],
      priceDA: 45000,
      listingType: "location",
      sellerName: "Atelier Exemple Mansourah · Tlemcen",
      wilaya: "Tlemcen",
      commune: "Mansourah",
      address: "Cité Imama, Mansourah, Tlemcen",
      lat: 34.8695,
      lng: -1.3392,
      phone: "0550 00 01 02",
      openingHours: "Sam-Jeu 10h-19h",
      photos: ["/src/assets/images/trousseau_hero_algerian.jpg"],
      verified: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "farhati_seed_tlemcen_robe_3",
      ownerAccountId: "demo_seed",
      name: "Robe de Mariée Modeste Manches Dentelle",
      description:
        "Robe blanche coupe A-line fluide avec voile assorti, disponible à la vente ou en location.",
      categories: ["dresses_outfits"],
      priceDA: 35000,
      listingType: "vente",
      sellerName: "Showroom Exemple · Tlemcen",
      wilaya: "Tlemcen",
      commune: "Chetouane",
      address: "Route de Chetouane, Tlemcen",
      lat: 34.9124,
      lng: -1.2941,
      phone: "0550 00 01 03",
      openingHours: "Sam-Jeu 09h-18h",
      photos: ["/src/assets/images/cat_robe_ceremonie.jpg"],
      verified: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "farhati_seed_tlemcen_bijoux_4",
      ownerAccountId: "demo_seed",
      name: "Parure Khit Errouh & Perles Traditionnelles",
      description:
        "Ensemble bijoux dorés plaqués or et perles fines pour accompagner karakou et caftan.",
      categories: ["jewelry"],
      priceDA: 12500,
      listingType: "vente",
      sellerName: "Bijouterie Exemple · Tlemcen",
      wilaya: "Tlemcen",
      commune: "Tlemcen Centre",
      address: "Rue Belabbès, Tlemcen",
      lat: 34.8805,
      lng: -1.3125,
      phone: "0550 00 01 04",
      openingHours: "Sam-Jeu 09h-19h",
      photos: ["/src/assets/images/farhati_bridal_jewelry_1796311305833.jpg"],
      verified: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "farhati_seed_tlemcen_beaute_5",
      ownerAccountId: "demo_seed",
      name: "Forfait Maquillage & Coiffure Mariée",
      description:
        "Préparation complète le Jour J avec essai maquillage inclus, coiffure hijab ou chignon.",
      categories: ["beauty_makeup", "hairdressers"],
      priceDA: 22000,
      listingType: "service",
      sellerName: "Salon Exemple Beauté · Tlemcen",
      wilaya: "Tlemcen",
      commune: "Mansourah",
      address: "Boulevard Pasteur, Tlemcen",
      lat: 34.8742,
      lng: -1.3264,
      phone: "0550 00 01 05",
      openingHours: "Sur rendez-vous 09h-19h",
      photos: ["/src/assets/images/cat_maquillage.jpg"],
      verified: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "farhati_seed_tlemcen_salle_6",
      ownerAccountId: "demo_seed",
      name: "Salle des Fêtes Panorama & Décor Florale",
      description:
        "Salle climatisée jusqu'à 250 invités avec espace réception, loge mariée et parking.",
      categories: ["wedding_halls", "decorations"],
      priceDA: 140000,
      listingType: "service",
      sellerName: "Espace Réception Exemple · Tlemcen",
      wilaya: "Tlemcen",
      commune: "Remchi",
      address: "Route de Remchi, Tlemcen",
      lat: 35.0612,
      lng: -1.4335,
      phone: "0550 00 01 06",
      openingHours: "Tous les jours 10h-22h",
      photos: ["/src/assets/images/cat_decoration.jpg"],
      verified: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "farhati_seed_tlemcen_traiteur_7",
      ownerAccountId: "demo_seed",
      name: "Traiteur Traditionnel & Gâteaux Tlemcéniens",
      description:
        "Menu complet mariage, couscous, tajines, griwech, makrout et service en salle.",
      categories: ["caterers", "cake_pastry"],
      priceDA: 85000,
      listingType: "service",
      sellerName: "Traiteur Exemple · Tlemcen",
      wilaya: "Tlemcen",
      commune: "Maghnia",
      address: "Centre-ville Maghnia, Tlemcen",
      lat: 34.8497,
      lng: -1.7278,
      phone: "0550 00 01 07",
      openingHours: "Sam-Jeu 08h-18h",
      photos: ["/src/assets/images/cat_articles_menagers.jpg"],
      verified: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "farhati_seed_tlemcen_photo_8",
      ownerAccountId: "demo_seed",
      name: "Pack Photo & Vidéo Mariage (Équipe Féminine)",
      description:
        "Couverture complète préparatifs, tasdira et soirée avec album imprimé et montage HD.",
      categories: ["photographers"],
      priceDA: 42000,
      listingType: "service",
      sellerName: "Studio Exemple · Tlemcen",
      wilaya: "Tlemcen",
      commune: "Tlemcen Centre",
      address: "Quartier Boudjlida, Tlemcen",
      lat: 34.8891,
      lng: -1.3072,
      phone: "0550 00 01 08",
      openingHours: "Sam-Jeu 10h-18h",
      photos: ["/src/assets/images/farhati_decor_homeware_1796311308275.jpg"],
      verified: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "farhati_seed_tlemcen_fleurs_9",
      ownerAccountId: "demo_seed",
      name: "Bouquet de Mariée & Décoration Table d'Honneur",
      description:
        "Roses blanches et pivoines poudrées avec arche florale et centre de table.",
      categories: ["florists", "decorations"],
      priceDA: 16000,
      listingType: "vente",
      sellerName: "Fleuriste Exemple · Tlemcen",
      wilaya: "Tlemcen",
      commune: "Mansourah",
      address: "Avenue de l'ALN, Mansourah, Tlemcen",
      lat: 34.8662,
      lng: -1.3318,
      phone: "0550 00 01 09",
      openingHours: "Sam-Jeu 09h-20h",
      photos: ["/src/assets/images/cat_decoration.jpg"],
      verified: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "farhati_seed_tlemcen_trousseau_10",
      ownerAccountId: "demo_seed",
      name: "Coffret Linge de Maison & Parure Satin 6 Pièces",
      description:
        "Parure de lit brodée + serviettes de bain pour le trousseau de la mariée.",
      categories: ["trousseau_shops", "furniture_appliances"],
      priceDA: 14500,
      listingType: "vente",
      sellerName: "Boutique Trousseau Exemple · Tlemcen",
      wilaya: "Tlemcen",
      commune: "Tlemcen Centre",
      address: "Rue de la Gare, Tlemcen",
      lat: 34.8838,
      lng: -1.3189,
      phone: "0550 00 01 10",
      openingHours: "Sam-Jeu 09h-18h30",
      photos: ["/src/assets/images/farhati_linens_bedding_1796311308302.jpg"],
      verified: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "farhati_seed_oran_11",
      ownerAccountId: "demo_seed",
      name: "Caftan Perlé & Robe Soirée Modeste",
      description:
        "Caftan moderne perlé à la main avec ceinture dorée, disponible en vente ou location.",
      categories: ["karakou_caftan"],
      priceDA: 32000,
      listingType: "location",
      sellerName: "Boutique Exemple · Oran",
      wilaya: "Oran",
      commune: "Bir El Djir",
      address: "Boulevard Millénium, Oran",
      lat: 35.712,
      lng: -0.578,
      phone: "0550 00 02 01",
      openingHours: "Sam-Jeu 10h-19h",
      photos: ["/src/assets/images/cat_vetements_tenues.jpg"],
      verified: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "farhati_seed_alger_12",
      ownerAccountId: "demo_seed",
      name: "Coffret Parfums & Soins Éclat Mariée",
      description:
        "Coffret soins visage et parfum floral doux pour la préparation beauté avant le mariage.",
      categories: ["beauty_makeup", "trousseau_shops"],
      priceDA: 9800,
      listingType: "vente",
      sellerName: "Parfumerie Exemple · Alger",
      wilaya: "Alger",
      commune: "Hydra",
      address: "Rue Yahia Mazouni, Hydra, Alger",
      lat: 36.748,
      lng: 3.035,
      phone: "0550 00 03 01",
      openingHours: "Sam-Jeu 09h30-19h",
      photos: ["/src/assets/images/farhati_beauty_perfumes_1796311306975.jpg"],
      verified: true,
      createdAt: now,
      updatedAt: now,
    },
  ];
}

async function readBusinessesFile(): Promise<ServerFarhatiBusiness[]> {
  try {
    const raw = await fs.readFile(BUSINESSES_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code;
    if (code === "ENOENT") {
      const seeded = getInitialMarketplaceSeed();
      await writeBusinessesFile(seeded);
      return seeded;
    }
    return [];
  }
}

async function writeBusinessesFile(
  items: ServerFarhatiBusiness[]
): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(BUSINESSES_FILE, JSON.stringify(items, null, 2), "utf8");
}

function getGoogleMapsServerKey(): string | null {
  const key = (process.env.GOOGLE_MAPS_API_KEY || "").trim();
  if (!key || key === "MY_GOOGLE_MAPS_API_KEY") return null;
  return key;
}

function getGoogleMapsJsKey(): string {
  const jsKey = (process.env.GOOGLE_MAPS_JS_API_KEY || "").trim();
  if (jsKey && jsKey !== "MY_GOOGLE_MAPS_API_KEY") return jsKey;
  return "";
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

async function generateWithGeminiFallback(
  ai: GoogleGenAI,
  options: {
    contents: Parameters<typeof ai.models.generateContent>[0]["contents"];
    config: Record<string, unknown>;
  }
) {
  const envModel = (process.env.GEMINI_MODEL || "").trim();
  const attempts: Array<{ model: string; withThinking: boolean }> = [];
  if (envModel) {
    attempts.push({ model: envModel, withThinking: true });
    attempts.push({ model: envModel, withThinking: false });
  }
  attempts.push(
    { model: "gemini-2.5-flash", withThinking: false },
    { model: "gemini-2.0-flash", withThinking: false },
    { model: "gemini-4-hydrogen", withThinking: true }
  );

  let lastErr: unknown;
  for (const attempt of attempts) {
    try {
      const config = attempt.withThinking
        ? {
            ...options.config,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          }
        : { ...options.config };
      return await ai.models.generateContent({
        model: attempt.model,
        contents: options.contents,
        config: config as Parameters<
          typeof ai.models.generateContent
        >[0]["config"],
      });
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr;
}

interface PlannerContextPayload {
  language: "fr" | "ar" | "en";
  focus?: "general" | "budget" | "trousseau" | "planning";
  question?: string;
  brideName?: string;
  weddingDate?: string;
  totalBudgetDA: number;
  spentDA: number;
  remainingDA: number;
  completedTasks: number;
  totalTasks: number;
  trousseauPurchased: number;
  trousseauTotal: number;
  upcomingEvents: Array<{ title: string; date: string }>;
  pendingTasks: string[];
  pendingTrousseau: string[];
}

interface AIChatContextPayload {
  language: "fr" | "ar" | "en";
  message: string;
  mode?: "general" | "morphology" | "skincare";
  imageDataUrl?: string;
  skinType?: string;
  skinNeeds?: string[];
  history?: Array<{ role: "user" | "assistant"; text: string }>;
  context?: {
    brideName?: string;
    weddingDate?: string;
    totalBudgetDA?: number;
    spentDA?: number;
    remainingDA?: number;
    trousseauPurchased?: number;
    trousseauTotal?: number;
    missingTrousseau?: string[];
    urgentTasks?: string[];
    pendingTasksCount?: number;
  };
}

function parseDataUrl(
  dataUrl: string
): { mimeType: string; data: string } | null {
  const match = /^data:([^;]+);base64,(.+)$/.exec(dataUrl.trim());
  if (!match) return null;
  return { mimeType: match[1], data: match[2] };
}

async function startServer() {
  const app = express();
  app.set("trust proxy", 1);
  app.use(express.json({ limit: "8mb" }));

  // Allow cross-origin requests (e.g., Capacitor Android WebView or separate frontend host)
  app.use("/api", (req: Request, res: Response, next) => {
    const origin = req.headers.origin;
    if (typeof origin === "string" && origin) {
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Vary", "Origin");
      res.setHeader("Access-Control-Allow-Credentials", "true");
      res.setHeader(
        "Access-Control-Allow-Headers",
        "Content-Type, Authorization, X-Requested-With"
      );
      res.setHeader(
        "Access-Control-Allow-Methods",
        "GET, POST, PATCH, PUT, DELETE, OPTIONS"
      );
    }
    if (req.method === "OPTIONS") {
      res.status(204).end();
      return;
    }
    next();
  });

  app.post("/api/ai/recommendations", async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: "GEMINI_API_KEY_MISSING",
        message:
          "La clé API Gemini n'est pas configurée dans Settings > Secrets.",
      });
      return;
    }

    const body = req.body as PlannerContextPayload;
    const lang = body.language || "fr";
    const langLabel =
      lang === "ar"
        ? "Arabic (Modern Standard Arabic, respectful and warm bridal tone)"
        : lang === "en"
          ? "English"
          : "French";

    const focus = body.focus || "general";
    const question = (body.question || "").trim();

    const systemInstruction = `You are FARHATI AI, an elegant, respectful, and highly organized Algerian wedding planning advisor for an academic university demonstration.
CRITICAL CONTENT POLICY:
- Stay strictly academic, respectful, and family-appropriate.
- NEVER mention or suggest lingerie, undergarments, intimate apparel, personal/intimate questions, or body/morphological analysis.
- Focus exclusively on modest bridal couture (robe de mariée, karakou, caftan, badroune, djebba), shoes, handbags, traditional & modern jewelry, beauty/skincare/makeup/perfumes, venue, catering, floral decor, planning timeline, checklist organization, and budget optimization in Algerian Dinars (DA).
- Detect the exact language, dialect, and script of the bride's latest question (French, English, Modern Standard Arabic, Algerian Darija in Arabic script or Latin/Arabizi, Tamazight, Spanish, Italian, German, Turkish, or ANY other language) and reply strictly in that exact same language and script. If no question is provided, use ${langLabel}.`;

    const prompt = `Analyze this bride's current wedding preparation state and provide 3 actionable smart recommendations${
      question ? ` while directly answering her question: "${question}"` : ""
    }.

Bride: ${body.brideName || "Amina"}
Wedding Date: ${body.weddingDate || "2026-07-18"}
Focus Area: ${focus}
Total Budget: ${body.totalBudgetDA} DA
Spent: ${body.spentDA} DA
Remaining: ${body.remainingDA} DA
Checklist Progress: ${body.completedTasks}/${body.totalTasks} tasks completed
Pending Tasks: ${(body.pendingTasks || []).slice(0, 6).join(", ") || "None"}
Trousseau Progress: ${body.trousseauPurchased}/${body.trousseauTotal} items purchased
Pending Trousseau Items: ${(body.pendingTrousseau || []).slice(0, 6).join(", ") || "None"}
Upcoming Events: ${(body.upcomingEvents || [])
      .slice(0, 4)
      .map((e) => `${e.title} (${e.date})`)
      .join(", ") || "None"}`;

    try {
      const response = await generateWithGeminiFallback(ai, {
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: {
                type: Type.STRING,
                description:
                  "A warm 1-2 sentence overview of her wedding preparation progress or direct answer to her question.",
              },
              recommendations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    category: {
                      type: Type.STRING,
                      description:
                        "One of: Budget, Trousseau, Planning, Checklist, Decor",
                    },
                    description: { type: Type.STRING },
                    estimatedImpactDA: {
                      type: Type.STRING,
                      description: "Optional DA note or timeline note",
                    },
                  },
                  required: ["title", "category", "description"],
                },
              },
              closingTip: {
                type: Type.STRING,
                description: "A short encouraging bridal tip.",
              },
            },
            required: ["summary", "recommendations", "closingTip"],
          },
        },
      });

      const text = (response.text ?? "{}").trim();
      const parsed = JSON.parse(text);
      res.json(parsed);
    } catch (err: unknown) {
      const errMessage =
        err instanceof Error ? err.message : "Failed to generate AI advice";
      console.error("FARHATI AI error:", errMessage);
      res.status(502).json({
        error: "GEMINI_UPSTREAM_ERROR",
        message: errMessage,
      });
    }
  });

  app.post("/api/ai/trousseau-advice", async (req: Request, res: Response) => {
    const body = req.body as {
      brideName?: string;
      city?: string;
      weddingDate?: string;
      trousseauBudgetDA?: number;
      totalEstimatedDA?: number;
      totalActualDA?: number;
      remainingBudgetDA?: number;
      purchasedCount?: number;
      pendingCount?: number;
      reservedCount?: number;
      categoriesSummary?: Array<{
        label: string;
        total: number;
        purchased: number;
        pending: number;
      }>;
      pendingItems?: Array<{
        name: string;
        category: string;
        estimatedDA: number;
        remainingQty: number;
      }>;
      question?: string;
    };

    const brideName = (body.brideName || "").trim() || "Chère mariée";
    const city = (body.city || "").trim() || "Algérie";
    const budgetDA = Math.max(0, Number(body.trousseauBudgetDA) || 0);
    const actualDA = Math.max(0, Number(body.totalActualDA) || 0);
    const estimatedDA = Math.max(0, Number(body.totalEstimatedDA) || 0);
    const remainingDA = budgetDA - actualDA;
    const pendingItems = Array.isArray(body.pendingItems)
      ? body.pendingItems
      : [];
    const categoriesSummary = Array.isArray(body.categoriesSummary)
      ? body.categoriesSummary
      : [];

    const buildLocalFallback = () => {
      const emptyCats = categoriesSummary.filter((c) => c.total === 0);
      const lowCats = categoriesSummary
        .filter((c) => c.pending > 0)
        .sort((a, b) => b.pending - a.pending);

      const missingItems = [
        ...(emptyCats.length > 0
          ? emptyCats.slice(0, 2).map((c) => ({
              name: `Essentiels ${c.label}`,
              category: c.label,
              estimatedDA: 8500,
              reason: `Aucun article enregistré dans ${c.label} pour le moment.`,
            }))
          : []),
        ...pendingItems.slice(0, 3).map((item) => ({
          name: item.name,
          category: item.category,
          estimatedDA: item.estimatedDA,
          reason: `Reste ${item.remainingQty} unité(s) à acquérir pour compléter cette rubrique.`,
        })),
      ].slice(0, 4);

      const purchasePriorities = lowCats.slice(0, 3).map((cat, idx) => ({
        title:
          idx === 0
            ? `Finaliser ${cat.label}`
            : `Compléter ${cat.label}`,
        category: cat.label,
        urgency: idx === 0 ? "Prioritaire" : "Recommandé",
        tip: `${cat.pending} article(s) en attente. Regroupez vos achats pour obtenir de meilleurs tarifs.`,
      }));

      if (purchasePriorities.length === 0) {
        purchasePriorities.push({
          title: "Vérifier les finitions et retouches",
          category: "Vêtements & Robes",
          urgency: "Serein",
          tip: "Votre liste est bien avancée, vérifiez simplement les quantités et les couleurs assorties.",
        });
      }

      const overEstimate = estimatedDA > budgetDA && budgetDA > 0;
      const budgetTips = [
        {
          title: overEstimate
            ? "Ajuster les coûts prévus au budget"
            : "Maîtrise du budget Trousseau",
          detail: overEstimate
            ? `Le coût prévu (${estimatedDA.toLocaleString("fr-DZ")} DA) dépasse votre enveloppe de ${budgetDA.toLocaleString("fr-DZ")} DA. Échelonnez les achats non urgents.`
            : `Il vous reste ${Math.max(0, remainingDA).toLocaleString("fr-DZ")} DA disponibles sur votre budget trousseau.`,
          potentialSavingDA: overEstimate ? "10 000 - 20 000 DA" : "Budget équilibré",
        },
        {
          title: "Comparer prix estimé et prix réel",
          detail:
            "Renseignez le prix réel après chaque achat pour suivre automatiquement l'écart et préserver votre marge.",
          potentialSavingDA: "5 000 - 15 000 DA",
        },
      ];

      const brideRecommendations = [
        {
          title: `Organisation adaptée pour ${brideName}`,
          detail: body.weddingDate
            ? `En vue du ${body.weddingDate}, privilégiez d'abord les pièces nécessitant des essayages ou des mesures (tenues et Ma Literie).`
            : `À ${city}, commencez par les pièces durables (Ma Literie et Maison) puis complétez les accessoires assortis.`,
        },
        {
          title: "Harmonie des teintes du trousseau",
          detail:
            "Restez sur une palette douce (ivoire, crème, rose poudré, sauge) pour assortir facilement hijabs, chaussures et linge de maison.",
        },
      ];

      return {
        source: "local",
        summary: `${brideName}, vous avez déjà acquis ${body.purchasedCount ?? 0} article(s) et il en reste ${body.pendingCount ?? 0} à préparer. Chaque étape vous rapproche sereinement de votre beau jour.`,
        missingItems,
        purchasePriorities,
        budgetTips,
        brideRecommendations,
      };
    };

    const ai = getGeminiClient();
    if (!ai) {
      res.json(buildLocalFallback());
      return;
    }

    const systemInstruction = `You are FARHATI AI, an elegant, respectful, and family-appropriate Algerian bridal trousseau advisor.
CRITICAL CONTENT POLICY:
- Reply in the exact same language, dialect, and script as the bride's question (French, English, Modern Standard Arabic, Algerian Darija in Arabic script or Latin/Arabizi, Tamazight, Spanish, or any other language). If no question is provided, use French.
- NEVER mention lingerie, undergarments, intimate apparel, or body/morphological analysis.
- Focus exclusively on modest bridal wardrobe (robes, abayas, caftan, tenues maison), hijabs & accessories, shoes & bags, beauty & skincare/perfumes, bedding (Ma Literie: parure de lit, draps, couette, oreillers, couverture), homeware, and decor in Algerian Dinars (DA).
- Answer the exact question directly, concisely, and grounded in the bride's real numbers.`;

    const prompt = `Analyze this bride's Mon Trousseau data and answer her question if provided: "${(body.question || "").trim()}".
Bride: ${brideName} (${city})
Wedding date: ${body.weddingDate || "Non précisée"}
Trousseau budget: ${budgetDA} DA
Estimated total: ${estimatedDA} DA
Actual spent total: ${actualDA} DA
Remaining budget: ${remainingDA} DA
Purchased items: ${body.purchasedCount ?? 0}, To buy: ${body.pendingCount ?? 0}, Reserved: ${body.reservedCount ?? 0}
Categories breakdown: ${JSON.stringify(categoriesSummary)}
Pending items: ${JSON.stringify(pendingItems.slice(0, 12))}`;

    try {
      const response = await generateWithGeminiFallback(ai, {
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              missingItems: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    category: { type: Type.STRING },
                    estimatedDA: { type: Type.NUMBER },
                    reason: { type: Type.STRING },
                  },
                  required: ["name", "category", "estimatedDA", "reason"],
                },
              },
              purchasePriorities: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    category: { type: Type.STRING },
                    urgency: { type: Type.STRING },
                    tip: { type: Type.STRING },
                  },
                  required: ["title", "category", "urgency", "tip"],
                },
              },
              budgetTips: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    detail: { type: Type.STRING },
                    potentialSavingDA: { type: Type.STRING },
                  },
                  required: ["title", "detail"],
                },
              },
              brideRecommendations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    detail: { type: Type.STRING },
                  },
                  required: ["title", "detail"],
                },
              },
            },
            required: [
              "summary",
              "missingItems",
              "purchasePriorities",
              "budgetTips",
              "brideRecommendations",
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? "{}").trim());
      res.json({ source: "gemini", ...parsed });
    } catch (err: unknown) {
      const errMessage =
        err instanceof Error ? err.message : "Failed to generate trousseau AI advice";
      console.warn("FARHATI Trousseau AI fallback:", errMessage);
      res.json(buildLocalFallback());
    }
  });

  app.use("/api/collab", createCollabRouter());

  // =========================================================================
  // MARKETPLACE: Google Maps / Places Secure Proxy & FARHATI Sellers CRUD
  // =========================================================================

  app.get("/api/marketplace/config", (_req: Request, res: Response) => {
    const serverKey = getGoogleMapsServerKey();
    const mapsJsKey = getGoogleMapsJsKey();
    res.json({
      placesConfigured: Boolean(serverKey),
      mapsJsKey,
    });
  });

  app.get("/api/marketplace/places", async (req: Request, res: Response) => {
    const apiKey = getGoogleMapsServerKey();
    if (!apiKey) {
      res.json({ configured: false, places: [] });
      return;
    }

    const q = String(req.query.q || "").trim();
    const categoryQuery = String(req.query.categoryQuery || "").trim();
    const wilaya = String(req.query.wilaya || "").trim();
    const commune = String(req.query.commune || "").trim();
    const lat = Number(req.query.lat);
    const lng = Number(req.query.lng);
    const radius = Math.min(50000, Math.max(1000, Number(req.query.radius) || 15000));
    const openNow = String(req.query.openNow || "") === "true";
    const lang = String(req.query.lang || "fr");

    const textParts = [q, categoryQuery || "mariage boutique prestataire", commune, wilaya, "Algérie"]
      .filter(Boolean)
      .join(" ");

    const params = new URLSearchParams({
      query: textParts,
      key: apiKey,
      language: lang === "ar" ? "ar" : lang === "en" ? "en" : "fr",
      region: "dz",
    });

    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      params.set("location", `${lat},${lng}`);
      params.set("radius", String(radius));
    }
    if (openNow) {
      params.set("opennow", "true");
    }

    try {
      const upstream = await fetch(
        `https://maps.googleapis.com/maps/api/place/textsearch/json?${params.toString()}`
      );
      const data = (await upstream.json()) as {
        status: string;
        error_message?: string;
        results?: Array<{
          place_id: string;
          name: string;
          formatted_address?: string;
          geometry?: { location?: { lat: number; lng: number } };
          rating?: number;
          user_ratings_total?: number;
          opening_hours?: { open_now?: boolean };
          photos?: Array<{ photo_reference: string }>;
          types?: string[];
        }>;
      };

      if (data.status !== "OK" && data.status !== "ZERO_RESULTS") {
        res.status(502).json({
          configured: true,
          error: data.status,
          message: data.error_message || "Google Places API error",
          places: [],
        });
        return;
      }

      const seenIds = new Set<string>();
      const places = (data.results || [])
        .filter((item) => {
          if (!item.place_id || seenIds.has(item.place_id)) return false;
          seenIds.add(item.place_id);
          return Boolean(item.geometry?.location);
        })
        .map((item) => ({
          id: `gplace_${item.place_id}`,
          placeId: item.place_id,
          source: "google" as const,
          name: item.name,
          address: item.formatted_address || "",
          lat: item.geometry!.location!.lat,
          lng: item.geometry!.location!.lng,
          rating: typeof item.rating === "number" ? item.rating : undefined,
          userRatingsTotal:
            typeof item.user_ratings_total === "number"
              ? item.user_ratings_total
              : undefined,
          openNow: item.opening_hours?.open_now,
          photos: (item.photos || [])
            .slice(0, 4)
            .map(
              (p) =>
                `/api/marketplace/photo?ref=${encodeURIComponent(p.photo_reference)}`
            ),
          googleMapsUrl: `https://www.google.com/maps/place/?q=place_id:${encodeURIComponent(
            item.place_id
          )}`,
        }));

      res.json({ configured: true, places });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Places lookup failed";
      res.status(502).json({ configured: true, error: "FETCH_ERROR", message: msg, places: [] });
    }
  });

  app.get("/api/marketplace/place-details", async (req: Request, res: Response) => {
    const apiKey = getGoogleMapsServerKey();
    const placeId = String(req.query.placeId || "").trim();
    const lang = String(req.query.lang || "fr");

    if (!apiKey || !placeId) {
      res.status(400).json({ error: "MISSING_PARAMS" });
      return;
    }

    const params = new URLSearchParams({
      place_id: placeId,
      key: apiKey,
      language: lang === "ar" ? "ar" : lang === "en" ? "en" : "fr",
      fields:
        "place_id,name,formatted_address,formatted_phone_number,international_phone_number,website,opening_hours,rating,user_ratings_total,reviews,photos,geometry,url",
    });

    try {
      const upstream = await fetch(
        `https://maps.googleapis.com/maps/api/place/details/json?${params.toString()}`
      );
      const data = (await upstream.json()) as {
        status: string;
        result?: {
          place_id: string;
          name: string;
          formatted_address?: string;
          formatted_phone_number?: string;
          international_phone_number?: string;
          website?: string;
          url?: string;
          rating?: number;
          user_ratings_total?: number;
          opening_hours?: { open_now?: boolean; weekday_text?: string[] };
          reviews?: Array<{
            author_name: string;
            rating: number;
            text: string;
            relative_time_description?: string;
          }>;
          photos?: Array<{ photo_reference: string }>;
        };
      };

      if (data.status !== "OK" || !data.result) {
        res.status(404).json({ error: data.status || "NOT_FOUND" });
        return;
      }

      const r = data.result;
      res.json({
        placeId: r.place_id,
        name: r.name,
        address: r.formatted_address,
        phone: r.international_phone_number || r.formatted_phone_number,
        website: r.website,
        googleMapsUrl: r.url,
        rating: r.rating,
        userRatingsTotal: r.user_ratings_total,
        openNow: r.opening_hours?.open_now,
        weekdayText: r.opening_hours?.weekday_text || [],
        reviews: (r.reviews || []).slice(0, 5),
        photos: (r.photos || [])
          .slice(0, 6)
          .map(
            (p) =>
              `/api/marketplace/photo?ref=${encodeURIComponent(p.photo_reference)}`
          ),
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Place details failed";
      res.status(502).json({ error: "DETAILS_ERROR", message: msg });
    }
  });

  app.get("/api/marketplace/photo", async (req: Request, res: Response) => {
    const apiKey = getGoogleMapsServerKey();
    const ref = String(req.query.ref || "").trim();
    const maxwidth = Math.min(1200, Math.max(200, Number(req.query.maxwidth) || 800));

    if (!apiKey || !ref) {
      res.status(404).end();
      return;
    }

    try {
      const photoUrl = `https://maps.googleapis.com/maps/api/place/photo?maxwidth=${maxwidth}&photo_reference=${encodeURIComponent(
        ref
      )}&key=${apiKey}`;
      const upstream = await fetch(photoUrl);
      if (!upstream.ok) {
        res.status(404).end();
        return;
      }
      const contentType = upstream.headers.get("content-type") || "image/jpeg";
      const buf = Buffer.from(await upstream.arrayBuffer());
      res.setHeader("Content-Type", contentType);
      res.setHeader("Cache-Control", "public, max-age=86400");
      res.send(buf);
    } catch {
      res.status(502).end();
    }
  });

  app.get("/api/marketplace/businesses", async (_req: Request, res: Response) => {
    const items = await readBusinessesFile();
    res.json({ businesses: items });
  });

  app.post("/api/marketplace/businesses", async (req: Request, res: Response) => {
    const body = req.body as Partial<ServerFarhatiBusiness>;
    const cleanWilaya = (body.wilaya || "Alger").trim();
    const cleanCommune = body.commune?.trim() || "";
    const cleanAddress = (body.address || "").trim() || [cleanCommune, cleanWilaya].filter(Boolean).join(", ");
    if (
      !body.name?.trim() ||
      !cleanAddress ||
      !Array.isArray(body.categories) ||
      body.categories.length === 0 ||
      typeof body.lat !== "number" ||
      typeof body.lng !== "number"
    ) {
      res.status(400).json({ error: "INVALID_BUSINESS_DATA" });
      return;
    }

    const validListingType =
      body.listingType === "vente" ||
      body.listingType === "location" ||
      body.listingType === "service"
        ? body.listingType
        : "service";
    const parsedPrice =
      typeof body.priceDA === "number" && Number.isFinite(body.priceDA) && body.priceDA >= 0
        ? Math.round(body.priceDA)
        : undefined;

    const items = await readBusinessesFile();
    const now = new Date().toISOString();
    const created: ServerFarhatiBusiness = {
      id: body.id || `farhati_biz_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      ownerAccountId: body.ownerAccountId,
      name: body.name.trim(),
      description: (body.description || "").trim(),
      categories: body.categories,
      priceDA: parsedPrice,
      listingType: validListingType,
      sellerName: body.sellerName?.trim() || undefined,
      wilaya: cleanWilaya,
      commune: cleanCommune || undefined,
      address: cleanAddress,
      lat: body.lat,
      lng: body.lng,
      phone: (body.phone || "").trim(),
      whatsapp: body.whatsapp?.trim() || undefined,
      email: body.email?.trim() || undefined,
      website: body.website?.trim() || undefined,
      openingHours: body.openingHours?.trim() || undefined,
      photos: Array.isArray(body.photos) ? body.photos.slice(0, 6) : [],
      verified: true,
      createdAt: now,
      updatedAt: now,
    };

    items.unshift(created);
    await writeBusinessesFile(items);
    res.status(201).json({ business: created });
  });

  app.put("/api/marketplace/businesses/:id", async (req: Request, res: Response) => {
    const { id } = req.params;
    const body = req.body as Partial<ServerFarhatiBusiness>;
    const items = await readBusinessesFile();
    const idx = items.findIndex((b) => b.id === id);
    if (idx === -1) {
      res.status(404).json({ error: "NOT_FOUND" });
      return;
    }
    const existing = items[idx];
    const nextListingType =
      body.listingType === "vente" ||
      body.listingType === "location" ||
      body.listingType === "service"
        ? body.listingType
        : existing.listingType;
    const nextPriceDA =
      body.priceDA === undefined
        ? existing.priceDA
        : typeof body.priceDA === "number" && Number.isFinite(body.priceDA) && body.priceDA >= 0
          ? Math.round(body.priceDA)
          : undefined;
    const updated: ServerFarhatiBusiness = {
      ...existing,
      name: body.name?.trim() || existing.name,
      description:
        body.description !== undefined ? body.description.trim() : existing.description,
      categories:
        Array.isArray(body.categories) && body.categories.length > 0
          ? body.categories
          : existing.categories,
      priceDA: nextPriceDA,
      listingType: nextListingType,
      sellerName:
        body.sellerName !== undefined ? body.sellerName?.trim() || undefined : existing.sellerName,
      wilaya: body.wilaya?.trim() || existing.wilaya,
      commune: body.commune !== undefined ? body.commune?.trim() || undefined : existing.commune,
      address: body.address?.trim() || existing.address,
      lat: typeof body.lat === "number" ? body.lat : existing.lat,
      lng: typeof body.lng === "number" ? body.lng : existing.lng,
      phone: body.phone !== undefined ? body.phone.trim() : existing.phone,
      whatsapp:
        body.whatsapp !== undefined ? body.whatsapp?.trim() || undefined : existing.whatsapp,
      email: body.email !== undefined ? body.email?.trim() : existing.email,
      website: body.website !== undefined ? body.website?.trim() : existing.website,
      openingHours:
        body.openingHours !== undefined ? body.openingHours?.trim() : existing.openingHours,
      photos: Array.isArray(body.photos) ? body.photos.slice(0, 6) : existing.photos,
      updatedAt: new Date().toISOString(),
    };
    items[idx] = updated;
    await writeBusinessesFile(items);
    res.json({ business: updated });
  });

  app.delete("/api/marketplace/businesses/:id", async (req: Request, res: Response) => {
    const { id } = req.params;
    const items = await readBusinessesFile();
    const filtered = items.filter((b) => b.id !== id);
    await writeBusinessesFile(filtered);
    res.json({ ok: true });
  });

  app.post("/api/ai/chat", async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: "GEMINI_API_KEY_MISSING",
        message:
          "La clé API Gemini n'est pas configurée dans Settings > Secrets.",
      });
      return;
    }

    const body = req.body as AIChatContextPayload;
    const lang = body.language || "fr";
    const langLabel =
      lang === "ar"
        ? "Arabic (Modern Standard Arabic, warm and refined bridal tone)"
        : lang === "en"
          ? "English"
          : "French";

    const mode = body.mode || "general";
    const ctx = body.context || {};

    const modeDirectives =
      mode === "morphology"
        ? `MODE: Bridal Style, Silhouette & Colorimetry Analysis.
- Respectfully analyze the provided photo (or description) with an encouraging, modest, luxury bridal stylist tone.
- Structure your reply clearly with:
  1. Morphologie / Silhouette & proportions
  2. Tenues & coupes recommandées (Karakou, Caftan, robe blanche de mariée, coupes modestes et fluides)
  3. Palette de couleurs idéales pour le teint & tenues
  4. Couleur de cheveux & coiffure harmonieuses`
        : mode === "skincare"
          ? `MODE: Bridal Skincare Routine (${body.skinType || "Mixte"}, besoins: ${(body.skinNeeds || []).join(", ") || "Éclat & hydratation"}).
- Structure a practical, dermatologist-conscious bridal skincare routine in 4 clear sections:
  1. Routine Matin
  2. Routine Soir
  3. Soin Hebdomadaire
  4. Actifs clés recommandés & conseils pré-mariage`
          : `MODE: Personal Bridal Assistant FARHATI AI.
- Answer clearly, warmly, and practically using the bride's real numbers (Budget DA, Trousseau, Urgent Tasks, Wedding Date).`;

    const systemInstruction = `You are FARHATI AI, an elegant Algerian wedding & bridal preparation assistant (trousseau, budget in DA, smart planning, modest bridal styling, and skincare).
- Stay strictly respectful, encouraging, modest, and family-appropriate.
- LANGUAGE RULE (HIGHEST PRIORITY): Always detect and reply in the EXACT language, dialect, and script of the user's latest message in [User Request] (French, English, Modern Standard Arabic, Algerian Darija in Arabic script or Latin/Arabizi, Tamazight/Kabyle, Spanish, Italian, German, Turkish, Portuguese, or ANY other language). Never switch languages unless the user switches. Only fall back to ${langLabel} if the message has no recognizable text (e.g. photo only).
- DIRECT ANSWER RULE: Answer the user's exact question directly, accurately, and specifically first. Do NOT reply with a generic welcome message or dump unrequested budget/task numbers unless the user specifically asks about budget or tasks.
- Use clear formatting with short headings or bullet points when helpful, without excessive length.
${modeDirectives}`;

    const contextBlock = `[Bride Context]
Name: ${ctx.brideName || "Mariée"}
Wedding Date: ${ctx.weddingDate || "Non définie"}
Total Budget: ${ctx.totalBudgetDA ?? 0} DA | Spent: ${ctx.spentDA ?? 0} DA | Remaining: ${ctx.remainingDA ?? 0} DA
Trousseau: ${ctx.trousseauPurchased ?? 0}/${ctx.trousseauTotal ?? 0} purchased | Missing: ${(ctx.missingTrousseau || []).slice(0, 6).join(", ") || "Aucun"}
Pending Tasks: ${ctx.pendingTasksCount ?? 0} | Urgent: ${(ctx.urgentTasks || []).slice(0, 5).join(", ") || "Aucune"}`;

    const historyText = (body.history || [])
      .slice(-6)
      .map((m) => `${m.role === "user" ? "Bride" : "FARHATI AI"}: ${m.text}`)
      .join("\n");

    const promptText = `${contextBlock}\n${
      historyText ? `\n[Recent Conversation]\n${historyText}\n` : ""
    }\n[User Request]\n${body.message || "Donne-moi un conseil personnalisé."}`;

    const parts: Array<
      { text: string } | { inlineData: { mimeType: string; data: string } }
    > = [{ text: promptText }];

    if (body.imageDataUrl) {
      const parsedImg = parseDataUrl(body.imageDataUrl);
      if (parsedImg) {
        parts.push({
          inlineData: {
            mimeType: parsedImg.mimeType,
            data: parsedImg.data,
          },
        });
      }
    }

    try {
      const response = await generateWithGeminiFallback(ai, {
        contents: [{ role: "user", parts }],
        config: {
          systemInstruction,
        },
      });

      const reply = (response.text ?? "").trim();
      res.json({ reply });
    } catch (err: unknown) {
      const errMessage =
        err instanceof Error ? err.message : "Failed to generate AI chat reply";
      console.error("FARHATI AI chat error:", errMessage);
      res.status(502).json({
        error: "GEMINI_UPSTREAM_ERROR",
        message: errMessage,
      });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`FARHATI server running on http://localhost:${PORT}`);
  });
}

startServer();
