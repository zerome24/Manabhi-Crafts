import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Check, Copy, MessageCircle, Sparkles, X } from "lucide-react";
import { EDITORIAL_EASE, Reveal } from "../animations/Reveal";
import { TextReveal } from "../animations/TextReveal";
import { MagneticButton } from "../animations/MagneticButton";
import { ImageReveal } from "../animations/ImageReveal";
import { useStoreSettings } from "../../context/StoreSettingsContext";
import {
  buildWhatsAppUrl,
  formatCustomCreationMessage,
} from "../../services/whatsapp";

export function CustomCreations() {
  const { whatsappBaseUrl } = useStoreSettings();
  const [modalOpen, setModalOpen] = useState(false);
  const [idea, setIdea] = useState("");
  const [occasion, setOccasion] = useState("Birthday or Anniversary Gift");
  const [palette, setPalette] = useState("Blush Pink & Warm Ivory");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!modalOpen) return undefined;
    const handleKey = (e) => {
      if (e.key === "Escape") setModalOpen(false);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [modalOpen]);

  const previewMessage = formatCustomCreationMessage({
    occasion,
    palette,
    idea,
  });

  const handleCopyDraft = async () => {
    try {
      await navigator.clipboard.writeText(previewMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  const whatsappUrl = buildWhatsAppUrl(previewMessage, whatsappBaseUrl);

  return (
    <section className="relative overflow-hidden bg-[#4A3028] py-20 text-[#F7F1E9] sm:py-24 lg:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-[#B99A62]/15 blur-3xl"
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <Reveal y={14}>
              <p className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.26em] text-[#E9C9C6]">
                <Sparkles className="h-3.5 w-3.5 text-[#B99A62]" />
                <span>Custom Creations</span>
              </p>
            </Reveal>

            <h2 className="mt-4 font-editorial text-4xl leading-[1.12] font-normal text-[#F7F1E9] sm:text-5xl lg:text-[3.75rem]">
              <TextReveal as="span">Your idea →</TextReveal>
              <TextReveal
                as="span"
                delay={0.14}
                className="font-editorial-italic text-[#E9C9C6]"
              >
                Our creation.
              </TextReveal>
            </h2>

            <Reveal delay={0.2} y={16}>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-[#F7F1E9]/80 sm:text-lg">
                Have something special in mind? Let&apos;s turn your imagination
                into something handmade.
              </p>
            </Reveal>

            <Reveal delay={0.3} y={18}>
              <div className="mt-9 flex flex-wrap items-center gap-5">
                <MagneticButton
                  onClick={() => setModalOpen(true)}
                  className="group inline-flex items-center gap-3 bg-[#E9C9C6] px-7 py-4 text-xs font-semibold uppercase tracking-[0.22em] text-[#4A3028] transition-colors hover:bg-[#F7F1E9]"
                >
                  <span>Create Something Special</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </MagneticButton>
                <span className="text-[11px] uppercase tracking-[0.2em] text-[#F7F1E9]/65">
                  Prepared for WhatsApp Enquiry
                </span>
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-5">
            <div className="grid grid-cols-2 gap-4">
              <ImageReveal
                src="/images/lifestyle/bouquet-in-hand.jpeg"
                alt="Handcrafted mixed meadow bouquet held in warm daylight"
                className="aspect-[3/4] w-full border border-[#F7F1E9]/15"
              />
              <ImageReveal
                src="/images/lifestyle/artisan-card-moment.jpeg"
                alt="Handmade character keychain with Manabhi Crafts card"
                delay={0.14}
                className="mt-8 aspect-[3/4] w-full border border-[#F7F1E9]/15"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Future WhatsApp Enquiry Draft Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="custom-creation-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-[#331F19]/65 p-4 backdrop-blur-[2px]"
            onClick={() => setModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.98 }}
              transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg border border-[#4A3028]/15 bg-[#F7F1E9] p-6 text-[#4A3028] sm:p-8"
            >
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close custom creation enquiry"
                className="absolute top-4 right-4 p-2 text-[#81766F] hover:text-[#4A3028]"
              >
                <X className="h-5 w-5" />
              </button>

              <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#B99A62]">
                Custom Enquiry Draft
              </p>
              <h3
                id="custom-creation-title"
                className="mt-2 font-editorial text-3xl text-[#4A3028]"
              >
                Compose Your Custom Idea
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#81766F]">
                Share your custom idea below to open a pre-filled WhatsApp
                enquiry with Manabhi Crafts.
              </p>

              <div className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="custom-occasion"
                    className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#4A3028]"
                  >
                    Occasion
                  </label>
                  <select
                    id="custom-occasion"
                    value={occasion}
                    onChange={(e) => setOccasion(e.target.value)}
                    className="mt-1.5 w-full border border-[#4A3028]/20 bg-white px-3 py-2.5 text-sm text-[#4A3028] focus:border-[#4A3028] focus:outline-none"
                  >
                    <option>Birthday or Anniversary Gift</option>
                    <option>Festive Garland</option>
                    <option>Custom Keychain or Charm</option>
                    <option>Custom Bouquet</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="custom-palette"
                    className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#4A3028]"
                  >
                    Preferred Colour Palette
                  </label>
                  <input
                    id="custom-palette"
                    type="text"
                    value={palette}
                    onChange={(e) => setPalette(e.target.value)}
                    className="mt-1.5 w-full border border-[#4A3028]/20 bg-white px-3 py-2.5 text-sm text-[#4A3028] focus:border-[#4A3028] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="custom-idea"
                    className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#4A3028]"
                  >
                    Describe Your Creation
                  </label>
                  <textarea
                    id="custom-idea"
                    rows={3}
                    value={idea}
                    onChange={(e) => setIdea(e.target.value)}
                    placeholder="E.g. A pastel tulip bouquet with a pearl ribbon..."
                    className="mt-1.5 w-full border border-[#4A3028]/20 bg-white px-3 py-2.5 text-sm text-[#4A3028] placeholder:text-[#81766F]/60 focus:border-[#4A3028] focus:outline-none"
                  />
                </div>

                <div className="border border-[#B99A62]/35 bg-white/75 p-3.5 text-xs text-[#4A3028]">
                  <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B99A62]">
                    WhatsApp Message Preview
                  </p>
                  <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-[#4A3028]/85">
                    {previewMessage}
                  </pre>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  {whatsappUrl ? (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex flex-1 items-center justify-center gap-2 bg-[#4A3028] px-5 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#F7F1E9] transition-colors hover:bg-[#331F19]"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>Send via WhatsApp</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={handleCopyDraft}
                      className="inline-flex flex-1 items-center justify-center gap-2 bg-[#4A3028] px-5 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#F7F1E9] transition-colors hover:bg-[#331F19]"
                    >
                      {copied ? (
                        <>
                          <Check className="h-4 w-4" />
                          <span>Draft Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" />
                          <span>Copy Enquiry Draft</span>
                        </>
                      )}
                    </button>
                  )}
                  <span className="inline-flex items-center gap-1.5 border border-[#4A3028]/20 px-4 py-3 text-[11px] uppercase tracking-[0.16em] text-[#81766F]">
                    <MessageCircle className="h-3.5 w-3.5 text-[#B99A62]" />
                    {whatsappUrl ? "WhatsApp Ready" : "WhatsApp Soon"}
                  </span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
