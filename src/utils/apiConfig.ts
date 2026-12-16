/**
 * Use the deployed FARHATI backend for production builds (including Capacitor APKs).
 * Local development keeps same-origin requests so the local Express/Vite server handles /api.
 * VITE_API_BASE_URL can override the production endpoint when deploying a separate backend.
 */
function isCapacitorNative(): boolean {
  if (typeof window === "undefined") return false;
  const win = window as Window & {
    Capacitor?: { isNativePlatform?: () => boolean };
  };
  if (win.Capacitor?.isNativePlatform?.()) return true;
  const { protocol, hostname, port } = window.location;
  if (protocol === "capacitor:" || protocol === "file:") return true;
  if (hostname === "localhost" && port === "") return true;
  return false;
}

export function apiUrl(path: string): string {
  const env =
    (
      import.meta as ImportMeta & {
        env?: Record<string, string | boolean | undefined>;
      }
    ).env ?? {};
  const configuredBase = String(env.VITE_API_BASE_URL || "").trim();
  const productionBase = isCapacitorNative()
    ? "https://farhati-app-2026.onrender.com"
    : "";
  const base = (configuredBase || productionBase).replace(/\/+$/, "");
  if (!base) return path;
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}
