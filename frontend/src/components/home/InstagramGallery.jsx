import { ArrowUpRight } from "lucide-react";
import { InstagramIcon } from "../common/InstagramIcon";
import { INSTAGRAM_GALLERY } from "../../data/siteContent";
import { SITE_CONFIG } from "../../config/siteConfig";
import { SectionHeading } from "../common/SectionHeading";
import { ImageReveal } from "../animations/ImageReveal";
import { StaggerContainer, StaggerItem } from "../animations/StaggerContainer";

export function InstagramGallery() {
  return (
    <section className="bg-[#F7F1E9] py-20 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="Gallery · Instagram"
            title="Little moments."
            italicWord="Lots of creativity."
            subtitle="Explore colourful blooms, ribbon-tied bouquets, and pocket-sized creations shared on Instagram."
          />

          <a
            href={SITE_CONFIG.instagramUrl}
            target="_blank"
            rel="noreferrer"
            className="group inline-flex items-center gap-2.5 self-start border border-[#4A3028]/25 bg-white/70 px-5 py-3 text-xs font-medium uppercase tracking-[0.2em] text-[#4A3028] transition-colors hover:border-[#4A3028] hover:bg-[#4A3028] hover:text-[#F7F1E9] md:self-auto"
          >
            <InstagramIcon className="h-4 w-4" />
            <span>{SITE_CONFIG.instagramHandle}</span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </div>

        <StaggerContainer
          stagger={0.07}
          className="mt-12 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4 md:auto-rows-[250px] lg:auto-rows-[280px]"
        >
          {INSTAGRAM_GALLERY.map((item, idx) => (
            <StaggerItem key={item.id} className={item.span}>
              <a
                href={SITE_CONFIG.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className={`group relative block h-full overflow-hidden bg-[#EFE5D8] ${item.aspect}`}
              >
                <ImageReveal
                  src={item.image}
                  alt={item.caption}
                  delay={idx * 0.05}
                  className="h-full w-full"
                  imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                />
                <div className="pointer-events-none absolute inset-0 flex items-end bg-gradient-to-t from-[#331F19]/65 via-transparent to-transparent p-4 opacity-0 transition-opacity duration-400 group-hover:opacity-100">
                  <p className="font-editorial-italic text-base text-[#F7F1E9] sm:text-lg">
                    {item.caption}
                  </p>
                </div>
              </a>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
}
