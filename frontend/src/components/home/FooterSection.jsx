import { Link } from "react-router-dom";
import { Mail, MessageCircle } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useStoreSettings } from "../../context/StoreSettingsContext";
import { InstagramIcon } from "../common/InstagramIcon";
import { BrandLogo } from "../common/BrandLogo";

export function FooterSection() {
  const { isAuthenticated } = useAuth();
  const {
    storeName,
    storeDescription,
    whatsappDisplay,
    whatsappBaseUrl,
    contactEmail,
    instagramUrl,
    instagramHandle,
  } = useStoreSettings();
  const hasConfiguredContact = Boolean(whatsappDisplay || contactEmail);

  return (
    <footer
      id="footer-contact"
      className="border-t border-[#4A3028]/15 bg-[#EFE5D8] text-[#4A3028]"
    >
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-8 lg:px-12 lg:py-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <Link to="/" aria-label="Manabhi Crafts Home">
              <BrandLogo size="lg" showText={true} />
            </Link>

            <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#81766F]">
              {storeDescription}
            </p>

            <div className="mt-6 flex items-center gap-4">
              <a
                href={instagramUrl}
                target="_blank"
                rel="noreferrer"
                aria-label={`${storeName} on Instagram`}
                className="inline-flex items-center gap-2 border border-[#4A3028]/20 bg-[#F7F1E9] px-4 py-2 text-xs font-medium uppercase tracking-[0.18em] text-[#4A3028] transition-colors hover:bg-[#4A3028] hover:text-[#F7F1E9]"
              >
                <InstagramIcon className="h-4 w-4" />
                <span>{instagramHandle}</span>
              </a>
            </div>
          </div>

          {/* Navigation Column */}
          <div className="md:col-span-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#B99A62]">
              Explore
            </h3>
            <ul className="mt-5 space-y-3 text-sm">
              <li>
                <Link
                  to="/"
                  className="editorial-link transition-colors hover:text-[#B99A62]"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/about"
                  className="editorial-link transition-colors hover:text-[#B99A62]"
                >
                  Our Story
                </Link>
              </li>
              <li>
                <Link
                  to="/products"
                  className="editorial-link transition-colors hover:text-[#B99A62]"
                >
                  Shop Collection
                </Link>
              </li>
              <li>
                <Link
                  to="/cart"
                  className="editorial-link transition-colors hover:text-[#B99A62]"
                >
                  Shopping Bag
                </Link>
              </li>
              <li>
                <Link
                  to={isAuthenticated ? "/account" : "/login"}
                  className="editorial-link transition-colors hover:text-[#B99A62]"
                >
                  {isAuthenticated ? "My Account" : "Account Sign In"}
                </Link>
              </li>
            </ul>
          </div>

          {/* Connect Column (Configurable fields only; no fake placeholders rendered) */}
          <div className="md:col-span-4">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#B99A62]">
              Connect With Us
            </h3>
            {hasConfiguredContact ? (
              <ul className="mt-5 space-y-3.5 text-sm text-[#4A3028]/85">
                {whatsappDisplay && (
                  <li className="flex items-start gap-3">
                    <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#B99A62]" />
                    {whatsappBaseUrl ? (
                      <a
                        href={whatsappBaseUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="hover:text-[#B99A62]"
                      >
                        WhatsApp: {whatsappDisplay}
                      </a>
                    ) : (
                      <span>WhatsApp: {whatsappDisplay}</span>
                    )}
                  </li>
                )}
                {contactEmail && (
                  <li className="flex items-start gap-3">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#B99A62]" />
                    <a
                      href={`mailto:${contactEmail}`}
                      className="hover:text-[#B99A62]"
                    >
                      {contactEmail}
                    </a>
                  </li>
                )}
              </ul>
            ) : (
              <div className="mt-5 space-y-3.5 text-sm text-[#81766F]">
                <p className="leading-relaxed">
                  For custom orders, gifting enquiries, and new releases, connect
                  with us on Instagram.
                </p>
                <div className="flex items-center gap-2.5 text-xs uppercase tracking-[0.18em] text-[#4A3028]">
                  <MessageCircle className="h-4 w-4 shrink-0 text-[#B99A62]" />
                  <span>Direct WhatsApp integration coming soon</span>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="editorial-rule mt-14 mb-6" />

        <div className="flex flex-col items-center justify-between gap-4 text-xs text-[#81766F] sm:flex-row">
          <p>
            &copy; {new Date().getFullYear()} {storeName}. All rights reserved.
          </p>
          <p className="font-editorial-italic text-sm text-[#4A3028]">
            Small things. Big happiness.
          </p>
        </div>
      </div>
    </footer>
  );
}
