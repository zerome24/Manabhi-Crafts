import { useLocation } from "react-router-dom";
import { MessageCircle } from "lucide-react";
import { useStoreSettings } from "../../context/StoreSettingsContext";
import {
  DEFAULT_WHATSAPP_GREETING,
  buildWhatsAppUrl,
} from "../../services/whatsapp";

export function FloatingWhatsAppButton() {
  const { pathname } = useLocation();
  const { whatsappBaseUrl } = useStoreSettings();

  if (pathname === "/cart" || pathname.startsWith("/admin")) return null;

  const href = buildWhatsAppUrl(DEFAULT_WHATSAPP_GREETING, whatsappBaseUrl);

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat with Manabhi Crafts on WhatsApp"
      className="fixed right-5 bottom-5 z-[60] inline-flex items-center gap-2.5 rounded-full border border-[#B99A62]/50 bg-[#4A3028] px-4 py-3 text-[#F7F1E9] shadow-lg transition-colors duration-200 hover:bg-[#331F19]"
    >
      <MessageCircle className="h-4 w-4 text-[#E9C9C6]" />
      <span className="hidden text-[11px] font-medium uppercase tracking-[0.18em] sm:inline">
        WhatsApp
      </span>
    </a>
  );
}
