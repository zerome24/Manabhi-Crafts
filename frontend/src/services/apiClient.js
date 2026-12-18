const TOKEN_STORAGE_KEY = "manabhi_crafts_access_token_v1";

export function getApiBaseUrl() {
  const raw = import.meta.env.VITE_API_URL;
  if (!raw || typeof raw !== "string") return "";
  return raw.trim().replace(/\/+$/, "");
}

export function isApiConfigured() {
  return Boolean(getApiBaseUrl());
}

export function getStoredAccessToken() {
  try {
    return (
      window.localStorage.getItem(TOKEN_STORAGE_KEY) ||
      window.sessionStorage.getItem(TOKEN_STORAGE_KEY) ||
      ""
    );
  } catch {
    return "";
  }
}

export function setStoredAccessToken(token, rememberMe = true) {
  try {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    window.sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    if (!token) return;
    if (rememberMe) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      window.sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
    }
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

export function clearStoredAccessToken() {
  setStoredAccessToken("");
}

export class ApiError extends Error {
  constructor(message, status = 500, isNetworkError = false) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.isNetworkError = isNetworkError;
  }
}

export async function apiRequest(path, options = {}) {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) {
    throw new ApiError("VITE_API_URL is not configured.", 0, true);
  }

  const token = getStoredAccessToken();
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (token && !headers.Authorization) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      ...options,
      headers,
    });
  } catch (err) {
    throw new ApiError(
      err?.message || "Unable to reach backend API.",
      0,
      true
    );
  }

  if (response.status === 204) {
    return null;
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const detail =
      typeof payload?.detail === "string"
        ? payload.detail
        : Array.isArray(payload?.detail)
          ? payload.detail.map((d) => d.msg).join(" ")
          : `Request failed with status ${response.status}`;
    throw new ApiError(detail, response.status, false);
  }

  return payload;
}
