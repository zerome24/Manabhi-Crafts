import { useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

/**
 * Subtle magnetic hover interaction for primary editorial CTAs.
 * Automatically degrades cleanly on touch devices and reduced-motion preferences.
 */
export function MagneticButton({
  children,
  className = "",
  strength = 0.22,
  onClick,
  type = "button",
  ariaLabel,
  ...props
}) {
  const buttonRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const [coords, setCoords] = useState({ x: 0, y: 0 });

  const handlePointerMove = (e) => {
    if (prefersReducedMotion || e.pointerType === "touch") return;
    const rect = buttonRef.current?.getBoundingClientRect();
    if (!rect) return;
    const relX = e.clientX - (rect.left + rect.width / 2);
    const relY = e.clientY - (rect.top + rect.height / 2);
    setCoords({ x: relX * strength, y: relY * strength });
  };

  const handlePointerLeave = () => {
    setCoords({ x: 0, y: 0 });
  };

  return (
    <motion.button
      ref={buttonRef}
      type={type}
      aria-label={ariaLabel}
      onClick={onClick}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      animate={prefersReducedMotion ? undefined : { x: coords.x, y: coords.y }}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
      transition={{ type: "spring", stiffness: 260, damping: 20, mass: 0.5 }}
      className={className}
      {...props}
    >
      {children}
    </motion.button>
  );
}
