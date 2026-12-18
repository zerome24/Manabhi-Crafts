import { motion, useReducedMotion } from "motion/react";
import { EDITORIAL_EASE } from "./variants";

const containerVariants = {
  hidden: {},
  visible: (stagger = 0.1) => ({
    transition: {
      staggerChildren: stagger,
    },
  }),
};

const itemVariants = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.72,
      ease: EDITORIAL_EASE,
    },
  },
};

export function StaggerContainer({
  children,
  className = "",
  stagger = 0.1,
  immediate = false,
}) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  const animProps = immediate
    ? { initial: "hidden", animate: "visible" }
    : {
        initial: "hidden",
        whileInView: "visible",
        viewport: { once: true, amount: "some" },
      };

  return (
    <motion.div
      className={className}
      variants={containerVariants}
      custom={stagger}
      {...animProps}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className = "" }) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div className={className} variants={itemVariants}>
      {children}
    </motion.div>
  );
}
