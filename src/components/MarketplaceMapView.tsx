import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  CheckCircle2,
  Heart,
  MapPin,
  Navigation,
  Star,
  X,
} from "lucide-react";
import { MARKETPLACE_CATEGORY_MAP } from "../data/marketplaceCategories";
import { getMarketplaceCopy } from "../i18n/marketplace";
import type { Language } from "../types";
import type { MarketplacePlaceItem } from "../types/marketplace";
import {
  buildGoogleMapsDirectionsUrl,
  type Coordinates,
  loadGoogleMapsJs,
} from "../utils/googleMapsLoader";
import { ProductPhoto } from "./ProductPhoto";

interface GoogleMapsGlobal {
  maps: {
    Map: new (el: HTMLElement, opts: Record<string, unknown>) => GoogleMapInstance;
    Marker: new (opts: Record<string, unknown>) => GoogleMarkerInstance;
    SymbolPath: { CIRCLE: number };
    Size: new (w: number, h: number) => unknown;
    Point: new (x: number, y: number) => unknown;
  };
}

interface GoogleMapInstance {
  setCenter: (center: Coordinates) => void;
  setZoom: (zoom: number) => void;
  addListener: (
    event: string,
    cb: (e: { latLng?: { lat: () => number; lng: () => number } }) => void
  ) => void;
}

interface GoogleMarkerInstance {
  setMap: (map: GoogleMapInstance | null) => void;
  addListener: (event: string, cb: () => void) => void;
}

function buildMarkerSvgDataUrl(color: string, isVerified: boolean): string {
  const stroke = isVerified ? "#C6A66B" : "#FFFFFF";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="34" height="42" viewBox="0 0 34 42">
    <path d="M17 1C8.7 1 2 7.7 2 16c0 10.6 15 24 15 24s15-13.4 15-24C32 7.7 25.3 1 17 1z" fill="${color}" stroke="${stroke}" stroke-width="2.5"/>
    <circle cx="17" cy="15.5" r="5.5" fill="#FFFDF9"/>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export function MarketplaceMapView({
  lang,
  mapsJsKey,
  placesConfigured,
  backendReachable = true,
  center,
  userGpsLocation,
  places,
  selectedPlace,
  onSelectPlace,
  onOpenDetails,
  onManualCenterChange,
  isFavorite,
  onToggleFavorite,
}: {
  lang: Language;
  mapsJsKey: string;
  placesConfigured: boolean;
  backendReachable?: boolean;
  center: Coordinates;
  userGpsLocation: Coordinates | null;
  places: MarketplacePlaceItem[];
  selectedPlace: MarketplacePlaceItem | null;
  onSelectPlace: (place: MarketplacePlaceItem | null) => void;
  onOpenDetails: (place: MarketplacePlaceItem) => void;
  onManualCenterChange: (coords: Coordinates) => void;
  isFavorite: (placeId: string) => boolean;
  onToggleFavorite: (place: MarketplacePlaceItem) => void;
}) {
  const copy = getMarketplaceCopy(lang);

  // Google Maps JS refs
  const googleMapRef = useRef<HTMLDivElement | null>(null);
  const googleInstanceRef = useRef<GoogleMapInstance | null>(null);
  const googleMarkersRef = useRef<GoogleMarkerInstance[]>([]);
  const googleUserMarkerRef = useRef<GoogleMarkerInstance | null>(null);

  // Leaflet fallback map refs
  const leafletContainerRef = useRef<HTMLDivElement | null>(null);
  const leafletInstanceRef = useRef<L.Map | null>(null);
  const leafletLayerRef = useRef<L.LayerGroup | null>(null);

  const [sdkReady, setSdkReady] = useState(false);
  const [sdkError, setSdkError] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(false);

  useEffect(() => {
    let active = true;
    if (!mapsJsKey) {
      setSdkReady(false);
      return;
    }
    loadGoogleMapsJs(mapsJsKey, lang).then((ok) => {
      if (!active) return;
      setSdkReady(ok);
      setSdkError(!ok);
    });
    return () => {
      active = false;
    };
  }, [mapsJsKey, lang]);

  // 1. Google Maps JS initialization & markers (when Google key is present)
  useEffect(() => {
    if (!sdkReady || !googleMapRef.current) return;
    const g = (window as unknown as { google?: GoogleMapsGlobal }).google;
    if (!g?.maps) return;

    if (!googleInstanceRef.current) {
      const map = new g.maps.Map(googleMapRef.current, {
        center,
        zoom: 12,
        disableDefaultUI: false,
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: false,
        zoomControl: true,
        clickableIcons: false,
        styles: [
          {
            featureType: "poi.business",
            stylers: [{ visibility: "off" }],
          },
        ],
      });

      map.addListener("click", (e) => {
        if (e.latLng) {
          onManualCenterChange({
            lat: Number(e.latLng.lat().toFixed(6)),
            lng: Number(e.latLng.lng().toFixed(6)),
          });
        }
      });

      googleInstanceRef.current = map;
    } else {
      googleInstanceRef.current.setCenter(center);
    }
  }, [sdkReady, center, onManualCenterChange]);

  useEffect(() => {
    if (!sdkReady || !googleInstanceRef.current) return;
    const g = (window as unknown as { google?: GoogleMapsGlobal }).google;
    if (!g?.maps) return;

    if (googleUserMarkerRef.current) {
      googleUserMarkerRef.current.setMap(null);
    }

    const activeCoords = userGpsLocation || center;
    googleUserMarkerRef.current = new g.maps.Marker({
      position: activeCoords,
      map: googleInstanceRef.current,
      title: userGpsLocation ? copy.gpsActive : copy.wilayaLabel,
      icon: {
        path: g.maps.SymbolPath.CIRCLE,
        scale: 8,
        fillColor: "#355B46",
        fillOpacity: 1,
        strokeColor: "#FFFDF9",
        strokeWeight: 3,
      },
      zIndex: 999,
    });
  }, [sdkReady, userGpsLocation, center, copy.gpsActive, copy.wilayaLabel]);

  useEffect(() => {
    if (!sdkReady || !googleInstanceRef.current) return;
    const g = (window as unknown as { google?: GoogleMapsGlobal }).google;
    if (!g?.maps) return;

    for (const m of googleMarkersRef.current) {
      m.setMap(null);
    }
    googleMarkersRef.current = [];

    for (const place of places) {
      const catDef =
        MARKETPLACE_CATEGORY_MAP[place.categories[0] || "dresses_outfits"];
      const color = catDef?.markerColor || "#355B46";
      const marker = new g.maps.Marker({
        position: { lat: place.lat, lng: place.lng },
        map: googleInstanceRef.current,
        title: place.name,
        icon: {
          url: buildMarkerSvgDataUrl(color, place.source === "farhati"),
          scaledSize: new g.maps.Size(30, 38),
          anchor: new g.maps.Point(15, 38),
        },
      });
      marker.addListener("click", () => {
        onSelectPlace(place);
      });
      googleMarkersRef.current.push(marker);
    }
  }, [sdkReady, places, onSelectPlace]);

  // 2. Interactive Leaflet + OpenStreetMap Map (active when Google Maps JS key is absent)
  useEffect(() => {
    if (sdkReady || !leafletContainerRef.current) return;

    if (!leafletInstanceRef.current) {
      const map = L.map(leafletContainerRef.current, {
        center: [center.lat, center.lng],
        zoom: 12,
        zoomControl: true,
        attributionControl: false,
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
      }).addTo(map);

      map.on("click", (e: L.LeafletMouseEvent) => {
        onManualCenterChange({
          lat: Number(e.latlng.lat.toFixed(6)),
          lng: Number(e.latlng.lng.toFixed(6)),
        });
      });

      leafletLayerRef.current = L.layerGroup().addTo(map);
      leafletInstanceRef.current = map;
    } else {
      leafletInstanceRef.current.setView([center.lat, center.lng]);
    }
  }, [sdkReady, center, onManualCenterChange]);

  useEffect(() => {
    return () => {
      if (leafletInstanceRef.current) {
        leafletInstanceRef.current.remove();
        leafletInstanceRef.current = null;
        leafletLayerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (sdkReady || !leafletLayerRef.current) return;
    const layer = leafletLayerRef.current;
    layer.clearLayers();

    const activeCoords = userGpsLocation || center;
    L.circleMarker([activeCoords.lat, activeCoords.lng], {
      radius: 8,
      color: "#FFFDF9",
      weight: 3,
      fillColor: "#355B46",
      fillOpacity: 1,
    }).addTo(layer);

    for (const place of places) {
      const catDef =
        MARKETPLACE_CATEGORY_MAP[place.categories[0] || "dresses_outfits"];
      const color = catDef?.markerColor || "#355B46";
      const icon = L.icon({
        iconUrl: buildMarkerSvgDataUrl(color, place.source === "farhati"),
        iconSize: [30, 38],
        iconAnchor: [15, 38],
      });
      const marker = L.marker([place.lat, place.lng], {
        icon,
        title: place.name,
      });
      marker.on("click", () => {
        onSelectPlace(place);
      });
      marker.addTo(layer);
    }
  }, [sdkReady, places, userGpsLocation, center, onSelectPlace]);

  const showConfigNotice =
    !bannerDismissed && (!backendReachable || !placesConfigured || !mapsJsKey || sdkError);

  return (
    <div className="relative w-full h-[430px] rounded-3xl overflow-hidden border border-[var(--farhati-card-border)] bg-[#FAF8F2] shadow-xs">
      {sdkReady ? (
        <div ref={googleMapRef} className="w-full h-full" />
      ) : (
        <div ref={leafletContainerRef} className="w-full h-full" />
      )}

      {/* Top Hint + Optional Configuration Pill */}
      <div className="pointer-events-none absolute top-2.5 inset-x-2.5 z-[1000] flex flex-col items-center gap-1.5">
        <span className="px-2.5 py-1 rounded-full bg-[#FFFDF9]/92 backdrop-blur-xs border border-[var(--farhati-card-border)] text-[10px] font-medium text-[var(--farhati-ink-muted)] shadow-xs">
          {copy.manualLocationHint}
        </span>

        {showConfigNotice && (
          <div className="pointer-events-auto max-w-[340px] rounded-2xl bg-[#FFFDF9]/95 backdrop-blur-xs border border-[#C6A66B]/55 px-3 py-2 shadow-sm flex items-start gap-2 text-[11px]">
            <MapPin className="w-3.5 h-3.5 text-[#C6A66B] shrink-0 mt-0.5" />
            <div className="min-w-0 flex-1">
              <p className="font-bold text-[#355B46] leading-tight">
                {!backendReachable
                  ? lang === "ar"
                    ? "الخادم الخلفي غير متصل"
                    : lang === "en"
                      ? "Backend server offline"
                      : "Serveur backend non connecté"
                  : copy.googleMissingTitle}
              </p>
              <p className="text-[10.5px] text-[var(--farhati-ink-muted)] mt-0.5 leading-snug">
                {!backendReachable
                  ? lang === "ar"
                    ? "شغّلي الخادم (npm run dev) أو حددي VITE_API_BASE_URL."
                    : lang === "en"
                      ? "Run npm run dev or set VITE_API_BASE_URL for Android."
                      : "Lancez npm run dev ou définissez VITE_API_BASE_URL."
                  : lang === "ar"
                    ? "أضيفي GOOGLE_MAPS_API_KEY في .env لتفعيل Google Places."
                    : lang === "en"
                      ? "Add GOOGLE_MAPS_API_KEY in .env to enable Google Places."
                      : "Ajoutez GOOGLE_MAPS_API_KEY dans .env pour Google Places."}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setBannerDismissed(true)}
              aria-label="Close"
              className="w-5 h-5 rounded-full flex items-center justify-center text-[var(--farhati-ink-muted)] hover:bg-[#F5EAE7] cursor-pointer shrink-0"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        )}
      </div>

      {/* Selected Business Floating Preview Card */}
      {selectedPlace && (
        <div className="absolute bottom-3 inset-x-3 z-[1000] rounded-2xl bg-[#FFFDF9]/96 backdrop-blur-md border border-[var(--farhati-card-border)] p-3 shadow-lg">
          <button
            type="button"
            onClick={() => onSelectPlace(null)}
            aria-label={copy.tabs.map}
            className="absolute top-2 right-2 w-6 h-6 rounded-full flex items-center justify-center text-[var(--farhati-ink-muted)] hover:bg-[#F5EAE7] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>

          <div className="flex items-center gap-3 pr-5">
            {selectedPlace.photos[0] ? (
              <img
                src={selectedPlace.photos[0]}
                alt={selectedPlace.name}
                className="w-16 h-16 rounded-xl object-cover shrink-0 border border-[var(--farhati-card-border)]"
              />
            ) : (
              <ProductPhoto
                category={
                  MARKETPLACE_CATEGORY_MAP[
                    selectedPlace.categories[0] || "dresses_outfits"
                  ]?.photoCategory || "decoration"
                }
                alt={selectedPlace.name}
                className="w-16 h-16 rounded-xl shrink-0"
              />
            )}

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9.5px] font-bold ${
                    selectedPlace.source === "farhati"
                      ? "bg-[#355B46] text-white"
                      : "bg-[#F5EAE7] text-[#355B46]"
                  }`}
                >
                  {selectedPlace.source === "farhati" && (
                    <CheckCircle2 className="w-2.5 h-2.5 text-[#C6A66B]" />
                  )}
                  <span>
                    {selectedPlace.source === "farhati"
                      ? copy.verifiedBadge
                      : copy.googleBadge}
                  </span>
                </span>
                {typeof selectedPlace.rating === "number" && (
                  <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-[#8D6C2C]">
                    <Star className="w-3 h-3 fill-[#C6A66B] text-[#C6A66B]" />
                    {selectedPlace.rating.toFixed(1)}
                  </span>
                )}
              </div>

              <h3 className="text-[13.5px] font-bold text-[var(--farhati-ink)] truncate mt-0.5">
                {selectedPlace.name}
              </h3>
              <p className="text-[11px] text-[var(--farhati-ink-muted)] truncate">
                {selectedPlace.address}
                {typeof selectedPlace.distanceKm === "number"
                  ? ` · ${selectedPlace.distanceKm.toFixed(1)} ${copy.kmAway}`
                  : ""}
              </p>
            </div>
          </div>

          <div className="mt-2.5 flex items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenDetails(selectedPlace)}
              className="flex-1 h-8 rounded-full bg-[#355B46] text-white text-[12px] font-semibold cursor-pointer hover:bg-[#273B28]"
            >
              {lang === "ar"
                ? "عرض التفاصيل"
                : lang === "en"
                  ? "View details"
                  : "Voir les détails"}
            </button>
            <a
              href={buildGoogleMapsDirectionsUrl({
                lat: selectedPlace.lat,
                lng: selectedPlace.lng,
              })}
              target="_blank"
              rel="noopener noreferrer"
              className="h-8 px-3 rounded-full bg-[#FAF8F2] border border-[var(--farhati-card-border)] text-[11.5px] font-semibold text-[#355B46] inline-flex items-center gap-1"
            >
              <Navigation className="w-3 h-3" />
              <span>{copy.details.directionsBtn}</span>
            </a>
            <button
              type="button"
              onClick={() => onToggleFavorite(selectedPlace)}
              aria-label={copy.details.favoriteBtn}
              className="w-8 h-8 rounded-full bg-[#FAF8F2] border border-[var(--farhati-card-border)] flex items-center justify-center cursor-pointer"
            >
              <Heart
                className={`w-4 h-4 ${
                  isFavorite(selectedPlace.id)
                    ? "fill-[#9A3434] text-[#9A3434]"
                    : "text-[var(--farhati-ink-muted)]"
                }`}
              />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
