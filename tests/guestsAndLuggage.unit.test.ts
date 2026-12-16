import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  EMPTY_FARHATI_STORE,
  FIXED_TABLE_CAPACITY,
  type StoreBagContainer,
  type StoreGuestItem,
  type StoreGuestTable,
} from "../src/store/farhatiStore.tsx";
import {
  GUEST_CATEGORY_OPTIONS,
  GUEST_STATUS_OPTIONS,
  getGuestCategoryLabel,
  getGuestInitials,
  getGuestStatusMeta,
} from "../src/utils/guestHelpers.ts";
import {
  normalizeBagItemCategory,
  normalizeBagStatus,
} from "../src/utils/valisesNormalization.ts";

test("Gestion des invités & Tables (GitHub 01d9422) : helpers, capacité table et persistance JSON", () => {
  assert.equal(FIXED_TABLE_CAPACITY, 8);
  assert.equal(GUEST_CATEGORY_OPTIONS.length, 4);
  assert.equal(GUEST_STATUS_OPTIONS.length, 3);
  assert.equal(getGuestCategoryLabel("belle_famille"), "Belle-famille");
  assert.equal(getGuestStatusMeta("confirme").label, "Confirmé");
  assert.equal(getGuestStatusMeta("refuse").label, "Refusé");
  assert.equal(getGuestInitials("salma", "benali"), "SB");

  const table: StoreGuestTable = {
    id: "tbl-1",
    name: "Table Jasmin",
    capacity: FIXED_TABLE_CAPACITY,
    createdAt: "2026-12-16T00:00:00.000Z",
  };
  const guest: StoreGuestItem = {
    id: "inv-1",
    lastName: "Benali",
    firstName: "Salma",
    phone: "0550 12 34 56",
    category: "famille",
    status: "confirme",
    companions: 2,
    tableId: table.id,
    createdAt: "2026-12-16T00:00:00.000Z",
    updatedAt: "2026-12-16T00:00:00.000Z",
  };

  const serialized = JSON.stringify({
    ...EMPTY_FARHATI_STORE,
    invites: [guest],
    tables: [table],
  });
  const parsed = JSON.parse(serialized) as typeof EMPTY_FARHATI_STORE;
  assert.equal(parsed.invites.length, 1);
  assert.equal(parsed.invites[0].lastName, "Benali");
  assert.equal(parsed.tables.length, 1);
  assert.equal(parsed.tables[0].capacity, 8);
});

test("Mes valises & cartons (GitHub 01d9422) : modèles, normalisation et persistance JSON", () => {
  assert.equal(normalizeBagStatus("transportee"), "prete");
  assert.equal(normalizeBagStatus("en_preparation"), "en_preparation");
  assert.equal(normalizeBagItemCategory("linge"), "beaute");
  assert.equal(normalizeBagItemCategory("robe"), "robe");

  const container: StoreBagContainer = {
    id: "bag-1",
    type: "valise",
    codeNumber: "Valise N°01",
    name: "Tenues Tasdira",
    status: "en_preparation",
    notes: "Avec housse ivoire",
    qrCodeId: "FARHATI:BAG:bag-1",
    articles: [
      {
        id: "art-1",
        name: "Karakou velours",
        quantity: 2,
        category: "robe",
        checked: false,
      },
    ],
    createdAt: "2026-12-16T00:00:00.000Z",
    updatedAt: "2026-12-16T00:00:00.000Z",
  };

  const serialized = JSON.stringify({
    ...EMPTY_FARHATI_STORE,
    valises: [container],
  });
  const parsed = JSON.parse(serialized) as typeof EMPTY_FARHATI_STORE;
  assert.equal(parsed.valises.length, 1);
  assert.equal(parsed.valises[0].codeNumber, "Valise N°01");
  assert.equal(parsed.valises[0].articles[0].quantity, 2);
});

test("Routes et navigation : Invités et Mes valises & cartons (GitHub) connectés", () => {
  const rootDir = path.resolve(import.meta.dirname, "..");
  const routesSrc = fs.readFileSync(path.join(rootDir, "src/routes.tsx"), "utf8");
  const plusSrc = fs.readFileSync(
    path.join(rootDir, "src/screens/PlusMenuScreen.tsx"),
    "utf8"
  );

  assert.match(routesSrc, /id:\s*"invites"/);
  assert.match(routesSrc, /id:\s*"invite-editeur"/);
  assert.match(routesSrc, /id:\s*"tables"/);
  assert.match(routesSrc, /id:\s*"valises"/);
  assert.match(routesSrc, /id:\s*"valise-cartons"/);
  assert.match(routesSrc, /id:\s*"valise-details"/);
  assert.match(routesSrc, /id:\s*"valise-editeur"/);
  assert.match(routesSrc, /component:\s*InvitesScreen/);
  assert.match(routesSrc, /component:\s*InviteEditorScreen/);
  assert.match(routesSrc, /component:\s*TablesScreen/);
  assert.match(routesSrc, /component:\s*ValisesScreen/);
  assert.match(routesSrc, /component:\s*ValiseDetailsScreen/);
  assert.match(routesSrc, /component:\s*ValiseEditorScreen/);
  assert.match(plusSrc, /route:\s*"invites"/);
  assert.match(plusSrc, /route:\s*"valises"/);
});
