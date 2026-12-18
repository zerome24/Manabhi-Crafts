/**
 * Centralized Motion for React variants and timing curves for Manabhi Crafts.
 * Designed for GPU-friendly transform/opacity transitions.
 */

export const EDITORIAL_EASE = [0.22, 1, 0.36, 1];
export const MICRO_EASE = [0.25, 1, 0.5, 1];

export const VIEWPORT_ONCE = { once: true, amount: 0.16 };

export const fadeUpVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.65,
      delay,
      ease: EDITORIAL_EASE,
    },
  }),
};

export const staggerContainerVariants = {
  hidden: {},
  visible: (stagger = 0.08) => ({
    transition: {
      staggerChildren: stagger,
    },
  }),
};

export const staggerItemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.62,
      ease: EDITORIAL_EASE,
    },
  },
};

export const modalBackdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.22 } },
  exit: { opacity: 0, transition: { duration: 0.18 } },
};

export const modalPanelVariants = {
  hidden: { opacity: 0, y: 16, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.32, ease: EDITORIAL_EASE },
  },
  exit: {
    opacity: 0,
    y: 12,
    scale: 0.98,
    transition: { duration: 0.2, ease: MICRO_EASE },
  },
};
