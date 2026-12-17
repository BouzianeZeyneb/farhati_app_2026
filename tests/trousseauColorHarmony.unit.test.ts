import test from "node:test";
import assert from "node:assert/strict";
import type { StoreTrousseauItem } from "../src/store/farhatiStore";
import {
  analyzeTrousseauColors,
  recommendTrousseauColors,
  suggestTrousseauOutfits,
} from "../src/utils/trousseauColorHarmony";

function item(id: string, values: Partial<StoreTrousseauItem> = {}): StoreTrousseauItem {
  return {
    id,
    name: id,
    category: "tenues",
    categoryId: "vetements_robes",
    quantity: 1,
    priceDA: 0,
    purchased: false,
    createdAt: "2026-01-01",
    ...values,
  };
}

test("palette vide : aucune fausse couleur, recommandation ou tenue", () => {
  const colors = analyzeTrousseauColors([]);
  assert.deepEqual(colors, []);
  assert.deepEqual(recommendTrousseauColors(colors), []);
  assert.deepEqual(suggestTrousseauOutfits([]), []);
});

test("regroupe les noms/codes proches, compte les articles distincts et les catégories", () => {
  const colors = analyzeTrousseauColors([
    item("dress", { color: "Rose poudré", colorHex: "#E8B4B8" }),
    item("hijab", { category: "bijoux", categoryId: "hijabs_accessoires", color: "Rose", colorHex: "#E9B5B9" }),
    item("bag", { category: "chaussures_sacs", categoryId: "chaussures_sacs", color: "Vert sauge", colorHex: "#7A9175" }),
  ]);
  assert.equal(colors.length, 2);
  assert.equal(colors[0].name, "Rose poudré");
  assert.equal(colors[0].itemIds.length, 2);
  assert.equal(colors[0].categoryIds.length, 2);
});

test("les couleurs des variantes sont exploitées sans compter deux fois un même article", () => {
  const colors = analyzeTrousseauColors([
    item("scarf", {
      variants: [
        { id: "v1", quantity: 1, color: "Beige", colorHex: "#E6D7C3", status: "achete" },
        { id: "v2", quantity: 2, color: "Rose poudré", colorHex: "#E8B4B8", status: "a_acheter" },
      ],
    }),
  ]);
  assert.equal(colors.length, 2);
  assert.ok(colors.every((color) => color.itemIds.length === 1));
});

test("couleur dominante et teinte sous-représentée produisent des conseils fondés sur la palette", () => {
  const wardrobe = [
    item("dress-1", { color: "Rose poudré", colorHex: "#E8B4B8" }),
    item("dress-2", { color: "Rose poudré", colorHex: "#E8B4B8" }),
    item("dress-3", { color: "Rose", colorHex: "#E8B4B8" }),
    item("bag-1", { category: "chaussures_sacs", color: "Taupe", colorHex: "#C7B8A5" }),
  ];
  const colors = analyzeTrousseauColors(wardrobe);
  const recommendations = recommendTrousseauColors(colors);
  assert.equal(colors[0].name, "Rose poudré");
  assert.ok(recommendations.some((entry) => entry.name === "Taupe" && entry.currentCount === 1));
  assert.ok(recommendations.some((entry) => entry.pairsWith.itemIds.length > 0));
});

test("une seule couleur dominante recommande uniquement des teintes qui s’accordent avec elle", () => {
  const colors = analyzeTrousseauColors([
    item("a", { color: "Rose poudré", colorHex: "#E8B4B8" }),
    item("b", { color: "Rose poudré", colorHex: "#E8B4B8" }),
    item("c", { color: "Rose poudré", colorHex: "#E8B4B8" }),
  ]);
  const recommendations = recommendTrousseauColors(colors);
  assert.ok(recommendations.length > 0);
  assert.ok(recommendations.every((entry) => entry.pairsWith.name === "Rose poudré"));
});

test("l’ajout, la modification et la suppression recalculent palette et recommandations", () => {
  const starting = [item("dress", { color: "Beige", colorHex: "#E6D7C3" })];
  const initialNames = recommendTrousseauColors(analyzeTrousseauColors(starting)).map((entry) => entry.name);
  const added = [...starting, item("hijab", { category: "bijoux", color: "Vert sauge", colorHex: "#7A9175" })];
  const updatedPalette = analyzeTrousseauColors(added);
  assert.equal(updatedPalette.length, 2);
  assert.notDeepEqual(recommendTrousseauColors(updatedPalette).map((entry) => entry.name), initialNames);

  const changed = added.map((entry) => entry.id === "dress" ? { ...entry, color: "Bordeaux", colorHex: "#8D4B55" } : entry);
  assert.ok(analyzeTrousseauColors(changed).some((entry) => entry.name === "Bordeaux"));
  const deleted = changed.filter((entry) => entry.id !== "hijab");
  assert.equal(analyzeTrousseauColors(deleted).length, 1);
});

test("associations : utilise seulement des articles réels avec des couleurs compatibles", () => {
  const dress = item("dress", { color: "Rose poudré", colorHex: "#E8B4B8" });
  const hijab = item("hijab", { category: "bijoux", categoryId: "hijabs_accessoires", color: "Beige champagne", colorHex: "#E6D7C3" });
  const unrelated = item("bed", { category: "linge_literie", color: "Bleu nuit", colorHex: "#344957" });
  const suggestions = suggestTrousseauOutfits([dress, hijab, unrelated]);
  assert.equal(suggestions.length, 1);
  assert.deepEqual(suggestions[0].items.map((entry) => entry.id), ["dress", "hijab"]);
});
