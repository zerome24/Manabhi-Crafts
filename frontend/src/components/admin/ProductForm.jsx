import { useEffect, useState } from "react";
import { AlertCircle } from "lucide-react";
import { ImageUploader } from "./ImageUploader";
import { StatusBadge } from "./StatusBadge";
import { formatProductPrice } from "../../data/products";
import { resolveMediaUrl } from "../../utils/mediaUrl";

function toSlug(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function ProductForm({
  initialData = null,
  categories = [],
  onSubmit,
  onCancel,
  isSaving = false,
  submitError = "",
}) {
  const isEdit = Boolean(initialData?.id);

  const [name, setName] = useState(initialData?.name || "");
  const [slug, setSlug] = useState(initialData?.slug || "");
  const [slugTouched, setSlugTouched] = useState(Boolean(initialData?.slug));
  const [description, setDescription] = useState(initialData?.description || "");
  const [categoryId, setCategoryId] = useState(
    initialData?.category_id ? String(initialData.category_id) : ""
  );
  const [price, setPrice] = useState(
    initialData?.price !== null && initialData?.price !== undefined
      ? String(initialData.price)
      : ""
  );
  const [imageUrl, setImageUrl] = useState(initialData?.image_url || "");
  const [secondaryImageUrl, setSecondaryImageUrl] = useState(
    initialData?.secondary_image_url || ""
  );
  const [badge, setBadge] = useState(initialData?.badge || "");
  const [dimensions, setDimensions] = useState(initialData?.dimensions || "");
  const [craftNote, setCraftNote] = useState(initialData?.craft_note || "");
  const [isFeatured, setIsFeatured] = useState(Boolean(initialData?.is_featured));
  const [isActive, setIsActive] = useState(
    initialData?.is_active !== undefined ? Boolean(initialData.is_active) : true
  );
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!categoryId && categories.length > 0) {
      setCategoryId(String(categories[0].id));
    }
  }, [categories, categoryId]);

  const handleNameChange = (value) => {
    setName(value);
    if (!slugTouched && !isEdit) {
      setSlug(toSlug(value));
    }
  };

  const validate = () => {
    const next = {};
    if (!name.trim()) next.name = "Product name is required.";
    if (!slug.trim()) next.slug = "Slug is required.";
    if (!categoryId) next.categoryId = "Category is required.";
    if (!imageUrl.trim()) next.imageUrl = "Product image is required.";
    if (price.trim() !== "") {
      const num = Number(price);
      if (!Number.isFinite(num) || num < 0) {
        next.price = "Enter a valid non-negative price, or leave blank.";
      }
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    onSubmit({
      name: name.trim(),
      slug: toSlug(slug),
      description: description.trim() || null,
      category_id: Number(categoryId),
      price: price.trim() === "" ? null : Number(price).toFixed(2),
      image_url: imageUrl.trim(),
      secondary_image_url: secondaryImageUrl.trim() || null,
      badge: badge.trim() || null,
      dimensions: dimensions.trim() || null,
      craft_note: craftNote.trim() || null,
      is_featured: isFeatured,
      is_active: isActive,
    });
  };

  const selectedCategory = categories.find(
    (c) => String(c.id) === String(categoryId)
  );
  const previewPrice =
    price.trim() !== "" && Number.isFinite(Number(price))
      ? formatProductPrice(Number(price))
      : "Price on request";

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* Main Form */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-5 border border-[#4A3028]/14 bg-white p-6 sm:p-8 lg:col-span-8"
      >
        {submitError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 border border-red-700/40 bg-red-50/70 p-3.5 text-xs text-red-900"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="prod-name"
              className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#4A3028]"
            >
              Product Name *
            </label>
            <input
              id="prod-name"
              type="text"
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="e.g. Sky Blue Daisy Flower Pot"
              className="mt-1.5 w-full border border-[#4A3028]/20 bg-[#F7F1E9]/45 px-3.5 py-2.5 text-sm text-[#4A3028] focus:border-[#4A3028] focus:bg-white focus:outline-none"
            />
            {errors.name && (
              <p className="mt-1 text-xs text-red-800">{errors.name}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="prod-slug"
              className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#4A3028]"
            >
              URL Slug *
            </label>
            <input
              id="prod-slug"
              type="text"
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(e.target.value);
              }}
              placeholder="sky-blue-daisy-pot"
              className="mt-1.5 w-full border border-[#4A3028]/20 bg-[#F7F1E9]/45 px-3.5 py-2.5 text-sm text-[#4A3028] focus:border-[#4A3028] focus:bg-white focus:outline-none"
            />
            {errors.slug && (
              <p className="mt-1 text-xs text-red-800">{errors.slug}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="prod-category"
              className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#4A3028]"
            >
              Category *
            </label>
            <select
              id="prod-category"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="mt-1.5 w-full border border-[#4A3028]/20 bg-[#F7F1E9]/45 px-3.5 py-2.5 text-sm text-[#4A3028] focus:border-[#4A3028] focus:bg-white focus:outline-none"
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            {errors.categoryId && (
              <p className="mt-1 text-xs text-red-800">{errors.categoryId}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="prod-price"
              className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#4A3028]"
            >
              Price (INR) — Leave blank for Price on request
            </label>
            <input
              id="prod-price"
              type="number"
              step="0.01"
              min="0"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="Unconfirmed (leave blank)"
              className="mt-1.5 w-full border border-[#4A3028]/20 bg-[#F7F1E9]/45 px-3.5 py-2.5 text-sm text-[#4A3028] focus:border-[#4A3028] focus:bg-white focus:outline-none"
            />
            {errors.price && (
              <p className="mt-1 text-xs text-red-800">{errors.price}</p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="prod-description"
            className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#4A3028]"
          >
            Description
          </label>
          <textarea
            id="prod-description"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the materials, colours, and craftsmanship..."
            className="mt-1.5 w-full border border-[#4A3028]/20 bg-[#F7F1E9]/45 px-3.5 py-2.5 text-sm text-[#4A3028] focus:border-[#4A3028] focus:bg-white focus:outline-none"
          />
        </div>

        <ImageUploader
          label="Primary Product Photograph *"
          value={imageUrl}
          onChange={setImageUrl}
        />
        {errors.imageUrl && (
          <p className="text-xs text-red-800">{errors.imageUrl}</p>
        )}

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div>
            <label
              htmlFor="prod-badge"
              className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#4A3028]"
            >
              Tag / Badge
            </label>
            <input
              id="prod-badge"
              type="text"
              value={badge}
              onChange={(e) => setBadge(e.target.value)}
              placeholder="e.g. Floral Pot"
              className="mt-1.5 w-full border border-[#4A3028]/20 bg-[#F7F1E9]/45 px-3 py-2 text-sm text-[#4A3028] focus:border-[#4A3028] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="prod-dimensions"
              className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#4A3028]"
            >
              Format / Size
            </label>
            <input
              id="prod-dimensions"
              type="text"
              value={dimensions}
              onChange={(e) => setDimensions(e.target.value)}
              placeholder="e.g. Tabletop decorative size"
              className="mt-1.5 w-full border border-[#4A3028]/20 bg-[#F7F1E9]/45 px-3 py-2 text-sm text-[#4A3028] focus:border-[#4A3028] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="prod-secondary-img"
              className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#4A3028]"
            >
              Secondary Image URL
            </label>
            <input
              id="prod-secondary-img"
              type="text"
              value={secondaryImageUrl}
              onChange={(e) => setSecondaryImageUrl(e.target.value)}
              placeholder="Optional alternate view"
              className="mt-1.5 w-full border border-[#4A3028]/20 bg-[#F7F1E9]/45 px-3 py-2 text-sm text-[#4A3028] focus:border-[#4A3028] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="prod-craft-note"
            className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#4A3028]"
          >
            Craft Note
          </label>
          <input
            id="prod-craft-note"
            type="text"
            value={craftNote}
            onChange={(e) => setCraftNote(e.target.value)}
            placeholder="Short craftsmanship highlight"
            className="mt-1.5 w-full border border-[#4A3028]/20 bg-[#F7F1E9]/45 px-3.5 py-2 text-sm text-[#4A3028] focus:border-[#4A3028] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-6 border-t border-[#4A3028]/12 pt-5">
          <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-[#4A3028]">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4 accent-[#4A3028]"
            />
            <span>Active (visible on storefront)</span>
          </label>

          <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-[#4A3028]">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="h-4 w-4 accent-[#4A3028]"
            />
            <span>Featured on Homepage</span>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3 border-t border-[#4A3028]/12 pt-5">
          <button
            type="submit"
            disabled={isSaving}
            className="bg-[#4A3028] px-7 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#F7F1E9] transition-colors hover:bg-[#331F19] disabled:opacity-60"
          >
            {isSaving
              ? "Saving..."
              : isEdit
                ? "Save Product Changes"
                : "Create Product"}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="border border-[#4A3028]/25 bg-white px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#4A3028] hover:border-[#4A3028]"
          >
            Cancel
          </button>
        </div>
      </form>

      {/* Live Storefront Card Preview */}
      <aside className="lg:col-span-4">
        <div className="sticky top-6 border border-[#4A3028]/14 bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#B99A62]">
              Storefront Preview
            </p>
            <StatusBadge status={isActive ? "active" : "inactive"} />
          </div>

          <div className="aspect-[3/4] w-full overflow-hidden border border-[#4A3028]/10 bg-[#EFE5D8]">
            {imageUrl ? (
              <img
                src={resolveMediaUrl(imageUrl)}
                alt={name || "Preview"}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-xs uppercase tracking-[0.2em] text-[#81766F]">
                Upload image to preview
              </div>
            )}
          </div>

          <div className="mt-4">
            <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#B99A62]">
              {selectedCategory?.name || "Category"}
            </p>
            <h3 className="mt-1 font-editorial text-2xl text-[#4A3028]">
              {name || "Product Name"}
            </h3>
            <p className="mt-1 text-xs font-medium text-[#4A3028]/80">
              {previewPrice}
            </p>
            {description && (
              <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-[#81766F]">
                {description}
              </p>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
