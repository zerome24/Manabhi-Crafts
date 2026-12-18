import { getApiBaseUrl } from "../services/apiClient";

export function resolveMediaUrl(url) {
  if (!url || typeof url !== "string") return "";
  if (url.startsWith("/uploads/")) {
    const base = getApiBaseUrl();
    return base ? `${base}${url}` : url;
  }
  return url;
}
