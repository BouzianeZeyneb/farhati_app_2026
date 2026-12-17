import assert from "node:assert/strict";
import test from "node:test";
import {
  computeMarketplaceSuggestions,
  isListingInTrousseau,
} from "../src/utils/marketplaceRecommendations.ts";
import type { StoreTrousseauItem } from "../src/store/farhatiStore.tsx";
import type { MarketplacePlaceItem } from "../src/types/marketplace.ts";

const SAMPLE_LISTINGS: MarketplacePlaceItem[] = [
  {
    id: "item-karakou-tlemcen",
    source: "farhati",
    name: "Karakou Tlemcénien Velours",
    categories: ["karakou_caftan"],
    priceDA: 28000,
    listingType: "location",
    wilaya: "Tlemcen",
    address: "Boulevard Kiffane, Tlemcen",
    lat: 34.8783,
    lng: -1.315,
    photos: [],
  },
  {
    id: "item-karakou-expensive",
    source: "farhati",
    name: "Karakou Haute Couture Oran",
    categories: ["karakou_caftan"],
    priceDA: 95000,
    listingType: "vente",
    wilaya: "Oran",
    address: "Bir El Djir, Oran",
    lat: 35.712,
    lng: -0.578,
    photos: [],
  },
  {
    id: "item-robe-owned",
    source: "farhati",
    name: "Robe quotidienne",
    categories: ["dresses_outfits"],
    priceDA: 3300,
    listingType: "vente",
    wilaya: "Tlemcen",
    address: "Tlemcen Centre",
    lat: 34.88,
    lng: -1.31,
    photos: [],
  },
];

const SAMPLE_TROUSSEAU: StoreTrousseauItem[] = [
  {
    id: "tr-1",
    name: "Robe quotidienne",
    category: "tenues",
    quantity: 1,
    priceDA: 3300,
    purchased: true,
    createdAt: "2026-04-10",
  },
];

test("isListingInTrousseau detects items already added to Trousseau", () => {
  assert.equal(isListingInTrousseau(SAMPLE_LISTINGS[2], SAMPLE_TROUSSEAU), true);
  assert.equal(isListingInTrousseau(SAMPLE_LISTINGS[0], SAMPLE_TROUSSEAU), false);
});

test("computeMarketplaceSuggestions prioritizes Tlemcen, budget fit, and excludes Trousseau items", () => {
  const suggestions = computeMarketplaceSuggestions({
    listings: SAMPLE_LISTINGS,
    trousseau: SAMPLE_TROUSSEAU,
    totalBudgetDA: 100000,
    remainingBudgetDA: 30000,
    selectedWilaya: "Tlemcen",
    selectedCategory: "karakou_caftan",
    searchQuery: "",
    lang: "fr",
  });

  assert.equal(suggestions.some((s) => s.item.id === "item-robe-owned"), false);
  assert.equal(suggestions[0]?.item.id, "item-karakou-tlemcen");
  assert.ok(suggestions[0]?.reason.includes("Tlemcen"));
  assert.equal(suggestions[0]?.isBudgetFriendly, true);
});
