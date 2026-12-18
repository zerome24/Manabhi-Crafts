import { LogOut, Menu } from "lucide-react";

export function AdminHeader({
  title,
  subtitle,
  adminUser,
  onOpenMobileMenu,
  onLogout,
  actions,
}) {
  return (
    <header className="border-b border-[#4A3028]/14 bg-white px-4 py-4 sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open admin navigation"
            className="p-2 -ml-2 text-[#4A3028] lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div>
            <h1 className="font-editorial text-2xl text-[#4A3028] sm:text-3xl">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-0.5 text-xs text-[#81766F]">{subtitle}</p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {actions}
          {adminUser && (
            <div className="hidden items-center gap-3 border-l border-[#4A3028]/15 pl-4 sm:flex">
              <div className="text-right">
                <p className="text-xs font-semibold text-[#4A3028]">
                  {adminUser.full_name}
                </p>
                <p className="text-[10px] uppercase tracking-[0.16em] text-[#B99A62]">
                  Administrator
                </p>
              </div>
              <button
                type="button"
                onClick={onLogout}
                aria-label="Sign out"
                title="Sign out"
                className="border border-[#4A3028]/20 p-2 text-[#4A3028] hover:bg-[#4A3028] hover:text-[#F7F1E9]"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
