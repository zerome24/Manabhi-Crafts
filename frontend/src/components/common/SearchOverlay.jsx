import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Search, X } from "lucide-react";
import { PRODUCTS } from "../../data/products";
import { EDITORIAL_EASE } from "../animations/Reveal";

export function SearchOverlay({ isOpen, onClose }) {
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isOpen) {
      setQuery("");
      return undefined;
    }
    const focusTimer = setTimeout(() => inputRef.current?.focus(), 120);
    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener("keydown", handleKey);
    };
  }, [isOpen, onClose]);

  const results = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return PRODUCTS.slice(0, 4);
    return PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(trimmed) ||
        p.categoryLabel.toLowerCase().includes(trimmed) ||
        p.craftNote.toLowerCase().includes(trimmed)
    );
  }, [query]);

  const handleSelectProduct = (product) => {
    onClose();
    navigate(`/products/${product.slug || product.id}`);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Search handmade catalogue"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[85] bg-[#331F19]/45 backdrop-blur-[2px]"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: -32, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -24, opacity: 0 }}
            transition={{ duration: 0.36, ease: EDITORIAL_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="w-full border-b border-[#4A3028]/15 bg-[#F7F1E9] px-5 py-8 sm:px-10 lg:px-16"
          >
            <div className="mx-auto max-w-5xl">
              <div className="flex items-center justify-between gap-4 border-b border-[#4A3028]/25 pb-3">
                <div className="flex flex-1 items-center gap-3">
                  <Search className="h-5 w-5 text-[#81766F]" />
                  <input
                    ref={inputRef}
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search daisy pots, tulip bouquets, keychains, gifts..."
                    className="w-full bg-transparent font-editorial text-2xl text-[#4A3028] placeholder:text-[#81766F]/60 focus:outline-none sm:text-3xl"
                  />
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close search"
                  className="p-2 text-[#4A3028] transition-colors hover:text-[#B99A62]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-6">
                <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#81766F]">
                  {query.trim()
                    ? `${results.length} Creation${results.length === 1 ? "" : "s"} Found`
                    : "Curated Suggestions"}
                </p>

                {results.length === 0 ? (
                  <p className="mt-4 font-editorial-italic text-xl text-[#81766F]">
                    No pieces matched &ldquo;{query}&rdquo;. Try &ldquo;tulip&rdquo;,
                    &ldquo;daisy&rdquo;, or &ldquo;keychain&rdquo;.
                  </p>
                ) : (
                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {results.slice(0, 4).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectProduct(item)}
                        className="group flex items-center gap-3.5 border border-[#4A3028]/10 bg-white/70 p-2.5 text-left transition-colors hover:border-[#4A3028]/35 hover:bg-white"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-16 w-14 shrink-0 object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-[10px] uppercase tracking-[0.18em] text-[#B99A62]">
                            {item.categoryLabel}
                          </p>
                          <p className="mt-0.5 truncate font-editorial text-lg text-[#4A3028]">
                            {item.name}
                          </p>
                        </div>
                        <ArrowRight className="h-4 w-4 shrink-0 text-[#81766F] transition-transform group-hover:translate-x-1 group-hover:text-[#4A3028]" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
