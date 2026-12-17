import {
  MARKETPLACE_CATEGORY_MAP,
  type MarketplaceCategoryId,
} from "../data/marketplaceCategories";
import { formatMoneyDA } from "../i18n/modules";
import type { Language } from "../types";
import type { StoreTrousseauItem } from "../store/farhatiStore";
import type { MarketplacePlaceItem } from "../types/marketplace";

export interface MarketplaceSuggestionItem {
  item: MarketplacePlaceItem;
  reason: string;
  score: number;
  isBudgetFriendly: boolean;
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\u0600-\u06ff\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function isListingInTrousseau(
  listing: MarketplacePlaceItem,
  trousseau: StoreTrousseauItem[]
): boolean {
  const normListing = normalizeText(listing.name);
  if (!normListing) return false;

  return trousseau.some((item) => {
    const normItem = normalizeText(item.name);
    if (!normItem) return false;
    if (normItem === normListing) return true;
    // If purchased item's name is closely contained in listing name (or vice versa)
    if (
      item.purchased &&
      normItem.length >= 4 &&
      normListing.length >= 4 &&
      (normListing.includes(normItem) || normItem.includes(normListing))
    ) {
      return true;
    }
    return false;
  });
}

function daysUntilWedding(weddingDate?: string): number | null {
  if (!weddingDate) return null;
  const ts = Date.parse(weddingDate);
  if (Number.isNaN(ts)) return null;
  return Math.ceil((ts - Date.now()) / (1000 * 60 * 60 * 24));
}

export function computeMarketplaceSuggestions(params: {
  listings: MarketplacePlaceItem[];
  trousseau: StoreTrousseauItem[];
  totalBudgetDA: number;
  remainingBudgetDA: number;
  weddingDate?: string;
  selectedWilaya: string;
  profileCity?: string;
  selectedCategory: MarketplaceCategoryId | "all";
  searchQuery: string;
  lang: Language;
  maxResults?: number;
}): MarketplaceSuggestionItem[] {
  const {
    listings,
    trousseau,
    totalBudgetDA,
    remainingBudgetDA,
    weddingDate,
    selectedWilaya,
    profileCity,
    selectedCategory,
    searchQuery,
    lang,
    maxResults = 6,
  } = params;

  if (listings.length === 0) return [];

  const normQuery = normalizeText(searchQuery);
  const targetWilaya = normalizeText(
    selectedWilaya !== "all" ? selectedWilaya : profileCity || ""
  );
  const daysLeft = daysUntilWedding(weddingDate);
  const isTightBudget =
    totalBudgetDA > 0 &&
    (remainingBudgetDA <= 0 || remainingBudgetDA < totalBudgetDA * 0.25);

  // Unpurchased trousseau categories to help fill missing items
  const neededTrousseauCats = new Set(
    trousseau.filter((i) => !i.purchased).map((i) => i.category)
  );

  // Minimum price per category to detect cheaper alternatives
  const minPriceByCategory = new Map<MarketplaceCategoryId, number>();
  const maxPriceByCategory = new Map<MarketplaceCategoryId, number>();
  for (const item of listings) {
    if (typeof item.priceDA !== "number" || item.priceDA <= 0) continue;
    for (const cat of item.categories) {
      const curMin = minPriceByCategory.get(cat);
      const curMax = maxPriceByCategory.get(cat);
      if (curMin === undefined || item.priceDA < curMin) {
        minPriceByCategory.set(cat, item.priceDA);
      }
      if (curMax === undefined || item.priceDA > curMax) {
        maxPriceByCategory.set(cat, item.priceDA);
      }
    }
  }

  const scored: MarketplaceSuggestionItem[] = [];

  for (const item of listings) {
    // Rule: Avoid recommending items already added / purchased in Trousseau
    if (isListingInTrousseau(item, trousseau)) {
      continue;
    }

    let score = 0;
    const reasons: string[] = [];
    let isBudgetFriendly = false;

    const itemWilaya = normalizeText(item.wilaya || "");
    const itemHay = normalizeText(
      `${item.name} ${item.description || ""} ${item.commune || ""}`
    );

    // 1. Wilaya preference
    if (targetWilaya && itemWilaya && itemWilaya === targetWilaya) {
      score += 30;
      reasons.push(
        lang === "ar"
          ? `متوفر في ولايتكِ (${item.wilaya})`
          : lang === "en"
            ? `In your wilaya (${item.wilaya})`
            : `Disponible à ${item.wilaya}`
      );
    }

    // 2. Search / Category preference
    if (selectedCategory !== "all" && item.categories.includes(selectedCategory)) {
      score += 28;
      const catLabel = MARKETPLACE_CATEGORY_MAP[selectedCategory]?.labels[lang];
      if (catLabel) {
        reasons.push(
          lang === "ar"
            ? `يناسب بحثكِ: ${catLabel}`
            : lang === "en"
              ? `Matches your search: ${catLabel}`
              : `Correspond à « ${catLabel} »`
        );
      }
    } else if (normQuery && itemHay.includes(normQuery)) {
      score += 26;
      reasons.push(
        lang === "ar"
          ? "يطابق بحثكِ الحالي"
          : lang === "en"
            ? "Matches your current search"
            : "Correspond à votre recherche"
      );
    }

    // 3. Budget fit & cheaper alternatives
    if (typeof item.priceDA === "number" && item.priceDA >= 0) {
      const primaryCat = item.categories[0];
      const catMin = primaryCat ? minPriceByCategory.get(primaryCat) : undefined;
      const catMax = primaryCat ? maxPriceByCategory.get(primaryCat) : undefined;
      const isCheaperAlternative =
        catMin !== undefined &&
        catMax !== undefined &&
        catMax > catMin &&
        item.priceDA <= catMin * 1.15;

      if (totalBudgetDA > 0) {
        if (remainingBudgetDA > 0 && item.priceDA <= remainingBudgetDA) {
          score += isTightBudget ? 32 : 18;
          isBudgetFriendly = true;
          if (isTightBudget || isCheaperAlternative) {
            reasons.push(
              lang === "ar"
                ? `سعر اقتصادي يناسب ميزانيتكِ (${formatMoneyDA(item.priceDA, lang)})`
                : lang === "en"
                  ? `Budget-friendly option (${formatMoneyDA(item.priceDA, lang)})`
                  : `Option économique adaptée à votre budget`
            );
          } else if (reasons.length === 0) {
            reasons.push(
              lang === "ar"
                ? "ضمن ميزانيتكِ المتبقية"
                : lang === "en"
                  ? "Fits within your remaining budget"
                  : "Dans votre budget restant"
            );
          }
        } else if (remainingBudgetDA <= 0 && (isCheaperAlternative || item.listingType === "location")) {
          score += 20;
          isBudgetFriendly = true;
          reasons.push(
            lang === "ar"
              ? item.listingType === "location"
                ? "خيار كراء أوفر للميزانية"
                : "بديل أقل سعراً متاح"
              : lang === "en"
                ? item.listingType === "location"
                  ? "Cost-saving rental option"
                  : "Lower-cost alternative"
                : item.listingType === "location"
                  ? "Alternative en location plus économique"
                  : "Alternative moins chère disponible"
          );
        } else if (item.priceDA > Math.max(0, remainingBudgetDA) && totalBudgetDA > 0) {
          score -= 12;
        }
      } else if (isCheaperAlternative) {
        score += 14;
        isBudgetFriendly = true;
        reasons.push(
          lang === "ar"
            ? "من بين أفضل الأسعار في هذه الفئة"
            : lang === "en"
              ? "Best price in this category"
              : "Meilleur tarif de la catégorie"
        );
      }
    } else if (isTightBudget && item.listingType === "location") {
      score += 14;
      isBudgetFriendly = true;
      reasons.push(
        lang === "ar"
          ? "كراء اقتصادي"
          : lang === "en"
            ? "Budget-friendly rental"
            : "Location économique"
      );
    }

    // 4. Complements unpurchased Trousseau categories
    const matchesMissingTrousseau = item.categories.some((catId) => {
      const def = MARKETPLACE_CATEGORY_MAP[catId];
      return def ? neededTrousseauCats.has(def.trousseauCategory) : false;
    });
    if (matchesMissingTrousseau) {
      score += 16;
      if (reasons.length === 0) {
        reasons.push(
          lang === "ar"
            ? "يكمّل عناصر جهازكِ المتبقية"
            : lang === "en"
              ? "Completes pending items in your Trousseau"
              : "Complète votre Trousseau à prévoir"
        );
      }
    }

    // 5. Wedding date proximity boost for key services/outfits
    if (daysLeft !== null && daysLeft >= 0 && daysLeft <= 90) {
      const urgentCats: MarketplaceCategoryId[] = [
        "wedding_halls",
        "caterers",
        "photographers",
        "dresses_outfits",
        "karakou_caftan",
        "beauty_makeup",
        "hairdressers",
      ];
      if (item.categories.some((c) => urgentCats.includes(c))) {
        score += 12;
        if (reasons.length === 0) {
          reasons.push(
            lang === "ar"
              ? `مهم حجزه قبل زفافكِ (${daysLeft} يوم)`
              : lang === "en"
                ? `Key pick with ${daysLeft} days to your wedding`
                : `À réserver avant votre mariage (J-${daysLeft})`
          );
        }
      }
    }

    // Prefer FARHATI seller listings with complete info
    if (item.source === "farhati") {
      score += 8;
    }

    if (reasons.length === 0) {
      const catLabel = MARKETPLACE_CATEGORY_MAP[item.categories[0]]?.labels[lang];
      reasons.push(
        catLabel
          ? lang === "ar"
            ? `مقترح لكِ في ${catLabel}`
            : lang === "en"
              ? `Recommended in ${catLabel}`
              : `Sélectionné en ${catLabel}`
          : lang === "ar"
            ? "مقترح لتحضيراتكِ"
            : lang === "en"
              ? "Recommended for your wedding"
              : "Recommandé pour vos préparatifs"
      );
    }

    scored.push({
      item,
      reason: reasons.slice(0, 2).join(" · "),
      score,
      isBudgetFriendly,
    });
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, maxResults);
}
