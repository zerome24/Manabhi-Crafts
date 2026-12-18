import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { AdminLayout } from "../../components/admin/AdminLayout";
import { ProductForm } from "../../components/admin/ProductForm";
import { adminApi } from "../../services/adminApi";

export default function AdminProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const cats = await adminApi.fetchCategories();
        if (!active) return;
        setCategories(cats || []);
        if (isEdit) {
          const prod = await adminApi.fetchProduct(id);
          if (active) setProduct(prod);
        }
      } catch (err) {
        if (active) setError(err.message || "Unable to load form data.");
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id, isEdit]);

  const handleSubmit = async (payload) => {
    setIsSaving(true);
    setError("");
    try {
      if (isEdit) {
        await adminApi.updateProduct(id, payload);
      } else {
        await adminApi.createProduct(payload);
      }
      navigate("/admin/products", { replace: true });
    } catch (err) {
      setError(err.message || "Failed to save product.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AdminLayout
      title={isEdit ? "Edit Product" : "Add Product"}
      subtitle={
        isEdit
          ? "Update details, pricing, category, or visibility."
          : "Create a new handcrafted product in the catalogue."
      }
      actions={
        <Link
          to="/admin/products"
          className="inline-flex items-center gap-2 border border-[#4A3028]/25 bg-white px-4 py-2 text-xs font-medium uppercase tracking-[0.18em] text-[#4A3028] hover:border-[#4A3028]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Products</span>
        </Link>
      }
    >
      {loading ? (
        <div className="border border-[#4A3028]/14 bg-white p-12 text-center text-xs uppercase tracking-[0.2em] text-[#81766F]">
          Loading product details...
        </div>
      ) : (
        <ProductForm
          initialData={product}
          categories={categories}
          onSubmit={handleSubmit}
          onCancel={() => navigate("/admin/products")}
          isSaving={isSaving}
          submitError={error}
        />
      )}
    </AdminLayout>
  );
}
