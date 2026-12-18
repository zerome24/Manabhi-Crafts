import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { AdminLayout } from "../../components/admin/AdminLayout";
import { DataTable } from "../../components/admin/DataTable";
import { SearchBar } from "../../components/admin/SearchBar";
import { StatusBadge } from "../../components/admin/StatusBadge";
import { adminApi } from "../../services/adminApi";
import { formatProductPrice } from "../../data/products";

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await adminApi.fetchOrders({
        search,
        statusFilter,
        dateFrom,
        dateTo,
        page,
        pageSize: 15,
      });
      setOrders(data.items || []);
      setTotal(data.total || 0);
    } catch (err) {
      setError(err.message || "Failed to load orders.");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, dateFrom, dateTo, page]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const columns = [
    {
      key: "id",
      label: "Order ID",
      render: (row) => (
        <Link
          to={`/admin/orders/${row.id}`}
          className="font-semibold text-[#4A3028] hover:text-[#B99A62]"
        >
          #{row.id}
        </Link>
      ),
    },
    {
      key: "customer_name",
      label: "Customer",
      render: (row) => (
        <div>
          <p className="font-medium text-[#4A3028]">{row.customer_name}</p>
          <p className="text-[11px] text-[#81766F]">
            {row.customer_phone || "No phone"}
          </p>
        </div>
      ),
    },
    {
      key: "created_at",
      label: "Date",
      render: (row) => (
        <span className="text-xs text-[#81766F]">
          {new Date(row.created_at).toLocaleDateString()}
        </span>
      ),
    },
    {
      key: "subtotal",
      label: "Total",
      render: (row) => (
        <span className="text-xs font-medium text-[#4A3028]">
          {row.subtotal !== null
            ? formatProductPrice(Number(row.subtotal))
            : "Price on request"}
        </span>
      ),
    },
    {
      key: "order_source",
      label: "Source",
      render: (row) => <StatusBadge status={row.order_source} />,
    },
    {
      key: "status",
      label: "Status",
      render: (row) => (
        <div className="flex flex-wrap gap-1.5">
          <StatusBadge status={row.status} />
          <StatusBadge status={row.is_paid ? "paid" : "unpaid"} />
        </div>
      ),
    },
    {
      key: "actions",
      label: "Action",
      className: "text-right",
      cellClassName: "text-right",
      render: (row) => (
        <Link
          to={`/admin/orders/${row.id}`}
          className="inline-flex items-center gap-1 border border-[#4A3028]/25 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#4A3028] hover:border-[#4A3028] hover:bg-[#4A3028] hover:text-[#F7F1E9]"
        >
          <span>Manage</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      ),
    },
  ];

  return (
    <AdminLayout
      title="Orders & WhatsApp Enquiries"
      subtitle="Track enquiries, update fulfilment statuses, and confirm received payments."
    >
      <div className="space-y-5">
        {error && (
          <div className="border border-red-700/40 bg-red-50/70 px-4 py-3 text-xs text-red-900">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 border border-[#4A3028]/14 bg-white p-4 md:grid-cols-12">
          <SearchBar
            value={search}
            onChange={(val) => {
              setSearch(val);
              setPage(1);
            }}
            placeholder="Search by Order ID or customer name..."
            className="md:col-span-5"
          />

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by order status"
            className="border border-[#4A3028]/20 bg-white px-3 py-2.5 text-xs uppercase tracking-[0.12em] text-[#4A3028] focus:border-[#4A3028] focus:outline-none md:col-span-3"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="processing">Processing</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <input
            type="date"
            value={dateFrom}
            onChange={(e) => {
              setDateFrom(e.target.value);
              setPage(1);
            }}
            aria-label="Filter from date"
            className="border border-[#4A3028]/20 bg-white px-3 py-2 text-xs text-[#4A3028] focus:border-[#4A3028] focus:outline-none md:col-span-2"
          />

          <input
            type="date"
            value={dateTo}
            onChange={(e) => {
              setDateTo(e.target.value);
              setPage(1);
            }}
            aria-label="Filter to date"
            className="border border-[#4A3028]/20 bg-white px-3 py-2 text-xs text-[#4A3028] focus:border-[#4A3028] focus:outline-none md:col-span-2"
          />
        </div>

        <DataTable
          columns={columns}
          rows={orders}
          isLoading={loading}
          emptyMessage="No orders or WhatsApp enquiries matched your filters."
          page={page}
          pageSize={15}
          total={total}
          onPageChange={setPage}
        />
      </div>
    </AdminLayout>
  );
}
