import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useIsMobileViewport } from "../../hooks/useIsMobileViewport";

/**
 * Scroll-linked vertical parallax image frame.
 * Automatically simplifies to static frame on mobile viewports and reduced motion.
 */
export function ParallaxImage({
  src,
  alt,
  className = "",
  imgClassName = "",
  offset = 32,
  loading = "lazy",
}) {
  const containerRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const isMobile = useIsMobileViewport();
  const disableParallax = Boolean(prefersReducedMotion || isMobile);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], [-offset, offset]);

  return (
    <div ref={containerRef} className={`overflow-hidden relative ${className}`}>
      <motion.img
        src={src}
        alt={alt}
        loading={loading}
        decoding="async"
        style={disableParallax ? undefined : { y, scale: 1.1 }}
        className={`h-full w-full object-cover will-change-transform ${imgClassName}`}
      />
    </div>
  );
}
