import { Reveal } from "../animations/Reveal";

const MARQUEE_PHRASE =
  "HANDMADE WITH LOVE ✳ MADE WITH CARE ✳ CREATED TO DELIGHT ✳";

export function BrandMarquee() {
  const repeated = Array.from({ length: 6 }, (_, i) => (
    <span
      key={i}
      className="inline-flex shrink-0 items-center text-xs font-medium tracking-[0.28em] text-[#F7F1E9] sm:text-sm"
    >
      {MARQUEE_PHRASE}
    </span>
  ));

  return (
    <section className="overflow-hidden border-b border-[#4A3028]/12 bg-[#F7F1E9] pt-12 pb-10 sm:pt-16 sm:pb-12">
      <div className="mx-auto max-w-7xl px-4 text-center sm:px-8 lg:px-12">
        <Reveal y={16}>
          <p className="font-editorial-italic text-2xl text-[#4A3028] sm:text-3xl lg:text-4xl">
            Not just products. Little pieces of happiness.
          </p>
        </Reveal>
      </div>

      {/* Seamless Infinite Marquee Ribbon */}
      <div
        aria-label="Brand philosophy marquee"
        className="mt-8 overflow-hidden bg-[#4A3028] py-4 select-none"
      >
        <div className="animate-marquee">
          <div className="flex shrink-0 items-center gap-12 pr-12">
            {repeated}
          </div>
          <div
            className="flex shrink-0 items-center gap-12 pr-12"
            aria-hidden="true"
          >
            {repeated}
          </div>
        </div>
      </div>
    </section>
  );
}
