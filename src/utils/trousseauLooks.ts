import type { StoreTrousseauLook } from "../store/farhatiStore";

export type TrousseauLookPatch = Partial<
  Pick<StoreTrousseauLook, "name" | "occasion" | "itemIds">
>;

export function updateTrousseauLookRecord(
  looks: StoreTrousseauLook[],
  lookId: string,
  patch: TrousseauLookPatch
): StoreTrousseauLook[] {
  return looks.map((look) => look.id === lookId ? { ...look, ...patch } : look);
}

export function removeTrousseauItemReference(
  looks: StoreTrousseauLook[],
  itemId: string
): StoreTrousseauLook[] {
  return looks.map((look) => ({
    ...look,
    itemIds: look.itemIds.filter((id) => id !== itemId),
  }));
}
