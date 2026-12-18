import { useCallback, useEffect, useState } from "react";
import { Edit2, Eye, Plus, Trash2 } from "lucide-react";
import { AdminLayout } from "../../components/admin/AdminLayout";
import { CategoryForm } from "../../components/admin/CategoryForm";
import { ConfirmDialog } from "../../components/admin/ConfirmDialog";
import { StatusBadge } from "../../components/admin/StatusBadge";
import { adminApi } from "../../services/adminApi";
import { formatProductPrice } from "../../data/products";

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingCat, setEditingCat] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const [inspectCat, setInspectCat] = useState(null);
  const [inspectProducts, setInspectProducts] = useState([]);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [reassignId, setReassignId] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await adminApi.fetchCategories();
      setCategories(data || []);
    } catch (err) {
      setError(err.message || "Failed to load categories.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const handleSaveCategory = async (payload) => {
    setIsSaving(true);
    setFormError("");
    setFeedback("");
    try {
      if (editingCat) {
        await adminApi.updateCategory(editingCat.id, payload);
        setFeedback(`Updated category "${payload.name}".`);
      } else {
        await adminApi.createCategory(payload);
        setFeedback(`Created category "${payload.name}".`);
      }
      setShowForm(false);
      setEditingCat(null);
      loadCategories();
    } catch (err) {
      setFormError(err.message || "Failed to save category.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleInspectCategory = async (cat) => {
    setInspectCat(cat);
    try {
      const prods = await adminApi.fetchCategoryProducts(cat.id);
      setInspectProducts(prods || []);
    } catch {
      setInspectProducts([]);
    }
  };

  const openDeleteDialog = (cat) => {
    setDeleteTarget(cat);
    const other = categories.find((c) => c.id !== cat.id);
    setReassignId(other ? String(other.id) : "");
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    setError("");
    setFeedback("");
    try {
      const reassignTarget =
        deleteTarget.product_count > 0 && reassignId
          ? Number(reassignId)
          : null;
      await adminApi.deleteCategory(deleteTarget.id, reassignTarget);
      setFeedback(`Deleted category "${deleteTarget.name}".`);
      setDeleteTarget(null);
      if (inspectCat?.id === deleteTarget.id) setInspectCat(null);
      loadCategories();
    } catch (err) {
      setError(err.message || "Unable to delete category.");
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <AdminLayout
      title="Categories"
      subtitle="Organize collections and safely manage category-product assignments."
      actions={
        <button
          type="button"
          onClick={() => {
            setEditingCat(null);
            setFormError("");
            setShowForm(true);
          }}
          className="inline-flex items-center gap-2 bg-[#4A3028] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#F7F1E9] hover:bg-[#331F19]"
        >
          <Plus className="h-4 w-4" />
          <span>Add Category</span>
        </button>
      }
    >
      <div className="space-y-6">
        {feedback && (
          <div className="border border-[#B99A62]/45 bg-white px-4 py-3 text-xs text-[#4A3028]">
            {feedback}
          </div>
        )}
        {error && (
          <div className="border border-red-700/40 bg-red-50/70 px-4 py-3 text-xs text-red-900">
            {error}
          </div>
        )}

        {showForm && (
          <CategoryForm
            initialData={editingCat}
            onSubmit={handleSaveCategory}
            onCancel={() => {
              setShowForm(false);
              setEditingCat(null);
            }}
            isSaving={isSaving}
            submitError={formError}
          />
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            {loading ? (
              <div className="border border-[#4A3028]/14 bg-white p-10 text-center text-xs uppercase tracking-[0.2em] text-[#81766F]">
                Loading categories...
              </div>
            ) : (
              categories.map((cat) => (
                <div
                  key={cat.id}
                  className="flex flex-wrap items-start justify-between gap-4 border border-[#4A3028]/14 bg-white p-5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="font-editorial text-2xl text-[#4A3028]">
                        {cat.name}
                      </h2>
                      <span className="border border-[#B99A62]/40 bg-[#F7F1E9] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#4A3028]">
                        {cat.product_count} product
                        {cat.product_count === 1 ? "" : "s"}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-[#B99A62]">
                      /{cat.slug}
                    </p>
                    {cat.description && (
                      <p className="mt-2 text-xs leading-relaxed text-[#81766F]">
                        {cat.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleInspectCategory(cat)}
                      title="View products in category"
                      aria-label={`View products in ${cat.name}`}
                      className="border border-[#4A3028]/20 p-2 text-[#4A3028] hover:border-[#4A3028]"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCat(cat);
                        setFormError("");
                        setShowForm(true);
                      }}
                      title="Edit category"
                      aria-label={`Edit ${cat.name}`}
                      className="border border-[#4A3028]/20 p-2 text-[#4A3028] hover:border-[#4A3028]"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openDeleteDialog(cat)}
                      title="Delete category"
                      aria-label={`Delete ${cat.name}`}
                      className="border border-red-800/25 p-2 text-red-800 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Category Products Drawer */}
          <div className="lg:col-span-5">
            <div className="border border-[#4A3028]/14 bg-white p-6">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#B99A62]">
                Category Inspector
              </p>
              <h3 className="mt-1 font-editorial text-2xl text-[#4A3028]">
                {inspectCat
                  ? `${inspectCat.name} Products`
                  : "Select a Category"}
              </h3>

              {!inspectCat ? (
                <p className="mt-3 text-xs text-[#81766F]">
                  Click the eye icon on any category to inspect all products
                  assigned to it.
                </p>
              ) : inspectProducts.length === 0 ? (
                <p className="mt-3 text-xs text-[#81766F]">
                  No products are currently assigned to this category.
                </p>
              ) : (
                <ul className="mt-4 divide-y divide-[#4A3028]/10 text-xs">
                  {inspectProducts.map((prod) => (
                    <li
                      key={prod.id}
                      className="flex items-center justify-between gap-3 py-2.5"
                    >
                      <div>
                        <p className="font-medium text-[#4A3028]">
                          {prod.name}
                        </p>
                        <p className="text-[#81766F]">
                          {prod.price !== null
                            ? formatProductPrice(Number(prod.price))
                            : "Price on request"}
                        </p>
                      </div>
                      <StatusBadge
                        status={prod.is_active ? "active" : "inactive"}
                      />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Category"
        message={
          deleteTarget?.product_count > 0
            ? `"${deleteTarget.name}" still contains ${deleteTarget.product_count} product(s). Select another category to safely reassign them before deleting.`
            : `Are you sure you want to delete "${deleteTarget?.name}"?`
        }
        confirmLabel="Delete Category"
        isBusy={isDeleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      >
        {deleteTarget?.product_count > 0 && (
          <div>
            <label
              htmlFor="reassign-category"
              className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[#4A3028]"
            >
              Reassign Products To
            </label>
            <select
              id="reassign-category"
              value={reassignId}
              onChange={(e) => setReassignId(e.target.value)}
              className="mt-1.5 w-full border border-[#4A3028]/25 bg-white px-3 py-2 text-sm text-[#4A3028]"
            >
              {categories
                .filter((c) => c.id !== deleteTarget.id)
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
            </select>
          </div>
        )}
      </ConfirmDialog>
    </AdminLayout>
  );
}
