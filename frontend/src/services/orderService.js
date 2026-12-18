import { apiRequest, getStoredAccessToken, isApiConfigured } from "./apiClient";

/**
 * Persists an order / WhatsApp enquiry to the FastAPI backend when available.
 * Never claims an order is confirmed automatically.
 */
export async function submitOrderEnquiry({
  customerName,
  customerPhone = null,
  deliveryAddress,
  additionalMessage = null,
  items = [],
}) {
  if (!isApiConfigured() || items.length === 0) {
    return null;
  }

  const payload = {
    customer_name: customerName.trim(),
    customer_phone: customerPhone ? customerPhone.trim() : null,
    delivery_address: deliveryAddress.trim(),
    additional_message: additionalMessage ? additionalMessage.trim() : null,
    order_source: "whatsapp_enquiry",
    items: items.map((item) => ({
      product_slug: item.slug || item.id,
      quantity: item.quantity,
    })),
  };

  return apiRequest("/api/orders", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function fetchMyOrders() {
  if (!isApiConfigured() || !getStoredAccessToken()) {
    return [];
  }
  return apiRequest("/api/orders");
}
