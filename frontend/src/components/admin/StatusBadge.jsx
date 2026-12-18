const STATUS_STYLES = {
  pending: "border-[#B99A62]/50 bg-[#F7F1E9] text-[#4A3028]",
  confirmed: "border-emerald-700/30 bg-emerald-50 text-emerald-900",
  processing: "border-amber-700/30 bg-amber-50 text-amber-900",
  completed: "border-[#4A3028]/30 bg-[#4A3028] text-[#F7F1E9]",
  cancelled: "border-red-700/30 bg-red-50 text-red-900",
  active: "border-emerald-700/30 bg-emerald-50 text-emerald-900",
  inactive: "border-[#4A3028]/20 bg-[#EFE5D8] text-[#81766F]",
  paid: "border-emerald-700/30 bg-emerald-50 text-emerald-900",
  unpaid: "border-[#E9C9C6] bg-[#F3DFDD]/60 text-[#4A3028]",
  whatsapp_enquiry: "border-[#B99A62]/45 bg-[#F7F1E9] text-[#4A3028]",
};

export function StatusBadge({ status, label }) {
  const key = String(status || "").toLowerCase();
  const styleClass =
    STATUS_STYLES[key] || "border-[#4A3028]/20 bg-white text-[#4A3028]";
  const display =
    label ||
    key
      .replace(/_/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());

  return (
    <span
      className={`inline-flex items-center border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] ${styleClass}`}
    >
      {display}
    </span>
  );
}
