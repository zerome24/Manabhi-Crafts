import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { CATEGORIES } from "../../data/products";
import { SectionHeading } from "../common/SectionHeading";
import { ImageReveal } from "../animations/ImageReveal";
import { StaggerContainer, StaggerItem } from "../animations/StaggerContainer";
import { EDITORIAL_EASE } from "../animations/Reveal";

export function CollectionGrid() {
  const collections = CATEGORIES.filter((c) => c.id !== "all");
  const prefersReducedMotion = useReducedMotion();

  return (
    <section className="bg-[#F7F1E9] py-20 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="Shop By Collection"
            title="Find something"
            italicWord="handmade with love."
            subtitle="Explore four handcrafted categories spanning floral creations, handmade bouquets, cute accessories, and thoughtful gifts."
          />

          <Link
            to="/products"
            className="inline-flex items-center gap-2 self-start border-b border-[#4A3028]/30 pb-1 text-xs font-medium uppercase tracking-[0.22em] text-[#4A3028] transition-colors hover:border-[#B99A62] hover:text-[#B99A62] md:self-auto"
          >
            <span>View Full Catalogue</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <StaggerContainer
          stagger={0.11}
          className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4 lg:gap-7"
        >
          {collections.map((collection, index) => (
            <StaggerItem
              key={collection.id}
              className={index % 2 === 1 ? "lg:mt-10" : ""}
            >
              <motion.div
                whileHover={prefersReducedMotion ? undefined : { y: -6 }}
                transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
              >
                <Link
                  to={`/products?category=${collection.slug}`}
                  className="group block"
                >
                  <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#EFE5D8]">
                    <ImageReveal
                      src={collection.image}
                      alt={collection.name}
                      delay={index * 0.08}
                      className="h-full w-full"
                      imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#331F19]/45 via-transparent to-transparent opacity-60 transition-opacity duration-500 group-hover:opacity-80"
                    />
                    <span className="pointer-events-none absolute top-3.5 left-3.5 bg-[#F7F1E9]/92 px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.22em] text-[#4A3028] opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                      Explore
                    </span>
                    <div className="absolute right-4 bottom-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#F7F1E9]/92 text-[#4A3028] transition-all duration-300 group-hover:scale-110 group-hover:bg-[#4A3028] group-hover:text-[#F7F1E9]">
                      <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                  </div>

                  <div className="relative mt-4 border-b border-[#4A3028]/15 pb-4">
                    <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#B99A62]">
                      0{index + 1} · Collection
                    </p>
                    <h3 className="mt-1.5 font-editorial text-2xl text-[#4A3028] transition-colors duration-300 group-hover:text-[#B99A62] sm:text-[1.7rem]">
                      {collection.name}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#81766F]">
                      {collection.tagline}
                    </p>
                    <span
                      aria-hidden="true"
                      className="absolute bottom-[-1px] left-0 h-[1.5px] w-full origin-left scale-x-0 bg-[#B99A62] transition-transform duration-500 ease-out group-hover:scale-x-100"
                    />
                  </div>
                </Link>
              </motion.div>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
}
