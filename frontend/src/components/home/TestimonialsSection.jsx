import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import { TESTIMONIALS } from "../../data/siteContent";
import { SectionHeading } from "../common/SectionHeading";
import { EDITORIAL_EASE } from "../animations/Reveal";

export function TestimonialsSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const prefersReducedMotion = useReducedMotion();

  const current = TESTIMONIALS[activeIndex];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % TESTIMONIALS.length);
  };

  return (
    <section className="border-b border-[#4A3028]/10 bg-[#FFFFFF]/55 py-20 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
        <div className="flex flex-col items-center text-center">
          <SectionHeading
            align="center"
            eyebrow="Kind Words · Placeholder Showcase"
            title="A little love from"
            italicWord="our customers."
          />
          <span className="mt-4 inline-block border border-[#B99A62]/45 bg-[#F7F1E9] px-3.5 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-[#81766F]">
            Temporary Placeholders — Genuine Customer Reviews Coming Soon
          </span>
        </div>

        <div className="mx-auto mt-12 max-w-3xl border border-[#4A3028]/12 bg-[#F7F1E9] px-6 py-10 sm:px-12 sm:py-14">
          <div className="flex justify-center text-[#B99A62]">
            <Quote className="h-7 w-7" strokeWidth={1.3} />
          </div>

          <div className="relative mt-6 min-h-[150px] flex items-center justify-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -10 }}
                transition={{ duration: 0.4, ease: EDITORIAL_EASE }}
                className="text-center"
              >
                <blockquote className="font-editorial text-2xl leading-relaxed text-[#4A3028] sm:text-[1.75rem]">
                  &ldquo;{current.quote}&rdquo;
                </blockquote>
                <div className="mt-6">
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#4A3028]">
                    {current.author}
                  </p>
                  <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-[#81766F]">
                    {current.occasion} · {current.product}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Carousel Controls */}
          <div className="mt-8 flex items-center justify-between border-t border-[#4A3028]/10 pt-6">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous testimonial"
              className="flex h-10 w-10 items-center justify-center border border-[#4A3028]/20 text-[#4A3028] transition-colors hover:bg-[#4A3028] hover:text-[#F7F1E9]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2.5" role="tablist" aria-label="Testimonial slides">
              {TESTIMONIALS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeIndex}
                  aria-label={`View placeholder testimonial ${idx + 1}`}
                  onClick={() => setActiveIndex(idx)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    idx === activeIndex
                      ? "w-8 bg-[#4A3028]"
                      : "w-2 bg-[#4A3028]/25 hover:bg-[#4A3028]/50"
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Next testimonial"
              className="flex h-10 w-10 items-center justify-center border border-[#4A3028]/20 text-[#4A3028] transition-colors hover:bg-[#4A3028] hover:text-[#F7F1E9]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
