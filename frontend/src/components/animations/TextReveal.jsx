import { motion, useReducedMotion } from "motion/react";
import { EDITORIAL_EASE } from "./Reveal";

/**
 * Masked editorial line/heading reveal that slides text smoothly out of an overflow mask.
 * Keeps semantic heading tags valid and prevents descender clipping with generous vertical padding.
 */
export function TextReveal({
  children,
  as: Component = "div",
  className = "",
  delay = 0,
  duration = 0.85,
  immediate = false,
}) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <Component className={className}>{children}</Component>;
  }

  const animationProps = immediate
    ? {
        initial: { y: "105%", opacity: 0 },
        animate: { y: "0%", opacity: 1 },
      }
    : {
        initial: { y: "105%", opacity: 0 },
        whileInView: { y: "0%", opacity: 1 },
        viewport: { once: true, amount: 0.2 },
      };

  const wrapperClass =
    Component === "span"
      ? `block overflow-hidden pb-[0.08em] -mb-[0.08em] ${className}`
      : `overflow-hidden pb-[0.08em] -mb-[0.08em] ${className}`;

  return (
    <Component className={wrapperClass}>
      <motion.span
        className="block"
        {...animationProps}
        transition={{
          duration,
          delay,
          ease: EDITORIAL_EASE,
        }}
      >
        {children}
      </motion.span>
    </Component>
  );
}
