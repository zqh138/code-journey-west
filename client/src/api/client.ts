import axios from "axios";

function normalizeApiBaseUrl(raw: string | undefined) {
  if (!raw) return undefined;
  const trimmed = raw.trim().replace(/\/+$/, "");
  // Many callers already prefix paths with `/api/*` in this codebase.
  // If the base URL is configured as `.../api`, strip it to avoid `/api/api/...` 404s.
  return trimmed.endsWith("/api") ? trimmed.slice(0, -4) : trimmed;
}

export const api = axios.create({
  // In dev, use same-origin requests so Vite can proxy `/api/*`.
  // In prod, fall back to a direct backend URL.
  baseURL: import.meta.env.DEV
    ? ""
    : normalizeApiBaseUrl(import.meta.env.VITE_API_BASE_URL) ?? "http://localhost:4000",
  headers: { "Content-Type": "application/json" }
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("sf_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

