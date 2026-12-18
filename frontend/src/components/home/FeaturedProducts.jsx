import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { PRODUCTS } from "../../data/products";
import { fetchFeaturedProducts } from "../../services/catalogueService";
import { SectionHeading } from "../common/SectionHeading";
import { ProductCard } from "../products/ProductCard";
import { ProductQuickViewModal } from "../common/ProductQuickViewModal";
import { StaggerContainer, StaggerItem } from "../animations/StaggerContainer";

export function FeaturedProducts() {
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [featured, setFeatured] = useState(() =>
    PRODUCTS.filter((p) => p.featured).slice(0, 4)
  );

  useEffect(() => {
    let active = true;
    fetchFeaturedProducts().then((items) => {
      if (active && Array.isArray(items) && items.length > 0) {
        setFeatured(items);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="border-y border-[#4A3028]/10 bg-[#FFFFFF]/55 py-20 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="Featured Creations"
            title="Loved by everyone."
            italicWord="Made by hand."
            subtitle="Small-batch pieces crafted with soft textures, thoughtful proportions, and lasting charm. Pricing shown as temporary placeholders pending official catalog rates."
          />

          <Link
            to="/products"
            className="group inline-flex items-center gap-2 self-start bg-[#4A3028] px-5 py-3 text-[11px] font-medium uppercase tracking-[0.2em] text-[#F7F1E9] transition-colors hover:bg-[#331F19] md:self-auto"
          >
            <span>Shop All Pieces</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <StaggerContainer
          key={featured.map((p) => p.id).join("-") || "empty"}
          stagger={0.12}
          className="mt-12 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4"
        >
          {featured.map((product) => (
            <StaggerItem key={product.id}>
              <ProductCard
                product={product}
                onQuickView={setQuickViewProduct}
              />
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>

      <ProductQuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </section>
  );
}
