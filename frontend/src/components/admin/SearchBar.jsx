import { Search, X } from "lucide-react";

export function SearchBar({
  value,
  onChange,
  placeholder = "Search...",
  ariaLabel = "Search",
  className = "",
}) {
  return (
    <div className={`relative ${className}`}>
      <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#81766F]" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className="w-full border border-[#4A3028]/20 bg-white py-2.5 pr-9 pl-10 text-sm text-[#4A3028] placeholder:text-[#81766F]/65 focus:border-[#4A3028] focus:outline-none"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear search"
          className="absolute top-1/2 right-2.5 -translate-y-1/2 p-1 text-[#81766F] hover:text-[#4A3028]"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
