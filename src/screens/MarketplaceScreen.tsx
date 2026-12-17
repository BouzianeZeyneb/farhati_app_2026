import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowUpDown,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Heart,
  List,
  LocateFixed,
  Map as MapIcon,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Search,
  SlidersHorizontal,
  Sparkles,
  Star,
  Store,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { FloralDecor } from "../components/FloralDecor";
import { MarketplaceCategoryIcon } from "../components/MarketplaceCategoryIcon";
import { MarketplaceDetailsSheet } from "../components/MarketplaceDetailsSheet";
import { MarketplaceMapView } from "../components/MarketplaceMapView";
import { MarketplaceSellerModal } from "../components/MarketplaceSellerModal";
import { HeartDividerFlourish } from "../components/NotesArtwork";
import { ProductPhoto } from "../components/ProductPhoto";
import { ALGERIA_WILAYAS } from "../data/algeriaWilayas";
import {
  MARKETPLACE_CATEGORIES,
  MARKETPLACE_CATEGORY_MAP,
  type MarketplaceCategoryId,
} from "../data/marketplaceCategories";
import { getMarketplaceCopy } from "../i18n/marketplace";
import { formatMoneyDA } from "../i18n/modules";
import type { RouteScreenProps } from "../routes";
import { useFarhatiStore } from "../store/farhatiStore";
import type {
  FarhatiRegisteredBusiness,
  MarketplaceListingType,
  MarketplacePlaceItem,
} from "../types/marketplace";
import { apiUrl } from "../utils/apiConfig";
import { computeDistanceKm, type Coordinates } from "../utils/googleMapsLoader";
import { computeMarketplaceSuggestions } from "../utils/marketplaceRecommendations";

type MarketplaceTab = "list" | "map" | "favorites" | "sellers";
type SortBy = "newest" | "price_asc" | "price_desc" | "distance" | "rating";

export function MarketplaceScreen({ goBack }: RouteScreenProps) {
  const {
    data,
    stats,
    userMarketplaceFavorites,
    isMarketplaceFavorite,
    toggleMarketplaceFavorite,
    deleteMarketplaceBusiness,
    setMarketplaceBusinesses,
  } = useFarhatiStore();

  const lang = data.profil.language || "fr";
  const copy = getMarketplaceCopy(lang);
  const isRtl = lang === "ar";
  const BackIcon = isRtl ? ChevronRight : ChevronLeft;

  // View & Map config
  const [activeTab, setActiveTab] = useState<MarketplaceTab>("list");
  const [mapsJsKey, setMapsJsKey] = useState("");
  const [placesConfigured, setPlacesConfigured] = useState(false);
  const [backendReachable, setBackendReachable] = useState(true);

  // Location state (GPS requested ONLY on explicit user click)
  const profileWilaya = ALGERIA_WILAYAS.find(
    (w) => w.nameFr.toLowerCase() === (data.profil.city || "").toLowerCase()
  );
  const defaultMapWilaya = profileWilaya || ALGERIA_WILAYAS[15]; // Alger (16)

  const [selectedWilaya, setSelectedWilaya] = useState<string>("all");
  const [communeQuery, setCommuneQuery] = useState("");
  const [searchCenter, setSearchCenter] = useState<Coordinates>({
    lat: defaultMapWilaya.lat,
    lng: defaultMapWilaya.lng,
  });
  const [userGpsLocation, setUserGpsLocation] = useState<Coordinates | null>(
    null
  );
  const [gpsStatusMsg, setGpsStatusMsg] = useState("");

  // Search, Filters & Sorting
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<
    MarketplaceCategoryId | "all"
  >("all");
  const [selectedListingType, setSelectedListingType] = useState<
    MarketplaceListingType | "all"
  >("all");
  const [minPriceInput, setMinPriceInput] = useState("");
  const [maxPriceInput, setMaxPriceInput] = useState("");
  const [openNowOnly, setOpenNowOnly] = useState(false);
  const [minRating, setMinRating] = useState<0 | 4 | 4.5>(0);
  const [maxDistanceKm, setMaxDistanceKm] = useState<0 | 5 | 10 | 20>(0);
  const [sortBy, setSortBy] = useState<SortBy>("newest");
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Favorites category filter
  const [favCategoryFilter, setFavCategoryFilter] = useState<
    MarketplaceCategoryId | "all"
  >("all");

  // Places data
  const [googlePlaces, setGooglePlaces] = useState<MarketplacePlaceItem[]>([]);
  const [loadingPlaces, setLoadingPlaces] = useState(false);
  const [placesError, setPlacesError] = useState("");

  // Selection & Modals
  const [selectedMapPlace, setSelectedMapPlace] =
    useState<MarketplacePlaceItem | null>(null);
  const [detailsPlace, setDetailsPlace] = useState<MarketplacePlaceItem | null>(
    null
  );
  const [sellerModalOpen, setSellerModalOpen] = useState(false);
  const [editingBusiness, setEditingBusiness] =
    useState<FarhatiRegisteredBusiness | null>(null);

  // Load Marketplace config & registered FARHATI listings from server once on mount
  useEffect(() => {
    let active = true;
    fetch(apiUrl("/api/marketplace/config"))
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (!active) return;
        if (!json) {
          setBackendReachable(false);
          return;
        }
        setBackendReachable(true);
        setPlacesConfigured(Boolean(json.placesConfigured));
        setMapsJsKey(String(json.mapsJsKey || ""));
      })
      .catch(() => {
        if (active) setBackendReachable(false);
      });

    fetch(apiUrl("/api/marketplace/businesses"))
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (!active || !json || !Array.isArray(json.businesses)) return;
        setMarketplaceBusinesses(json.businesses);
      })
      .catch(() => {
        // Keep local store businesses
      });

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fetch real Google Places when configured & search/filter/center changes
  const fetchGooglePlaces = useCallback(async () => {
    if (!placesConfigured) {
      setGooglePlaces([]);
      return;
    }

    setLoadingPlaces(true);
    setPlacesError("");

    const catDef =
      selectedCategory !== "all"
        ? MARKETPLACE_CATEGORY_MAP[selectedCategory]
        : null;

    const params = new URLSearchParams({
      q: searchQuery.trim(),
      categoryQuery: catDef ? catDef.placesQuery : "mariage boutique salle",
      wilaya: selectedWilaya === "all" ? defaultMapWilaya.nameFr : selectedWilaya,
      commune: communeQuery.trim(),
      lat: String(searchCenter.lat),
      lng: String(searchCenter.lng),
      radius: String((maxDistanceKm || 20) * 1000),
      openNow: String(openNowOnly),
      lang,
    });

    try {
      const res = await fetch(
        apiUrl(`/api/marketplace/places?${params.toString()}`)
      );
      const json = (await res.json()) as {
        places?: Array<{
          id: string;
          placeId: string;
          name: string;
          address: string;
          lat: number;
          lng: number;
          rating?: number;
          userRatingsTotal?: number;
          openNow?: boolean;
          photos?: string[];
          googleMapsUrl?: string;
        }>;
      };

      const mapped: MarketplacePlaceItem[] = (json.places || []).map((p) => ({
        id: p.id,
        placeId: p.placeId,
        source: "google",
        name: p.name,
        categories:
          selectedCategory !== "all" ? [selectedCategory] : ["dresses_outfits"],
        address: p.address,
        lat: p.lat,
        lng: p.lng,
        rating: p.rating,
        userRatingsTotal: p.userRatingsTotal,
        openNow: p.openNow,
        photos: (p.photos || []).map((photoUrl) =>
          photoUrl.startsWith("/api/") ? apiUrl(photoUrl) : photoUrl
        ),
        googleMapsUrl: p.googleMapsUrl,
      }));

      setGooglePlaces(mapped);
    } catch {
      setPlacesError(copy.googleMissingTitle);
    } finally {
      setLoadingPlaces(false);
    }
  }, [
    placesConfigured,
    selectedCategory,
    searchQuery,
    selectedWilaya,
    defaultMapWilaya.nameFr,
    communeQuery,
    searchCenter,
    maxDistanceKm,
    openNowOnly,
    lang,
    copy.googleMissingTitle,
  ]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchGooglePlaces();
    }, 350);
    return () => window.clearTimeout(timer);
  }, [fetchGooglePlaces]);

  // Explicit GPS permission request handler
  const handleRequestGps = () => {
    setGpsStatusMsg("");
    if (!navigator.geolocation) {
      setGpsStatusMsg(copy.gpsDenied);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = {
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
        };
        setUserGpsLocation(coords);
        setSearchCenter(coords);
        setGpsStatusMsg("");
      },
      () => {
        setGpsStatusMsg(copy.gpsDenied);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleWilayaChange = (wilayaName: string) => {
    setSelectedWilaya(wilayaName);
    if (wilayaName === "all") {
      setSearchCenter({ lat: defaultMapWilaya.lat, lng: defaultMapWilaya.lng });
      return;
    }
    const match = ALGERIA_WILAYAS.find((w) => w.nameFr === wilayaName);
    if (match) {
      setSearchCenter({ lat: match.lat, lng: match.lng });
    }
  };

  const resetAllFilters = () => {
    setSearchQuery("");
    setSelectedCategory("all");
    setSelectedWilaya("all");
    setCommuneQuery("");
    setSelectedListingType("all");
    setMinPriceInput("");
    setMaxPriceInput("");
    setOpenNowOnly(false);
    setMinRating(0);
    setMaxDistanceKm(0);
    setSortBy("newest");
  };

  // All merged listings (FARHATI vendor listings + Google Places if configured)
  const allMergedListings = useMemo<MarketplacePlaceItem[]>(() => {
    const registered: MarketplacePlaceItem[] = (
      data.marketplaceBusinesses || []
    ).map((b) => ({
      id: b.id,
      source: "farhati",
      ownerAccountId: b.ownerAccountId,
      name: b.name,
      description: b.description,
      categories: b.categories,
      priceDA: b.priceDA,
      listingType: b.listingType || "service",
      sellerName: b.sellerName,
      wilaya: b.wilaya,
      commune: b.commune,
      address: b.address,
      lat: b.lat,
      lng: b.lng,
      phone: b.phone,
      whatsapp: b.whatsapp,
      email: b.email,
      website: b.website,
      openingHours: b.openingHours,
      photos: b.photos,
      verified: true,
      createdAt: b.createdAt,
    }));

    const seen = new Set<string>();
    const all: MarketplacePlaceItem[] = [];
    for (const item of [...registered, ...googlePlaces]) {
      if (seen.has(item.id)) continue;
      seen.add(item.id);
      const distanceKm = computeDistanceKm(searchCenter, {
        lat: item.lat,
        lng: item.lng,
      });
      all.push({ ...item, distanceKm });
    }
    return all;
  }, [data.marketplaceBusinesses, googlePlaces, searchCenter]);

  const minPriceVal = minPriceInput.trim() ? Number(minPriceInput) : null;
  const maxPriceVal = maxPriceInput.trim() ? Number(maxPriceInput) : null;

  // Filtered & sorted listings
  const combinedPlaces = useMemo<MarketplacePlaceItem[]>(() => {
    const q = searchQuery.trim().toLowerCase();
    const c = communeQuery.trim().toLowerCase();
    const wFilter = selectedWilaya !== "all" ? selectedWilaya.toLowerCase() : "";

    const filtered = allMergedListings.filter((item) => {
      if (
        selectedCategory !== "all" &&
        !item.categories.includes(selectedCategory)
      ) {
        return false;
      }
      if (selectedListingType !== "all") {
        const itemType =
          item.listingType || (item.source === "google" ? "service" : "vente");
        if (itemType !== selectedListingType) return false;
      }
      if (wFilter && item.source === "farhati") {
        const itemW = (item.wilaya || "").toLowerCase();
        if (itemW && itemW !== wFilter) return false;
      }
      if (q) {
        const hay = `${item.name} ${item.sellerName || ""} ${item.wilaya || ""} ${
          item.commune || ""
        } ${item.address} ${item.description || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (c) {
        const addrHay = `${item.commune || ""} ${item.address}`.toLowerCase();
        if (!addrHay.includes(c)) return false;
      }
      if (minPriceVal !== null && Number.isFinite(minPriceVal)) {
        if (typeof item.priceDA !== "number" || item.priceDA < minPriceVal) {
          return false;
        }
      }
      if (maxPriceVal !== null && Number.isFinite(maxPriceVal)) {
        if (typeof item.priceDA !== "number" || item.priceDA > maxPriceVal) {
          return false;
        }
      }
      if (openNowOnly && item.openNow === false) {
        return false;
      }
      if (minRating > 0 && (item.rating ?? 0) < minRating) {
        return false;
      }
      if (
        maxDistanceKm > 0 &&
        typeof item.distanceKm === "number" &&
        item.distanceKm > maxDistanceKm
      ) {
        return false;
      }
      return true;
    });

    filtered.sort((a, b) => {
      if (sortBy === "newest") {
        const ta = a.createdAt ? Date.parse(a.createdAt) : 0;
        const tb = b.createdAt ? Date.parse(b.createdAt) : 0;
        if (tb !== ta) return tb - ta;
        return (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999);
      }
      if (sortBy === "price_asc") {
        const pa = typeof a.priceDA === "number" ? a.priceDA : Number.MAX_SAFE_INTEGER;
        const pb = typeof b.priceDA === "number" ? b.priceDA : Number.MAX_SAFE_INTEGER;
        return pa - pb;
      }
      if (sortBy === "price_desc") {
        const pa = typeof a.priceDA === "number" ? a.priceDA : -1;
        const pb = typeof b.priceDA === "number" ? b.priceDA : -1;
        return pb - pa;
      }
      if (sortBy === "rating") {
        return (b.rating ?? 0) - (a.rating ?? 0);
      }
      return (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999);
    });

    return filtered;
  }, [
    allMergedListings,
    searchQuery,
    communeQuery,
    selectedWilaya,
    selectedCategory,
    selectedListingType,
    minPriceVal,
    maxPriceVal,
    openNowOnly,
    minRating,
    maxDistanceKm,
    sortBy,
  ]);

  // Smart Suggestions for the bride (uses ONLY real listings, excludes items already in Trousseau)
  const smartSuggestions = useMemo(
    () =>
      computeMarketplaceSuggestions({
        listings: allMergedListings,
        trousseau: data.trousseau,
        totalBudgetDA: stats.totalBudgetDA,
        remainingBudgetDA: stats.remainingBudgetDA,
        weddingDate: data.profil.weddingDate,
        selectedWilaya,
        profileCity: data.profil.city,
        selectedCategory,
        searchQuery,
        lang,
        maxResults: 5,
      }),
    [
      allMergedListings,
      data.trousseau,
      stats.totalBudgetDA,
      stats.remainingBudgetDA,
      data.profil.weddingDate,
      data.profil.city,
      selectedWilaya,
      selectedCategory,
      searchQuery,
      lang,
    ]
  );

  // Recent FARHATI seller listings for "Nouveautés"
  const newestListings = useMemo(() => {
    return allMergedListings
      .filter((item) => item.source === "farhati")
      .sort((a, b) => {
        const ta = a.createdAt ? Date.parse(a.createdAt) : 0;
        const tb = b.createdAt ? Date.parse(b.createdAt) : 0;
        return tb - ta;
      })
      .slice(0, 6);
  }, [allMergedListings]);

  const filteredFavorites = useMemo(() => {
    if (favCategoryFilter === "all") return userMarketplaceFavorites;
    return userMarketplaceFavorites.filter((fav) =>
      fav.place.categories.includes(favCategoryFilter)
    );
  }, [userMarketplaceFavorites, favCategoryFilter]);

  const currentAccountId = data.session?.accountId || "guest";
  const myBusinesses = useMemo(
    () =>
      (data.marketplaceBusinesses || []).filter(
        (b) => !b.ownerAccountId || b.ownerAccountId === currentAccountId
      ),
    [data.marketplaceBusinesses, currentAccountId]
  );

  const handleDeleteBusiness = async (id: string) => {
    try {
      await fetch(
        apiUrl(`/api/marketplace/businesses/${encodeURIComponent(id)}`),
        {
          method: "DELETE",
        }
      );
    } catch {
      // Offline fallback
    }
    deleteMarketplaceBusiness(id);
  };

  const handleEditById = (id: string) => {
    const match = (data.marketplaceBusinesses || []).find((b) => b.id === id);
    if (match) {
      setEditingBusiness(match);
      setSellerModalOpen(true);
    }
  };

  const activeFilterCount =
    (selectedListingType !== "all" ? 1 : 0) +
    (selectedWilaya !== "all" ? 1 : 0) +
    (minPriceInput.trim() ? 1 : 0) +
    (maxPriceInput.trim() ? 1 : 0) +
    (openNowOnly ? 1 : 0) +
    (minRating > 0 ? 1 : 0) +
    (maxDistanceKm > 0 ? 1 : 0);

  const hasAnyActiveFilter =
    activeFilterCount > 0 ||
    selectedCategory !== "all" ||
    Boolean(searchQuery.trim()) ||
    Boolean(communeQuery.trim());

  const openPublishModal = () => {
    setEditingBusiness(null);
    setSellerModalOpen(true);
  };

  return (
    <div className="relative grow shrink-0 min-h-full flex flex-col gap-3 pb-3 overflow-x-hidden">
      <FloralDecor variant="blush-shell" />

      {/* Header */}
      <header className="relative z-10 pt-0.5 flex flex-col items-center">
        <div className="w-full flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={goBack}
            aria-label={copy.tabs.list}
            className="w-9 h-9 -ml-1 rounded-full flex items-center justify-center text-[var(--farhati-ink)] hover:bg-white/60 cursor-pointer shrink-0"
          >
            <BackIcon className="w-6 h-6" strokeWidth={1.9} />
          </button>

          <h1 className="font-display text-[22px] sm:text-[24px] font-bold text-[var(--farhati-ink)] tracking-tight text-center leading-none truncate">
            {copy.title}
          </h1>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={openPublishModal}
              aria-label={copy.publishNowBtn}
              title={copy.publishNowBtn}
              className="h-9 px-2.5 rounded-full bg-[#355B46] text-white text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer hover:bg-[#273B28]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden min-[380px]:inline">{copy.tabs.sellers}</span>
            </button>
            <button
              type="button"
              onClick={handleRequestGps}
              aria-label={copy.gpsBtn}
              title={copy.gpsBtn}
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                userGpsLocation
                  ? "bg-[#355B46] text-white"
                  : "bg-[#FFF9F9] border border-[var(--farhati-card-border)] text-[#355B46]"
              }`}
            >
              <LocateFixed className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setFiltersOpen(true)}
              aria-label={copy.filtersBtn}
              className="relative w-9 h-9 rounded-full bg-[#FFF9F9] border border-[var(--farhati-card-border)] flex items-center justify-center text-[#355B46] cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4" />
              {activeFilterCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#9A3434] text-white text-[9px] font-bold flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>
        </div>
        <HeartDividerFlourish className="mt-1" />
      </header>

      {/* Main Navigation Tabs: Annonces | Carte | Favoris | Vendre */}
      <div className="relative z-10 grid grid-cols-4 gap-1 p-1 rounded-2xl bg-[#FFF9F9]/85 border border-[var(--farhati-card-border)]">
        {(
          [
            { id: "list", label: copy.tabs.list, icon: List },
            { id: "map", label: copy.tabs.map, icon: MapIcon },
            { id: "favorites", label: copy.tabs.favorites, icon: Heart },
            { id: "sellers", label: copy.tabs.sellers, icon: Store },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`h-9 px-1 rounded-xl text-[11px] font-semibold inline-flex items-center justify-center gap-1 transition-all cursor-pointer min-w-0 ${
                active
                  ? "bg-[#355B46] text-white shadow-xs"
                  : "text-[var(--farhati-ink)] hover:bg-[#F5EAE7]/70"
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Search + Wilaya + Type + Categories (shown on Annonces & Carte views) */}
      {(activeTab === "map" || activeTab === "list") && (
        <div className="relative z-10 flex flex-col gap-2">
          {/* Search Input */}
          <div className="farhati-blush-card px-3 py-2 flex items-center gap-2">
            <Search className="w-4 h-4 text-[var(--farhati-ink-muted)] shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={copy.searchPlaceholder}
              className="w-full min-w-0 bg-transparent text-[13px] text-[var(--farhati-ink)] placeholder:text-[var(--farhati-ink-muted)] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="text-[var(--farhati-ink-muted)] cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Wilaya + Sort Row */}
          <div className="grid grid-cols-2 gap-2">
            <select
              value={selectedWilaya}
              onChange={(e) => handleWilayaChange(e.target.value)}
              aria-label={copy.wilayaLabel}
              className="h-9 px-2.5 rounded-2xl bg-[#FFFDF9]/95 border border-[var(--farhati-card-border)] text-[12px] font-semibold text-[var(--farhati-ink)] focus:outline-none min-w-0"
            >
              <option value="all">{copy.allWilayas}</option>
              {ALGERIA_WILAYAS.map((w) => (
                <option key={w.code} value={w.nameFr}>
                  {w.code} · {lang === "ar" ? w.nameAr : w.nameFr}
                </option>
              ))}
            </select>

            <div className="relative flex items-center">
              <ArrowUpDown className="w-3.5 h-3.5 text-[#355B46] absolute left-2.5 pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortBy)}
                aria-label={copy.sortByLabel}
                className="w-full h-9 pl-7 pr-2.5 rounded-2xl bg-[#FFFDF9]/95 border border-[var(--farhati-card-border)] text-[12px] font-semibold text-[var(--farhati-ink)] focus:outline-none min-w-0"
              >
                <option value="newest">{copy.sortNewest}</option>
                <option value="price_asc">{copy.sortPriceAsc}</option>
                <option value="price_desc">{copy.sortPriceDesc}</option>
                <option value="distance">{copy.sortDistance}</option>
                <option value="rating">{copy.sortRating}</option>
              </select>
            </div>
          </div>

          {/* Listing Type Filter Pills: Tous | Vente | Location | Service */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 -mx-1 px-1">
            {(["all", "vente", "location", "service"] as const).map((t) => {
              const active = selectedListingType === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => setSelectedListingType(t)}
                  className={`h-7 px-3 rounded-full text-[11px] font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-1 cursor-pointer border transition-colors ${
                    active
                      ? "bg-[#C6A66B] text-white border-[#C6A66B]"
                      : "bg-[#FFFDF9]/90 border-[var(--farhati-card-border)] text-[var(--farhati-ink)]"
                  }`}
                >
                  <Tag className="w-3 h-3" />
                  <span>{copy.listingTypes[t]}</span>
                </button>
              );
            })}
          </div>

          {gpsStatusMsg && (
            <p className="text-[11.5px] font-medium text-[#9A3434] px-1">
              {gpsStatusMsg}
            </p>
          )}

          {/* Categories as Visual Icon Cards */}
          <div>
            <div className="flex items-center gap-2 overflow-x-auto pb-1.5 -mx-1 px-1">
              <button
                type="button"
                onClick={() => setSelectedCategory("all")}
                className={`min-w-[74px] px-2.5 py-2 rounded-2xl flex flex-col items-center justify-center gap-1 shrink-0 cursor-pointer border transition-all ${
                  selectedCategory === "all"
                    ? "bg-[#355B46] text-white border-[#355B46] shadow-xs"
                    : "bg-[#FFF9F9]/95 border-[var(--farhati-card-border)] text-[var(--farhati-ink)]"
                }`}
              >
                <span
                  className={`w-7 h-7 rounded-xl flex items-center justify-center ${
                    selectedCategory === "all"
                      ? "bg-white/20 text-white"
                      : "bg-[#F5EAE7] text-[#355B46]"
                  }`}
                >
                  <Sparkles className="w-4 h-4" />
                </span>
                <span className="text-[10.5px] font-semibold whitespace-nowrap">
                  {copy.allCategories}
                </span>
              </button>

              {MARKETPLACE_CATEGORIES.map((cat) => {
                const active = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`min-w-[88px] max-w-[110px] px-2.5 py-2 rounded-2xl flex flex-col items-center justify-center gap-1 shrink-0 cursor-pointer border transition-all ${
                      active
                        ? "bg-[#355B46] text-white border-[#355B46] shadow-xs"
                        : "bg-[#FFF9F9]/95 border-[var(--farhati-card-border)] text-[var(--farhati-ink)]"
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-xl flex items-center justify-center ${
                        active
                          ? "bg-white/20 text-white"
                          : "bg-[#F5EAE7] text-[#355B46]"
                      }`}
                    >
                      <MarketplaceCategoryIcon
                        categoryId={cat.id}
                        className="w-4 h-4"
                      />
                    </span>
                    <span className="text-[10.5px] font-semibold leading-tight text-center line-clamp-1 w-full">
                      {cat.labels[lang]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Count & Status Bar */}
          <div className="flex items-center justify-between px-1 text-[11.5px] text-[var(--farhati-ink-muted)]">
            <span className="font-semibold">
              {loadingPlaces
                ? copy.loadingPlaces
                : `${combinedPlaces.length} ${copy.resultsCountSuffix}`}
            </span>
            {hasAnyActiveFilter && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="text-[11px] font-semibold text-[#355B46] hover:underline cursor-pointer"
              >
                {copy.resetFiltersBtn}
              </button>
            )}
            {placesError && (
              <span className="text-[#9A3434]">{placesError}</span>
            )}
          </div>
        </div>
      )}

      {/* TAB 1: ANNONCES (Suggestions pour vous + Nouveautés + Toutes les annonces) */}
      {activeTab === "list" && (
        <div className="relative z-10 space-y-4">
          {/* Empty State when 0 real listings exist */}
          {allMergedListings.length === 0 ? (
            <div className="farhati-blush-card p-6 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#EEF3EC] text-[#355B46] flex items-center justify-center mx-auto">
                <Store className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h2 className="font-display text-[20px] font-bold text-[var(--farhati-ink)]">
                  {copy.emptyListingsTitle}
                </h2>
                <p className="text-[12.5px] text-[var(--farhati-ink-muted)] leading-relaxed max-w-[280px] mx-auto">
                  {copy.emptyListingsBody}
                </p>
              </div>
              <button
                type="button"
                onClick={openPublishModal}
                className="farhati-btn-primary h-10 px-5 text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{copy.publishNowBtn}</span>
              </button>
            </div>
          ) : (
            <>
              {/* Section 1: Suggestions pour vous (only real matching listings) */}
              {smartSuggestions.length > 0 && (
                <section className="space-y-2">
                  <div className="flex items-center justify-between px-1">
                    <div>
                      <h2 className="font-display text-[18px] font-bold text-[var(--farhati-ink)] flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-[#C6A66B]" />
                        <span>{copy.suggestionsSectionTitle}</span>
                      </h2>
                      <p className="text-[11px] text-[var(--farhati-ink-muted)]">
                        {copy.suggestionsSubtitle}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-2.5 overflow-x-auto pb-1 -mx-1 px-1">
                    {smartSuggestions.map(({ item, reason, isBudgetFriendly }) => {
                      const primaryCat =
                        MARKETPLACE_CATEGORY_MAP[
                          item.categories[0] || "dresses_outfits"
                        ];
                      const fav = isMarketplaceFavorite(item.id);
                      return (
                        <div
                          key={`sug-${item.id}`}
                          onClick={() => setDetailsPlace(item)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              setDetailsPlace(item);
                            }
                          }}
                          className="farhati-blush-card w-[245px] shrink-0 overflow-hidden flex flex-col cursor-pointer hover:border-[#C6A66B] transition-all"
                        >
                          <div className="relative h-28 w-full bg-[#F5EAE7]">
                            {item.photos[0] ? (
                              <img
                                src={item.photos[0]}
                                alt={item.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <ProductPhoto
                                category={primaryCat?.photoCategory || "decoration"}
                                alt={item.name}
                                className="w-full h-full rounded-none border-0"
                              />
                            )}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleMarketplaceFavorite(item);
                              }}
                              aria-label={copy.details.favoriteBtn}
                              className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white/90 flex items-center justify-center shadow-xs cursor-pointer"
                            >
                              <Heart
                                className={`w-3.5 h-3.5 ${
                                  fav
                                    ? "fill-[#9A3434] text-[#9A3434]"
                                    : "text-[var(--farhati-ink-muted)]"
                                }`}
                              />
                            </button>
                            {item.listingType && (
                              <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#355B46]/90 text-white text-[9.5px] font-bold">
                                {copy.listingTypes[item.listingType]}
                              </span>
                            )}
                          </div>

                          <div className="p-2.5 flex-1 flex flex-col justify-between gap-1.5">
                            <div>
                              <h3 className="text-[13px] font-bold text-[var(--farhati-ink)] truncate">
                                {item.name}
                              </h3>
                              <p className="text-[11px] text-[var(--farhati-ink-muted)] truncate mt-0.5">
                                {[item.commune, item.wilaya]
                                  .filter(Boolean)
                                  .join(", ") || item.address}
                              </p>
                              <p
                                className={`mt-1 text-[10.5px] font-semibold leading-snug line-clamp-2 px-2 py-1 rounded-xl ${
                                  isBudgetFriendly
                                    ? "bg-[#EEF3EC] text-[#355B46]"
                                    : "bg-[#FBF4E4] text-[#7D5D1E]"
                                }`}
                              >
                                {reason}
                              </p>
                            </div>

                            <div className="flex items-center justify-between gap-2 pt-1">
                              <span className="text-[13px] font-bold text-[#355B46] tabular-nums truncate">
                                {typeof item.priceDA === "number"
                                  ? formatMoneyDA(item.priceDA, lang)
                                  : copy.priceOnRequest}
                              </span>
                              <span className="text-[11px] font-semibold text-[#8D6C2C] shrink-0">
                                {copy.viewDetailsBtn} →
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Section 2: Nouveautés (most recent real seller listings) */}
              {newestListings.length > 0 && !hasAnyActiveFilter && (
                <section className="space-y-2">
                  <div className="flex items-center justify-between px-1">
                    <h2 className="font-display text-[18px] font-bold text-[var(--farhati-ink)]">
                      {copy.newestSectionTitle}
                    </h2>
                  </div>

                  <div className="flex gap-2.5 overflow-x-auto pb-1 -mx-1 px-1">
                    {newestListings.map((item) => {
                      const primaryCat =
                        MARKETPLACE_CATEGORY_MAP[
                          item.categories[0] || "dresses_outfits"
                        ];
                      const fav = isMarketplaceFavorite(item.id);
                      return (
                        <div
                          key={`new-${item.id}`}
                          onClick={() => setDetailsPlace(item)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              setDetailsPlace(item);
                            }
                          }}
                          className="farhati-blush-card w-[170px] shrink-0 overflow-hidden flex flex-col cursor-pointer hover:border-[#C6A66B] transition-all"
                        >
                          <div className="relative h-24 w-full bg-[#F5EAE7]">
                            {item.photos[0] ? (
                              <img
                                src={item.photos[0]}
                                alt={item.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <ProductPhoto
                                category={primaryCat?.photoCategory || "decoration"}
                                alt={item.name}
                                className="w-full h-full rounded-none border-0"
                              />
                            )}
                            <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#C6A66B] text-white text-[9.5px] font-bold">
                              {copy.newBadge}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleMarketplaceFavorite(item);
                              }}
                              aria-label={copy.details.favoriteBtn}
                              className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white/90 flex items-center justify-center shadow-xs cursor-pointer"
                            >
                              <Heart
                                className={`w-3.5 h-3.5 ${
                                  fav
                                    ? "fill-[#9A3434] text-[#9A3434]"
                                    : "text-[var(--farhati-ink-muted)]"
                                }`}
                              />
                            </button>
                          </div>

                          <div className="p-2.5 space-y-1">
                            <h3 className="text-[12.5px] font-bold text-[var(--farhati-ink)] truncate">
                              {item.name}
                            </h3>
                            <p className="text-[12.5px] font-bold text-[#355B46] tabular-nums">
                              {typeof item.priceDA === "number"
                                ? formatMoneyDA(item.priceDA, lang)
                                : copy.priceOnRequest}
                            </p>
                            <p className="text-[10.5px] text-[var(--farhati-ink-muted)] truncate">
                              {[item.commune, item.wilaya]
                                .filter(Boolean)
                                .join(", ") || item.address}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Section 3: Toutes les annonces */}
              <section className="space-y-2.5">
                <div className="flex items-center justify-between px-1">
                  <h2 className="font-display text-[18px] font-bold text-[var(--farhati-ink)]">
                    {copy.allListingsSectionTitle}
                  </h2>
                </div>

                {combinedPlaces.length === 0 ? (
                  <div className="farhati-blush-card p-6 text-center space-y-2.5 text-[13px] text-[var(--farhati-ink-muted)]">
                    <p>{copy.emptyResults}</p>
                    {hasAnyActiveFilter && (
                      <button
                        type="button"
                        onClick={resetAllFilters}
                        className="h-9 px-4 rounded-full bg-[#355B46] text-white text-[12px] font-semibold cursor-pointer"
                      >
                        {copy.resetFiltersBtn}
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {combinedPlaces.map((place) => {
                      const primaryCat =
                        MARKETPLACE_CATEGORY_MAP[
                          place.categories[0] || "dresses_outfits"
                        ];
                      const fav = isMarketplaceFavorite(place.id);
                      const contactPhone = place.phone?.trim();
                      return (
                        <div
                          key={place.id}
                          onClick={() => setDetailsPlace(place)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              setDetailsPlace(place);
                            }
                          }}
                          className="farhati-blush-card p-3 flex items-start gap-3 hover:border-[#C6A66B] transition-all cursor-pointer"
                        >
                          {place.photos[0] ? (
                            <img
                              src={place.photos[0]}
                              alt={place.name}
                              className="w-20 h-24 rounded-2xl object-cover shrink-0 border border-[var(--farhati-card-border)]"
                            />
                          ) : (
                            <ProductPhoto
                              category={primaryCat?.photoCategory || "decoration"}
                              alt={place.name}
                              className="w-20 h-24 rounded-2xl shrink-0"
                            />
                          )}

                          <div className="min-w-0 flex-1 flex flex-col justify-between gap-1">
                            <div className="flex items-center justify-between gap-1.5">
                              <div className="flex flex-wrap items-center gap-1 min-w-0">
                                <span
                                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9.5px] font-bold ${
                                    place.source === "farhati"
                                      ? "bg-[#355B46] text-white"
                                      : "bg-[#F5EAE7] text-[#355B46]"
                                  }`}
                                >
                                  {place.source === "farhati" && (
                                    <CheckCircle2 className="w-2.5 h-2.5 text-[#C6A66B]" />
                                  )}
                                  <span>
                                    {place.source === "farhati"
                                      ? copy.verifiedBadge
                                      : copy.googleBadge}
                                  </span>
                                </span>
                                {place.listingType && (
                                  <span className="px-2 py-0.5 rounded-full bg-[#FBF4E4] border border-[#E5D2A3] text-[#7D5D1E] text-[9.5px] font-bold">
                                    {copy.listingTypes[place.listingType]}
                                  </span>
                                )}
                              </div>

                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleMarketplaceFavorite(place);
                                }}
                                aria-label={copy.details.favoriteBtn}
                                className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-[#F5EAE7] cursor-pointer shrink-0"
                              >
                                <Heart
                                  className={`w-4 h-4 ${
                                    fav
                                      ? "fill-[#9A3434] text-[#9A3434]"
                                      : "text-[var(--farhati-ink-muted)]"
                                  }`}
                                />
                              </button>
                            </div>

                            <h3 className="text-[14px] font-bold text-[var(--farhati-ink)] truncate">
                              {place.name}
                            </h3>

                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-medium text-[#355B46] truncate">
                                {primaryCat?.labels[lang]}
                              </span>
                              {typeof place.priceDA === "number" ? (
                                <span className="text-[13px] font-bold text-[#7D5D1E] tabular-nums shrink-0">
                                  {formatMoneyDA(place.priceDA, lang)}
                                </span>
                              ) : place.source === "farhati" ? (
                                <span className="text-[11px] font-semibold text-[var(--farhati-ink-muted)] shrink-0">
                                  {copy.priceOnRequest}
                                </span>
                              ) : null}
                            </div>

                            <div className="flex items-center justify-between gap-2 pt-1">
                              <div className="flex items-center gap-1.5 text-[11px] text-[var(--farhati-ink-muted)] min-w-0">
                                {typeof place.rating === "number" && (
                                  <span className="inline-flex items-center gap-0.5 font-bold text-[#8D6C2C] shrink-0">
                                    <Star className="w-3 h-3 fill-[#C6A66B] text-[#C6A66B]" />
                                    {place.rating.toFixed(1)}
                                  </span>
                                )}
                                <span className="inline-flex items-center gap-0.5 truncate">
                                  <MapPin className="w-3 h-3 shrink-0" />
                                  <span className="truncate">
                                    {[place.commune, place.wilaya]
                                      .filter(Boolean)
                                      .join(", ") || place.address}
                                  </span>
                                </span>
                              </div>

                              <div className="flex items-center gap-1 shrink-0">
                                {contactPhone && (
                                  <a
                                    href={`tel:${contactPhone.replace(/\s+/g, "")}`}
                                    onClick={(e) => e.stopPropagation()}
                                    aria-label={copy.details.contactBtn}
                                    className="w-7 h-7 rounded-full bg-[#EEF3EC] text-[#355B46] flex items-center justify-center"
                                  >
                                    <Phone className="w-3.5 h-3.5" />
                                  </a>
                                )}
                                <span className="h-7 px-2.5 rounded-full bg-[#355B46] text-white text-[10.5px] font-semibold inline-flex items-center">
                                  {copy.viewDetailsBtn}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      )}

      {/* TAB 2: MAP VIEW */}
      {activeTab === "map" && (
        <div className="relative z-10">
          <MarketplaceMapView
            lang={lang}
            mapsJsKey={mapsJsKey}
            placesConfigured={placesConfigured}
            backendReachable={backendReachable}
            center={searchCenter}
            userGpsLocation={userGpsLocation}
            places={combinedPlaces}
            selectedPlace={selectedMapPlace}
            onSelectPlace={setSelectedMapPlace}
            onOpenDetails={(p) => setDetailsPlace(p)}
            onManualCenterChange={(coords) => {
              setSearchCenter(coords);
              setUserGpsLocation(coords);
            }}
            isFavorite={isMarketplaceFavorite}
            onToggleFavorite={toggleMarketplaceFavorite}
          />
        </div>
      )}

      {/* TAB 3: FAVORITES ORGANIZED BY CATEGORY */}
      {activeTab === "favorites" && (
        <div className="relative z-10 space-y-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setFavCategoryFilter("all")}
              className={`h-8 px-3 rounded-full text-[11.5px] font-semibold shrink-0 cursor-pointer ${
                favCategoryFilter === "all"
                  ? "bg-[#355B46] text-white"
                  : "bg-[#FFF9F9] border border-[var(--farhati-card-border)] text-[var(--farhati-ink)]"
              }`}
            >
              {copy.allCategories} ({userMarketplaceFavorites.length})
            </button>
            {MARKETPLACE_CATEGORIES.map((cat) => {
              const count = userMarketplaceFavorites.filter((f) =>
                f.place.categories.includes(cat.id)
              ).length;
              if (count === 0) return null;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setFavCategoryFilter(cat.id)}
                  className={`h-8 px-3 rounded-full text-[11.5px] font-semibold shrink-0 cursor-pointer ${
                    favCategoryFilter === cat.id
                      ? "bg-[#355B46] text-white"
                      : "bg-[#FFF9F9] border border-[var(--farhati-card-border)] text-[var(--farhati-ink)]"
                  }`}
                >
                  {cat.labels[lang]} ({count})
                </button>
              );
            })}
          </div>

          {filteredFavorites.length === 0 ? (
            <div className="farhati-blush-card p-6 text-center text-[13px] text-[var(--farhati-ink-muted)]">
              {copy.emptyFavorites}
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredFavorites.map((fav) => {
                const place = fav.place;
                const primaryCat =
                  MARKETPLACE_CATEGORY_MAP[
                    place.categories[0] || "dresses_outfits"
                  ];
                return (
                  <div
                    key={place.id}
                    onClick={() => setDetailsPlace(place)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        setDetailsPlace(place);
                      }
                    }}
                    className="farhati-blush-card p-3 flex items-center justify-between gap-3 cursor-pointer hover:border-[#C6A66B]"
                  >
                    {place.photos[0] ? (
                      <img
                        src={place.photos[0]}
                        alt={place.name}
                        className="w-14 h-14 rounded-xl object-cover shrink-0 border border-[var(--farhati-card-border)]"
                      />
                    ) : (
                      <ProductPhoto
                        category={primaryCat?.photoCategory || "decoration"}
                        alt={place.name}
                        className="w-14 h-14 rounded-xl shrink-0"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10.5px] font-semibold text-[#355B46] truncate">
                          {primaryCat?.labels[lang]}
                        </span>
                        {typeof place.priceDA === "number" && (
                          <span className="text-[11px] font-bold text-[#7D5D1E] tabular-nums shrink-0">
                            · {formatMoneyDA(place.priceDA, lang)}
                          </span>
                        )}
                      </div>
                      <h3 className="text-[14px] font-bold text-[var(--farhati-ink)] truncate">
                        {place.name}
                      </h3>
                      <p className="text-[11.5px] text-[var(--farhati-ink-muted)] truncate">
                        {[place.commune, place.wilaya]
                          .filter(Boolean)
                          .join(", ") || place.address}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMarketplaceFavorite(place);
                      }}
                      aria-label={copy.details.favoriteBtn}
                      className="w-8 h-8 rounded-full flex items-center justify-center text-[#9A3434] hover:bg-[#9A3434]/10 shrink-0 cursor-pointer"
                    >
                      <Heart className="w-4 h-4 fill-[#9A3434]" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: FARHATI SELLERS & SERVICE PROVIDERS */}
      {activeTab === "sellers" && (
        <div className="relative z-10 space-y-3">
          <div className="farhati-blush-card p-4 space-y-2.5">
            <h2 className="text-[15px] font-bold text-[var(--farhati-ink)]">
              {copy.seller.title}
            </h2>
            <p className="text-[12.5px] text-[var(--farhati-ink-muted)] leading-relaxed">
              {copy.seller.subtitle}
            </p>
            <button
              type="button"
              onClick={openPublishModal}
              className="farhati-btn-primary w-full h-11 text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{copy.seller.addBusinessBtn}</span>
            </button>
          </div>

          <h3 className="text-[14px] font-bold text-[var(--farhati-ink)] px-1">
            {copy.seller.myBusinessesTitle}
          </h3>

          {myBusinesses.length === 0 ? (
            <div className="farhati-blush-card p-6 text-center text-[13px] text-[var(--farhati-ink-muted)]">
              {copy.seller.noBusinessesYet}
            </div>
          ) : (
            <div className="space-y-2.5">
              {myBusinesses.map((biz) => {
                const primaryCat =
                  MARKETPLACE_CATEGORY_MAP[
                    biz.categories[0] || "dresses_outfits"
                  ];
                return (
                  <div
                    key={biz.id}
                    className="farhati-blush-card p-3 flex items-center justify-between gap-2.5"
                  >
                    {biz.photos[0] ? (
                      <img
                        src={biz.photos[0]}
                        alt={biz.name}
                        className="w-14 h-14 rounded-xl object-cover shrink-0 border border-[var(--farhati-card-border)]"
                      />
                    ) : (
                      <ProductPhoto
                        category={primaryCat?.photoCategory || "decoration"}
                        alt={biz.name}
                        className="w-14 h-14 rounded-xl shrink-0"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {biz.listingType && (
                          <span className="px-2 py-0.5 rounded-full bg-[#355B46] text-white text-[9.5px] font-bold">
                            {copy.listingTypes[biz.listingType]}
                          </span>
                        )}
                        <span className="text-[11px] text-[var(--farhati-ink-muted)]">
                          {[biz.commune, biz.wilaya].filter(Boolean).join(", ")}
                        </span>
                      </div>
                      <h4 className="text-[14px] font-bold text-[var(--farhati-ink)] truncate mt-0.5">
                        {biz.name}
                      </h4>
                      <p className="text-[12px] font-bold text-[#7D5D1E] tabular-nums">
                        {typeof biz.priceDA === "number"
                          ? formatMoneyDA(biz.priceDA, lang)
                          : copy.priceOnRequest}
                      </p>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingBusiness(biz);
                          setSellerModalOpen(true);
                        }}
                        aria-label={copy.details.editBtn}
                        className="w-8 h-8 rounded-full flex items-center justify-center text-[#355B46] hover:bg-[#F5EAE7] cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteBusiness(biz.id)}
                        aria-label={copy.details.deleteBtn}
                        className="w-8 h-8 rounded-full flex items-center justify-center text-[#9A3434] hover:bg-[#9A3434]/10 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Smart Filters Sheet */}
      {filtersOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#2B352C]/40 backdrop-blur-[2px] sm:p-4"
          onClick={() => setFiltersOpen(false)}
        >
          <div
            className="w-full max-w-[390px] max-h-[88dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#FFFDF9] border border-[var(--farhati-card-border)] px-4 sm:px-5 pt-4 pb-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-[var(--farhati-card-border)] mx-auto" />
            <div className="flex items-center justify-between">
              <h2 className="font-display text-[21px] font-bold text-[var(--farhati-ink)]">
                {copy.filtersBtn}
              </h2>
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--farhati-ink-muted)] hover:bg-[#F5EAE7] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Listing Type */}
            <div>
              <p className="text-[12px] font-bold text-[var(--farhati-ink)] mb-1.5">
                {copy.details.typeLabel}
              </p>
              <div className="grid grid-cols-4 gap-1.5">
                {(["all", "vente", "location", "service"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setSelectedListingType(t)}
                    className={`h-9 rounded-xl text-[11px] font-semibold border cursor-pointer truncate px-1 ${
                      selectedListingType === t
                        ? "bg-[#355B46] text-white border-[#355B46]"
                        : "bg-[#FAF8F2] text-[var(--farhati-ink)] border-[var(--farhati-card-border)]"
                    }`}
                  >
                    {copy.listingTypes[t]}
                  </button>
                ))}
              </div>
            </div>

            {/* Ville / Commune */}
            <div>
              <label className="block text-[12px] font-bold text-[var(--farhati-ink)] mb-1">
                {copy.communePlaceholder}
              </label>
              <input
                type="text"
                value={communeQuery}
                onChange={(e) => setCommuneQuery(e.target.value)}
                placeholder={copy.communePlaceholder}
                className="w-full h-9 px-3 rounded-xl bg-[#FAF8F2] border border-[var(--farhati-card-border)] text-[12.5px] text-[var(--farhati-ink)]"
              />
            </div>

            {/* Price Min / Max */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[12px] font-bold text-[var(--farhati-ink)] mb-1">
                  {copy.priceMinLabel}
                </label>
                <input
                  type="number"
                  min={0}
                  value={minPriceInput}
                  onChange={(e) => setMinPriceInput(e.target.value)}
                  placeholder="0"
                  className="w-full h-9 px-3 rounded-xl bg-[#FAF8F2] border border-[var(--farhati-card-border)] text-[12.5px] tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[12px] font-bold text-[var(--farhati-ink)] mb-1">
                  {copy.priceMaxLabel}
                </label>
                <input
                  type="number"
                  min={0}
                  value={maxPriceInput}
                  onChange={(e) => setMaxPriceInput(e.target.value)}
                  placeholder="∞"
                  className="w-full h-9 px-3 rounded-xl bg-[#FAF8F2] border border-[var(--farhati-card-border)] text-[12.5px] tabular-nums"
                />
              </div>
            </div>

            {/* Sort By */}
            <div>
              <p className="text-[12px] font-bold text-[var(--farhati-ink)] mb-1.5">
                {copy.sortByLabel}
              </p>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: "newest", label: copy.sortNewest },
                    { id: "price_asc", label: copy.sortPriceAsc },
                    { id: "price_desc", label: copy.sortPriceDesc },
                    { id: "distance", label: copy.sortDistance },
                  ] as const
                ).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSortBy(s.id)}
                    className={`h-9 rounded-xl text-[12px] font-semibold border cursor-pointer ${
                      sortBy === s.id
                        ? "bg-[#355B46] text-white border-[#355B46]"
                        : "bg-[#FAF8F2] text-[var(--farhati-ink)] border-[var(--farhati-card-border)]"
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-center justify-between text-[13px] font-medium text-[var(--farhati-ink)] cursor-pointer">
              <span>{copy.openNowOnly}</span>
              <input
                type="checkbox"
                checked={openNowOnly}
                onChange={(e) => setOpenNowOnly(e.target.checked)}
                className="accent-[#355B46] w-4 h-4"
              />
            </label>

            <div>
              <p className="text-[12px] font-bold text-[var(--farhati-ink)] mb-1.5">
                {copy.minRatingLabel}
              </p>
              <div className="grid grid-cols-3 gap-2">
                {([0, 4, 4.5] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setMinRating(r)}
                    className={`h-9 rounded-xl text-[12px] font-semibold border cursor-pointer ${
                      minRating === r
                        ? "bg-[#355B46] text-white border-[#355B46]"
                        : "bg-[#FAF8F2] text-[var(--farhati-ink)] border-[var(--farhati-card-border)]"
                    }`}
                  >
                    {r === 0 ? copy.allCategories : `${r}+ ★`}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[12px] font-bold text-[var(--farhati-ink)] mb-1.5">
                {copy.distanceLabel}
              </p>
              <div className="grid grid-cols-4 gap-1.5">
                {([0, 5, 10, 20] as const).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setMaxDistanceKm(d)}
                    className={`h-9 rounded-xl text-[11.5px] font-semibold border cursor-pointer ${
                      maxDistanceKm === d
                        ? "bg-[#355B46] text-white border-[#355B46]"
                        : "bg-[#FAF8F2] text-[var(--farhati-ink)] border-[var(--farhati-card-border)]"
                    }`}
                  >
                    {d === 0 ? copy.allCategories : `${d} ${copy.kmAway}`}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={resetAllFilters}
                className="h-11 rounded-full bg-[#FAF8F2] border border-[var(--farhati-card-border)] text-[13px] font-semibold text-[var(--farhati-ink)] cursor-pointer"
              >
                {copy.resetFiltersBtn}
              </button>
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                className="farhati-btn-primary h-11 text-[13.5px] font-semibold cursor-pointer"
              >
                {copy.details.confirmActionBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Place / Listing Details Sheet */}
      <MarketplaceDetailsSheet
        place={detailsPlace}
        onClose={() => setDetailsPlace(null)}
        onEdit={handleEditById}
        onDelete={(id) => void handleDeleteBusiness(id)}
      />

      {/* Registered Seller Create/Edit Modal */}
      {sellerModalOpen && (
        <MarketplaceSellerModal
          open={sellerModalOpen}
          editing={editingBusiness}
          initialCoords={searchCenter}
          onClose={() => setSellerModalOpen(false)}
          onSaved={() => {
            setSellerModalOpen(false);
          }}
        />
      )}
    </div>
  );
}
