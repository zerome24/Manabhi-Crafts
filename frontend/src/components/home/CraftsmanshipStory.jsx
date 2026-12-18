import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { ParallaxImage } from "../animations/ParallaxImage";
import { Reveal } from "../animations/Reveal";
import { TextReveal } from "../animations/TextReveal";

export function CraftsmanshipStory() {
  return (
    <section
      id="craftsmanship-story"
      className="bg-[#F7F1E9] py-20 sm:py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Parallax Editorial Photograph */}
          <div className="lg:col-span-6">
            <div className="relative">
              <div className="aspect-[4/3] w-full overflow-hidden border border-[#4A3028]/12 bg-[#EFE5D8]">
                <ParallaxImage
                  src="/images/banners/craftsmanship-studio.jpeg"
                  alt="Pair of sky-blue handmade daisy flower pots beside a wooden frame reading Small things Big happiness"
                  offset={28}
                  className="h-full w-full"
                />
              </div>

              {/* Editorial Caption Card */}
              <Reveal
                delay={0.2}
                y={20}
                className="mt-4 border-l-2 border-[#B99A62] pl-4 sm:mt-5"
              >
                <p className="font-editorial-italic text-lg text-[#4A3028]">
                  &ldquo;Handmade with love, made to make you smile.&rdquo;
                </p>
              </Reveal>
            </div>
          </div>

          {/* Brand Storytelling */}
          <div className="lg:col-span-6">
            <Reveal y={14}>
              <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#B99A62]">
                The Craftsmanship Story
              </p>
            </Reveal>

            <h2 className="mt-3 font-editorial text-4xl leading-[1.12] font-normal text-[#4A3028] sm:text-5xl lg:text-[3.4rem]">
              <TextReveal as="span">Every little detail</TextReveal>
              <TextReveal as="span" delay={0.12} className="font-editorial-italic">
                has a story.
              </TextReveal>
            </h2>

            <Reveal delay={0.18} y={18}>
              <div className="mt-6 space-y-4 text-sm leading-relaxed text-[#81766F] sm:text-base">
                <p>
                  At Manabhi Crafts, each floral creation, bouquet, accessory,
                  and gift is thoughtfully put together by hand—celebrating
                  warm textures, playful colour combinations, and personal
                  touches.
                </p>
                <p>
                  Guided by the belief that small things can bring big
                  happiness, our creations are made to brighten everyday spaces
                  and turn simple gestures into lasting keepsakes.
                </p>
              </div>
            </Reveal>

            <Reveal delay={0.28} y={18}>
              <div className="mt-8 flex flex-wrap items-center gap-6">
                <Link
                  to="/about"
                  className="group inline-flex items-center gap-3 border border-[#4A3028] bg-transparent px-7 py-3.5 text-xs font-medium uppercase tracking-[0.22em] text-[#4A3028] transition-colors hover:bg-[#4A3028] hover:text-[#F7F1E9]"
                >
                  <span>Our Story</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
