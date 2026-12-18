import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ExternalLink,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Package,
  Settings,
  ShoppingBag,
  Users,
  X,
} from "lucide-react";
import { BrandLogo } from "../common/BrandLogo";
import { EDITORIAL_EASE, MICRO_EASE } from "../animations/variants";

const ADMIN_NAV = [
  { label: "Dashboard", to: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Products", to: "/admin/products", icon: Package },
  { label: "Categories", to: "/admin/categories", icon: FolderTree },
  { label: "Orders", to: "/admin/orders", icon: ShoppingBag },
  { label: "Customers", to: "/admin/customers", icon: Users },
  { label: "Store Settings", to: "/admin/settings", icon: Settings },
];

export function AdminSidebar({ onLogout, mobileOpen, onCloseMobile }) {
  const { pathname } = useLocation();
  const prefersReducedMotion = useReducedMotion();

  const renderNavContent = (isMobileDrawer = false) => (
    <div className="flex h-full flex-col justify-between bg-[#4A3028] text-[#F7F1E9]">
      <div>
        <div className="flex items-center justify-between border-b border-[#F7F1E9]/12 px-5 py-5">
          <Link to="/admin/dashboard" onClick={onCloseMobile}>
            <BrandLogo
              size="sm"
              showText={true}
              className="[&_span]:text-[#F7F1E9] [&>div:last-child>span:last-child]:text-[#E9C9C6]"
            />
          </Link>
          {isMobileDrawer && onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close sidebar"
              className="p-1.5 text-[#F7F1E9]/80 hover:text-white lg:hidden"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        <p className="px-5 pt-5 pb-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#E9C9C6]/80">
          Store Administration
        </p>

        <nav aria-label="Admin navigation" className="space-y-1 px-3 py-2">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.to || pathname.startsWith(`${item.to}/`);
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={onCloseMobile}
                className={`relative flex items-center gap-3 px-3.5 py-2.5 text-xs font-medium uppercase tracking-[0.16em] transition-colors ${
                  isActive
                    ? "text-[#4A3028]"
                    : "text-[#F7F1E9]/80 hover:bg-[#331F19] hover:text-white"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId={
                      isMobileDrawer
                        ? "admin-sidebar-mobile-active"
                        : "admin-sidebar-active"
                    }
                    transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
                    className="absolute inset-0 bg-[#F7F1E9]"
                  />
                )}
                <Icon
                  className="relative z-10 h-4 w-4 shrink-0"
                  strokeWidth={1.7}
                />
                <span className="relative z-10">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-[#F7F1E9]/12 p-4">
        <Link
          to="/"
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-between border border-[#F7F1E9]/20 px-3.5 py-2.5 text-[11px] font-medium uppercase tracking-[0.16em] text-[#F7F1E9]/85 transition-colors hover:bg-[#331F19]"
        >
          <span>View Storefront</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>

        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-[11px] font-medium uppercase tracking-[0.16em] text-[#E9C9C6] transition-colors hover:bg-[#331F19] hover:text-white"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 lg:block">
        {renderNavContent(false)}
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.2, ease: MICRO_EASE }}
            className="fixed inset-0 z-[90] bg-[#331F19]/55 lg:hidden"
            onClick={onCloseMobile}
          >
            <motion.div
              initial={prefersReducedMotion ? false : { x: "-100%" }}
              animate={{ x: 0 }}
              exit={prefersReducedMotion ? undefined : { x: "-100%" }}
              transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
              className="h-full w-64 max-w-[85vw]"
              onClick={(e) => e.stopPropagation()}
            >
              {renderNavContent(true)}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
