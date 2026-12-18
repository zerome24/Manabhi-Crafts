import { useState } from "react";
import { AlertCircle } from "lucide-react";

function toSlug(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function CategoryForm({
  initialData = null,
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
  const [errors, setErrors] = useState({});

  const handleNameChange = (val) => {
    setName(val);
    if (!slugTouched && !isEdit) {
      setSlug(toSlug(val));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = {};
    if (!name.trim()) next.name = "Category name is required.";
    if (!slug.trim()) next.slug = "Category slug is required.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    onSubmit({
      name: name.trim(),
      slug: toSlug(slug),
      description: description.trim() || null,
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-4 border border-[#4A3028]/14 bg-white p-6"
    >
      <h2 className="font-editorial text-2xl text-[#4A3028]">
        {isEdit ? `Edit Category: ${initialData.name}` : "Add New Category"}
      </h2>

      {submitError && (
        <div
          role="alert"
          className="flex items-start gap-2 border border-red-700/40 bg-red-50/70 p-3 text-xs text-red-900"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{submitError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="cat-name"
            className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#4A3028]"
          >
            Category Name *
          </label>
          <input
            id="cat-name"
            type="text"
            value={name}
            onChange={(e) => handleNameChange(e.target.value)}
            placeholder="e.g. Floral Creations"
            className="mt-1.5 w-full border border-[#4A3028]/20 bg-[#F7F1E9]/45 px-3 py-2 text-sm text-[#4A3028] focus:border-[#4A3028] focus:bg-white focus:outline-none"
          />
          {errors.name && (
            <p className="mt-1 text-xs text-red-800">{errors.name}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="cat-slug"
            className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#4A3028]"
          >
            Slug *
          </label>
          <input
            id="cat-slug"
            type="text"
            value={slug}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(e.target.value);
            }}
            placeholder="floral-creations"
            className="mt-1.5 w-full border border-[#4A3028]/20 bg-[#F7F1E9]/45 px-3 py-2 text-sm text-[#4A3028] focus:border-[#4A3028] focus:bg-white focus:outline-none"
          />
          {errors.slug && (
            <p className="mt-1 text-xs text-red-800">{errors.slug}</p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="cat-description"
          className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#4A3028]"
        >
          Description
        </label>
        <textarea
          id="cat-description"
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Short description shown on the storefront filter..."
          className="mt-1.5 w-full border border-[#4A3028]/20 bg-[#F7F1E9]/45 px-3 py-2 text-sm text-[#4A3028] focus:border-[#4A3028] focus:bg-white focus:outline-none"
        />
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={isSaving}
          className="bg-[#4A3028] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#F7F1E9] hover:bg-[#331F19] disabled:opacity-60"
        >
          {isSaving ? "Saving..." : isEdit ? "Update Category" : "Create Category"}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="border border-[#4A3028]/25 bg-white px-5 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-[#4A3028] hover:border-[#4A3028]"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
