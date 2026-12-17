import type { StoreTrousseauItem } from "../store/farhatiStore";

export interface HarmonyColor {
  key: string;
  name: string;
  hex: string;
  itemIds: string[];
  categoryIds: string[];
}

export interface HarmonyColorRecommendation {
  name: string;
  hex: string;
  pairsWith: HarmonyColor;
  reason: string;
  currentCount?: number;
}

export interface HarmonyOutfitSuggestion {
  id: string;
  items: StoreTrousseauItem[];
  sharedColors: string[];
  title: string;
}

const KNOWN_COLORS = [
  { name: "Rose poudré", hex: "#E8B4B8", aliases: ["rose", "rose poudré", "rose poudre", "poudré"] },
  { name: "Vert sauge", hex: "#7A9175", aliases: ["vert sauge", "sauge"] },
  { name: "Beige champagne", hex: "#E6D7C3", aliases: ["beige", "champagne", "beige doré", "ivoire chaud"] },
  { name: "Ivoire", hex: "#FAF8F4", aliases: ["ivoire", "blanc cassé", "blanc casse", "crème", "creme"] },
  { name: "Taupe", hex: "#C7B8A5", aliases: ["taupe", "taupe doux", "greige"] },
  { name: "Doré", hex: "#C9A35A", aliases: ["doré", "dore", "or"] },
  { name: "Lavande", hex: "#B8A1C8", aliases: ["lavande", "mauve", "lilas"] },
  { name: "Bleu nuit", hex: "#344957", aliases: ["bleu nuit", "marine", "bleu marine"] },
  { name: "Bordeaux", hex: "#8D4B55", aliases: ["bordeaux", "grenat", "prune"] },
  { name: "Noir", hex: "#303431", aliases: ["noir", "noir perle"] },
];

const RECOMMENDATION_COLORS = [
  { name: "Rose poudré", hex: "#E8B4B8" },
  { name: "Vert sauge", hex: "#7A9175" },
  { name: "Beige champagne", hex: "#E6D7C3" },
  { name: "Lavande", hex: "#B8A1C8" },
  { name: "Bleu nuit", hex: "#344957" },
  { name: "Bordeaux", hex: "#8D4B55" },
];

function cleanName(value: string): string {
  return value.trim().toLocaleLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function validHex(value?: string): string | undefined {
  if (!value) return undefined;
  const normalized = value.trim();
  return /^#[0-9a-f]{6}$/i.test(normalized) ? normalized.toUpperCase() : undefined;
}

function colorInfo(name?: string, hex?: string): { name: string; hex: string } | undefined {
  const normalizedName = name ? cleanName(name) : "";
  const knownByName = KNOWN_COLORS.find((entry) => entry.aliases.some((alias) => cleanName(alias) === normalizedName));
  const normalizedHex = validHex(hex);
  if (knownByName) return { name: knownByName.name, hex: normalizedHex || knownByName.hex };
  if (normalizedHex) {
    const knownByHex = KNOWN_COLORS.find((entry) => entry.hex.toUpperCase() === normalizedHex);
    return { name: name?.trim() || knownByHex?.name || normalizedHex, hex: normalizedHex };
  }
  return undefined;
}

function rgb(hex: string): [number, number, number] {
  return [1, 3, 5].map((index) => Number.parseInt(hex.slice(index, index + 2), 16)) as [number, number, number];
}

function colorDistance(a: string, b: string): number {
  const first = rgb(a);
  const second = rgb(b);
  return Math.sqrt(first.reduce((sum, value, index) => sum + (value - second[index]) ** 2, 0));
}

function hue(hex: string): number {
  const [r8, g8, b8] = rgb(hex);
  const [r, g, b] = [r8 / 255, g8 / 255, b8 / 255];
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  if (delta === 0) return 0;
  const sector = max === r ? ((g - b) / delta) % 6 : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4;
  return ((sector * 60 + 360) % 360);
}

function saturation(hex: string): number {
  const [r, g, b] = rgb(hex).map((value) => value / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  return max === 0 ? 0 : (max - min) / max;
}

function circularHueDistance(a: number, b: number): number {
  const gap = Math.abs(a - b) % 360;
  return Math.min(gap, 360 - gap);
}

function articleColors(item: StoreTrousseauItem) {
  const coloredVariants = (item.variants || [])
    .map((variant) => colorInfo(variant.color, variant.colorHex))
    .filter((color): color is { name: string; hex: string } => Boolean(color));
  if (coloredVariants.length > 0) return coloredVariants;
  const baseColor = colorInfo(item.color, item.colorHex);
  return baseColor ? [baseColor] : [];
}

export function analyzeTrousseauColors(items: StoreTrousseauItem[]): HarmonyColor[] {
  const groups: HarmonyColor[] = [];
  for (const item of items) {
    for (const color of articleColors(item)) {
      const group = groups.find((entry) =>
        cleanName(entry.name) === cleanName(color.name) || colorDistance(entry.hex, color.hex) <= 34
      );
      if (group) {
        if (!group.itemIds.includes(item.id)) group.itemIds.push(item.id);
        const categoryId = item.categoryId || item.category;
        if (!group.categoryIds.includes(categoryId)) group.categoryIds.push(categoryId);
      } else {
        groups.push({
          key: `color-${groups.length}-${color.hex.toLowerCase()}`,
          name: color.name,
          hex: color.hex,
          itemIds: [item.id],
          categoryIds: [item.categoryId || item.category],
        });
      }
    }
  }
  return groups.sort((a, b) => b.itemIds.length - a.itemIds.length || a.name.localeCompare(b.name));
}

export function recommendTrousseauColors(colors: HarmonyColor[]): HarmonyColorRecommendation[] {
  if (colors.length === 0) return [];
  const currentHexes = colors.map((color) => color.hex);
  const currentHasChromatic = colors.some((color) => saturation(color.hex) > 0.18);
  const dominantCount = Math.max(...colors.map((color) => color.itemIds.length));
  const underrepresented = colors
    .filter((color) => color.itemIds.length === 1 && dominantCount >= 3)
    .map((color) => {
      const partner = colors.find((entry) => entry.key !== color.key && entry.itemIds.length === dominantCount) || colors[0];
      return {
        name: color.name,
        hex: color.hex,
        pairsWith: partner,
        currentCount: color.itemIds.length,
        reason: `Vous avez déjà cette teinte dans ${color.itemIds.length} article ; elle peut compléter votre ${partner.name.toLocaleLowerCase()}.`,
      };
    })
    .slice(0, 1);
  const candidates = RECOMMENDATION_COLORS.filter((candidate) =>
    !currentHexes.some((hex) => colorDistance(hex, candidate.hex) < 36)
  );
  const candidateRecommendations = candidates
    .map((candidate) => {
      const ranked = colors.map((color) => {
        const distance = circularHueDistance(hue(color.hex), hue(candidate.hex));
        const complementary = Math.max(0, 1 - Math.abs(distance - 135) / 65);
        const analogous = Math.max(0, 0.62 * (1 - Math.abs(distance - 32) / 42));
        const neutralityBonus = saturation(color.hex) <= 0.18 ? 0.64 : 0;
        return { color, score: Math.max(complementary, analogous, neutralityBonus) };
      }).sort((a, b) => b.score - a.score);
      return { candidate, best: ranked[0] };
    })
    .filter(({ best }) => best && best.score >= (currentHasChromatic ? 0.56 : 0.6))
    .sort((a, b) => b.best.score - a.best.score)
    .slice(0, 3)
    .map(({ candidate, best }) => ({
      ...candidate,
      pairsWith: best.color,
      reason: `Peut s’accorder avec le ${best.color.name.toLocaleLowerCase()} déjà présent dans votre trousseau.`,
    }));
  return [...underrepresented, ...candidateRecommendations].slice(0, 3);
}

function itemsShareHarmoniousColors(a: StoreTrousseauItem, b: StoreTrousseauItem): boolean {
  const firstColors = articleColors(a);
  const secondColors = articleColors(b);
  return firstColors.some((first) => secondColors.some((second) => {
    if (cleanName(first.name) === cleanName(second.name) || colorDistance(first.hex, second.hex) <= 34) return true;
    const distance = circularHueDistance(hue(first.hex), hue(second.hex));
    return (distance >= 112 && distance <= 160) || (distance >= 24 && distance <= 56);
  }));
}

export function suggestTrousseauOutfits(items: StoreTrousseauItem[]): HarmonyOutfitSuggestion[] {
  const clothes = items.filter((item) => item.category === "tenues");
  const accessories = items.filter((item) => item.category === "bijoux" || item.category === "chaussures_sacs");
  const suggestions: HarmonyOutfitSuggestion[] = [];
  for (const clothing of clothes) {
    const matches = accessories.filter((item) => itemsShareHarmoniousColors(clothing, item)).slice(0, 2);
    for (const accessory of matches) {
      suggestions.push({
        id: `${clothing.id}-${accessory.id}`,
        items: [clothing, accessory],
        sharedColors: [...new Set([...articleColors(clothing), ...articleColors(accessory)].map((color) => color.name))],
        title: `${clothing.name} + ${accessory.name}`,
      });
      if (suggestions.length >= 6) return suggestions;
    }
  }
  return suggestions;
}
