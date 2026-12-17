import test from "node:test";
import assert from "node:assert/strict";
import type { StoreTrousseauLook } from "../src/store/farhatiStore";
import {
  removeTrousseauItemReference,
  updateTrousseauLookRecord,
} from "../src/utils/trousseauLooks";

const look: StoreTrousseauLook = {
  id: "look-1",
  name: "Look soirée",
  occasion: "Soirée",
  itemIds: ["dress-1", "hijab-1", "bag-1"],
  createdAt: "2026-12-01T10:00:00.000Z",
};

test("modifie le nom, l’occasion et les articles d’un look sans changer son identité", () => {
  const updated = updateTrousseauLookRecord([look], "look-1", {
    name: "Look cérémonie",
    occasion: "Mariage",
    itemIds: ["dress-1", "shoe-1"],
  });
  assert.deepEqual(updated[0], {
    ...look,
    name: "Look cérémonie",
    occasion: "Mariage",
    itemIds: ["dress-1", "shoe-1"],
  });
});

test("supprimer un article retire uniquement sa référence des looks sauvegardés", () => {
  const second: StoreTrousseauLook = { ...look, id: "look-2", itemIds: ["dress-1", "shoe-2"] };
  const updated = removeTrousseauItemReference([look, second], "dress-1");
  assert.deepEqual(updated.map((entry) => entry.itemIds), [["hijab-1", "bag-1"], ["shoe-2"]]);
  assert.deepEqual(look.itemIds, ["dress-1", "hijab-1", "bag-1"]);
});
