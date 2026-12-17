import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  BOTTOM_NAV_ITEMS,
  MEMBER_BOTTOM_NAV_ITEMS,
} from "../src/components/BottomNavBar.tsx";
import {
  DEFAULT_TROUSSEAU_CATEGORIES,
  INITIAL_TROUSSEAU_ITEMS,
} from "../src/store/farhatiStore.tsx";

const rootDir = path.resolve(import.meta.dirname, "..");

function readSrc(relPath: string): string {
  return fs.readFileSync(path.join(rootDir, relPath), "utf8");
}

function extractRouteDefinitions(routesSource: string) {
  const match = routesSource.match(
    /export const APP_ROUTES: RouteDefinition\[\] = \[([\s\S]*?)\n\];/
  );
  assert.ok(match, "APP_ROUTES array must exist in src/routes.tsx");
  const blocks = match[1].split(/\n  \},\n  \{/);
  return blocks.map((block) => {
    const id = block.match(/id:\s*"([^"]+)"/)?.[1] ?? "";
    const showBottomNav = block.match(/showBottomNav:\s*(true|false)/)?.[1] === "true";
    const navTab = block.match(/navTab:\s*"([^"]+)"/)?.[1] ?? "";
    const component = block.match(/component:\s*([A-Za-z0-9_]+)/)?.[1] ?? null;
    return { id, showBottomNav, navTab, component };
  });
}

function extractMenuEntries(source: string, constName: string) {
  const regex = new RegExp(
    `export const ${constName}: PlusMenuEntry\\[\\] = \\[([\\s\\S]*?)\\n\\];`
  );
  const match = source.match(regex);
  assert.ok(match, `${constName} must exist in PlusMenuScreen.tsx`);
  const entries: Array<{ route: string; title: string }> = [];
  const itemRegex = /route:\s*"([^"]+)"[\s\S]*?title:\s*"([^"]+)"/g;
  let m: RegExpExecArray | null;
  while ((m = itemRegex.exec(match[1])) !== null) {
    entries.push({ route: m[1], title: m[2] });
  }
  return entries;
}

test("Mariée bottom navigation contains exact 4 items in exact order with no duplicates", () => {
  assert.equal(BOTTOM_NAV_ITEMS.length, 4);
  assert.deepEqual(
    BOTTOM_NAV_ITEMS.map((item) => ({ id: item.id, label: item.label })),
    [
      { id: "accueil", label: "Accueil" },
      { id: "trousseau", label: "Trousseau" },
      { id: "farhati-ai", label: "IA" },
      { id: "plus", label: "Plus" },
    ]
  );

  const ids = new Set(BOTTOM_NAV_ITEMS.map((i) => i.id));
  assert.equal(ids.size, 4);
  assert.equal(ids.has("literie" as never), false);
});

test("Member bottom navigation preserves 4 items (Accueil, Trousseau, Collaboration, Plus)", () => {
  assert.equal(MEMBER_BOTTOM_NAV_ITEMS.length, 4);
  assert.deepEqual(
    MEMBER_BOTTOM_NAV_ITEMS.map((item) => ({ id: item.id, label: item.label })),
    [
      { id: "accueil", label: "Accueil" },
      { id: "trousseau", label: "Trousseau" },
      { id: "collaboration", label: "Collaboration" },
      { id: "plus", label: "Plus" },
    ]
  );
});

test("Plus menu contains all 10 required destinations with zero duplicates and zero Literie item", () => {
  const plusSource = readSrc("src/screens/PlusMenuScreen.tsx");
  const coreItems = extractMenuEntries(plusSource, "PLUS_MENU_ITEMS");
  const utilityItems = extractMenuEntries(plusSource, "PLUS_UTILITY_ITEMS");

  assert.deepEqual(coreItems, [
    { route: "collaboration", title: "Collaboration" },
    { route: "budget", title: "Budget" },
    { route: "planning", title: "Planning" },
    { route: "taches", title: "Tâches" },
    { route: "inspiration", title: "Inspiration" },
    { route: "marketplace", title: "Marketplace" },
    { route: "invites", title: "Invités" },
    { route: "mode-jour-j", title: "Mode Jour J" },
    { route: "mon-espace", title: "Mon Espace" },
    { route: "notifications", title: "Notifications" },
  ]);

  const allRoutes = [...coreItems, ...utilityItems].map((i) => i.route);
  assert.equal(new Set(allRoutes).size, allRoutes.length);
  assert.equal(allRoutes.includes("literie"), false);
  assert.equal(allRoutes.includes("farhati-ai"), false);
});

test("Every Bottom Nav and Plus Menu route resolves to a real component and correct active tab indicator", () => {
  const routesSource = readSrc("src/routes.tsx");
  const routeDefs = extractRouteDefinitions(routesSource);
  const byId = new Map(routeDefs.map((r) => [r.id, r]));

  assert.equal(byId.size, routeDefs.length, "APP_ROUTES must have unique IDs");

  const expectedTabMap: Array<[string, string]> = [
    ["accueil", "accueil"],
    ["trousseau", "trousseau"],
    ["trousseau-categories", "trousseau"],
    ["trousseau-looks", "trousseau"],
    ["trousseau-mes-looks", "trousseau"],
    ["trousseau-look-details", "trousseau"],
    ["trousseau-harmonie-couleurs", "trousseau"],
    ["farhati-ai", "farhati-ai"],
    ["plus", "plus"],
    ["collaboration", "plus"],
    ["budget", "plus"],
    ["planning", "plus"],
    ["taches", "plus"],
    ["inspiration", "plus"],
    ["marketplace", "plus"],
    ["invites", "plus"],
    ["mode-jour-j", "plus"],
    ["mon-espace", "plus"],
    ["notifications", "plus"],
    ["notes", "plus"],
    ["profil", "plus"],
    ["langue", "plus"],
  ];

  for (const [routeId, expectedTab] of expectedTabMap) {
    const def = byId.get(routeId);
    assert.ok(def, `Missing route ${routeId} in APP_ROUTES`);
    assert.ok(def.component, `Route ${routeId} is missing a rendered component`);
    assert.equal(def.showBottomNav, true, `Route ${routeId} should display bottom nav`);
    assert.equal(
      def.navTab,
      expectedTab,
      `Route ${routeId} expected active navTab ${expectedTab}, got ${def.navTab}`
    );
  }
});

test("Literie remains preserved inside Mon Trousseau category data and internal route", () => {
  const literieCat = DEFAULT_TROUSSEAU_CATEGORIES.find(
    (c) => c.id === "ma_literie"
  );
  assert.ok(literieCat, "ma_literie category must remain inside Mon Trousseau");
  assert.equal(literieCat.isBedding, true);

  const literieItems = INITIAL_TROUSSEAU_ITEMS.filter(
    (i) => i.categoryId === "ma_literie"
  );
  assert.ok(
    literieItems.length > 0,
    "Literie products must remain intact in Mon Trousseau"
  );

  const routesSource = readSrc("src/routes.tsx");
  const routeDefs = extractRouteDefinitions(routesSource);
  const literieRoute = routeDefs.find((r) => r.id === "literie");
  assert.ok(literieRoute);
  assert.ok(literieRoute.component);
  assert.equal(literieRoute.navTab, "trousseau");
});

test("Android safe-area spacing and viewport-fit=cover are configured", () => {
  const indexHtml = readSrc("index.html");
  const bottomNav = readSrc("src/components/BottomNavBar.tsx");
  const mobileShell = readSrc("src/components/MobileShell.tsx");

  assert.match(indexHtml, /viewport-fit=cover/);
  assert.match(bottomNav, /safe-area-inset-bottom/);
  assert.match(mobileShell, /safe-area-inset-top/);
});
