import { useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AlertTriangle, X } from "lucide-react";
import {
  modalBackdropVariants,
  modalPanelVariants,
} from "../animations/variants";

export function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  isDanger = true,
  isBusy = false,
  onConfirm,
  onCancel,
  children,
}) {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape" && !isBusy) onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, isBusy, onCancel]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-dialog-title"
          variants={prefersReducedMotion ? undefined : modalBackdropVariants}
          initial={prefersReducedMotion ? false : "hidden"}
          animate="visible"
          exit="exit"
          className="fixed inset-0 z-[95] flex items-center justify-center bg-[#331F19]/55 p-4 backdrop-blur-[1px]"
          onClick={() => !isBusy && onCancel()}
        >
          <motion.div
            variants={prefersReducedMotion ? undefined : modalPanelVariants}
            initial={prefersReducedMotion ? false : "hidden"}
            animate="visible"
            exit="exit"
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md border border-[#4A3028]/15 bg-[#F7F1E9] p-6 text-[#4A3028] shadow-xl sm:p-7"
          >
            <button
              type="button"
              onClick={onCancel}
              disabled={isBusy}
              aria-label="Close confirmation dialog"
              className="absolute top-4 right-4 p-1.5 text-[#81766F] transition-colors hover:text-[#4A3028]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#B99A62]/40 bg-white text-[#B99A62]">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h3
                  id="confirm-dialog-title"
                  className="font-editorial text-2xl text-[#4A3028]"
                >
                  {title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#81766F]">
                  {message}
                </p>
              </div>
            </div>

            {children && <div className="mt-4">{children}</div>}

            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button
                type="button"
                disabled={isBusy}
                onClick={onCancel}
                className="border border-[#4A3028]/25 bg-white px-4 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-[#4A3028] transition-colors hover:border-[#4A3028]"
              >
                {cancelLabel}
              </button>
              <button
                type="button"
                disabled={isBusy}
                onClick={onConfirm}
                className={`px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-white transition-colors disabled:opacity-60 ${
                  isDanger
                    ? "bg-red-800 hover:bg-red-900"
                    : "bg-[#4A3028] hover:bg-[#331F19]"
                }`}
              >
                {isBusy ? "Processing..." : confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
