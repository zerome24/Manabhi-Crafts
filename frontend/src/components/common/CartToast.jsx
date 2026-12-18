import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { Check, ShoppingBag, X } from "lucide-react";
import { useEffect } from "react";
import { useCart } from "../../context/CartContext";
import { EDITORIAL_EASE } from "../animations/Reveal";

export function CartToast() {
  const { lastAddedProduct, dismissNotification } = useCart();

  useEffect(() => {
    if (!lastAddedProduct) return undefined;
    const timer = setTimeout(() => {
      dismissNotification();
    }, 3600);
    return () => clearTimeout(timer);
  }, [lastAddedProduct, dismissNotification]);

  return (
    <AnimatePresence>
      {lastAddedProduct && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.96 }}
          transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
          className="fixed bottom-20 right-5 z-[80] w-[calc(100vw-2.5rem)] max-w-sm border border-[#4A3028]/15 bg-[#F7F1E9] p-4 shadow-lg"
        >
          <div className="flex items-start gap-3.5">
            <img
              src={lastAddedProduct.image}
              alt={lastAddedProduct.name}
              className="h-16 w-14 shrink-0 object-cover"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#B99A62]">
                <Check className="h-3.5 w-3.5" />
                <span>Added to bag</span>
              </div>
              <p className="mt-1 truncate font-editorial text-lg text-[#4A3028]">
                {lastAddedProduct.name}
              </p>
              <Link
                to="/cart"
                onClick={dismissNotification}
                className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.16em] text-[#4A3028] underline underline-offset-4 transition-colors hover:text-[#B99A62]"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                View Shopping Bag
              </Link>
            </div>
            <button
              type="button"
              onClick={dismissNotification}
              aria-label="Close notification"
              className="p-1 text-[#81766F] transition-colors hover:text-[#4A3028]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
