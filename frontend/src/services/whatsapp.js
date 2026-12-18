import { WHATSAPP_BASE_URL } from "../config/business.js";
import { formatProductPrice } from "../data/products.js";

export const DEFAULT_WHATSAPP_GREETING =
  "Hello Manabhi Crafts! I would love to enquire about your handmade creations.";

/**
 * Builds a properly URI-encoded WhatsApp click-to-chat URL.
 * Accepts an optional baseUrl from dynamic StoreSettings, defaulting to centralized config.
 */
export function buildWhatsAppUrl(
  message = DEFAULT_WHATSAPP_GREETING,
  baseUrl = WHATSAPP_BASE_URL
) {
  const resolvedBase = (baseUrl || WHATSAPP_BASE_URL).replace(/\/+$/, "");
  const encoded = encodeURIComponent(message);
  return `${resolvedBase}?text=${encoded}`;
}

/**
 * Opens the WhatsApp click-to-chat URL in a new browser tab.
 */
export function openWhatsAppChat(
  message = DEFAULT_WHATSAPP_GREETING,
  baseUrl = WHATSAPP_BASE_URL
) {
  const url = buildWhatsAppUrl(message, baseUrl);
  window.open(url, "_blank", "noopener,noreferrer");
  return url;
}

export function formatOrderMessage({
  customerName = "",
  deliveryLocation = "",
  additionalMessage = "",
  items = [],
}) {
  const cleanName = customerName.trim();
  const cleanLocation = deliveryLocation.trim();
  const cleanNote = additionalMessage.trim();

  const allPriced =
    items.length > 0 &&
    items.every(
      (item) => typeof item.price === "number" && Number.isFinite(item.price)
    );

  const orderLines = items
    .map((item, index) => {
      const hasPrice =
        typeof item.price === "number" && Number.isFinite(item.price);
      const unitPriceText = formatProductPrice(item.price);
      const itemTotalText = hasPrice
        ? formatProductPrice(item.price * item.quantity)
        : "Price on request (confirmation required)";

      return [
        `${index + 1}. ${item.name}`,
        `   Quantity: ${item.quantity}`,
        `   Unit Price: ${unitPriceText}`,
        `   Total: ${itemTotalText}`,
      ].join("\n");
    })
    .join("\n\n");

  const numericSubtotal = items.reduce(
    (sum, item) =>
      sum +
      (typeof item.price === "number" && Number.isFinite(item.price)
        ? item.price * item.quantity
        : 0),
    0
  );

  const subtotalLine = allPriced
    ? formatProductPrice(numericSubtotal)
    : "Price confirmation required via WhatsApp";

  const sections = [
    "Hello Manabhi Crafts!",
    "",
    "I would like to place an order.",
    "",
    "CUSTOMER DETAILS",
    `Name: ${cleanName}`,
    `Delivery Location: ${cleanLocation}`,
    "",
    "ORDER DETAILS",
    "",
    orderLines,
    "",
    "ORDER SUMMARY",
    `Subtotal: ${subtotalLine}`,
  ];

  if (cleanNote) {
    sections.push("", `Additional Message: ${cleanNote}`);
  }

  sections.push("", "Please confirm my order. Thank you!");

  return sections.join("\n");
}

export function formatProductEnquiryMessage({
  productName,
  categoryLabel,
  quantity = 1,
  price = null,
}) {
  return [
    "Hello Manabhi Crafts!",
    "",
    "I would like to enquire about this handmade creation:",
    `• Product: ${productName}`,
    `• Category: ${categoryLabel}`,
    `• Quantity: ${quantity}`,
    `• Listed Price: ${formatProductPrice(price)}`,
    "",
    "Please let me know availability and pricing details. Thank you!",
  ].join("\n");
}

export function formatCustomCreationMessage({ occasion, palette, idea }) {
  return [
    "Hello Manabhi Crafts!",
    "",
    "I would like to request a custom handmade creation:",
    `• Occasion: ${occasion}`,
    `• Preferred Colours: ${palette}`,
    `• My Idea: ${idea?.trim() || "Looking for guidance on a custom bouquet or gift."}`,
    "",
    "Please let me know if we can discuss this further. Thank you!",
  ].join("\n");
}
