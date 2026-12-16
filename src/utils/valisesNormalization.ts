import type {
  BagContainerStatus,
  BagItemCategory,
} from "../store/farhatiStore";

export type TwoBagStatus = "en_preparation" | "prete";

export function normalizeBagItemCategory(
  raw?: string | null
): BagItemCategory {
  switch (raw) {
    case "robe":
    case "pyjama":
    case "foulard":
    case "chaussures":
    case "beaute":
    case "parfums":
    case "maquillage":
    case "bijoux":
    case "sacs_accessoires":
    case "autre":
      return raw;
    case "linge":
      return "beaute";
    default:
      return "autre";
  }
}

export function normalizeBagStatus(
  status?: BagContainerStatus | string | null
): TwoBagStatus {
  if (status === "prete" || status === "transportee") {
    return "prete";
  }
  return "en_preparation";
}
