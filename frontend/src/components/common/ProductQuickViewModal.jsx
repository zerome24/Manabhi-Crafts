import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Minus, Plus, ShoppingBag, Sparkles, X } from "lucide-react";
import { useCart } from "../../context/CartContext";
import { formatProductPrice } from "../../data/products";
import { EDITORIAL_EASE } from "../animations/Reveal";

export function ProductQuickViewModal({ product, onClose }) {
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(product?.image || "");

  useEffect(() => {
    if (product) {
      setQuantity(1);
      setActiveImage(product.image);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return undefined;
    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [product, onClose]);

  const handleAdd = () => {
    if (!product) return;
    addItem(product, quantity);
    onClose();
  };

  const gallery = product?.gallery?.length
    ? product.gallery
    : product
      ? [{ src: product.image, caption: product.name }]
      : [];

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-view-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-[#331F19]/55 p-4 backdrop-blur-[2px]"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.38, ease: EDITORIAL_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="relative grid max-h-[90vh] w-full max-w-4xl grid-cols-1 overflow-y-auto border border-[#4A3028]/15 bg-[#F7F1E9] md:grid-cols-2"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close product details"
              className="absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center border border-[#4A3028]/15 bg-[#F7F1E9]/90 text-[#4A3028] transition-colors hover:bg-[#4A3028] hover:text-[#F7F1E9]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex flex-col justify-between gap-4 bg-[#EFE5D8] p-4 sm:p-6">
              <div className="aspect-[4/5] w-full overflow-hidden bg-white">
                <img
                  src={activeImage}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              </div>
              {gallery.length > 1 && (
                <div className="flex items-center gap-3">
                  {gallery.map((imgItem, idx) => (
                    <button
                      key={imgItem.src}
                      type="button"
                      onClick={() => setActiveImage(imgItem.src)}
                      aria-label={`View photo ${idx + 1}`}
                      className={`h-16 w-16 overflow-hidden border transition-all ${
                        activeImage === imgItem.src
                          ? "border-[#4A3028]"
                          : "border-transparent opacity-65 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={imgItem.src}
                        alt={imgItem.caption || `${product.name} view ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-col justify-between p-6 sm:p-8 lg:p-10">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#B99A62]">
                  {product.categoryLabel}
                </p>
                <h3
                  id="quick-view-title"
                  className="mt-2 font-editorial text-3xl leading-tight text-[#4A3028] sm:text-4xl"
                >
                  {product.name}
                </h3>

                <div className="mt-4 inline-flex items-center gap-2 border border-[#B99A62]/40 bg-[#FFFFFF]/70 px-3 py-1.5 text-xs text-[#4A3028]">
                  <Sparkles className="h-3.5 w-3.5 text-[#B99A62]" />
                  <span>{formatProductPrice(product.price)}</span>
                </div>

                <p className="mt-6 text-sm leading-relaxed text-[#4A3028]/85">
                  {product.description}
                </p>

                <dl className="mt-6 space-y-2.5 border-y border-[#4A3028]/12 py-4 text-xs">
                  <div className="flex justify-between gap-4">
                    <dt className="uppercase tracking-[0.16em] text-[#81766F]">
                      Format
                    </dt>
                    <dd className="text-right font-medium text-[#4A3028]">
                      {product.dimensions}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="uppercase tracking-[0.16em] text-[#81766F]">
                      Details
                    </dt>
                    <dd className="text-right text-[#4A3028]">
                      {product.craftNote}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-8 space-y-3">
                <div className="flex items-center gap-4">
                  <span className="text-xs uppercase tracking-[0.18em] text-[#81766F]">
                    Quantity
                  </span>
                  <div className="inline-flex items-center border border-[#4A3028]/25 bg-white">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                      className="p-2.5 text-[#4A3028] transition-colors hover:bg-[#F7F1E9]"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-10 text-center text-sm font-medium text-[#4A3028]">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => q + 1)}
                      aria-label="Increase quantity"
                      className="p-2.5 text-[#4A3028] transition-colors hover:bg-[#F7F1E9]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleAdd}
                  className="flex w-full items-center justify-center gap-2.5 bg-[#4A3028] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.2em] text-[#F7F1E9] transition-colors hover:bg-[#331F19]"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>Add to Bag</span>
                </button>

                <Link
                  to={`/products/${product.slug || product.id}`}
                  onClick={onClose}
                  className="flex w-full items-center justify-center gap-2 border border-[#4A3028]/25 px-6 py-3 text-[11px] font-medium uppercase tracking-[0.18em] text-[#4A3028] transition-colors hover:border-[#4A3028]"
                >
                  <span>View Full Product Page</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
