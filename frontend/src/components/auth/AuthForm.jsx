import { BrandLogo } from "../common/BrandLogo";
import { isApiConfigured } from "../../services/apiClient";

export function AuthForm({
  eyebrow,
  title,
  italicWord,
  subtitle,
  image = "/images/banners/craftsmanship-studio.jpeg",
  imageAlt = "Manabhi Crafts handcrafted floral creations in sunlight",
  imageCaption = "Small things. Big happiness.",
  children,
  footer,
}) {
  return (
    <section className="bg-[#F7F1E9] py-10 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 overflow-hidden border border-[#4A3028]/15 bg-white/85 lg:grid-cols-12">
          {/* Editorial Image Panel */}
          <div className="relative hidden flex-col justify-between bg-[#EFE5D8] p-8 lg:col-span-5 lg:flex">
            <div className="relative z-10">
              <BrandLogo size="sm" showText={true} />
            </div>

            <div className="my-8 overflow-hidden border border-[#4A3028]/12 bg-white">
              <div className="aspect-[4/5] w-full overflow-hidden">
                <img
                  src={image}
                  alt={imageAlt}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            <div className="relative z-10 border-l-2 border-[#B99A62] pl-4">
              <p className="font-editorial-italic text-xl text-[#4A3028]">
                &ldquo;{imageCaption}&rdquo;
              </p>
              <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.22em] text-[#81766F]">
                Manabhi Crafts · Handmade With Love
              </p>
            </div>
          </div>

          {/* Form Panel */}
          <div className="p-6 sm:p-10 lg:col-span-7 lg:p-12">
            <div className="mb-6 flex items-center justify-between gap-4 border-b border-[#4A3028]/10 pb-5">
              <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#B99A62]">
                {eyebrow}
              </p>
              <span className="border border-[#B99A62]/40 bg-[#F7F1E9] px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-[#81766F]">
                {isApiConfigured() ? "Customer Portal" : "Mock Auth Preview"}
              </span>
            </div>

            <h1 className="font-editorial text-4xl leading-[1.08] font-normal text-[#4A3028] sm:text-5xl">
              {title}{" "}
              {italicWord && (
                <span className="font-editorial-italic font-normal text-[#4A3028]/90">
                  {italicWord}
                </span>
              )}
            </h1>

            {subtitle && (
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#81766F]">
                {subtitle}
              </p>
            )}

            <div className="mt-8">{children}</div>

            {footer && (
              <div className="mt-8 border-t border-[#4A3028]/12 pt-5 text-xs text-[#81766F]">
                {footer}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
