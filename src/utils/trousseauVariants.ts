export type TrousseauStatusValue = "a_acheter" | "achete" | "reserve";

export interface TrousseauVariant {
  id: string;
  quantity: number;
  color?: string;
  colorHex?: string;
  size?: string;
  status: TrousseauStatusValue;
}

export interface TrousseauBreakdown {
  totalQty: number;
  acheteQty: number;
  reserveQty: number;
  aAcheterQty: number;
  status: TrousseauStatusValue;
  purchased: boolean;
}

export interface VariantAllocationCheck {
  valid: boolean;
  allocatedQty: number;
  remainingQty: number;
  reason?: "incomplete" | "exceeded" | "invalid_variant_qty";
}

export function createVariantId(): string {
  return `var-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export function normalizeVariant(raw: Partial<TrousseauVariant>): TrousseauVariant {
  const quantity = Math.max(1, Math.floor(Number(raw.quantity) || 1));
  const status: TrousseauStatusValue =
    raw.status === "achete" || raw.status === "reserve" || raw.status === "a_acheter"
      ? raw.status
      : "a_acheter";
  const color = raw.color?.trim() || undefined;
  const size = raw.size?.trim() || undefined;
  const colorHex = color ? raw.colorHex || "#E8B4B8" : raw.colorHex;

  return {
    id: raw.id || createVariantId(),
    quantity,
    color,
    colorHex,
    size,
    status,
  };
}

export function computeItemBreakdown(params: {
  quantity?: number;
  recommendedQty?: number;
  ownedQty?: number;
  status?: TrousseauStatusValue;
  purchased?: boolean;
  variants?: TrousseauVariant[];
}): TrousseauBreakdown {
  const variants = Array.isArray(params.variants) ? params.variants : [];
  if (variants.length > 0) {
    let totalQty = 0;
    let acheteQty = 0;
    let reserveQty = 0;
    let aAcheterQty = 0;

    for (const v of variants) {
      const q = Math.max(1, Math.floor(Number(v.quantity) || 1));
      totalQty += q;
      if (v.status === "achete") acheteQty += q;
      else if (v.status === "reserve") reserveQty += q;
      else aAcheterQty += q;
    }

    const purchased = totalQty > 0 && acheteQty === totalQty;
    const status: TrousseauStatusValue = purchased
      ? "achete"
      : reserveQty === totalQty && totalQty > 0
        ? "reserve"
        : "a_acheter";

    return {
      totalQty,
      acheteQty,
      reserveQty,
      aAcheterQty,
      status,
      purchased,
    };
  }

  const totalQty = Math.max(
    1,
    Math.floor(Number(params.recommendedQty ?? params.quantity ?? 1) || 1)
  );
  const status: TrousseauStatusValue =
    params.status ?? (params.purchased ? "achete" : "a_acheter");
  const purchased = status === "achete";

  const rawOwned =
    params.ownedQty !== undefined
      ? Math.max(0, Math.floor(Number(params.ownedQty) || 0))
      : purchased
        ? totalQty
        : 0;

  const acheteQty = purchased
    ? totalQty
    : Math.min(totalQty, rawOwned);
  const reserveQty =
    status === "reserve" ? Math.max(0, totalQty - acheteQty) : 0;
  const aAcheterQty = Math.max(0, totalQty - acheteQty - reserveQty);

  return {
    totalQty,
    acheteQty,
    reserveQty,
    aAcheterQty,
    status,
    purchased,
  };
}

export function validateVariantAllocation(
  totalQty: number,
  variants: TrousseauVariant[]
): VariantAllocationCheck {
  const safeTotal = Math.max(1, Math.floor(Number(totalQty) || 1));
  if (variants.length === 0) {
    return { valid: true, allocatedQty: 0, remainingQty: 0 };
  }

  for (const v of variants) {
    if (!Number.isFinite(v.quantity) || v.quantity < 1) {
      return {
        valid: false,
        allocatedQty: variants.reduce((s, cur) => s + Math.max(0, Number(cur.quantity) || 0), 0),
        remainingQty: safeTotal,
        reason: "invalid_variant_qty",
      };
    }
  }

  const allocatedQty = variants.reduce((sum, v) => sum + Math.floor(v.quantity), 0);
  const remainingQty = safeTotal - allocatedQty;

  if (allocatedQty < safeTotal) {
    return { valid: false, allocatedQty, remainingQty, reason: "incomplete" };
  }
  if (allocatedQty > safeTotal) {
    return { valid: false, allocatedQty, remainingQty, reason: "exceeded" };
  }
  return { valid: true, allocatedQty, remainingQty: 0 };
}

export function variantSignature(v: Pick<TrousseauVariant, "color" | "size" | "status">): string {
  const color = (v.color || "").trim().toLowerCase();
  const size = (v.size || "").trim().toLowerCase();
  return `${color}::${size}::${v.status}`;
}

export function hasDuplicateVariants(variants: TrousseauVariant[]): boolean {
  const seen = new Set<string>();
  for (const v of variants) {
    const sig = variantSignature(v);
    if (seen.has(sig)) return true;
    seen.add(sig);
  }
  return false;
}

export function mergeDuplicateVariants(variants: TrousseauVariant[]): TrousseauVariant[] {
  const order: string[] = [];
  const map = new Map<string, TrousseauVariant>();

  for (const v of variants) {
    const normalized = normalizeVariant(v);
    const sig = variantSignature(normalized);
    const existing = map.get(sig);
    if (existing) {
      existing.quantity += normalized.quantity;
    } else {
      order.push(sig);
      map.set(sig, { ...normalized });
    }
  }

  return order.map((sig) => map.get(sig)!);
}
