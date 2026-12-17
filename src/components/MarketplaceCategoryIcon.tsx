import React from "react";
import {
  BedDouble,
  Building2,
  Cake,
  Camera,
  ClipboardCheck,
  Crown,
  Flower2,
  Gem,
  Palette,
  Scissors,
  Shirt,
  ShoppingBag,
  Sparkles,
  UtensilsCrossed,
  Wand2,
} from "lucide-react";
import type { MarketplaceCategoryId } from "../data/marketplaceCategories";

export function MarketplaceCategoryIcon({
  categoryId,
  className = "w-4 h-4",
}: {
  categoryId: MarketplaceCategoryId;
  className?: string;
}) {
  switch (categoryId) {
    case "dresses_outfits":
      return <Shirt className={className} />;
    case "karakou_caftan":
      return <Crown className={className} />;
    case "beauty_makeup":
      return <Wand2 className={className} />;
    case "hairdressers":
      return <Scissors className={className} />;
    case "wedding_halls":
      return <Building2 className={className} />;
    case "photographers":
      return <Camera className={className} />;
    case "florists":
      return <Flower2 className={className} />;
    case "decorations":
      return <Sparkles className={className} />;
    case "cake_pastry":
      return <Cake className={className} />;
    case "caterers":
      return <UtensilsCrossed className={className} />;
    case "jewelry":
      return <Gem className={className} />;
    case "furniture_appliances":
      return <BedDouble className={className} />;
    case "trousseau_shops":
      return <ShoppingBag className={className} />;
    case "wedding_planners":
      return <ClipboardCheck className={className} />;
    case "artisans":
      return <Palette className={className} />;
  }
}
