import { BUSINESS_CONFIG } from "./business.js";

/**
 * Configurable site & contact settings for Manabhi Crafts.
 * WhatsApp contact pulls from the centralized src/config/business.js module.
 */
export const SITE_CONFIG = {
  brandName: BUSINESS_CONFIG.brandName,
  shortName: "MANABHI",
  tagline: "Handmade with love.",
  announcement: "Handmade with love, made to make you smile.",
  instagramUrl: BUSINESS_CONFIG.instagramUrl,
  instagramHandle: BUSINESS_CONFIG.instagramHandle,
  contact: {
    whatsappNumber: BUSINESS_CONFIG.whatsappDisplay,
    whatsappBaseUrl: BUSINESS_CONFIG.whatsappBaseUrl,
    email: "",
    location: "",
  },
};
