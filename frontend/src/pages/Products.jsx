import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowUpDown, Search, X } from "lucide-react";
import { CATEGORIES, PRODUCTS } from "../data/products";
import { fetchCategories, fetchProducts } from "../services/catalogueService";
import { ProductCard } from "../components/products/ProductCard";
import { Reveal } from "../components/animations/Reveal";
import { TextReveal } from "../components/animations/TextReveal";
import { StaggerContainer, StaggerItem } from "../components/animations/StaggerContainer";
import { EDITORIAL_EASE } from "../components/animations/variants";

const SORT_OPTIONS = [
  { value: "featured", label: "Featured" },
  { value: "alpha-asc", label: "Alphabetical (A–Z)" },
  { value: "alpha-desc", label: "Alphabetical (Z–A)" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
];

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState(CATEGORIES);
  const [allProductsForCounts, setAllProductsForCounts] = useState(PRODUCTS);
  const [products, setProducts] = useState(PRODUCTS);

  const rawCategory = searchParams.get("category") || "all";
  const activeCategory = categories.some((c) => c.slug === rawCategory)
    ? rawCategory
    : "all";

  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("featured");

  useEffect(() => {
    let active = true;
    fetchCategories().then((cats) => {
      if (active && cats?.length) setCategories(cats);
    });
    fetchProducts({ category: "all", sort: "featured" }).then((res) => {
      if (active && res?.items) setAllProductsForCounts(res.items);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    fetchProducts({
      search: searchQuery,
      category: activeCategory,
      sort: sortBy,
    }).then((res) => {
      if (active && res?.items) setProducts(res.items);
    });
    return () => {
      active = false;
    };
  }, [activeCategory, searchQuery, sortBy]);

  const categoryCounts = useMemo(() => {
    const counts = { all: allProductsForCounts.length };
    for (const product of allProductsForCounts) {
      counts[product.category] = (counts[product.category] || 0) + 1;
    }
    return counts;
  }, [allProductsForCounts]);

  const currentCategoryInfo = useMemo(
    () => categories.find((c) => c.slug === activeCategory) || categories[0],
    [categories, activeCategory]
  );

  const hasAnyNumericPrices = useMemo(
    () =>
      allProductsForCounts.some(
        (p) => typeof p.price === "number" && Number.isFinite(p.price)
      ),
    [allProductsForCounts]
  );

  const filteredAndSortedProducts = products;

  const handleCategoryChange = (slug) => {
    if (slug === "all") {
      setSearchParams({});
    } else {
      setSearchParams({ category: slug });
    }
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setSortBy("featured");
    setSearchParams({});
  };

  const isFiltered = activeCategory !== "all" || searchQuery.trim() !== "";
  const isPriceSortWithoutPrices =
    (sortBy === "price-asc" || sortBy === "price-desc") && !hasAnyNumericPrices;

  return (
    <section className="bg-[#F7F1E9] pt-12 pb-20 sm:pt-16 sm:pb-24 lg:pt-20 lg:pb-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
        {/* Editorial Page Header */}
        <header className="max-w-3xl">
          <Reveal y={12} duration={0.55}>
            <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.26em] text-[#B99A62]">
              Manabhi Crafts · Catalogue
            </p>
          </Reveal>
          <TextReveal
            as="h1"
            immediate
            duration={0.85}
            className="font-editorial text-4xl leading-[1.08] font-normal text-[#4A3028] sm:text-5xl lg:text-[3.75rem]"
          >
            Objects of{" "}
            <span className="font-editorial-italic font-normal text-[#4A3028]/90">
              affection.
            </span>
          </TextReveal>
          <Reveal delay={0.12} y={14}>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#81766F] sm:text-base">
              Discover thoughtful handmade creations, designed to make everyday
              moments a little more special.
            </p>
          </Reveal>
          {activeCategory !== "all" && (
            <p className="mt-3 border-l-2 border-[#B99A62] pl-3.5 font-editorial-italic text-lg text-[#4A3028]">
              {currentCategoryInfo.name} — {currentCategoryInfo.description}
            </p>
          )}
        </header>

        {/* Category Filter Tabs, Search & Sort Controls */}
        <div className="mt-10 border-y border-[#4A3028]/15 py-5">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            {/* Category Filter Pills */}
            <nav
              aria-label="Product category filters"
              className="flex flex-wrap items-center gap-2"
            >
              {categories.map((category) => {
                const isActive = activeCategory === category.slug;
                const count = categoryCounts[category.slug] || 0;
                return (
                  <button
                    key={category.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => handleCategoryChange(category.slug)}
                    className={`relative border px-4 py-2 text-[11px] font-medium uppercase tracking-[0.18em] transition-colors duration-200 ${
                      isActive
                        ? "border-[#4A3028] text-[#F7F1E9]"
                        : "border-[#4A3028]/18 bg-white/65 text-[#4A3028] hover:border-[#4A3028] hover:bg-white"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="products-category-pill"
                        transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                        className="absolute inset-0 bg-[#4A3028]"
                      />
                    )}
                    <span className="relative z-10">{category.name}</span>
                    <span
                      className={`relative z-10 ml-1.5 text-[10px] ${
                        isActive ? "text-[#E9C9C6]" : "text-[#81766F]"
                      }`}
                    >
                      ({count})
                    </span>
                  </button>
                );
              })}
            </nav>

            {/* Search & Sort Controls */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#81766F]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search creations..."
                  aria-label="Search products"
                  className="w-full border border-[#4A3028]/20 bg-white/85 py-2.5 pr-9 pl-10 text-sm text-[#4A3028] placeholder:text-[#81766F]/70 transition-colors focus:border-[#4A3028] focus:bg-white focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search query"
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 p-1 text-[#81766F] hover:text-[#4A3028]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="relative w-full sm:w-52">
                <ArrowUpDown className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-[#81766F]" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  aria-label="Sort products"
                  className="w-full appearance-none border border-[#4A3028]/20 bg-white/85 py-2.5 pr-8 pl-9 text-xs font-medium uppercase tracking-[0.14em] text-[#4A3028] transition-colors focus:border-[#4A3028] focus:bg-white focus:outline-none"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Results Summary Bar */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#81766F]">
            <p>
              Showing{" "}
              <span className="font-medium text-[#4A3028]">
                {filteredAndSortedProducts.length}
              </span>{" "}
              of{" "}
              <span className="font-medium text-[#4A3028]">
                {allProductsForCounts.length}
              </span>{" "}
              creations
              {isPriceSortWithoutPrices && (
                <span className="ml-2 text-[#B99A62]">
                  · Prices are currently listed as Price on request.
                </span>
              )}
            </p>

            {isFiltered && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#4A3028] underline underline-offset-4 transition-colors hover:text-[#B99A62]"
              >
                Reset Filters
              </button>
            )}
          </div>
        </div>

        {/* Product Grid */}
        {filteredAndSortedProducts.length === 0 ? (
          <div className="mt-12 border border-[#4A3028]/12 bg-white/60 px-6 py-20 text-center">
            <p className="font-editorial text-3xl text-[#4A3028]">
              No creations matched your selection.
            </p>
            <p className="mt-2 text-sm text-[#81766F]">
              Try searching for &ldquo;daisy&rdquo;, &ldquo;tulip&rdquo;,
              &ldquo;panda&rdquo;, or switch back to All Products.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-6 border border-[#4A3028] px-6 py-3 text-xs font-medium uppercase tracking-[0.2em] text-[#4A3028] transition-colors hover:bg-[#4A3028] hover:text-[#F7F1E9]"
            >
              Show All Products
            </button>
          </div>
        ) : (
          <StaggerContainer
            key={activeCategory}
            immediate
            stagger={0.06}
            className="mt-12 grid grid-cols-1 gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3"
          >
            {filteredAndSortedProducts.map((product) => (
              <StaggerItem key={product.id}>
                <ProductCard product={product} />
              </StaggerItem>
            ))}
          </StaggerContainer>
        )}
      </div>
    </section>
  );
}
