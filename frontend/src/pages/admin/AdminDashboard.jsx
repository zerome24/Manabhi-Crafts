import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { EDITORIAL_EASE } from "../../components/animations/variants";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  IndianRupee,
  Package,
  ShoppingBag,
  Users,
} from "lucide-react";
import { AdminLayout } from "../../components/admin/AdminLayout";
import { AdminStatCard } from "../../components/admin/AdminStatCard";
import { StatusBadge } from "../../components/admin/StatusBadge";
import { adminApi } from "../../services/adminApi";
import { formatProductPrice } from "../../data/products";
import { resolveMediaUrl } from "../../utils/mediaUrl";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    let active = true;
    adminApi
      .fetchDashboard()
      .then((data) => {
        if (active) setStats(data);
      })
      .catch((err) => {
        if (active) setError(err.message || "Failed to load dashboard overview.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const confirmedRevenueNum = stats ? Number(stats.confirmed_revenue || 0) : 0;

  return (
    <AdminLayout
      title="Dashboard Overview"
      subtitle="Live store inventory, enquiries, order workflow, and financially confirmed revenue."
    >
      {loading ? (
        <div className="border border-[#4A3028]/14 bg-white p-12 text-center text-xs uppercase tracking-[0.2em] text-[#81766F]">
          Loading store metrics...
        </div>
      ) : error ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 border border-red-700/40 bg-red-50/70 p-4 text-sm text-red-900"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Primary Statistics Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <AdminStatCard
              label="Confirmed Revenue"
              value={formatProductPrice(confirmedRevenueNum)}
              helper={`${stats.paid_orders_count} financially paid · ${stats.unpaid_orders_count} unpaid/enquiry`}
              icon={IndianRupee}
            />
            <AdminStatCard
              label="Total Orders & Enquiries"
              value={stats.total_orders}
              helper={`${stats.whatsapp_enquiries_count} via WhatsApp · ${stats.pending_orders} pending`}
              icon={ShoppingBag}
            />
            <AdminStatCard
              label="Catalogue Products"
              value={stats.total_products}
              helper={`${stats.active_products} active · ${stats.inactive_products} inactive`}
              icon={Package}
            />
            <AdminStatCard
              label="Registered Customers"
              value={stats.total_customers}
              helper="Customer accounts in database"
              icon={Users}
            />
          </div>

          {/* Order Status Breakdown */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
            {[
              { label: "Pending", count: stats.pending_orders },
              { label: "Confirmed", count: stats.confirmed_orders },
              { label: "Processing", count: stats.processing_orders },
              { label: "Completed", count: stats.completed_orders },
              { label: "Cancelled", count: stats.cancelled_orders },
            ].map((item) => (
              <div
                key={item.label}
                className="border border-[#4A3028]/14 bg-white px-4 py-3.5"
              >
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#81766F]">
                  {item.label}
                </p>
                <p className="mt-1 font-editorial text-2xl text-[#4A3028]">
                  {item.count}
                </p>
              </div>
            ))}
          </div>

          {/* Revenue Policy Notice */}
          <div className="flex items-start gap-3 border border-[#B99A62]/45 bg-white p-4 text-xs leading-relaxed text-[#4A3028]">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#B99A62]" />
            <p>
              <strong>Financial Accuracy Policy:</strong> Revenue figures only
              reflect orders where payment has been explicitly confirmed by an
              administrator. Unpaid WhatsApp enquiries remain pending and are
              never counted as paid sales.
            </p>
          </div>

          {/* Main Dashboard Widgets */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Recent Orders */}
            <div className="border border-[#4A3028]/14 bg-white p-6 lg:col-span-7">
              <div className="flex items-center justify-between border-b border-[#4A3028]/10 pb-3">
                <h2 className="font-editorial text-2xl text-[#4A3028]">
                  Recent Orders &amp; Enquiries
                </h2>
                <Link
                  to="/admin/orders"
                  className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#4A3028] underline underline-offset-4 hover:text-[#B99A62]"
                >
                  View All
                </Link>
              </div>

              {stats.recent_orders.length === 0 ? (
                <p className="py-8 text-center text-sm text-[#81766F]">
                  No orders or WhatsApp enquiries recorded yet.
                </p>
              ) : (
                <ul className="divide-y divide-[#4A3028]/10">
                  {stats.recent_orders.map((ord) => (
                    <li
                      key={ord.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-3.5 text-xs"
                    >
                      <div>
                        <Link
                          to={`/admin/orders/${ord.id}`}
                          className="font-semibold text-[#4A3028] hover:text-[#B99A62]"
                        >
                          Order #{ord.id} · {ord.customer_name}
                        </Link>
                        <p className="mt-0.5 text-[#81766F]">
                          {new Date(ord.created_at).toLocaleDateString()} ·{" "}
                          {ord.items.length} item(s)
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusBadge status={ord.status} />
                        <StatusBadge status={ord.is_paid ? "paid" : "unpaid"} />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Order Status Distribution & Popular Products */}
            <div className="space-y-6 lg:col-span-5">
              {/* Distribution */}
              <div className="border border-[#4A3028]/14 bg-white p-6">
                <h2 className="font-editorial text-2xl text-[#4A3028]">
                  Order Status Distribution
                </h2>
                {stats.total_orders === 0 ? (
                  <p className="mt-4 text-xs text-[#81766F]">
                    Distribution bars will appear once orders are submitted.
                  </p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {Object.entries(stats.status_distribution).map(
                      ([key, count]) => {
                        const pct = Math.round(
                          (count / stats.total_orders) * 100
                        );
                        return (
                          <div key={key}>
                            <div className="flex justify-between text-xs">
                              <span className="uppercase tracking-[0.14em] text-[#4A3028]">
                                {key}
                              </span>
                              <span className="text-[#81766F]">
                                {count} ({pct}%)
                              </span>
                            </div>
                            <div className="mt-1 h-2 overflow-hidden bg-[#EFE5D8]">
                              <motion.div
                                initial={prefersReducedMotion ? false : { width: 0 }}
                                animate={{ width: `${pct}%` }}
                                transition={{ duration: 0.6, ease: EDITORIAL_EASE }}
                                className="h-full bg-[#4A3028]"
                              />
                            </div>
                          </div>
                        );
                      }
                    )}
                  </div>
                )}
              </div>

              {/* Popular Products from real OrderItems */}
              <div className="border border-[#4A3028]/14 bg-white p-6">
                <h2 className="font-editorial text-2xl text-[#4A3028]">
                  Most Requested Products
                </h2>
                {stats.popular_products.length === 0 ? (
                  <p className="mt-4 text-xs text-[#81766F]">
                    No order item data yet. Rankings appear from actual orders.
                  </p>
                ) : (
                  <ul className="mt-4 divide-y divide-[#4A3028]/10 text-xs">
                    {stats.popular_products.map((item) => (
                      <li
                        key={item.product_id}
                        className="flex items-center justify-between py-2.5"
                      >
                        <span className="font-medium text-[#4A3028]">
                          {item.product_name}
                        </span>
                        <span className="text-[#81766F]">
                          {item.total_quantity} units ({item.order_count} orders)
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>

          {/* Latest Products & Recent Activity */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="border border-[#4A3028]/14 bg-white p-6 lg:col-span-6">
              <div className="flex items-center justify-between border-b border-[#4A3028]/10 pb-3">
                <h2 className="font-editorial text-2xl text-[#4A3028]">
                  Latest Catalogue Products
                </h2>
                <Link
                  to="/admin/products"
                  className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#4A3028] underline underline-offset-4 hover:text-[#B99A62]"
                >
                  Manage
                </Link>
              </div>
              <ul className="mt-2 divide-y divide-[#4A3028]/10">
                {stats.latest_products.map((prod) => (
                  <li
                    key={prod.id}
                    className="flex items-center justify-between gap-3 py-3 text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={resolveMediaUrl(prod.image_url)}
                        alt={prod.name}
                        className="h-11 w-10 border border-[#4A3028]/10 object-cover"
                      />
                      <div>
                        <Link
                          to={`/admin/products/edit/${prod.id}`}
                          className="font-medium text-[#4A3028] hover:text-[#B99A62]"
                        >
                          {prod.name}
                        </Link>
                        <p className="text-[11px] text-[#81766F]">
                          {prod.price !== null
                            ? formatProductPrice(Number(prod.price))
                            : "Price on request"}
                        </p>
                      </div>
                    </div>
                    <StatusBadge
                      status={prod.is_active ? "active" : "inactive"}
                    />
                  </li>
                ))}
              </ul>
            </div>

            <div className="border border-[#4A3028]/14 bg-white p-6 lg:col-span-6">
              <div className="flex items-center gap-2 border-b border-[#4A3028]/10 pb-3">
                <Clock className="h-4 w-4 text-[#B99A62]" />
                <h2 className="font-editorial text-2xl text-[#4A3028]">
                  Recent Order Activity
                </h2>
              </div>
              {stats.recent_activity.length === 0 ? (
                <p className="py-8 text-center text-xs text-[#81766F]">
                  No recent status transitions recorded.
                </p>
              ) : (
                <ul className="mt-3 space-y-3 text-xs">
                  {stats.recent_activity.map((act) => (
                    <li
                      key={act.id}
                      className="border-l-2 border-[#B99A62]/60 pl-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <Link
                          to={`/admin/orders/${act.order_id}`}
                          className="font-semibold text-[#4A3028] hover:text-[#B99A62]"
                        >
                          Order #{act.order_id}:{" "}
                          {act.from_status
                            ? `${act.from_status} → ${act.to_status}`
                            : act.to_status}
                        </Link>
                        <span className="text-[11px] text-[#81766F]">
                          {new Date(act.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      {act.note && (
                        <p className="mt-0.5 text-[#81766F]">{act.note}</p>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
