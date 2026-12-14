import express from "express";
import type { Request, Response } from "express";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";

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
  wilaya: string;
  commune?: string;
  address: string;
  lat: number;
  lng: number;
  phone: string;
  email?: string;
  website?: string;
  openingHours?: string;
  photos: string[];
  verified: boolean;
  createdAt: string;
  updatedAt: string;
}

async function readBusinessesFile(): Promise<ServerFarhatiBusiness[]> {
  try {
    const raw = await fs.readFile(BUSINESSES_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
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
  return getGoogleMapsServerKey() || "";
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
  app.use(express.json({ limit: "8mb" }));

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
- Respond exclusively in ${langLabel}.
- Be concise, practical, and tailored to the user's real numbers in Algerian Dinars (DA).`;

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
      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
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
    if (
      !body.name?.trim() ||
      !body.address?.trim() ||
      !Array.isArray(body.categories) ||
      body.categories.length === 0 ||
      typeof body.lat !== "number" ||
      typeof body.lng !== "number"
    ) {
      res.status(400).json({ error: "INVALID_BUSINESS_DATA" });
      return;
    }

    const items = await readBusinessesFile();
    const now = new Date().toISOString();
    const created: ServerFarhatiBusiness = {
      id: body.id || `farhati_biz_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      ownerAccountId: body.ownerAccountId,
      name: body.name.trim(),
      description: (body.description || "").trim(),
      categories: body.categories,
      wilaya: (body.wilaya || "Alger").trim(),
      commune: body.commune?.trim() || undefined,
      address: body.address.trim(),
      lat: body.lat,
      lng: body.lng,
      phone: (body.phone || "").trim(),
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
    const updated: ServerFarhatiBusiness = {
      ...existing,
      name: body.name?.trim() || existing.name,
      description:
        body.description !== undefined ? body.description.trim() : existing.description,
      categories:
        Array.isArray(body.categories) && body.categories.length > 0
          ? body.categories
          : existing.categories,
      wilaya: body.wilaya?.trim() || existing.wilaya,
      commune: body.commune !== undefined ? body.commune?.trim() : existing.commune,
      address: body.address?.trim() || existing.address,
      lat: typeof body.lat === "number" ? body.lat : existing.lat,
      lng: typeof body.lng === "number" ? body.lng : existing.lng,
      phone: body.phone !== undefined ? body.phone.trim() : existing.phone,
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
- Respond exclusively in ${langLabel}.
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
      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: [{ role: "user", parts }],
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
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
    if (
      !body.name?.trim() ||
      !body.address?.trim() ||
      !Array.isArray(body.categories) ||
      body.categories.length === 0 ||
      typeof body.lat !== "number" ||
      typeof body.lng !== "number"
    ) {
      res.status(400).json({ error: "INVALID_BUSINESS_DATA" });
      return;
    }

    const items = await readBusinessesFile();
    const now = new Date().toISOString();
    const created: ServerFarhatiBusiness = {
      id: body.id || `farhati_biz_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      ownerAccountId: body.ownerAccountId,
      name: body.name.trim(),
      description: (body.description || "").trim(),
      categories: body.categories,
      wilaya: (body.wilaya || "Alger").trim(),
      commune: body.commune?.trim() || undefined,
      address: body.address.trim(),
      lat: body.lat,
      lng: body.lng,
      phone: (body.phone || "").trim(),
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
    const updated: ServerFarhatiBusiness = {
      ...existing,
      name: body.name?.trim() || existing.name,
      description:
        body.description !== undefined ? body.description.trim() : existing.description,
      categories:
        Array.isArray(body.categories) && body.categories.length > 0
          ? body.categories
          : existing.categories,
      wilaya: body.wilaya?.trim() || existing.wilaya,
      commune: body.commune !== undefined ? body.commune?.trim() : existing.commune,
      address: body.address?.trim() || existing.address,
      lat: typeof body.lat === "number" ? body.lat : existing.lat,
      lng: typeof body.lng === "number" ? body.lng : existing.lng,
      phone: body.phone !== undefined ? body.phone.trim() : existing.phone,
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
