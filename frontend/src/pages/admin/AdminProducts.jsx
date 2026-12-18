import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Edit2, Plus, Power, Trash2 } from "lucide-react";
import { AdminLayout } from "../../components/admin/AdminLayout";
import { DataTable } from "../../components/admin/DataTable";
import { SearchBar } from "../../components/admin/SearchBar";
import { StatusBadge } from "../../components/admin/StatusBadge";
import { ConfirmDialog } from "../../components/admin/ConfirmDialog";
import { adminApi } from "../../services/adminApi";
import { formatProductPrice } from "../../data/products";
import { resolveMediaUrl } from "../../utils/mediaUrl";

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await adminApi.fetchProducts({
        search,
        category,
        statusFilter,
        sort,
        page,
        pageSize: 12,
      });
      setProducts(data.items || []);
      setTotal(data.total || 0);
    } catch (err) {
      setError(err.message || "Failed to load products.");
    } finally {
      setLoading(false);
    }
  }, [search, category, statusFilter, sort, page]);

  useEffect(() => {
    adminApi
      .fetchCategories()
      .then((cats) => setCategories(cats || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const handleToggleActive = async (prod) => {
    setError("");
    setFeedback("");
    try {
      const updated = await adminApi.toggleProductActive(prod.id);
      setFeedback(
        `${updated.name} is now ${updated.is_active ? "active" : "inactive"}.`
      );
      loadProducts();
    } catch (err) {
      setError(err.message || "Failed to toggle product status.");
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    setError("");
    setFeedback("");
    try {
      await adminApi.deleteProduct(deleteTarget.id);
      setFeedback(`Deleted "${deleteTarget.name}".`);
      setDeleteTarget(null);
      loadProducts();
    } catch (err) {
      setError(err.message || "Unable to delete product.");
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const columns = [
    {
      key: "name",
      label: "Product",
      render: (row) => (
        <div className="flex items-center gap-3">
          <img
            src={resolveMediaUrl(row.image_url)}
            alt={row.name}
            className="h-12 w-10 shrink-0 border border-[#4A3028]/10 bg-[#EFE5D8] object-cover"
          />
          <div>
            <p className="font-medium text-[#4A3028]">{row.name}</p>
            <p className="text-[11px] text-[#81766F]">{row.slug}</p>
          </div>
        </div>
      ),
    },
    {
      key: "category",
      label: "Category",
      render: (row) => (
        <span className="text-xs text-[#4A3028]">
          {row.category?.name || "—"}
        </span>
      ),
    },
    {
      key: "price",
      label: "Price",
      render: (row) => (
        <span className="text-xs font-medium text-[#4A3028]">
          {row.price !== null
            ? formatProductPrice(Number(row.price))
            : "Price on request"}
        </span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (row) => (
        <div className="flex flex-wrap gap-1.5">
          <StatusBadge status={row.is_active ? "active" : "inactive"} />
          {row.is_featured && (
            <StatusBadge status="pending" label="Featured" />
          )}
        </div>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      className: "text-right",
      cellClassName: "text-right",
      render: (row) => (
        <div className="inline-flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => handleToggleActive(row)}
            title={row.is_active ? "Deactivate" : "Activate"}
            aria-label={row.is_active ? "Deactivate product" : "Activate product"}
            className="border border-[#4A3028]/20 p-1.5 text-[#4A3028] hover:border-[#4A3028]"
          >
            <Power className="h-3.5 w-3.5" />
          </button>
          <Link
            to={`/admin/products/edit/${row.id}`}
            title="Edit product"
            aria-label={`Edit ${row.name}`}
            className="border border-[#4A3028]/20 p-1.5 text-[#4A3028] hover:border-[#4A3028]"
          >
            <Edit2 className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={() => setDeleteTarget(row)}
            title="Delete product"
            aria-label={`Delete ${row.name}`}
            className="border border-red-800/25 p-1.5 text-red-800 hover:bg-red-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <AdminLayout
      title="Products"
      subtitle="Add, edit, price, upload photographs, and control catalogue visibility."
      actions={
        <Link
          to="/admin/products/add"
          className="inline-flex items-center gap-2 bg-[#4A3028] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#F7F1E9] hover:bg-[#331F19]"
        >
          <Plus className="h-4 w-4" />
          <span>Add Product</span>
        </Link>
      }
    >
      <div className="space-y-5">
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

        {/* Filters */}
        <div className="grid grid-cols-1 gap-3 border border-[#4A3028]/14 bg-white p-4 md:grid-cols-12">
          <SearchBar
            value={search}
            onChange={(val) => {
              setSearch(val);
              setPage(1);
            }}
            placeholder="Search by product name or slug..."
            className="md:col-span-5"
          />

          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by category"
            className="border border-[#4A3028]/20 bg-white px-3 py-2.5 text-xs text-[#4A3028] focus:border-[#4A3028] focus:outline-none md:col-span-3"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by active status"
            className="border border-[#4A3028]/20 bg-white px-3 py-2.5 text-xs text-[#4A3028] focus:border-[#4A3028] focus:outline-none md:col-span-2"
          >
            <option value="all">All Status</option>
            <option value="active">Active Only</option>
            <option value="inactive">Inactive Only</option>
          </select>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort products"
            className="border border-[#4A3028]/20 bg-white px-3 py-2.5 text-xs text-[#4A3028] focus:border-[#4A3028] focus:outline-none md:col-span-2"
          >
            <option value="newest">Newest</option>
            <option value="featured">Featured First</option>
            <option value="alpha_asc">Name (A–Z)</option>
            <option value="alpha_desc">Name (Z–A)</option>
            <option value="price_asc">Price (Low–High)</option>
            <option value="price_desc">Price (High–Low)</option>
          </select>
        </div>

        <DataTable
          columns={columns}
          rows={products}
          isLoading={loading}
          emptyMessage="No products matched the selected filters."
          page={page}
          pageSize={12}
          total={total}
          onPageChange={setPage}
        />
      </div>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Product"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? Products linked to existing orders cannot be deleted and should be deactivated instead.`}
        confirmLabel="Delete Product"
        isBusy={isDeleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </AdminLayout>
  );
}
