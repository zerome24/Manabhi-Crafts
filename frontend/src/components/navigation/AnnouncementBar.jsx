import { SITE_CONFIG } from "../../config/siteConfig";

export function AnnouncementBar() {
  return (
    <div className="bg-[#4A3028] px-4 py-2 text-center text-[#F7F1E9]">
      <p className="text-[11px] font-medium tracking-[0.22em] uppercase sm:text-xs">
        {SITE_CONFIG.announcement}
      </p>
    </div>
  );
}
