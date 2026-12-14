import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Heart,
  List,
  LocateFixed,
  Map as MapIcon,
  MapPin,
  Pencil,
  Plus,
  Search,
  SlidersHorizontal,
  Star,
  Store,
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
import type { RouteScreenProps } from "../routes";
import { useFarhatiStore } from "../store/farhatiStore";
import type {
  FarhatiRegisteredBusiness,
  MarketplacePlaceItem,
} from "../types/marketplace";
import { apiUrl } from "../utils/apiConfig";
import { computeDistanceKm, type Coordinates } from "../utils/googleMapsLoader";

type MarketplaceTab = "map" | "list" | "favorites" | "sellers";
type SortBy = "distance" | "rating";

export function MarketplaceScreen({ goBack }: RouteScreenProps) {
  const {
    data,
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
  const [activeTab, setActiveTab] = useState<MarketplaceTab>("map");
  const [mapsJsKey, setMapsJsKey] = useState("");
  const [placesConfigured, setPlacesConfigured] = useState(false);
  const [backendReachable, setBackendReachable] = useState(true);

  // Location state (GPS requested ONLY on explicit user click)
  const initialWilaya =
    ALGERIA_WILAYAS.find(
      (w) => w.nameFr.toLowerCase() === (data.profil.city || "").toLowerCase()
    ) || ALGERIA_WILAYAS[15]; // Alger (16)

  const [selectedWilaya, setSelectedWilaya] = useState(initialWilaya.nameFr);
  const [communeQuery, setCommuneQuery] = useState("");
  const [searchCenter, setSearchCenter] = useState<Coordinates>({
    lat: initialWilaya.lat,
    lng: initialWilaya.lng,
  });
  const [userGpsLocation, setUserGpsLocation] = useState<Coordinates | null>(
    null
  );
  const [gpsStatusMsg, setGpsStatusMsg] = useState("");

  // Smart search & filters (preserved across Map/List view switch)
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<
    MarketplaceCategoryId | "all"
  >("all");
  const [openNowOnly, setOpenNowOnly] = useState(false);
  const [minRating, setMinRating] = useState<0 | 4 | 4.5>(0);
  const [maxDistanceKm, setMaxDistanceKm] = useState<0 | 5 | 10 | 20>(0);
  const [sortBy, setSortBy] = useState<SortBy>("distance");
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

  // Load Marketplace config & registered FARHATI businesses from server once on mount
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
        if (json.businesses.length > 0) {
          setMarketplaceBusinesses(json.businesses);
        }
      })
      .catch(() => {
        // Keep local store businesses
      });

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fetch real Google Places when search/filter/center changes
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
      wilaya: selectedWilaya,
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
        configured?: boolean;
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
        message?: string;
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
    const match = ALGERIA_WILAYAS.find((w) => w.nameFr === wilayaName);
    if (match) {
      setSearchCenter({ lat: match.lat, lng: match.lng });
    }
  };

  // Merge FARHATI Registered Businesses + Google Places (deduplicated)
  const combinedPlaces = useMemo<MarketplacePlaceItem[]>(() => {
    const registered: MarketplacePlaceItem[] = (
      data.marketplaceBusinesses || []
    ).map((b) => ({
      id: b.id,
      source: "farhati",
      ownerAccountId: b.ownerAccountId,
      name: b.name,
      description: b.description,
      categories: b.categories,
      wilaya: b.wilaya,
      commune: b.commune,
      address: b.address,
      lat: b.lat,
      lng: b.lng,
      phone: b.phone,
      email: b.email,
      website: b.website,
      openingHours: b.openingHours,
      photos: b.photos,
      verified: true,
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

    const q = searchQuery.trim().toLowerCase();
    const c = communeQuery.trim().toLowerCase();

    const filtered = all.filter((item) => {
      if (
        selectedCategory !== "all" &&
        !item.categories.includes(selectedCategory)
      ) {
        return false;
      }
      if (q) {
        const hay = `${item.name} ${item.address} ${item.description || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (c) {
        const addrHay = `${item.commune || ""} ${item.address}`.toLowerCase();
        if (!addrHay.includes(c)) return false;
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
      if (sortBy === "rating") {
        return (b.rating ?? 0) - (a.rating ?? 0);
      }
      return (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999);
    });

    return filtered;
  }, [
    data.marketplaceBusinesses,
    googlePlaces,
    searchCenter,
    searchQuery,
    communeQuery,
    selectedCategory,
    openNowOnly,
    minRating,
    maxDistanceKm,
    sortBy,
  ]);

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

  const activeFilterCount =
    (openNowOnly ? 1 : 0) +
    (minRating > 0 ? 1 : 0) +
    (maxDistanceKm > 0 ? 1 : 0);

  return (
    <div className="relative grow shrink-0 min-h-full flex flex-col gap-3 pb-3">
      <FloralDecor variant="blush-shell" />

      {/* Header */}
      <header className="relative z-10 pt-0.5 flex flex-col items-center">
        <div className="w-full flex items-center justify-between">
          <button
            type="button"
            onClick={goBack}
            aria-label={copy.tabs.map}
            className="w-10 h-10 -ml-1 rounded-full flex items-center justify-center text-[var(--farhati-ink)] hover:bg-white/60 cursor-pointer"
          >
            <BackIcon className="w-6 h-6" strokeWidth={1.9} />
          </button>

          <h1 className="font-display text-[24px] font-bold text-[var(--farhati-ink)] tracking-tight text-center leading-none">
            {copy.title}
          </h1>

          <div className="flex items-center gap-1">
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

      {/* Main Navigation Tabs: Carte | Liste | Favoris | Espace Pro */}
      <div className="relative z-10 grid grid-cols-4 gap-1.5 p-1 rounded-2xl bg-[#FFF9F9]/85 border border-[var(--farhati-card-border)]">
        {(
          [
            { id: "map", label: copy.tabs.map, icon: MapIcon },
            { id: "list", label: copy.tabs.list, icon: List },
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
              className={`h-9 rounded-xl text-[11.5px] font-semibold inline-flex items-center justify-center gap-1 transition-all cursor-pointer ${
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

      {/* Search + Wilaya/Commune + 14 Categories (shown on Map & List views) */}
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
              className="w-full bg-transparent text-[13px] text-[var(--farhati-ink)] placeholder:text-[var(--farhati-ink-muted)] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="text-[var(--farhati-ink-muted)] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Wilaya + Commune Row */}
          <div className="grid grid-cols-2 gap-2">
            <select
              value={selectedWilaya}
              onChange={(e) => handleWilayaChange(e.target.value)}
              aria-label={copy.wilayaLabel}
              className="h-9 px-3 rounded-2xl bg-[#FFFDF9]/95 border border-[var(--farhati-card-border)] text-[12px] font-semibold text-[var(--farhati-ink)] focus:outline-none"
            >
              {ALGERIA_WILAYAS.map((w) => (
                <option key={w.code} value={w.nameFr}>
                  {w.code} · {lang === "ar" ? w.nameAr : w.nameFr}
                </option>
              ))}
            </select>

            <input
              type="text"
              value={communeQuery}
              onChange={(e) => setCommuneQuery(e.target.value)}
              placeholder={copy.communePlaceholder}
              className="h-9 px-3 rounded-2xl bg-[#FFFDF9]/95 border border-[var(--farhati-card-border)] text-[12px] text-[var(--farhati-ink)] placeholder:text-[var(--farhati-ink-muted)] focus:outline-none"
            />
          </div>

          {gpsStatusMsg && (
            <p className="text-[11.5px] font-medium text-[#9A3434] px-1">
              {gpsStatusMsg}
            </p>
          )}

          {/* 14 Category Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={`h-8 px-3 rounded-full text-[11.5px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                selectedCategory === "all"
                  ? "bg-[#355B46] text-white"
                  : "bg-[#FFF9F9]/90 border border-[var(--farhati-card-border)] text-[var(--farhati-ink)]"
              }`}
            >
              {copy.allCategories}
            </button>

            {MARKETPLACE_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`h-8 px-3 rounded-full text-[11.5px] font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                    active
                      ? "bg-[#355B46] text-white"
                      : "bg-[#FFF9F9]/90 border border-[var(--farhati-card-border)] text-[var(--farhati-ink)]"
                  }`}
                >
                  <MarketplaceCategoryIcon
                    categoryId={cat.id}
                    className="w-3.5 h-3.5 shrink-0"
                  />
                  <span>{cat.labels[lang]}</span>
                </button>
              );
            })}
          </div>

          {/* Count & Status Bar */}
          <div className="flex items-center justify-between px-1 text-[11.5px] text-[var(--farhati-ink-muted)]">
            <span className="font-semibold">
              {loadingPlaces
                ? copy.loadingPlaces
                : `${combinedPlaces.length} ${copy.resultsCountSuffix}`}
            </span>
            {placesError && (
              <span className="text-[#9A3434]">{placesError}</span>
            )}
          </div>
        </div>
      )}

      {/* TAB 1: MAP VIEW */}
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

      {/* TAB 2: LIST VIEW */}
      {activeTab === "list" && (
        <div className="relative z-10 space-y-2.5">
          {!placesConfigured && combinedPlaces.length === 0 && (
            <div className="farhati-blush-card p-3.5 text-[12px] text-[var(--farhati-ink-muted)]">
              <p className="font-bold text-[#355B46]">{copy.googleMissingTitle}</p>
              <p className="mt-1">{copy.googleMissingBody}</p>
            </div>
          )}

          {combinedPlaces.length === 0 ? (
            <div className="farhati-blush-card p-6 text-center text-[13px] text-[var(--farhati-ink-muted)]">
              {copy.emptyResults}
            </div>
          ) : (
            combinedPlaces.map((place) => {
              const primaryCat =
                MARKETPLACE_CATEGORY_MAP[
                  place.categories[0] || "dresses_outfits"
                ];
              const fav = isMarketplaceFavorite(place.id);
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
                  className="farhati-blush-card p-3 flex items-center gap-3 hover:border-[#C6A66B] transition-all cursor-pointer"
                >
                  {place.photos[0] ? (
                    <img
                      src={place.photos[0]}
                      alt={place.name}
                      className="w-20 h-20 rounded-2xl object-cover shrink-0 border border-[var(--farhati-card-border)]"
                    />
                  ) : (
                    <ProductPhoto
                      category={primaryCat?.photoCategory || "decoration"}
                      alt={place.name}
                      className="w-20 h-20 rounded-2xl shrink-0"
                    />
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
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

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleMarketplaceFavorite(place);
                        }}
                        aria-label={copy.details.favoriteBtn}
                        className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-[#F5EAE7] cursor-pointer"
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

                    <h3 className="text-[14px] font-bold text-[var(--farhati-ink)] truncate mt-0.5">
                      {place.name}
                    </h3>

                    <p className="text-[11.5px] font-medium text-[#355B46] truncate">
                      {primaryCat?.labels[lang]}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px] text-[var(--farhati-ink-muted)]">
                      {typeof place.rating === "number" && (
                        <span className="inline-flex items-center gap-0.5 font-bold text-[#8D6C2C]">
                          <Star className="w-3 h-3 fill-[#C6A66B] text-[#C6A66B]" />
                          {place.rating.toFixed(1)}
                        </span>
                      )}
                      {typeof place.distanceKm === "number" && (
                        <span className="tabular-nums">
                          {place.distanceKm.toFixed(1)} {copy.kmAway}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-0.5 truncate">
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span className="truncate">{place.address}</span>
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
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
                    <div className="min-w-0 flex-1">
                      <span className="text-[10.5px] font-semibold text-[#355B46]">
                        {primaryCat?.labels[lang]}
                      </span>
                      <h3 className="text-[14px] font-bold text-[var(--farhati-ink)] truncate">
                        {place.name}
                      </h3>
                      <p className="text-[11.5px] text-[var(--farhati-ink-muted)] truncate">
                        {place.address}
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
              onClick={() => {
                setEditingBusiness(null);
                setSellerModalOpen(true);
              }}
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
              {myBusinesses.map((biz) => (
                <div
                  key={biz.id}
                  className="farhati-blush-card p-3.5 flex items-center justify-between gap-2.5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#355B46] text-white text-[9.5px] font-bold">
                        <CheckCircle2 className="w-2.5 h-2.5 text-[#C6A66B]" />
                        <span>{copy.verifiedBadge}</span>
                      </span>
                      <span className="text-[11px] text-[var(--farhati-ink-muted)]">
                        {biz.wilaya}
                      </span>
                    </div>
                    <h4 className="text-[14px] font-bold text-[var(--farhati-ink)] truncate mt-1">
                      {biz.name}
                    </h4>
                    <p className="text-[11.5px] text-[var(--farhati-ink-muted)] truncate">
                      {biz.address}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingBusiness(biz);
                        setSellerModalOpen(true);
                      }}
                      className="w-8 h-8 rounded-full flex items-center justify-center text-[#355B46] hover:bg-[#F5EAE7] cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteBusiness(biz.id)}
                      className="w-8 h-8 rounded-full flex items-center justify-center text-[#9A3434] hover:bg-[#9A3434]/10 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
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
            className="w-full max-w-[390px] rounded-t-3xl sm:rounded-3xl bg-[#FFFDF9] border border-[var(--farhati-card-border)] px-5 pt-4 pb-6 shadow-2xl space-y-4"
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

            <label className="flex items-center justify-between text-[13.5px] font-medium text-[var(--farhati-ink)] cursor-pointer">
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

            <div>
              <p className="text-[12px] font-bold text-[var(--farhati-ink)] mb-1.5">
                {copy.sortByLabel}
              </p>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: "distance", label: copy.sortDistance },
                    { id: "rating", label: copy.sortRating },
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

            <button
              type="button"
              onClick={() => setFiltersOpen(false)}
              className="farhati-btn-primary w-full h-11 text-[14px] font-semibold cursor-pointer"
            >
              {copy.details.confirmActionBtn}
            </button>
          </div>
        </div>
      )}

      {/* Place Details Sheet */}
      <MarketplaceDetailsSheet
        place={detailsPlace}
        onClose={() => setDetailsPlace(null)}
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
