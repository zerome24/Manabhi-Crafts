import { CATEGORIES, PRODUCTS } from "../data/products";
import { apiRequest, isApiConfigured } from "./apiClient";
import { resolveMediaUrl } from "../utils/mediaUrl";

const SORT_MAP = {
  featured: "featured",
  "alpha-asc": "alpha_asc",
  "alpha-desc": "alpha_desc",
  "price-asc": "price_asc",
  "price-desc": "price_desc",
};

function normalizeApiProduct(raw) {
  const numericPrice =
    raw.price !== null && raw.price !== undefined && raw.price !== ""
      ? Number(raw.price)
      : null;

  const primaryUrl = resolveMediaUrl(raw.image_url);
  const secondaryUrl = raw.secondary_image_url
    ? resolveMediaUrl(raw.secondary_image_url)
    : null;

  const gallery = [{ src: primaryUrl, caption: raw.name }];
  if (secondaryUrl) {
    gallery.push({
      src: secondaryUrl,
      caption: `${raw.name} — alternate view`,
    });
  }

  return {
    id: raw.slug || String(raw.id),
    dbId: raw.id,
    slug: raw.slug,
    name: raw.name,
    category: raw.category?.slug || "",
    categoryLabel: raw.category?.name || "",
    image: primaryUrl,
    secondaryImage: secondaryUrl,
    gallery,
    price: Number.isFinite(numericPrice) ? numericPrice : null,
    featured: Boolean(raw.is_featured),
    badge: raw.badge || null,
    dimensions: raw.dimensions || "",
    craftNote: raw.craft_note || "",
    description: raw.description || "",
  };
}

export async function fetchProducts({
  search = "",
  category = "all",
  sort = "featured",
} = {}) {
  if (isApiConfigured()) {
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (category && category !== "all") params.set("category", category);
      params.set("sort", SORT_MAP[sort] || "featured");
      params.set("page_size", "50");

      const data = await apiRequest(`/api/products?${params.toString()}`);
      if (Array.isArray(data?.items)) {
        return {
          items: data.items.map(normalizeApiProduct),
          source: "api",
        };
      }
    } catch (err) {
      if (!err.isNetworkError) throw err;
    }
  }

  // Fallback to local static catalogue when backend is offline
  const q = search.trim().toLowerCase();
  const filtered = PRODUCTS.filter((product) => {
    const matchesCategory = category === "all" || product.category === category;
    const matchesSearch =
      !q ||
      product.name.toLowerCase().includes(q) ||
      product.categoryLabel.toLowerCase().includes(q) ||
      product.craftNote.toLowerCase().includes(q) ||
      product.description.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  const sorted = [...filtered];
  if (sort === "featured") {
    sorted.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  } else if (sort === "alpha-asc") {
    sorted.sort((a, b) => a.name.localeCompare(b.name));
  } else if (sort === "alpha-desc") {
    sorted.sort((a, b) => b.name.localeCompare(a.name));
  } else if (sort === "price-asc") {
    sorted.sort((a, b) => {
      const aOk = typeof a.price === "number" && Number.isFinite(a.price);
      const bOk = typeof b.price === "number" && Number.isFinite(b.price);
      if (aOk && bOk) return a.price - b.price;
      if (aOk) return -1;
      if (bOk) return 1;
      return 0;
    });
  } else if (sort === "price-desc") {
    sorted.sort((a, b) => {
      const aOk = typeof a.price === "number" && Number.isFinite(a.price);
      const bOk = typeof b.price === "number" && Number.isFinite(b.price);
      if (aOk && bOk) return b.price - a.price;
      if (aOk) return -1;
      if (bOk) return 1;
      return 0;
    });
  }

  return { items: sorted, source: "static" };
}

export async function fetchFeaturedProducts() {
  if (isApiConfigured()) {
    try {
      const data = await apiRequest("/api/products/featured");
      if (Array.isArray(data)) {
        return data.map(normalizeApiProduct);
      }
    } catch (err) {
      if (!err.isNetworkError) throw err;
    }
  }
  return PRODUCTS.filter((p) => p.featured).slice(0, 4);
}

export async function fetchProductBySlug(slug) {
  if (isApiConfigured()) {
    try {
      const data = await apiRequest(`/api/products/${encodeURIComponent(slug)}`);
      return normalizeApiProduct(data);
    } catch (err) {
      if (err.status === 404) return null;
      if (!err.isNetworkError) throw err;
    }
  }
  return PRODUCTS.find((p) => p.slug === slug || p.id === slug) || null;
}

export async function fetchCategories() {
  if (isApiConfigured()) {
    try {
      const data = await apiRequest("/api/categories");
      if (Array.isArray(data) && data.length > 0) {
        return [
          CATEGORIES[0],
          ...data.map((cat) => {
            const localMatch = CATEGORIES.find((c) => c.slug === cat.slug);
            return {
              id: cat.slug,
              dbId: cat.id,
              name: cat.name,
              slug: cat.slug,
              description: cat.description || localMatch?.description || "",
              tagline: localMatch?.tagline || "",
              image: localMatch?.image || "",
            };
          }),
        ];
      }
    } catch (err) {
      if (!err.isNetworkError) throw err;
    }
  }
  return CATEGORIES;
}
