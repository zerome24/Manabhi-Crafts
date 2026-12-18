import { useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowRight, Sparkles } from "lucide-react";
import { EDITORIAL_EASE } from "../animations/Reveal";
import { TextReveal } from "../animations/TextReveal";
import { ImageReveal } from "../animations/ImageReveal";
import { MagneticButton } from "../animations/MagneticButton";
import { useIsMobileViewport } from "../../hooks/useIsMobileViewport";

export function HeroSection() {
  const navigate = useNavigate();
  const heroRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const isMobile = useIsMobileViewport();
  const simplifyMotion = Boolean(prefersReducedMotion || isMobile);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const primaryParallax = useTransform(scrollYProgress, [0, 1], [0, 82]);
  const insetParallax = useTransform(scrollYProgress, [0, 1], [0, -54]);
  const floatingRotate = useTransform(scrollYProgress, [0, 1], [0, 18]);

  return (
    <section
      ref={heroRef}
      className="relative overflow-hidden border-b border-[#4A3028]/10 bg-[#F7F1E9] pt-8 pb-16 sm:pt-12 sm:pb-24 lg:pt-14 lg:pb-28"
    >
      {/* Subtle ambient editorial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-[#E9C9C6]/25 blur-3xl"
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Editorial Column */}
          <div className="relative z-10 lg:col-span-6 lg:pr-6">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EDITORIAL_EASE }}
              className="mb-6 inline-flex items-center gap-2.5 border border-[#B99A62]/40 bg-white/60 px-3.5 py-1.5"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#B99A62]" />
              <span className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#4A3028]">
                Manabhi Crafts · Handmade With Love
              </span>
            </motion.div>

            <h1 className="font-editorial text-5xl leading-[1.08] font-normal text-[#4A3028] sm:text-6xl lg:text-[4.5rem] xl:text-[5.1rem]">
              <TextReveal as="span" immediate delay={0.12} duration={0.9}>
                Small things.
              </TextReveal>
              <TextReveal
                as="span"
                immediate
                delay={0.28}
                duration={0.95}
                className="font-editorial-italic mt-1 text-[#4A3028]"
              >
                Big happiness.
              </TextReveal>
            </h1>

            <motion.p
              initial={simplifyMotion ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.45, ease: EDITORIAL_EASE }}
              className="mt-7 max-w-md text-base leading-relaxed text-[#81766F] sm:text-lg"
            >
              Thoughtfully handcrafted creations that bring a little more joy to
              everyday life.
            </motion.p>

            {/* Primary & Secondary CTAs */}
            <motion.div
              initial={simplifyMotion ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.58, ease: EDITORIAL_EASE }}
              className="mt-9 flex flex-wrap items-center gap-5"
            >
              <MagneticButton
                onClick={() => navigate("/products")}
                className="group inline-flex items-center gap-3.5 bg-[#4A3028] px-7 py-4 text-xs font-medium uppercase tracking-[0.22em] text-[#F7F1E9] transition-colors hover:bg-[#331F19]"
              >
                <span>Explore Collection</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1.5" />
              </MagneticButton>

              <a
                href="#craftsmanship-story"
                className="inline-flex items-center gap-2 border-b border-[#4A3028]/35 pb-1 text-xs font-medium uppercase tracking-[0.22em] text-[#4A3028] transition-colors hover:border-[#B99A62] hover:text-[#B99A62]"
              >
                <span>Our Craft</span>
              </a>
            </motion.div>

            {/* Editorial craft pillars (grounded in actual product range) */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.65, ease: EDITORIAL_EASE }}
              className="mt-12 grid max-w-md grid-cols-3 gap-4 border-t border-[#4A3028]/12 pt-6"
            >
              <div>
                <p className="font-editorial text-xl text-[#4A3028] sm:text-2xl">
                  Floral
                </p>
                <p className="mt-0.5 text-[10px] uppercase tracking-[0.18em] text-[#81766F]">
                  Pots &amp; Garlands
                </p>
              </div>
              <div>
                <p className="font-editorial text-xl text-[#4A3028] sm:text-2xl">
                  Bouquets
                </p>
                <p className="mt-0.5 text-[10px] uppercase tracking-[0.18em] text-[#81766F]">
                  Ribbon Wrapped
                </p>
              </div>
              <div>
                <p className="font-editorial text-xl text-[#4A3028] sm:text-2xl">
                  Charms
                </p>
                <p className="mt-0.5 text-[10px] uppercase tracking-[0.18em] text-[#81766F]">
                  Gifts &amp; Keychains
                </p>
              </div>
            </motion.div>
          </div>

          {/* Right Split-Screen Photography Composition */}
          <div className="relative lg:col-span-6">
            <div className="relative mx-auto max-w-xl lg:max-w-none">
              {/* Floating decorative seal */}
              <motion.div
                aria-hidden="true"
                style={prefersReducedMotion ? undefined : { rotate: floatingRotate }}
                animate={prefersReducedMotion ? undefined : { y: [0, -7, 0] }}
                transition={{
                  duration: 6,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="pointer-events-none absolute -top-5 -right-2 z-20 hidden h-24 w-24 items-center justify-center rounded-full border border-[#B99A62]/50 bg-[#F7F1E9]/95 p-2 text-center shadow-sm sm:flex"
              >
                <div className="flex flex-col items-center">
                  <Sparkles className="h-3.5 w-3.5 text-[#B99A62]" />
                  <span className="mt-1 text-[8px] font-semibold uppercase tracking-[0.22em] text-[#4A3028]">
                    Handmade
                  </span>
                  <span className="font-editorial-italic text-xs text-[#81766F]">
                    with love
                  </span>
                </div>
              </motion.div>

              {/* Main Hero Image */}
              <motion.div
                style={simplifyMotion ? undefined : { y: primaryParallax }}
                className="relative ml-auto w-[92%] sm:w-[88%] lg:w-[92%]"
              >
                <ImageReveal
                  immediate
                  delay={0.15}
                  duration={1.05}
                  loading="eager"
                  fetchPriority="high"
                  src="/images/banners/hero-daisy-collection.jpeg"
                  alt="Manabhi Crafts handcrafted colourful daisy flower pots arranged in warm sunlight"
                  className="aspect-[4/3] w-full border border-[#4A3028]/10 bg-[#EFE5D8]"
                />
              </motion.div>

              {/* Overlapping Asymmetric Inset Portrait */}
              <motion.div
                style={simplifyMotion ? undefined : { y: insetParallax }}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 44 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.95, delay: 0.48, ease: EDITORIAL_EASE }}
                className="relative -mt-14 w-[48%] border-4 border-[#F7F1E9] bg-[#EFE5D8] shadow-md sm:-mt-22 sm:w-[42%] lg:-ml-6"
              >
                <div className="aspect-[3/4] w-full overflow-hidden">
                  <img
                    src="/images/products/pink-tulip-bouquet.jpeg"
                    alt="Blush pink handmade tulip bouquet tied with satin ribbon"
                    loading="eager"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="bg-white/95 px-3 py-2.5">
                  <p className="text-[9px] font-medium uppercase tracking-[0.22em] text-[#B99A62]">
                    Handmade Bouquet
                  </p>
                  <p className="font-editorial text-sm text-[#4A3028] sm:text-base">
                    Blush Pink Tulips
                  </p>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
