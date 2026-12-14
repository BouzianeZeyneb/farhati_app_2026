export interface Coordinates {
  lat: number;
  lng: number;
}

/**
 * Haversine distance in kilometers between two WGS84 coordinates.
 */
export function computeDistanceKm(a: Coordinates, b: Coordinates): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat + Math.cos(lat1) * Math.cos(lat2) * sinLng * sinLng;
  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function buildGoogleMapsDirectionsUrl(
  dest: Coordinates,
  label?: string
): string {
  const params = new URLSearchParams({
    api: "1",
    destination: `${dest.lat},${dest.lng}`,
  });
  if (label) {
    params.set("destination_place_id", "");
  }
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    `${dest.lat},${dest.lng}`
  )}`;
}

let mapsScriptPromise: Promise<boolean> | null = null;

/**
 * Dynamically loads Google Maps JavaScript API using the key fetched from server config.
 * Never embeds any API key in static frontend source code.
 */
export function loadGoogleMapsJs(apiKey: string, language = "fr"): Promise<boolean> {
  if (!apiKey) return Promise.resolve(false);
  const win = window as unknown as {
    google?: { maps?: unknown };
  };
  if (win.google?.maps) return Promise.resolve(true);
  if (mapsScriptPromise) return mapsScriptPromise;

  mapsScriptPromise = new Promise((resolve) => {
    const existing = document.getElementById("farhati-gmaps-sdk");
    if (existing) {
      existing.addEventListener("load", () => resolve(Boolean(win.google?.maps)));
      existing.addEventListener("error", () => resolve(false));
      return;
    }

    const script = document.createElement("script");
    script.id = "farhati-gmaps-sdk";
    script.async = true;
    script.defer = true;
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(
      apiKey
    )}&libraries=places&language=${encodeURIComponent(language)}&region=DZ`;
    script.onload = () => resolve(Boolean(win.google?.maps));
    script.onerror = () => {
      mapsScriptPromise = null;
      resolve(false);
    };
    document.head.appendChild(script);
  });

  return mapsScriptPromise;
}
