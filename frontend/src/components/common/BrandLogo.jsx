import { useStoreSettings } from "../../context/StoreSettingsContext";

export function BrandLogo({
  size = "md",
  showText = true,
  className = "",
}) {
  const { storeName, logoUrl } = useStoreSettings();
  const displayShort =
    storeName === "MANABHI CRAFTS" ? "MANABHI" : storeName;
  const sizeClasses =
    size === "lg"
      ? "h-14 w-14"
      : size === "sm"
        ? "h-10 w-10"
        : "h-11 w-11 sm:h-12 sm:w-12";

  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      <div
        className={`${sizeClasses} shrink-0 overflow-hidden rounded-full border border-[#4A3028]/15 bg-[#F7F1E9]`}
      >
        <img
          src={logoUrl || "/images/logo/manabhi-logo.png"}
          alt={`${storeName} official logo`}
          width={120}
          height={120}
          className="h-full w-full object-cover"
        />
      </div>
      {showText && (
        <div className="text-left">
          <span className="block font-editorial text-xl leading-none tracking-[0.12em] text-[#4A3028]">
            {displayShort}
          </span>
          <span className="mt-1 block text-[9px] font-medium uppercase tracking-[0.26em] text-[#81766F]">
            Handmade with love.
          </span>
        </div>
      )}
    </div>
  );
}
