import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  Check,
  Copy,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
} from "lucide-react";
import { EDITORIAL_EASE, MICRO_EASE } from "../components/animations/variants";
import { StaggerContainer, StaggerItem } from "../components/animations/StaggerContainer";
import { PRODUCTS, formatProductPrice } from "../data/products";
import {
  fetchProductBySlug,
  fetchProducts,
} from "../services/catalogueService";
import {
  buildWhatsAppUrl,
  formatProductEnquiryMessage,
} from "../services/whatsapp";
import { useCart } from "../context/CartContext";
import { useStoreSettings } from "../context/StoreSettingsContext";
import { ProductCard } from "../components/products/ProductCard";

export default function ProductDetail() {
  const { slug } = useParams();
  const { addItem } = useCart();
  const { whatsappBaseUrl } = useStoreSettings();
  const prefersReducedMotion = useReducedMotion();

  const [product, setProduct] = useState(
    () => PRODUCTS.find((p) => p.slug === slug || p.id === slug) || null
  );
  const [catalogueList, setCatalogueList] = useState(PRODUCTS);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    let active = true;
    const localMatch =
      PRODUCTS.find((p) => p.slug === slug || p.id === slug) || null;
    setProduct(localMatch);
    if (!localMatch) setIsLoading(true);

    fetchProductBySlug(slug)
      .then((apiProd) => {
        if (active) setProduct(apiProd);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    fetchProducts().then((res) => {
      if (active && res?.items?.length) setCatalogueList(res.items);
    });

    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    if (!product) return;
    document.title = `${product.name} — Manabhi Crafts`;
    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta && product.description) {
      descMeta.setAttribute("content", product.description);
    }
  }, [product]);

  const gallery = useMemo(() => {
    if (!product) return [];
    if (Array.isArray(product.gallery) && product.gallery.length > 0) {
      return product.gallery;
    }
    return [{ src: product.image, caption: product.name }];
  }, [product]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const [showEnquiryBox, setShowEnquiryBox] = useState(false);
  const [copiedEnquiry, setCopiedEnquiry] = useState(false);

  useEffect(() => {
    setActiveIndex(0);
    setQuantity(1);
    setJustAdded(false);
    setShowEnquiryBox(false);
    setCopiedEnquiry(false);
  }, [slug]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    const sameCategory = catalogueList.filter(
      (p) => p.category === product.category && p.id !== product.id
    );
    if (sameCategory.length >= 3) return sameCategory.slice(0, 3);
    const others = catalogueList.filter(
      (p) => p.id !== product.id && p.category !== product.category
    );
    return [...sameCategory, ...others].slice(0, 3);
  }, [product, catalogueList]);

  if (isLoading) {
    return (
      <section className="bg-[#F7F1E9] py-24 text-center">
        <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#81766F]">
          Loading creation...
        </p>
      </section>
    );
  }

  if (!product) {
    return (
      <section className="bg-[#F7F1E9] py-20 sm:py-28">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-8">
          <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#B99A62]">
            Catalogue
          </p>
          <h1 className="mt-3 font-editorial text-4xl text-[#4A3028] sm:text-5xl">
            Creation not found.
          </h1>
          <p className="mt-4 text-sm text-[#81766F]">
            The piece you are looking for may have moved or does not exist in
            the current catalogue.
          </p>
          <Link
            to="/products"
            className="mt-8 inline-flex items-center gap-2.5 bg-[#4A3028] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.2em] text-[#F7F1E9] transition-colors hover:bg-[#331F19]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to All Products</span>
          </Link>
        </div>
      </section>
    );
  }

  const activePhoto = gallery[activeIndex] || gallery[0];
  const priceText = formatProductPrice(product.price);
  const enquiryText = formatProductEnquiryMessage({
    productName: product.name,
    categoryLabel: product.categoryLabel,
    quantity,
    price: product.price,
  });
  const whatsappUrl = buildWhatsAppUrl(enquiryText, whatsappBaseUrl);

  const handleAddToBag = () => {
    addItem(product, quantity);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1800);
  };

  const handleCopyEnquiry = async () => {
    try {
      await navigator.clipboard.writeText(enquiryText);
      setCopiedEnquiry(true);
      setTimeout(() => setCopiedEnquiry(false), 2400);
    } catch {
      // Ignore clipboard errors in restricted environments
    }
  };

  return (
    <section className="bg-[#F7F1E9] pt-10 pb-20 sm:pt-14 sm:pb-24 lg:pb-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
        {/* Editorial Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-8 flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#81766F]"
        >
          <Link to="/products" className="transition-colors hover:text-[#4A3028]">
            Shop
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            to={`/products?category=${product.category}`}
            className="transition-colors hover:text-[#4A3028]"
          >
            {product.categoryLabel}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-[#4A3028]">{product.name}</span>
        </nav>

        {/* Main Split Layout */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
          {/* Left: Product Image Gallery */}
          <div className="lg:col-span-6">
            <div className="aspect-[4/5] w-full overflow-hidden border border-[#4A3028]/12 bg-[#EFE5D8]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.img
                  key={activePhoto.src}
                  src={activePhoto.src}
                  alt={activePhoto.caption || product.name}
                  initial={prefersReducedMotion ? false : { opacity: 0.4, scale: 1.02 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0.4 }}
                  transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
                  className="h-full w-full object-cover"
                />
              </AnimatePresence>
            </div>

            {activePhoto.caption && (
              <p className="mt-3 text-xs text-[#81766F]">
                {activePhoto.caption}
              </p>
            )}

            {gallery.length > 1 && (
              <div className="mt-4 flex flex-wrap items-center gap-3">
                {gallery.map((photo, idx) => (
                  <button
                    key={photo.src}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`View gallery image ${idx + 1}`}
                    aria-pressed={idx === activeIndex}
                    className={`h-20 w-20 overflow-hidden border transition-opacity ${
                      idx === activeIndex
                        ? "border-[#4A3028] opacity-100"
                        : "border-[#4A3028]/20 opacity-65 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={photo.src}
                      alt={photo.caption || `${product.name} view ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Product Info & Actions */}
          <div className="flex flex-col justify-between lg:col-span-6 lg:py-2">
            <div>
              <Link
                to={`/products?category=${product.category}`}
                className="inline-block text-[11px] font-medium uppercase tracking-[0.24em] text-[#B99A62] transition-colors hover:text-[#4A3028]"
              >
                {product.categoryLabel}
              </Link>

              <h1 className="mt-2 font-editorial text-4xl leading-[1.08] font-normal text-[#4A3028] sm:text-5xl">
                {product.name}
              </h1>

              {/* Price */}
              <div className="mt-5 flex flex-wrap items-center gap-3 border-b border-[#4A3028]/12 pb-6">
                <p className="font-editorial text-2xl text-[#4A3028] sm:text-3xl">
                  {priceText}
                </p>
                {product.price === null && (
                  <span className="border border-[#B99A62]/40 bg-white/75 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.18em] text-[#81766F]">
                    Confirmed on enquiry
                  </span>
                )}
              </div>

              {/* Description */}
              <p className="mt-6 text-sm leading-relaxed text-[#4A3028]/85 sm:text-base">
                {product.description}
              </p>

              {/* Specifications */}
              <dl className="mt-8 space-y-3 border-y border-[#4A3028]/12 py-5 text-xs">
                <div className="flex justify-between gap-4">
                  <dt className="uppercase tracking-[0.18em] text-[#81766F]">
                    Category
                  </dt>
                  <dd className="text-right font-medium text-[#4A3028]">
                    {product.categoryLabel}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="uppercase tracking-[0.18em] text-[#81766F]">
                    Format
                  </dt>
                  <dd className="text-right font-medium text-[#4A3028]">
                    {product.dimensions}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="uppercase tracking-[0.18em] text-[#81766F]">
                    Craft Details
                  </dt>
                  <dd className="text-right text-[#4A3028]">
                    {product.craftNote}
                  </dd>
                </div>
              </dl>

              {/* Quantity & Primary Actions */}
              <div className="mt-8 space-y-4">
                <div className="flex items-center gap-5">
                  <span className="text-xs font-medium uppercase tracking-[0.2em] text-[#81766F]">
                    Quantity
                  </span>
                  <div className="inline-flex items-center border border-[#4A3028]/25 bg-white">
                    <motion.button
                      type="button"
                      whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                      className="p-3 text-[#4A3028] transition-colors hover:bg-[#F7F1E9]"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </motion.button>
                    <span className="w-11 text-center text-sm font-medium text-[#4A3028]">
                      {quantity}
                    </span>
                    <motion.button
                      type="button"
                      whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
                      onClick={() => setQuantity((q) => q + 1)}
                      aria-label="Increase quantity"
                      className="p-3 text-[#4A3028] transition-colors hover:bg-[#F7F1E9]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </motion.button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <motion.button
                    type="button"
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
                    onClick={handleAddToBag}
                    className="flex items-center justify-center gap-2.5 bg-[#4A3028] px-6 py-4 text-xs font-medium uppercase tracking-[0.2em] text-[#F7F1E9] transition-colors hover:bg-[#331F19]"
                  >
                    {justAdded ? (
                      <>
                        <Check className="h-4 w-4" />
                        <span>Added to Bag</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="h-4 w-4" />
                        <span>Add to Bag</span>
                      </>
                    )}
                  </motion.button>

                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center gap-2.5 border border-[#4A3028] bg-transparent px-6 py-4 text-xs font-medium uppercase tracking-[0.2em] text-[#4A3028] transition-colors hover:bg-[#4A3028] hover:text-[#F7F1E9]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>WhatsApp Enquiry</span>
                  </a>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => setShowEnquiryBox((prev) => !prev)}
                    aria-expanded={showEnquiryBox}
                    className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#81766F] underline underline-offset-4 hover:text-[#4A3028]"
                  >
                    {showEnquiryBox
                      ? "Hide Enquiry Preview"
                      : "Preview Enquiry Message"}
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyEnquiry}
                    className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-[#4A3028] hover:text-[#B99A62]"
                  >
                    {copiedEnquiry ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy Message</span>
                      </>
                    )}
                  </button>
                </div>

                <AnimatePresence>
                  {justAdded && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.22, ease: MICRO_EASE }}
                      className="flex items-center justify-between border border-[#B99A62]/40 bg-white/80 px-4 py-3 text-xs"
                    >
                      <span className="text-[#4A3028]">
                        Added {quantity} × {product.name} to your bag.
                      </span>
                      <Link
                        to="/cart"
                        className="font-semibold uppercase tracking-[0.16em] text-[#4A3028] underline underline-offset-4 hover:text-[#B99A62]"
                      >
                        View Bag
                      </Link>
                    </motion.div>
                  )}
                </AnimatePresence>

                <AnimatePresence>
                  {showEnquiryBox && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.22, ease: MICRO_EASE }}
                      className="border border-[#B99A62]/45 bg-white/85 p-4 text-xs text-[#4A3028]"
                    >
                      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B99A62]">
                        WhatsApp Enquiry Preview
                      </p>
                      <pre className="mt-2 whitespace-pre-wrap font-sans text-xs leading-relaxed text-[#4A3028]/85">
                        {enquiryText}
                      </pre>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <div className="mt-10 border-t border-[#4A3028]/12 pt-5">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-[#81766F] transition-colors hover:text-[#4A3028]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to Catalogue</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Related Creations */}
        {relatedProducts.length > 0 && (
          <div className="mt-20 border-t border-[#4A3028]/15 pt-16 sm:mt-24">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#B99A62]">
                  Continue Exploring
                </p>
                <h2 className="mt-2 font-editorial text-3xl text-[#4A3028] sm:text-4xl">
                  More handmade{" "}
                  <span className="font-editorial-italic">creations.</span>
                </h2>
              </div>
              <Link
                to="/products"
                className="text-xs font-medium uppercase tracking-[0.2em] text-[#4A3028] underline underline-offset-4 hover:text-[#B99A62]"
              >
                View All Products
              </Link>
            </div>

            <StaggerContainer
              stagger={0.08}
              className="mt-10 grid grid-cols-1 gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3"
            >
              {relatedProducts.map((item) => (
                <StaggerItem key={item.id}>
                  <ProductCard product={item} />
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>
        )}
      </div>
    </section>
  );
}
