import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { AdminLayout } from "../../components/admin/AdminLayout";
import { OrderDetails } from "../../components/admin/OrderDetails";
import { adminApi } from "../../services/adminApi";

export default function AdminOrderDetailPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [actionError, setActionError] = useState("");
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [isUpdatingPayment, setIsUpdatingPayment] = useState(false);

  const loadOrder = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await adminApi.fetchOrder(id);
      setOrder(data);
    } catch (err) {
      setError(err.message || "Unable to load order.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  const handleUpdateStatus = async (payload) => {
    setIsUpdatingStatus(true);
    setActionMessage("");
    setActionError("");
    try {
      const updated = await adminApi.updateOrderStatus(id, payload);
      setOrder(updated);
      setActionMessage(`Order status updated to "${updated.status}".`);
    } catch (err) {
      setActionError(err.message || "Failed to update order status.");
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleUpdatePayment = async (payload) => {
    setIsUpdatingPayment(true);
    setActionMessage("");
    setActionError("");
    try {
      const updated = await adminApi.updateOrderPayment(id, payload);
      setOrder(updated);
      setActionMessage(
        updated.is_paid
          ? "Payment confirmation saved."
          : "Payment marked unpaid."
      );
    } catch (err) {
      setActionError(err.message || "Failed to update payment status.");
    } finally {
      setIsUpdatingPayment(false);
    }
  };

  return (
    <AdminLayout
      title={`Order #${id}`}
      subtitle="Review items, update workflow status, and record financial payment confirmation."
      actions={
        <Link
          to="/admin/orders"
          className="inline-flex items-center gap-2 border border-[#4A3028]/25 bg-white px-4 py-2 text-xs font-medium uppercase tracking-[0.18em] text-[#4A3028] hover:border-[#4A3028]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Orders</span>
        </Link>
      }
    >
      {loading ? (
        <div className="border border-[#4A3028]/14 bg-white p-12 text-center text-xs uppercase tracking-[0.2em] text-[#81766F]">
          Loading order details...
        </div>
      ) : error ? (
        <div className="border border-red-700/40 bg-red-50/70 p-4 text-sm text-red-900">
          {error}
        </div>
      ) : (
        <OrderDetails
          order={order}
          onUpdateStatus={handleUpdateStatus}
          onUpdatePayment={handleUpdatePayment}
          isUpdatingStatus={isUpdatingStatus}
          isUpdatingPayment={isUpdatingPayment}
          actionMessage={actionMessage}
          actionError={actionError}
        />
      )}
    </AdminLayout>
  );
}
