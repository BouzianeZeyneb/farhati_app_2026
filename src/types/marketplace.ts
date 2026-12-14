import type { MarketplaceCategoryId } from "../data/marketplaceCategories";

export type MarketplaceSource = "google" | "farhati";

export interface MarketplaceReview {
  author_name: string;
  rating: number;
  text: string;
  relative_time_description?: string;
}

export interface MarketplacePlaceItem {
  id: string;
  source: MarketplaceSource;
  placeId?: string;
  ownerAccountId?: string;
  name: string;
  description?: string;
  categories: MarketplaceCategoryId[];
  wilaya?: string;
  commune?: string;
  address: string;
  lat: number;
  lng: number;
  rating?: number;
  userRatingsTotal?: number;
  openNow?: boolean;
  weekdayText?: string[];
  openingHours?: string;
  phone?: string;
  email?: string;
  website?: string;
  photos: string[];
  reviews?: MarketplaceReview[];
  googleMapsUrl?: string;
  verified?: boolean;
  distanceKm?: number;
}

export interface MarketplaceFavoriteRecord {
  accountId: string;
  savedAt: string;
  place: MarketplacePlaceItem;
}

export interface FarhatiRegisteredBusiness {
  id: string;
  ownerAccountId?: string;
  name: string;
  description: string;
  categories: MarketplaceCategoryId[];
  wilaya: string;
  commune?: string;
  address: string;
  lat: number;
  lng: number;
  phone: string;
  email?: string;
  website?: string;
  openingHours?: string;
  photos: string[];
  verified: boolean;
  createdAt: string;
  updatedAt: string;
}
