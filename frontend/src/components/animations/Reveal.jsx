import { motion, useReducedMotion } from "motion/react";
import { EDITORIAL_EASE } from "./variants";

export { EDITORIAL_EASE };

export function Reveal({
  children,
  className = "",
  delay = 0,
  duration = 0.78,
  y = 32,
  once = true,
  immediate = false,
}) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  const animProps = immediate
    ? {
        initial: { opacity: 0, y },
        animate: { opacity: 1, y: 0 },
      }
    : {
        initial: { opacity: 0, y },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once, amount: 0.12 },
      };

  return (
    <motion.div
      className={className}
      {...animProps}
      transition={{
        duration,
        delay,
        ease: EDITORIAL_EASE,
      }}
    >
      {children}
    </motion.div>
  );
}
