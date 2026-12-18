import { useEffect, useState } from "react";
import { AlertCircle, Check, Clock, CreditCard, MapPin, Phone, User } from "lucide-react";
import { StatusBadge } from "./StatusBadge";
import { formatProductPrice } from "../../data/products";

const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "completed",
  "cancelled",
];

export function OrderDetails({
  order,
  onUpdateStatus,
  onUpdatePayment,
  isUpdatingStatus = false,
  isUpdatingPayment = false,
  actionMessage = "",
  actionError = "",
}) {
  const [nextStatus, setNextStatus] = useState(order?.status || "pending");
  const [statusNote, setStatusNote] = useState("");

  const [isPaidInput, setIsPaidInput] = useState(Boolean(order?.is_paid));
  const [paidAmountInput, setPaidAmountInput] = useState(
    order?.paid_amount !== null && order?.paid_amount !== undefined
      ? String(order.paid_amount)
      : order?.subtotal !== null && order?.subtotal !== undefined
        ? String(order.subtotal)
        : ""
  );
  const [paymentNote, setPaymentNote] = useState("");

  useEffect(() => {
    if (!order) return;
    setNextStatus(order.status);
    setIsPaidInput(Boolean(order.is_paid));
    setPaidAmountInput(
      order.paid_amount !== null && order.paid_amount !== undefined
        ? String(order.paid_amount)
        : order.subtotal !== null && order.subtotal !== undefined
          ? String(order.subtotal)
          : ""
    );
  }, [order]);

  if (!order) return null;

  const handleStatusSubmit = (e) => {
    e.preventDefault();
    onUpdateStatus({ status: nextStatus, note: statusNote.trim() || null });
    setStatusNote("");
  };

  const handlePaymentSubmit = (e) => {
    e.preventDefault();
    onUpdatePayment({
      is_paid: isPaidInput,
      paid_amount:
        isPaidInput && paidAmountInput.trim() !== ""
          ? Number(paidAmountInput).toFixed(2)
          : null,
      note: paymentNote.trim() || null,
    });
    setPaymentNote("");
  };

  return (
    <div className="space-y-6">
      {actionMessage && (
        <div
          role="status"
          className="flex items-center gap-2 border border-[#B99A62]/45 bg-white px-4 py-3 text-xs text-[#4A3028]"
        >
          <Check className="h-4 w-4 text-[#B99A62]" />
          <span>{actionMessage}</span>
        </div>
      )}

      {actionError && (
        <div
          role="alert"
          className="flex items-center gap-2 border border-red-700/40 bg-red-50/70 px-4 py-3 text-xs text-red-900"
        >
          <AlertCircle className="h-4 w-4" />
          <span>{actionError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Customer + Line Items + History */}
        <div className="space-y-6 lg:col-span-7">
          {/* Customer Info */}
          <div className="border border-[#4A3028]/14 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#4A3028]/10 pb-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#B99A62]">
                  Order #{order.id}
                </p>
                <h2 className="mt-1 font-editorial text-2xl text-[#4A3028]">
                  Customer &amp; Delivery Details
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={order.order_source} />
                <StatusBadge status={order.status} />
                <StatusBadge status={order.is_paid ? "paid" : "unpaid"} />
              </div>
            </div>

            <dl className="mt-5 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
              <div className="flex items-start gap-2.5">
                <User className="mt-0.5 h-4 w-4 text-[#B99A62]" />
                <div>
                  <dt className="text-[10px] uppercase tracking-[0.18em] text-[#81766F]">
                    Customer Name
                  </dt>
                  <dd className="font-medium text-[#4A3028]">
                    {order.customer_name}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 text-[#B99A62]" />
                <div>
                  <dt className="text-[10px] uppercase tracking-[0.18em] text-[#81766F]">
                    Phone
                  </dt>
                  <dd className="font-medium text-[#4A3028]">
                    {order.customer_phone || "Not provided"}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-2.5 sm:col-span-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#B99A62]" />
                <div>
                  <dt className="text-[10px] uppercase tracking-[0.18em] text-[#81766F]">
                    Delivery Address
                  </dt>
                  <dd className="mt-0.5 whitespace-pre-line text-[#4A3028]">
                    {order.delivery_address}
                  </dd>
                </div>
              </div>

              {order.additional_message && (
                <div className="border-t border-[#4A3028]/10 pt-3 sm:col-span-2">
                  <dt className="text-[10px] uppercase tracking-[0.18em] text-[#81766F]">
                    Customer Note
                  </dt>
                  <dd className="mt-1 text-xs leading-relaxed text-[#4A3028]">
                    {order.additional_message}
                  </dd>
                </div>
              )}
            </dl>
          </div>

          {/* Line Items */}
          <div className="border border-[#4A3028]/14 bg-white p-6">
            <h3 className="font-editorial text-2xl text-[#4A3028]">
              Ordered Products
            </h3>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#4A3028]/12 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#81766F]">
                    <th className="py-2.5 pr-4">Product</th>
                    <th className="py-2.5 pr-4">Qty</th>
                    <th className="py-2.5 pr-4">Unit Price</th>
                    <th className="py-2.5 text-right">Item Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#4A3028]/10">
                  {order.items.map((item) => (
                    <tr key={item.id}>
                      <td className="py-3 pr-4 font-medium text-[#4A3028]">
                        {item.product_name_snapshot}
                      </td>
                      <td className="py-3 pr-4">{item.quantity}</td>
                      <td className="py-3 pr-4 text-xs text-[#81766F]">
                        {item.unit_price_snapshot !== null
                          ? formatProductPrice(Number(item.unit_price_snapshot))
                          : "Price on request"}
                      </td>
                      <td className="py-3 text-right font-medium text-[#4A3028]">
                        {item.item_total !== null
                          ? formatProductPrice(Number(item.item_total))
                          : "Price on request"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-[#4A3028]/15 pt-4 text-sm">
              <span className="font-medium text-[#81766F]">
                Calculated Subtotal
              </span>
              <span className="font-editorial text-2xl text-[#4A3028]">
                {order.subtotal !== null
                  ? formatProductPrice(Number(order.subtotal))
                  : "Requires price confirmation"}
              </span>
            </div>
          </div>

          {/* Status History */}
          <div className="border border-[#4A3028]/14 bg-white p-6">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#B99A62]" />
              <h3 className="font-editorial text-2xl text-[#4A3028]">
                Status &amp; Activity History
              </h3>
            </div>
            <ul className="mt-4 space-y-3">
              {order.status_history.map((entry) => (
                <li
                  key={entry.id}
                  className="border-l-2 border-[#B99A62]/60 pl-4 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold uppercase tracking-[0.14em] text-[#4A3028]">
                      {entry.from_status
                        ? `${entry.from_status} → ${entry.to_status}`
                        : entry.to_status}
                    </span>
                    <span className="text-[#81766F]">
                      {new Date(entry.created_at).toLocaleString()}
                    </span>
                  </div>
                  {entry.note && (
                    <p className="mt-1 text-[#4A3028]/85">{entry.note}</p>
                  )}
                  {entry.changed_by_admin_name && (
                    <p className="mt-0.5 text-[11px] text-[#81766F]">
                      Updated by {entry.changed_by_admin_name}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right: Status & Payment Controls */}
        <div className="space-y-6 lg:col-span-5">
          {/* Status Management */}
          <form
            onSubmit={handleStatusSubmit}
            className="border border-[#4A3028]/14 bg-white p-6"
          >
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#B99A62]">
              Workflow Control
            </p>
            <h3 className="mt-1 font-editorial text-2xl text-[#4A3028]">
              Update Order Status
            </h3>

            <div className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="order-status-select"
                  className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#4A3028]"
                >
                  Order Status
                </label>
                <select
                  id="order-status-select"
                  value={nextStatus}
                  onChange={(e) => setNextStatus(e.target.value)}
                  className="mt-1.5 w-full border border-[#4A3028]/20 bg-[#F7F1E9]/45 px-3 py-2.5 text-sm uppercase tracking-[0.12em] text-[#4A3028] focus:border-[#4A3028] focus:bg-white focus:outline-none"
                >
                  {ORDER_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="status-note"
                  className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#4A3028]"
                >
                  Status Note (Optional)
                </label>
                <textarea
                  id="status-note"
                  rows={2}
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                  placeholder="e.g. Confirmed bouquet colours via WhatsApp"
                  className="mt-1.5 w-full border border-[#4A3028]/20 bg-[#F7F1E9]/45 px-3 py-2 text-sm text-[#4A3028] focus:border-[#4A3028] focus:bg-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={isUpdatingStatus}
                className="w-full bg-[#4A3028] px-5 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#F7F1E9] hover:bg-[#331F19] disabled:opacity-60"
              >
                {isUpdatingStatus ? "Updating..." : "Save Order Status"}
              </button>
            </div>
          </form>

          {/* Financial Payment Confirmation */}
          <form
            onSubmit={handlePaymentSubmit}
            className="border border-[#4A3028]/14 bg-white p-6"
          >
            <div className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-[#B99A62]" />
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#B99A62]">
                Financial Confirmation
              </p>
            </div>
            <h3 className="mt-1 font-editorial text-2xl text-[#4A3028]">
              Payment Record
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#81766F]">
              Dashboard revenue only includes orders explicitly marked as paid
              after financial confirmation.
            </p>

            <div className="mt-4 space-y-4">
              <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-[#4A3028]">
                <input
                  type="checkbox"
                  checked={isPaidInput}
                  onChange={(e) => setIsPaidInput(e.target.checked)}
                  className="h-4 w-4 accent-[#4A3028]"
                />
                <span>Payment Financially Confirmed</span>
              </label>

              {isPaidInput && (
                <div>
                  <label
                    htmlFor="paid-amount"
                    className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#4A3028]"
                  >
                    Confirmed Paid Amount (INR) *
                  </label>
                  <input
                    id="paid-amount"
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={paidAmountInput}
                    onChange={(e) => setPaidAmountInput(e.target.value)}
                    placeholder="Enter confirmed paid amount"
                    className="mt-1.5 w-full border border-[#4A3028]/20 bg-[#F7F1E9]/45 px-3 py-2 text-sm text-[#4A3028] focus:border-[#4A3028] focus:bg-white focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="payment-note"
                  className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#4A3028]"
                >
                  Payment Note (Optional)
                </label>
                <input
                  id="payment-note"
                  type="text"
                  value={paymentNote}
                  onChange={(e) => setPaymentNote(e.target.value)}
                  placeholder="e.g. UPI confirmation received"
                  className="mt-1.5 w-full border border-[#4A3028]/20 bg-[#F7F1E9]/45 px-3 py-2 text-sm text-[#4A3028] focus:border-[#4A3028] focus:bg-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={isUpdatingPayment}
                className="w-full border border-[#4A3028] bg-transparent px-5 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#4A3028] transition-colors hover:bg-[#4A3028] hover:text-[#F7F1E9] disabled:opacity-60"
              >
                {isUpdatingPayment ? "Saving..." : "Save Payment Status"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
