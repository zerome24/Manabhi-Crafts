import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { EDITORIAL_EASE, MICRO_EASE } from "../components/animations/variants";
import { TextReveal } from "../components/animations/TextReveal";
import { Reveal } from "../components/animations/Reveal";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Info,
  MessageCircle,
  Minus,
  Plus,
  Trash2,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useStoreSettings } from "../context/StoreSettingsContext";
import { formatProductPrice } from "../data/products";
import {
  buildWhatsAppUrl,
  formatOrderMessage,
  openWhatsAppChat,
} from "../services/whatsapp";
import { submitOrderEnquiry } from "../services/orderService";

export default function Cart() {
  const { user } = useAuth();
  const { whatsappBaseUrl } = useStoreSettings();
  const prefersReducedMotion = useReducedMotion();
  const {
    items,
    totalCount,
    hasUnpricedItems,
    allItemsPriced,
    numericSubtotal,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  const [customerName, setCustomerName] = useState(user?.fullName || "");
  const [deliveryLocation, setDeliveryLocation] = useState(user?.address || "");

  useEffect(() => {
    if (user?.fullName) {
      setCustomerName((prev) => prev || user.fullName);
    }
    if (user?.address) {
      setDeliveryLocation((prev) => prev || user.address);
    }
  }, [user]);
  const [additionalMessage, setAdditionalMessage] = useState("");
  const [errors, setErrors] = useState({});
  const [whatsappOpened, setWhatsappOpened] = useState(false);
  const [savedOrderRef, setSavedOrderRef] = useState(null);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const nameInputRef = useRef(null);
  const locationInputRef = useRef(null);
  const checkoutFormRef = useRef(null);

  const orderMessage = useMemo(
    () =>
      formatOrderMessage({
        customerName: customerName || "[Your Name]",
        deliveryLocation: deliveryLocation || "[Your Delivery Location]",
        additionalMessage,
        items,
      }),
    [customerName, deliveryLocation, additionalMessage, items]
  );

  const validateCustomerForm = () => {
    const nextErrors = {};
    if (!customerName.trim()) {
      nextErrors.customerName = "Please enter your name.";
    }
    if (!deliveryLocation.trim()) {
      nextErrors.deliveryLocation =
        "Please enter your delivery location or address.";
    }
    setErrors(nextErrors);

    if (nextErrors.customerName) {
      nameInputRef.current?.focus();
      checkoutFormRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
      return false;
    }
    if (nextErrors.deliveryLocation) {
      locationInputRef.current?.focus();
      checkoutFormRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
      return false;
    }
    return true;
  };

  const handleOrderViaWhatsApp = (e) => {
    if (e) e.preventDefault();
    if (items.length === 0) return;
    if (!validateCustomerForm()) return;

    const finalMessage = formatOrderMessage({
      customerName,
      deliveryLocation,
      additionalMessage,
      items,
    });

    openWhatsAppChat(finalMessage, whatsappBaseUrl);
    setWhatsappOpened(true);

    // Record pending enquiry on backend if VITE_API_URL is active
    submitOrderEnquiry({
      customerName,
      customerPhone: user?.phone || null,
      deliveryAddress: deliveryLocation,
      additionalMessage,
      items,
    })
      .then((order) => {
        if (order?.id) setSavedOrderRef(order.id);
      })
      .catch(() => {
        // Offline / backend unavailable; WhatsApp enquiry already opened cleanly
      });
  };

  const handleCopySummary = async () => {
    if (!validateCustomerForm()) return;
    const finalMessage = formatOrderMessage({
      customerName,
      deliveryLocation,
      additionalMessage,
      items,
    });
    try {
      await navigator.clipboard.writeText(finalMessage);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2500);
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  };

  const previewUrl = buildWhatsAppUrl(orderMessage, whatsappBaseUrl);

  return (
    <section
      className={`bg-[#F7F1E9] pt-12 sm:pt-16 lg:pt-20 ${
        items.length > 0 ? "pb-32 lg:pb-24" : "pb-20 sm:pb-24"
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
        {/* Editorial Page Header */}
        <header className="max-w-3xl">
          <Reveal y={12} duration={0.5}>
            <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.26em] text-[#B99A62]">
              Shopping Bag
            </p>
          </Reveal>
          <TextReveal
            as="h1"
            immediate
            duration={0.8}
            className="font-editorial text-4xl leading-[1.08] font-normal text-[#4A3028] sm:text-5xl lg:text-[3.5rem]"
          >
            Your little{" "}
            <span className="font-editorial-italic font-normal text-[#4A3028]/90">
              collection.
            </span>
          </TextReveal>
          <Reveal delay={0.1} y={12}>
            <p className="mt-4 text-sm text-[#81766F] sm:text-base">
              {totalCount === 0
                ? "Select handmade creations to prepare an order enquiry."
                : `${totalCount} handcrafted item${totalCount === 1 ? "" : "s"} currently in your bag.`}
            </p>
          </Reveal>
        </header>

        {items.length === 0 ? (
          /* Elegant Empty-Cart State */
          <div className="mt-12 border border-[#4A3028]/14 bg-white/70 px-6 py-14 sm:px-12 sm:py-20">
            <div className="mx-auto flex max-w-lg flex-col items-center text-center">
              <div className="relative mb-7">
                <div className="h-52 w-44 overflow-hidden rounded-t-full border border-[#4A3028]/15 bg-[#EFE5D8] sm:h-60 sm:w-48">
                  <img
                    src="/images/products/pink-tulip-bouquet.jpeg"
                    alt="Handmade blush pink tulip bouquet"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="mx-auto -mt-6 flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border-2 border-[#F7F1E9] bg-[#F7F1E9] shadow-sm">
                  <img
                    src="/images/logo/manabhi-logo.png"
                    alt="Manabhi Crafts logo"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>

              <h2 className="font-editorial text-3xl text-[#4A3028] sm:text-4xl">
                Your bag is waiting for something lovely.
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-[#81766F]">
                Explore handmade floral pots, ribbon-wrapped bouquets, cute
                keychain companions, and thoughtful gifts crafted with love.
              </p>

              <Link
                to="/products"
                className="mt-8 inline-flex items-center gap-3 bg-[#4A3028] px-7 py-4 text-xs font-medium uppercase tracking-[0.22em] text-[#F7F1E9] transition-colors hover:bg-[#331F19]"
              >
                <span>Explore Collection</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        ) : (
          /* Active Cart Split Layout */
          <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Column: Cart Line Items */}
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#4A3028]/15 pb-3.5">
                <Link
                  to="/products"
                  className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-[#4A3028] transition-colors hover:text-[#B99A62]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Continue Shopping</span>
                </Link>

                <button
                  type="button"
                  onClick={clearCart}
                  className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#81766F] underline underline-offset-4 transition-colors hover:text-[#4A3028]"
                >
                  Clear Bag
                </button>
              </div>

              <ul className="divide-y divide-[#4A3028]/12">
                <AnimatePresence initial={false}>
                  {items.map((item) => {
                    const hasValidPrice =
                      typeof item.price === "number" &&
                      Number.isFinite(item.price);
                    const unitPriceText = formatProductPrice(item.price);
                    const itemTotalText = hasValidPrice
                      ? formatProductPrice(item.price * item.quantity)
                      : "Price on request";

                    return (
                      <motion.li
                        key={item.id}
                        layout={!prefersReducedMotion}
                        initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={prefersReducedMotion ? undefined : { opacity: 0, x: -16 }}
                        transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                        className="flex flex-col gap-5 py-6 sm:flex-row sm:items-stretch"
                      >
                      <Link
                        to={`/products/${item.slug || item.id}`}
                        className="h-44 w-full shrink-0 overflow-hidden border border-[#4A3028]/10 bg-[#EFE5D8] sm:h-32 sm:w-28"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.03]"
                        />
                      </Link>

                      <div className="flex flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#B99A62]">
                              {item.categoryLabel}
                            </p>
                            <h2 className="mt-1 font-editorial text-2xl leading-snug text-[#4A3028]">
                              <Link
                                to={`/products/${item.slug || item.id}`}
                                className="transition-colors hover:text-[#B99A62]"
                              >
                                {item.name}
                              </Link>
                            </h2>
                            <p className="mt-1 text-xs text-[#81766F]">
                              Unit Price:{" "}
                              <span className="font-medium text-[#4A3028]">
                                {unitPriceText}
                              </span>
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeItem(item.id)}
                            aria-label={`Remove ${item.name} from bag`}
                            className="inline-flex items-center gap-1.5 p-1.5 text-[11px] uppercase tracking-[0.16em] text-[#81766F] transition-colors hover:text-[#4A3028]"
                          >
                            <Trash2 className="h-4 w-4" />
                            <span className="hidden sm:inline">Remove</span>
                          </button>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                          {/* Quantity Stepper */}
                          <div className="inline-flex items-center border border-[#4A3028]/20 bg-white">
                            <motion.button
                              type="button"
                              whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
                              disabled={item.quantity <= 1}
                              onClick={() =>
                                updateQuantity(item.id, item.quantity - 1)
                              }
                              aria-label={`Decrease quantity of ${item.name}`}
                              className="p-2.5 text-[#4A3028] transition-colors hover:bg-[#F7F1E9] disabled:cursor-not-allowed disabled:opacity-35"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </motion.button>
                            <span
                              aria-label={`Quantity of ${item.name}`}
                              className="w-10 text-center text-xs font-semibold text-[#4A3028]"
                            >
                              {item.quantity}
                            </span>
                            <motion.button
                              type="button"
                              whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
                              disabled={item.quantity >= 99}
                              onClick={() =>
                                updateQuantity(item.id, item.quantity + 1)
                              }
                              aria-label={`Increase quantity of ${item.name}`}
                              className="p-2.5 text-[#4A3028] transition-colors hover:bg-[#F7F1E9] disabled:cursor-not-allowed disabled:opacity-35"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </motion.button>
                          </div>

                          {/* Item Total */}
                          <div className="text-right">
                            <span className="block text-[10px] uppercase tracking-[0.18em] text-[#81766F]">
                              Item Total
                            </span>
                            <span className="font-editorial text-xl text-[#4A3028]">
                              {itemTotalText}
                            </span>
                          </div>
                        </div>
                      </div>
                    </motion.li>
                  );
                })}
                </AnimatePresence>
              </ul>
            </div>

            {/* Right Column: Customer Details, Order Summary & WhatsApp Ordering */}
            <div className="lg:col-span-5" ref={checkoutFormRef}>
              <form
                onSubmit={handleOrderViaWhatsApp}
                noValidate
                className="border border-[#4A3028]/15 bg-white/85 p-6 sm:p-8"
              >
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B99A62]">
                  Order Summary &amp; Details
                </p>
                <h2 className="mt-1.5 font-editorial text-3xl text-[#4A3028]">
                  Complete Your Enquiry
                </h2>

                {/* Customer Details Fields */}
                <div className="mt-6 space-y-4 border-b border-[#4A3028]/12 pb-6">
                  <div>
                    <label
                      htmlFor="customer-name"
                      className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#4A3028]"
                    >
                      Customer Name <span className="text-[#B99A62]">*</span>
                    </label>
                    <input
                      ref={nameInputRef}
                      id="customer-name"
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => {
                        setCustomerName(e.target.value);
                        if (errors.customerName) {
                          setErrors((prev) => ({ ...prev, customerName: "" }));
                        }
                      }}
                      placeholder="Enter your full name"
                      aria-invalid={Boolean(errors.customerName)}
                      className={`mt-1.5 w-full border bg-[#F7F1E9]/45 px-3.5 py-2.5 text-sm text-[#4A3028] placeholder:text-[#81766F]/60 focus:bg-white focus:outline-none ${
                        errors.customerName
                          ? "border-red-700/70"
                          : "border-[#4A3028]/20 focus:border-[#4A3028]"
                      }`}
                    />
                    {errors.customerName && (
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-800">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                        <span>{errors.customerName}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="delivery-location"
                      className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#4A3028]"
                    >
                      Delivery Location / Address{" "}
                      <span className="text-[#B99A62]">*</span>
                    </label>
                    <textarea
                      ref={locationInputRef}
                      id="delivery-location"
                      rows={2}
                      required
                      value={deliveryLocation}
                      onChange={(e) => {
                        setDeliveryLocation(e.target.value);
                        if (errors.deliveryLocation) {
                          setErrors((prev) => ({
                            ...prev,
                            deliveryLocation: "",
                          }));
                        }
                      }}
                      placeholder="City, area, or full delivery address"
                      aria-invalid={Boolean(errors.deliveryLocation)}
                      className={`mt-1.5 w-full border bg-[#F7F1E9]/45 px-3.5 py-2.5 text-sm text-[#4A3028] placeholder:text-[#81766F]/60 focus:bg-white focus:outline-none ${
                        errors.deliveryLocation
                          ? "border-red-700/70"
                          : "border-[#4A3028]/20 focus:border-[#4A3028]"
                      }`}
                    />
                    {errors.deliveryLocation && (
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-800">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                        <span>{errors.deliveryLocation}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="additional-message"
                      className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#4A3028]"
                    >
                      Additional Message{" "}
                      <span className="text-[#81766F]">(Optional)</span>
                    </label>
                    <textarea
                      id="additional-message"
                      rows={2}
                      value={additionalMessage}
                      onChange={(e) => setAdditionalMessage(e.target.value)}
                      placeholder="Colour preferences, gift note, or delivery date..."
                      className="mt-1.5 w-full border border-[#4A3028]/20 bg-[#F7F1E9]/45 px-3.5 py-2.5 text-sm text-[#4A3028] placeholder:text-[#81766F]/60 focus:border-[#4A3028] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                {/* Subtotal & Price Confirmation Handling */}
                <dl className="mt-6 space-y-3 border-b border-[#4A3028]/12 pb-5 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-[#81766F]">Total Quantity</dt>
                    <dd className="font-medium text-[#4A3028]">
                      {totalCount} item{totalCount === 1 ? "" : "s"}
                    </dd>
                  </div>

                  {allItemsPriced ? (
                    <div className="flex justify-between gap-4 pt-1">
                      <dt className="font-medium text-[#4A3028]">Subtotal</dt>
                      <dd className="font-editorial text-2xl text-[#4A3028]">
                        {formatProductPrice(numericSubtotal)}
                      </dd>
                    </div>
                  ) : (
                    <div className="flex justify-between gap-4 pt-1">
                      <dt className="text-[#81766F]">Subtotal</dt>
                      <dd className="text-right font-medium text-[#4A3028]">
                        Confirmed via WhatsApp
                      </dd>
                    </div>
                  )}
                </dl>

                {hasUnpricedItems && (
                  <div className="mt-4 flex items-start gap-2.5 border border-[#E9C9C6] bg-[#F3DFDD]/55 p-3.5 text-xs leading-relaxed text-[#4A3028]">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#B99A62]" />
                    <p>
                      One or more items in your bag are listed as{" "}
                      <strong>Price on request</strong>. No estimated total is
                      calculated—pricing and availability will be confirmed with
                      you on WhatsApp before your order is finalised.
                    </p>
                  </div>
                )}

                {/* WhatsApp CTA */}
                <div className="mt-6 space-y-3">
                  <button
                    type="submit"
                    className="flex w-full items-center justify-center gap-2.5 bg-[#4A3028] px-6 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#F7F1E9] transition-colors hover:bg-[#331F19]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Order Via WhatsApp</span>
                  </button>

                  <div className="flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setShowPreview((p) => !p)}
                      aria-expanded={showPreview}
                      className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#81766F] underline underline-offset-4 hover:text-[#4A3028]"
                    >
                      {showPreview ? "Hide Message Preview" : "Preview Message"}
                    </button>

                    <button
                      type="button"
                      onClick={handleCopySummary}
                      className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-[#4A3028] hover:text-[#B99A62]"
                    >
                      {copiedSummary ? (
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
                </div>

                {whatsappOpened && (
                  <div
                    role="status"
                    className="mt-5 border border-[#B99A62]/45 bg-[#F7F1E9] p-4 text-xs leading-relaxed text-[#4A3028]"
                  >
                    <p className="font-semibold uppercase tracking-[0.16em] text-[#B99A62]">
                      WhatsApp Opened{savedOrderRef ? ` · Enquiry #${savedOrderRef}` : ""}
                    </p>
                    <p className="mt-1">
                      Please send the pre-filled message inside WhatsApp. Your
                      order remains pending and is not confirmed until Manabhi
                      Crafts reviews and confirms it with you directly.
                    </p>
                    <a
                      href={previewUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 inline-block font-medium underline underline-offset-4 hover:text-[#B99A62]"
                    >
                      Re-open WhatsApp chat
                    </a>
                  </div>
                )}

                {showPreview && (
                  <div className="mt-4 border border-[#4A3028]/15 bg-[#F7F1E9] p-4">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B99A62]">
                      WhatsApp Message Preview
                    </p>
                    <pre className="mt-2 whitespace-pre-wrap font-sans text-xs leading-relaxed text-[#4A3028]/85">
                      {orderMessage}
                    </pre>
                  </div>
                )}
              </form>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Bottom Checkout Bar (non-overlapping due to pb-32 above) */}
      {items.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#4A3028]/15 bg-[#F7F1E9]/96 px-4 py-3 backdrop-blur-sm lg:hidden">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#81766F]">
                {totalCount} item{totalCount === 1 ? "" : "s"}
              </p>
              <p className="truncate font-editorial text-lg text-[#4A3028]">
                {allItemsPriced
                  ? formatProductPrice(numericSubtotal)
                  : "Price on request"}
              </p>
            </div>
            <button
              type="button"
              onClick={handleOrderViaWhatsApp}
              className="inline-flex shrink-0 items-center gap-2 bg-[#4A3028] px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F7F1E9] transition-colors hover:bg-[#331F19]"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Order Via WhatsApp</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
