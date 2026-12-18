import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Eye, Mail, MapPin, Phone, ShoppingBag } from "lucide-react";
import { AdminLayout } from "../../components/admin/AdminLayout";
import { DataTable } from "../../components/admin/DataTable";
import { SearchBar } from "../../components/admin/SearchBar";
import { StatusBadge } from "../../components/admin/StatusBadge";
import { adminApi } from "../../services/adminApi";
import { formatProductPrice } from "../../data/products";

export default function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await adminApi.fetchCustomers({
        search,
        page,
        pageSize: 15,
      });
      setCustomers(data.items || []);
      setTotal(data.total || 0);
    } catch (err) {
      setError(err.message || "Failed to load customers.");
    } finally {
      setLoading(false);
    }
  }, [search, page]);

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  const handleInspect = async (customer) => {
    setLoadingDetail(true);
    try {
      const detail = await adminApi.fetchCustomer(customer.id);
      setSelectedCustomer(detail);
    } catch (err) {
      setError(err.message || "Unable to load customer profile.");
    } finally {
      setLoadingDetail(false);
    }
  };

  const columns = [
    {
      key: "full_name",
      label: "Customer",
      render: (row) => (
        <div>
          <p className="font-medium text-[#4A3028]">{row.full_name}</p>
          <p className="text-[11px] text-[#81766F]">{row.email}</p>
        </div>
      ),
    },
    {
      key: "phone",
      label: "Phone",
      render: (row) => (
        <span className="text-xs text-[#4A3028]">
          {row.phone || "Not provided"}
        </span>
      ),
    },
    {
      key: "created_at",
      label: "Registered",
      render: (row) => (
        <span className="text-xs text-[#81766F]">
          {new Date(row.created_at).toLocaleDateString()}
        </span>
      ),
    },
    {
      key: "orders_count",
      label: "Orders",
      render: (row) => (
        <span className="text-xs font-semibold text-[#4A3028]">
          {row.orders_count}
        </span>
      ),
    },
    {
      key: "actions",
      label: "Details",
      className: "text-right",
      cellClassName: "text-right",
      render: (row) => (
        <button
          type="button"
          onClick={() => handleInspect(row)}
          className="inline-flex items-center gap-1.5 border border-[#4A3028]/25 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#4A3028] hover:border-[#4A3028]"
        >
          <Eye className="h-3.5 w-3.5" />
          <span>Inspect</span>
        </button>
      ),
    },
  ];

  return (
    <AdminLayout
      title="Customers"
      subtitle="View registered customer accounts, saved addresses, and order histories."
    >
      <div className="space-y-5">
        {error && (
          <div className="border border-red-700/40 bg-red-50/70 px-4 py-3 text-xs text-red-900">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <div className="border border-[#4A3028]/14 bg-white p-4">
              <SearchBar
                value={search}
                onChange={(val) => {
                  setSearch(val);
                  setPage(1);
                }}
                placeholder="Search by customer name, email, or phone..."
              />
            </div>

            <DataTable
              columns={columns}
              rows={customers}
              isLoading={loading}
              emptyMessage="No customer accounts found."
              page={page}
              pageSize={15}
              total={total}
              onPageChange={setPage}
            />
          </div>

          {/* Customer Detail Inspector */}
          <div className="lg:col-span-5">
            <div className="border border-[#4A3028]/14 bg-white p-6">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#B99A62]">
                Customer Inspector
              </p>

              {loadingDetail ? (
                <p className="mt-4 text-xs uppercase tracking-[0.18em] text-[#81766F]">
                  Loading customer profile...
                </p>
              ) : !selectedCustomer ? (
                <p className="mt-4 text-xs text-[#81766F]">
                  Select a customer from the list to view contact details, saved
                  addresses, and order history.
                </p>
              ) : (
                <div className="mt-3 space-y-5">
                  <div className="border-b border-[#4A3028]/12 pb-4">
                    <h2 className="font-editorial text-3xl text-[#4A3028]">
                      {selectedCustomer.full_name}
                    </h2>
                    <div className="mt-2 space-y-1.5 text-xs text-[#4A3028]">
                      <p className="flex items-center gap-2">
                        <Mail className="h-3.5 w-3.5 text-[#B99A62]" />
                        <span>{selectedCustomer.email}</span>
                      </p>
                      <p className="flex items-center gap-2">
                        <Phone className="h-3.5 w-3.5 text-[#B99A62]" />
                        <span>
                          {selectedCustomer.phone || "No phone provided"}
                        </span>
                      </p>
                    </div>
                  </div>

                  {/* Saved Addresses */}
                  <div>
                    <h3 className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#81766F]">
                      <MapPin className="h-3.5 w-3.5 text-[#B99A62]" />
                      <span>Saved Addresses</span>
                    </h3>
                    {selectedCustomer.addresses?.length === 0 ? (
                      <p className="mt-2 text-xs text-[#81766F]">
                        No saved addresses.
                      </p>
                    ) : (
                      <ul className="mt-2 space-y-2 text-xs text-[#4A3028]">
                        {selectedCustomer.addresses.map((addr) => (
                          <li
                            key={addr.id}
                            className="border border-[#4A3028]/10 bg-[#F7F1E9]/50 p-2.5"
                          >
                            {addr.address_line}, {addr.city}, {addr.state}{" "}
                            {addr.postal_code}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* Order History */}
                  <div>
                    <h3 className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#81766F]">
                      <ShoppingBag className="h-3.5 w-3.5 text-[#B99A62]" />
                      <span>
                        Order History ({selectedCustomer.orders?.length || 0})
                      </span>
                    </h3>
                    {selectedCustomer.orders?.length === 0 ? (
                      <p className="mt-2 text-xs text-[#81766F]">
                        No orders placed yet.
                      </p>
                    ) : (
                      <ul className="mt-2 divide-y divide-[#4A3028]/10 text-xs">
                        {selectedCustomer.orders.map((ord) => (
                          <li
                            key={ord.id}
                            className="flex items-center justify-between gap-2 py-2.5"
                          >
                            <div>
                              <Link
                                to={`/admin/orders/${ord.id}`}
                                className="font-semibold text-[#4A3028] hover:text-[#B99A62]"
                              >
                                Order #{ord.id}
                              </Link>
                              <p className="text-[#81766F]">
                                {new Date(ord.created_at).toLocaleDateString()} ·{" "}
                                {ord.subtotal !== null
                                  ? formatProductPrice(Number(ord.subtotal))
                                  : "Price on request"}
                              </p>
                            </div>
                            <StatusBadge status={ord.status} />
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
