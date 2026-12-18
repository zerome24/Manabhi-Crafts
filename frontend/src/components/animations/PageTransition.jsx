import { motion, useReducedMotion } from "motion/react";
import { EDITORIAL_EASE } from "./Reveal";

export function PageTransition({ children }) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
    >
      {children}
    </motion.div>
  );
}
