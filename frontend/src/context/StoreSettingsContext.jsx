import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { BUSINESS_CONFIG } from "../config/business";
import { apiRequest, isApiConfigured } from "../services/apiClient";
import { resolveMediaUrl } from "../utils/mediaUrl";

const DEFAULT_SETTINGS = {
  storeName: BUSINESS_CONFIG.brandName,
  storeDescription:
    "Handmade crafts, floral creations, accessories, and thoughtful gifts. Handmade with love.",
  whatsappNumber: BUSINESS_CONFIG.whatsappNumber,
  contactEmail: "",
  instagramUrl: BUSINESS_CONFIG.instagramUrl,
  logoUrl: "/images/logo/manabhi-logo.png",
};

function formatWhatsAppDisplay(digits) {
  const clean = String(digits || "").replace(/[^\d]/g, "");
  if (clean.length === 12 && clean.startsWith("91")) {
    return `+91 ${clean.slice(2, 7)} ${clean.slice(7)}`;
  }
  return clean ? `+${clean}` : BUSINESS_CONFIG.whatsappDisplay;
}

function sanitizeHttpUrl(url, fallback) {
  if (!url || typeof url !== "string") return fallback;
  const trimmed = url.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return fallback;
}

const StoreSettingsContext = createContext(null);

export function StoreSettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);

  const refreshStoreSettings = useCallback(async () => {
    if (!isApiConfigured()) return;
    try {
      const data = await apiRequest("/api/settings");
      if (data) {
        setSettings({
          storeName: data.store_name || DEFAULT_SETTINGS.storeName,
          storeDescription:
            data.store_description || DEFAULT_SETTINGS.storeDescription,
          whatsappNumber:
            data.whatsapp_number || DEFAULT_SETTINGS.whatsappNumber,
          contactEmail: data.contact_email || "",
          instagramUrl: sanitizeHttpUrl(
            data.instagram_url,
            DEFAULT_SETTINGS.instagramUrl
          ),
          logoUrl: resolveMediaUrl(data.logo_url) || DEFAULT_SETTINGS.logoUrl,
        });
      }
    } catch {
      // Keep default fallback settings when backend is offline
    }
  }, []);

  useEffect(() => {
    refreshStoreSettings();
  }, [refreshStoreSettings]);

  const value = useMemo(() => {
    const cleanDigits = String(settings.whatsappNumber || "").replace(/[^\d]/g, "");
    const whatsappBaseUrl = cleanDigits
      ? `https://wa.me/${cleanDigits}`
      : BUSINESS_CONFIG.whatsappBaseUrl;
    const whatsappDisplay = formatWhatsAppDisplay(cleanDigits);

    let instagramHandle = BUSINESS_CONFIG.instagramHandle;
    try {
      const parts = new URL(settings.instagramUrl).pathname
        .split("/")
        .filter(Boolean);
      if (parts[0]) instagramHandle = `@${parts[0]}`;
    } catch {
      // Keep default handle
    }

    return {
      ...settings,
      whatsappBaseUrl,
      whatsappDisplay,
      instagramHandle,
      refreshStoreSettings,
    };
  }, [settings, refreshStoreSettings]);

  return (
    <StoreSettingsContext.Provider value={value}>
      {children}
    </StoreSettingsContext.Provider>
  );
}

export function useStoreSettings() {
  const ctx = useContext(StoreSettingsContext);
  if (!ctx) {
    return {
      ...DEFAULT_SETTINGS,
      whatsappBaseUrl: BUSINESS_CONFIG.whatsappBaseUrl,
      whatsappDisplay: BUSINESS_CONFIG.whatsappDisplay,
      instagramHandle: BUSINESS_CONFIG.instagramHandle,
      refreshStoreSettings: async () => {},
    };
  }
  return ctx;
}
