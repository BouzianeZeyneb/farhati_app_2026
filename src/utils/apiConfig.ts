/**
 * Optional backend base URL for Capacitor Android builds (e.g. https://api.example.com).
 * Empty string on web/dev so same-origin `/api/...` requests hit server.ts directly.
 */
export function apiUrl(path: string): string {
  const base = (import.meta.env.VITE_API_BASE_URL || "").trim().replace(/\/+$/, "");
  if (!base) return path;
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}
