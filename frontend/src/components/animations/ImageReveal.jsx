import { motion, useReducedMotion } from "motion/react";
import { EDITORIAL_EASE } from "./variants";

/**
 * Editorial curtain/clip-path image reveal with gentle de-zoom settling.
 */
export function ImageReveal({
  src,
  alt,
  className = "",
  imgClassName = "",
  delay = 0,
  duration = 1.05,
  immediate = false,
  loading = "lazy",
  fetchPriority,
  direction = "up",
}) {
  const prefersReducedMotion = useReducedMotion();

  const hiddenClip =
    direction === "left"
      ? "inset(0 100% 0 0)"
      : direction === "right"
        ? "inset(0 0 0 100%)"
        : "inset(0 0 100% 0)";

  if (prefersReducedMotion) {
    return (
      <div className={`overflow-hidden ${className}`}>
        <img
          src={src}
          alt={alt}
          loading={loading}
          decoding="async"
          fetchPriority={fetchPriority}
          className={`h-full w-full object-cover ${imgClassName}`}
        />
      </div>
    );
  }

  const clipAnim = immediate
    ? {
        initial: { clipPath: hiddenClip, opacity: 0.4 },
        animate: { clipPath: "inset(0% 0% 0% 0%)", opacity: 1 },
      }
    : {
        initial: { clipPath: hiddenClip, opacity: 0.4 },
        whileInView: { clipPath: "inset(0% 0% 0% 0%)", opacity: 1 },
        viewport: { once: true, amount: 0.12 },
      };

  const scaleAnim = immediate
    ? { initial: { scale: 1.14 }, animate: { scale: 1 } }
    : {
        initial: { scale: 1.14 },
        whileInView: { scale: 1 },
        viewport: { once: true, amount: 0.12 },
      };

  return (
    <motion.div
      className={`overflow-hidden ${className}`}
      {...clipAnim}
      transition={{ duration, delay, ease: EDITORIAL_EASE }}
    >
      <motion.img
        src={src}
        alt={alt}
        loading={loading}
        decoding="async"
        fetchPriority={fetchPriority}
        className={`h-full w-full object-cover will-change-transform ${imgClassName}`}
        {...scaleAnim}
        transition={{ duration: duration + 0.22, delay, ease: EDITORIAL_EASE }}
      />
    </motion.div>
  );
}
