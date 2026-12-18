import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Check, Eye, Plus, ShoppingBag } from "lucide-react";
import { useCart } from "../../context/CartContext";
import { formatProductPrice } from "../../data/products";
import { EDITORIAL_EASE, MICRO_EASE } from "../animations/variants";

export function ProductCard({ product, onQuickView }) {
  const { addItem } = useCart();
  const [justAdded, setJustAdded] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const detailUrl = `/products/${product.slug || product.id}`;
  const priceText = formatProductPrice(product.price);

  const handleAdd = () => {
    addItem(product, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <motion.article
      whileHover={prefersReducedMotion ? undefined : { y: -4 }}
      transition={{ duration: 0.36, ease: EDITORIAL_EASE }}
      className="group flex flex-col"
    >
      {/* Image Frame with subtle editorial hover zoom & actions */}
      <div className="relative aspect-[3/4] w-full overflow-hidden border border-[#4A3028]/10 bg-[#EFE5D8] transition-colors duration-300 group-hover:border-[#B99A62]/60">
        <Link
          to={detailUrl}
          aria-label={`View details for ${product.name}`}
          className="block h-full w-full"
        >
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-600 ease-out group-hover:scale-[1.045]"
          />

          {product.secondaryImage && (
            <img
              src={product.secondaryImage}
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-600 ease-out group-hover:opacity-100"
            />
          )}
        </Link>

        {/* Descriptive Category / Piece Tag */}
        {product.badge && (
          <span className="pointer-events-none absolute top-3 left-3 bg-[#F7F1E9]/94 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-[#4A3028]">
            {product.badge}
          </span>
        )}

        {/* Quick Actions Bar (Desktop Hover / Focus) */}
        <div className="absolute inset-x-3 bottom-3 hidden items-center gap-2 transition-all duration-300 md:flex md:translate-y-2 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:group-focus-within:translate-y-0 md:group-focus-within:opacity-100">
          {onQuickView ? (
            <button
              type="button"
              onClick={() => onQuickView(product)}
              aria-label={`Quick view ${product.name}`}
              className="flex items-center justify-center gap-1.5 bg-[#F7F1E9]/95 px-3 py-2.5 text-[10px] font-medium uppercase tracking-[0.18em] text-[#4A3028] transition-colors hover:bg-white"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>Quick View</span>
            </button>
          ) : (
            <Link
              to={detailUrl}
              className="flex flex-1 items-center justify-center gap-1.5 bg-[#F7F1E9]/95 px-3 py-2.5 text-[10px] font-medium uppercase tracking-[0.18em] text-[#4A3028] transition-colors hover:bg-white"
            >
              <span>Details</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          )}

          <motion.button
            type="button"
            whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
            onClick={handleAdd}
            aria-label={`Add ${product.name} to bag`}
            className="flex flex-1 items-center justify-center gap-1.5 bg-[#4A3028] px-3 py-2.5 text-[10px] font-medium uppercase tracking-[0.18em] text-[#F7F1E9] transition-colors hover:bg-[#331F19]"
          >
            <AnimatePresence mode="wait" initial={false}>
              {justAdded ? (
                <motion.span
                  key="added"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16, ease: MICRO_EASE }}
                  className="inline-flex items-center gap-1.5"
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>Added</span>
                </motion.span>
              ) : (
                <motion.span
                  key="add"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16, ease: MICRO_EASE }}
                  className="inline-flex items-center gap-1.5"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add to Bag</span>
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </div>
      </div>

      {/* Product Meta */}
      <div className="mt-4 flex flex-1 flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#B99A62]">
              {product.categoryLabel}
            </span>
            <Link
              to={detailUrl}
              className="editorial-link text-[10px] font-medium uppercase tracking-[0.16em] text-[#81766F] transition-colors hover:text-[#4A3028]"
            >
              Product Details
            </Link>
          </div>

          <h3 className="mt-1.5 font-editorial text-2xl leading-snug text-[#4A3028]">
            <Link
              to={detailUrl}
              className="transition-colors hover:text-[#B99A62]"
            >
              {product.name}
            </Link>
          </h3>

          <p className="mt-1.5 text-xs font-medium text-[#4A3028]/80">
            {priceText}
          </p>
        </div>

        <motion.button
          type="button"
          whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
          onClick={handleAdd}
          aria-label={`Add ${product.name} to bag`}
          className="mt-4 flex w-full items-center justify-center gap-2 border border-[#4A3028]/25 bg-transparent px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#4A3028] transition-colors hover:border-[#4A3028] hover:bg-[#4A3028] hover:text-[#F7F1E9] md:hidden"
        >
          {justAdded ? (
            <>
              <Check className="h-3.5 w-3.5" />
              <span>Added to Bag</span>
            </>
          ) : (
            <>
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>Add to Bag</span>
            </>
          )}
        </motion.button>
      </div>
    </motion.article>
  );
}
