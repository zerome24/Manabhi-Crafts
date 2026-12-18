import { useState } from "react";
import { AnnouncementBar } from "../components/navigation/AnnouncementBar";
import { Navbar } from "../components/navigation/Navbar";
import { FooterSection } from "../components/home/FooterSection";
import { ScrollProgress } from "../components/animations/ScrollProgress";
import { CartToast } from "../components/common/CartToast";
import { SearchOverlay } from "../components/common/SearchOverlay";
import { FloatingWhatsAppButton } from "../components/common/FloatingWhatsAppButton";

export function MainLayout({ children }) {
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F1E9] text-[#4A3028]">
      <ScrollProgress />
      <AnnouncementBar />
      <Navbar onOpenSearch={() => setSearchOpen(true)} />

      <main className="flex-1">{children}</main>

      <FooterSection />
      <SearchOverlay
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
      />
      <CartToast />
      <FloatingWhatsAppButton />
    </div>
  );
}
