/**
 * Use the deployed FARHATI backend for production builds (including Capacitor APKs).
 * Local development keeps same-origin requests so the local Express/Vite server handles /api.
 * VITE_API_BASE_URL can override the production endpoint when deploying a separate backend.
 */
export function apiUrl(path: string): string {
  const configuredBase = (import.meta.env.VITE_API_BASE_URL || "").trim();
  const productionBase = import.meta.env.PROD
    ? "https://farhati-app-2026.onrender.com"
    : "";
  const base = (configuredBase || productionBase).replace(/\/+$/, "");
  if (!base) return path;
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}
