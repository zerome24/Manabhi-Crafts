import { ApiError, getApiBaseUrl } from "./apiClient";

const ADMIN_TOKEN_KEY = "manabhi_crafts_admin_token_v1";

export function getAdminToken() {
  try {
    return (
      window.localStorage.getItem(ADMIN_TOKEN_KEY) ||
      window.sessionStorage.getItem(ADMIN_TOKEN_KEY) ||
      ""
    );
  } catch {
    return "";
  }
}

export function setAdminToken(token, rememberMe = true) {
  try {
    window.localStorage.removeItem(ADMIN_TOKEN_KEY);
    window.sessionStorage.removeItem(ADMIN_TOKEN_KEY);
    if (!token) return;
    if (rememberMe) {
      window.localStorage.setItem(ADMIN_TOKEN_KEY, token);
    } else {
      window.sessionStorage.setItem(ADMIN_TOKEN_KEY, token);
    }
  } catch {
    // Ignore storage errors
  }
}

export function clearAdminToken() {
  setAdminToken("");
}

async function adminRequest(path, options = {}) {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) {
    throw new ApiError(
      "VITE_API_URL is not configured. Connect the FastAPI backend to use the Admin Dashboard.",
      0,
      true
    );
  }

  const token = getAdminToken();
  const isFormData = options.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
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
      err?.message || "Unable to connect to the backend API.",
      0,
      true
    );
  }

  if (response.status === 204) return null;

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

export const adminApi = {
  // Auth
  async login({ email, password, rememberMe = true }) {
    const data = await adminRequest("/api/admin/auth/login", {
      method: "POST",
      body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
    });
    setAdminToken(data.access_token, rememberMe);
    return adminRequest("/api/admin/auth/me");
  },

  fetchMe() {
    return adminRequest("/api/admin/auth/me");
  },

  logout() {
    clearAdminToken();
  },

  // Dashboard
  fetchDashboard() {
    return adminRequest("/api/admin/dashboard");
  },

  // Products
  fetchProducts({
    search = "",
    category = "all",
    statusFilter = "all",
    sort = "newest",
    page = 1,
    pageSize = 15,
  } = {}) {
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (category && category !== "all") params.set("category", category);
    params.set("status_filter", statusFilter);
    params.set("sort", sort);
    params.set("page", String(page));
    params.set("page_size", String(pageSize));
    return adminRequest(`/api/admin/products?${params.toString()}`);
  },

  fetchProduct(productId) {
    return adminRequest(`/api/admin/products/${productId}`);
  },

  createProduct(data) {
    return adminRequest("/api/admin/products", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  updateProduct(productId, data) {
    return adminRequest(`/api/admin/products/${productId}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  toggleProductActive(productId) {
    return adminRequest(`/api/admin/products/${productId}/toggle-active`, {
      method: "PATCH",
    });
  },

  deleteProduct(productId) {
    return adminRequest(`/api/admin/products/${productId}`, {
      method: "DELETE",
    });
  },

  uploadProductImage(file) {
    const formData = new FormData();
    formData.append("file", file);
    return adminRequest("/api/admin/uploads/product-image", {
      method: "POST",
      body: formData,
    });
  },

  // Categories
  fetchCategories() {
    return adminRequest("/api/admin/categories");
  },

  fetchCategoryProducts(categoryId) {
    return adminRequest(`/api/admin/categories/${categoryId}/products`);
  },

  createCategory(data) {
    return adminRequest("/api/admin/categories", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  updateCategory(categoryId, data) {
    return adminRequest(`/api/admin/categories/${categoryId}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  deleteCategory(categoryId, reassignToCategoryId = null) {
    const query = reassignToCategoryId
      ? `?reassign_to_category_id=${reassignToCategoryId}`
      : "";
    return adminRequest(`/api/admin/categories/${categoryId}${query}`, {
      method: "DELETE",
    });
  },

  // Orders
  fetchOrders({
    search = "",
    statusFilter = "all",
    dateFrom = "",
    dateTo = "",
    page = 1,
    pageSize = 15,
  } = {}) {
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    params.set("status_filter", statusFilter);
    if (dateFrom) params.set("date_from", dateFrom);
    if (dateTo) params.set("date_to", dateTo);
    params.set("page", String(page));
    params.set("page_size", String(pageSize));
    return adminRequest(`/api/admin/orders?${params.toString()}`);
  },

  fetchOrder(orderId) {
    return adminRequest(`/api/admin/orders/${orderId}`);
  },

  updateOrderStatus(orderId, { status, note = null }) {
    return adminRequest(`/api/admin/orders/${orderId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status, note }),
    });
  },

  updateOrderPayment(orderId, { is_paid, paid_amount = null, note = null }) {
    return adminRequest(`/api/admin/orders/${orderId}/payment`, {
      method: "PATCH",
      body: JSON.stringify({ is_paid, paid_amount, note }),
    });
  },

  // Customers
  fetchCustomers({ search = "", page = 1, pageSize = 15 } = {}) {
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    params.set("page", String(page));
    params.set("page_size", String(pageSize));
    return adminRequest(`/api/admin/customers?${params.toString()}`);
  },

  fetchCustomer(customerId) {
    return adminRequest(`/api/admin/customers/${customerId}`);
  },

  // Store Settings
  fetchSettings() {
    return adminRequest("/api/admin/settings");
  },

  updateSettings(data) {
    return adminRequest("/api/admin/settings", {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },
};
