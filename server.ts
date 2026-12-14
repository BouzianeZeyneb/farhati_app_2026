import express from "express";
import type { Request, Response } from "express";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === "production";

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

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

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
