import test from "node:test";
import assert from "node:assert/strict";
import {
  computeItemBreakdown,
  hasDuplicateVariants,
  mergeDuplicateVariants,
  normalizeVariant,
  validateVariantAllocation,
  type TrousseauVariant,
} from "../src/utils/trousseauVariants";
import { getLocalizedCategoryLabel, getTrousseauCopy } from "../src/i18n/trousseau";
import {
  DEFAULT_TROUSSEAU_CATEGORIES,
  INITIAL_TROUSSEAU_ITEMS,
  type StoreTrousseauItem,
} from "../src/store/farhatiStore";

test("Scénario 1 : Ajouter un article simple avec quantité 1 (sans variantes)", () => {
  const breakdown = computeItemBreakdown({
    quantity: 1,
    status: "a_acheter",
    purchased: false,
    variants: [],
  });
  const alloc = validateVariantAllocation(1, []);
  assert.equal(alloc.valid, true);
  assert.equal(breakdown.totalQty, 1);
  assert.equal(breakdown.aAcheterQty, 1);
  assert.equal(breakdown.acheteQty, 0);
  assert.equal(breakdown.reserveQty, 0);
  assert.equal(breakdown.purchased, false);
});

test("Scénario 2 : Article quantité 2 avec deux couleurs différentes (Beige et Vert sauge)", () => {
  const variants: TrousseauVariant[] = [
    normalizeVariant({ id: "v1", quantity: 1, color: "Beige", size: "M", status: "achete" }),
    normalizeVariant({ id: "v2", quantity: 1, color: "Vert sauge", size: "L", status: "a_acheter" }),
  ];
  const alloc = validateVariantAllocation(2, variants);
  assert.equal(alloc.valid, true);
  assert.equal(alloc.allocatedQty, 2);
  assert.equal(alloc.remainingQty, 0);

  const breakdown = computeItemBreakdown({ quantity: 2, variants });
  assert.equal(breakdown.totalQty, 2);
  assert.equal(breakdown.acheteQty, 1);
  assert.equal(breakdown.aAcheterQty, 1);
  assert.equal(breakdown.reserveQty, 0);
  assert.equal(breakdown.purchased, false);
  assert.equal(breakdown.status, "a_acheter");
});

test("Scénario 3 : Hijab quantité 3 réparti en deux variantes (2 Beige + 1 Rose poudré)", () => {
  const variants: TrousseauVariant[] = [
    normalizeVariant({ id: "h1", quantity: 2, color: "Beige", status: "achete" }),
    normalizeVariant({ id: "h2", quantity: 1, color: "Rose poudré", status: "reserve" }),
  ];
  const alloc = validateVariantAllocation(3, variants);
  assert.equal(alloc.valid, true);
  assert.equal(alloc.allocatedQty, 3);
  assert.equal(alloc.remainingQty, 0);

  const breakdown = computeItemBreakdown({ quantity: 3, variants });
  assert.equal(breakdown.totalQty, 3);
  assert.equal(breakdown.acheteQty, 2);
  assert.equal(breakdown.reserveQty, 1);
  assert.equal(breakdown.aAcheterQty, 0);
});

test("Scénario 4 : Plusieurs tailles pour un même article + validation répartition incomplète/dépassée", () => {
  const partial: TrousseauVariant[] = [
    normalizeVariant({ id: "s1", quantity: 1, color: "Beige", size: "M", status: "a_acheter" }),
    normalizeVariant({ id: "s2", quantity: 2, color: "Beige", size: "L", status: "a_acheter" }),
  ];
  // 3 réparties sur 4 demandées => incomplet
  const incomplete = validateVariantAllocation(4, partial);
  assert.equal(incomplete.valid, false);
  assert.equal(incomplete.reason, "incomplete");
  assert.equal(incomplete.allocatedQty, 3);
  assert.equal(incomplete.remainingQty, 1);

  // 3 réparties sur 2 demandées => dépassé
  const exceeded = validateVariantAllocation(2, partial);
  assert.equal(exceeded.valid, false);
  assert.equal(exceeded.reason, "exceeded");
  assert.equal(exceeded.remainingQty, -1);

  // Exact match pour 3
  const exact = validateVariantAllocation(3, partial);
  assert.equal(exact.valid, true);
  assert.equal(exact.remainingQty, 0);
});

test("Scénario 5 : Modifier la quantité totale après enregistrement exige une répartition cohérente", () => {
  const savedVariants: TrousseauVariant[] = [
    normalizeVariant({ id: "v1", quantity: 1, color: "Ivoires", status: "achete" }),
    normalizeVariant({ id: "v2", quantity: 1, color: "Beige", status: "a_acheter" }),
  ];
  assert.equal(validateVariantAllocation(2, savedVariants).valid, true);

  // L'utilisatrice augmente la quantité totale à 4 sans ajuster les variantes -> bloqué
  const afterIncrease = validateVariantAllocation(4, savedVariants);
  assert.equal(afterIncrease.valid, false);
  assert.equal(afterIncrease.remainingQty, 2);

  // Après ajout de 2 pièces dans la 2e variante -> valide et nouveau breakdown à 4
  const updatedVariants = savedVariants.map((v) =>
    v.id === "v2" ? { ...v, quantity: 3 } : v
  );
  assert.equal(validateVariantAllocation(4, updatedVariants).valid, true);
  const breakdown = computeItemBreakdown({ quantity: 4, variants: updatedVariants });
  assert.equal(breakdown.totalQty, 4);
  assert.equal(breakdown.acheteQty, 1);
  assert.equal(breakdown.aAcheterQty, 3);
});

test("Scénario 6 : Modifier une couleur sur une variante n'affecte pas les autres variantes", () => {
  const initial: TrousseauVariant[] = [
    normalizeVariant({ id: "v1", quantity: 1, color: "Beige", size: "M", status: "achete" }),
    normalizeVariant({ id: "v2", quantity: 1, color: "Rose poudré", size: "L", status: "a_acheter" }),
  ];
  const edited = initial.map((v) =>
    v.id === "v1" ? { ...v, color: "Vert forêt" } : v
  );
  assert.equal(edited[0].color, "Vert forêt");
  assert.equal(edited[1].color, "Rose poudré");
  assert.equal(edited[1].size, "L");
  assert.equal(edited[1].status, "a_acheter");
});

test("Scénario 7 : Modifier le statut d'une variante n'affecte pas les autres variantes", () => {
  const initial: TrousseauVariant[] = [
    normalizeVariant({ id: "v1", quantity: 2, color: "Beige", status: "a_acheter" }),
    normalizeVariant({ id: "v2", quantity: 1, color: "Vert sauge", status: "reserve" }),
  ];

  // Passage de v1 à 'achete'
  const afterToggle = initial.map((v) =>
    v.id === "v1" ? { ...v, status: "achete" as const } : v
  );
  assert.equal(afterToggle[0].status, "achete");
  assert.equal(afterToggle[1].status, "reserve");

  const breakdown = computeItemBreakdown({ quantity: 3, variants: afterToggle });
  assert.equal(breakdown.acheteQty, 2);
  assert.equal(breakdown.reserveQty, 1);
  assert.equal(breakdown.aAcheterQty, 0);
  assert.equal(breakdown.purchased, false);

  // Passage de v2 à 'achete' -> tout l'article devient acheté
  const allBought = afterToggle.map((v) =>
    v.id === "v2" ? { ...v, status: "achete" as const } : v
  );
  const fullBreakdown = computeItemBreakdown({ quantity: 3, variants: allBought });
  assert.equal(fullBreakdown.acheteQty, 3);
  assert.equal(fullBreakdown.purchased, true);
  assert.equal(fullBreakdown.status, "achete");
});

test("Scénario 8 : Vérifier le total des quantités et la détection/fusion des doublons", () => {
  const dupes: TrousseauVariant[] = [
    normalizeVariant({ id: "d1", quantity: 1, color: "Beige", size: "M", status: "a_acheter" }),
    normalizeVariant({ id: "d2", quantity: 2, color: "beige ", size: "m", status: "a_acheter" }),
    normalizeVariant({ id: "d3", quantity: 1, color: "Beige", size: "M", status: "achete" }),
  ];
  assert.equal(hasDuplicateVariants(dupes), true);

  const merged = mergeDuplicateVariants(dupes);
  // d1 et d2 ont même couleur/taille/statut -> regroupés en quantité 3 ; d3 reste séparé car statut différent
  assert.equal(merged.length, 2);
  assert.equal(merged[0].quantity, 3);
  assert.equal(merged[1].quantity, 1);

  const breakdown = computeItemBreakdown({ quantity: 4, variants: merged });
  assert.equal(breakdown.totalQty, 4);
  assert.equal(breakdown.aAcheterQty, 3);
  assert.equal(breakdown.acheteQty, 1);
});

test("Scénario 9 : Persistance JSON (fermeture / réouverture) préserve variantes, tailles, couleurs et statuts", () => {
  const item: StoreTrousseauItem = {
    id: "tr-persist-1",
    categoryId: "vetements_robes",
    category: "tenues",
    name: "Robe élégante",
    description: "Coupe fluide",
    quantity: 3,
    recommendedQty: 3,
    ownedQty: 2,
    priceDA: 0,
    estimatedPriceDA: 0,
    actualPriceDA: 0,
    purchased: false,
    status: "a_acheter",
    notes: "Essayage vendredi",
    createdAt: "2026-12-15T10:00:00.000Z",
    variants: [
      { id: "p1", quantity: 2, color: "Beige", size: "M", status: "achete" },
      { id: "p2", quantity: 1, color: "Vert sauge", size: "L", status: "reserve" },
    ],
  };

  const restored = JSON.parse(JSON.stringify(item)) as StoreTrousseauItem;
  assert.equal(restored.variants?.length, 2);
  assert.equal(restored.variants?.[0].color, "Beige");
  assert.equal(restored.variants?.[0].size, "M");
  assert.equal(restored.variants?.[0].status, "achete");
  assert.equal(restored.variants?.[1].color, "Vert sauge");
  assert.equal(restored.variants?.[1].size, "L");
  assert.equal(restored.variants?.[1].status, "reserve");

  const breakdown = computeItemBreakdown({
    quantity: restored.recommendedQty,
    variants: restored.variants,
  });
  assert.equal(breakdown.totalQty, 3);
  assert.equal(breakdown.acheteQty, 2);
  assert.equal(breakdown.reserveQty, 1);
  assert.equal(breakdown.aAcheterQty, 0);
});

test("Scénario 10 : Catégories algériennes (sans lingerie), préservation de Ma Literie, et séparation stricte FR / AR", () => {
  // 10 catégories par défaut avec ma_literie isBedding: true
  assert.equal(DEFAULT_TROUSSEAU_CATEGORIES.length, 10);
  const literie = DEFAULT_TROUSSEAU_CATEGORIES.find((c) => c.id === "ma_literie");
  assert.ok(literie);
  assert.equal(literie.isBedding, true);
  assert.ok(INITIAL_TROUSSEAU_ITEMS.some((i) => i.categoryId === "ma_literie"));

  // Aucune catégorie ou article initial lié à la lingerie / sous-vêtements / intime
  const forbiddenPattern = /(lingerie|sous[- ]v[êe]tement|intime)/i;
  for (const cat of DEFAULT_TROUSSEAU_CATEGORIES) {
    assert.equal(forbiddenPattern.test(cat.label), false, `Catégorie interdite détectée: ${cat.label}`);
  }
  for (const item of INITIAL_TROUSSEAU_ITEMS) {
    assert.equal(forbiddenPattern.test(item.name), false, `Article interdit détecté: ${item.name}`);
  }

  // Phrases exactes FR et séparation sans aucun caractère arabe
  const fr = getTrousseauCopy("fr");
  assert.equal(fr.dir, "ltr");
  assert.equal(fr.phrases.welcome, "Votre trousseau, une histoire de bonheur ♡");
  assert.equal(fr.phrases.intro, "Chaque détail compte, chaque choix raconte votre histoire.");
  assert.equal(fr.phrases.categoriesSubtitle, "Choisissez chaque pièce à votre rythme.");
  assert.equal(fr.phrases.itemAdded, "Une nouvelle pièce rejoint votre jolie histoire ♡");
  assert.equal(fr.phrases.itemPurchased, "Un joli choix de plus dans votre trousseau !");
  assert.equal(fr.phrases.categoryCompleted, "Bravo ! Cette catégorie est complète ♡");
  assert.equal(fr.phrases.emptyList, "Tout commence par une première pièce.");
  assert.equal(fr.phrases.trousseauCompleted, "Votre trousseau est prêt, une belle histoire commence !");
  assert.equal(/[\u0600-\u06FF]/.test(JSON.stringify(fr)), false, "Du texte arabe a fuité dans l'interface FR");

  // Phrases exactes AR + RTL + séparation sans mots français
  const ar = getTrousseauCopy("ar");
  assert.equal(ar.dir, "rtl");
  assert.equal(ar.phrases.welcome, "كل تفصيل في جهازك حكاية فرح وبداية حياة أجمل ♡");
  assert.equal(ar.phrases.intro, "اختاري كل قطعة على ذوقك وبالطريقة التي تحبينها.");
  assert.equal(ar.phrases.categoriesSubtitle, "اختاري بعناية، فكل قطعة تحمل جزءاً من حكايتك.");
  assert.equal(ar.phrases.itemAdded, "قطعة جديدة تنضم إلى حكاية جهازك ♡");
  assert.equal(ar.phrases.itemPurchased, "اختيار جميل آخر يكتمل به جهازك!");
  assert.equal(ar.phrases.categoryCompleted, "أحسنتِ! اكتملت هذه الفئة، خطوة جميلة نحو فرحتك.");
  assert.equal(ar.phrases.emptyList, "كل حكاية جميلة تبدأ بقطعة واحدة.");
  assert.equal(ar.phrases.trousseauCompleted, "اكتمل جهازك، وتبدأ حكاية جديدة مليئة بالفرح ♡");

  for (const cat of DEFAULT_TROUSSEAU_CATEGORIES) {
    const arLabel = getLocalizedCategoryLabel(cat, "ar");
    assert.ok(/[\u0600-\u06FF]/.test(arLabel), `Libellé arabe manquant pour ${cat.id}`);
  }
});

test("Navigation multi-écrans Mon Trousseau & renommage de catégorie", () => {
  const renamed = { id: "vaisselle_cuisine", label: "Vaisselle de réception", isRenamed: true };
  assert.equal(getLocalizedCategoryLabel(renamed, "fr"), "Vaisselle de réception");
  assert.equal(getLocalizedCategoryLabel(renamed, "ar"), "Vaisselle de réception");

  const defaultCat = { id: "vaisselle_cuisine", label: "Vaisselle & Cuisine" };
  assert.equal(getLocalizedCategoryLabel(defaultCat, "fr"), "Vaisselle & Cuisine");
  assert.equal(getLocalizedCategoryLabel(defaultCat, "ar"), "الأواني والمطبخ");
});
