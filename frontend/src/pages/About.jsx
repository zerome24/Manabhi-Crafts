import { Link } from "react-router-dom";
import { ArrowRight, Heart, Sparkles, Sun } from "lucide-react";
import { SectionHeading } from "../components/common/SectionHeading";
import { ImageReveal } from "../components/animations/ImageReveal";
import { Reveal } from "../components/animations/Reveal";
import { StaggerContainer, StaggerItem } from "../components/animations/StaggerContainer";

const PILLARS = [
  {
    icon: Heart,
    title: "Handmade With Love",
    description:
      "Every floral arrangement, bouquet, and miniature accessory is crafted by hand with care and attention to detail.",
  },
  {
    icon: Sun,
    title: "Everlasting Florals",
    description:
      "Designed as cheerful decorative pieces and bouquets that hold their colour and shape day after day.",
  },
  {
    icon: Sparkles,
    title: "Thoughtful Gifting",
    description:
      "Made to bring warmth and a personal touch to celebrations, desks, and everyday keepsakes.",
  },
];

export default function About() {
  return (
    <section className="bg-[#F7F1E9] py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <SectionHeading
                eyebrow="About Manabhi Crafts"
                title="Small things crafted to spark"
                italicWord="big happiness."
                subtitle="Manabhi Crafts brings together handmade crafts, floral creations, cute accessories, and thoughtful gifts made with love."
              />
              <Reveal delay={0.2} y={16}>
                <p className="mt-6 text-sm leading-relaxed text-[#81766F] sm:text-base">
                  From potted daisy blooms and ribbon-tied tulip bouquets to
                  playful keychains and pearl-accented garlands, every piece is
                  created to add a little more joy to everyday life.
                </p>
              </Reveal>
              <Reveal delay={0.28} y={16}>
                <Link
                  to="/products"
                  className="mt-8 inline-flex items-center gap-3 bg-[#4A3028] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.22em] text-[#F7F1E9] transition-colors hover:bg-[#331F19]"
                >
                  <span>Explore The Collection</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Reveal>
            </div>

            <div className="lg:col-span-6">
              <ImageReveal
                immediate
                src="/images/banners/craftsmanship-studio.jpeg"
                alt="Handcrafted blue daisy flower pots on a sunlit table"
                className="aspect-[4/3] w-full border border-[#4A3028]/12"
              />
            </div>
          </div>

          <StaggerContainer className="mt-20 grid grid-cols-1 gap-8 border-t border-[#4A3028]/12 pt-16 md:grid-cols-3">
            {PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <StaggerItem
                  key={pillar.title}
                  className="border border-[#4A3028]/10 bg-white/60 p-8"
                >
                  <Icon className="h-5 w-5 text-[#B99A62]" strokeWidth={1.6} />
                  <h2 className="mt-4 font-editorial text-2xl text-[#4A3028]">
                    {pillar.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#81766F]">
                    {pillar.description}
                  </p>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        </div>
      </section>
  );
}
