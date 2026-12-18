import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { LogOut, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { SITE_CONFIG } from "../../config/siteConfig";
import { BrandLogo } from "../common/BrandLogo";
import { EDITORIAL_EASE } from "../animations/Reveal";

const NAV_LINKS = [
  { label: "Home", to: "/" },
  { label: "About", to: "/about" },
  { label: "Shop", to: "/products" },
  { label: "Contact", to: "#footer-contact", isHash: true },
];

export function Navbar({ onOpenSearch }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const { totalCount } = useCart();
  const { scrollY } = useScroll();
  const location = useLocation();
  const navigate = useNavigate();

  const accountLabel = isAuthenticated
    ? (user?.fullName?.split(" ")[0] || "Account")
    : "Login";

  const handleLogout = () => {
    setMobileOpen(false);
    logout();
    navigate("/");
  };

  useMotionValueEvent(scrollY, "change", (latest) => {
    setScrolled(latest > 36);
  });

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen]);

  const handleNavClick = (item, e) => {
    setMobileOpen(false);
    if (item.isHash) {
      e.preventDefault();
      const target = document.getElementById("footer-contact");
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-500 ${
        scrolled
          ? "border-b border-[#4A3028]/15 bg-[#F7F1E9]/96 backdrop-blur-md py-2.5 shadow-[0_8px_28px_-14px_rgba(74,48,40,0.18)]"
          : "border-b border-transparent bg-[#F7F1E9]/75 backdrop-blur-[2px] py-4"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-8 lg:px-12">
        {/* Mobile menu button */}
        <div className="flex items-center lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
            className="p-2 -ml-2 text-[#4A3028] transition-colors hover:text-[#B99A62]"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>

        {/* Desktop Left Nav */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-8 lg:flex"
        >
          {NAV_LINKS.map((item) => {
            const isActive =
              !item.isHash &&
              (item.to === "/"
                ? location.pathname === "/"
                : location.pathname.startsWith(item.to));

            return (
              <Link
                key={item.label}
                to={item.isHash ? `${location.pathname}#footer-contact` : item.to}
                onClick={(e) => handleNavClick(item, e)}
                className={`relative py-1 text-xs font-medium uppercase tracking-[0.22em] text-[#4A3028] transition-colors hover:text-[#B99A62] ${
                  isActive ? "" : "editorial-link"
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="navbar-active-underline"
                    transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
                    className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#B99A62]"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Center Brand Logo */}
        <Link to="/" aria-label="Manabhi Crafts Home" className="group">
          <BrandLogo
            size="md"
            showText={true}
            className="[&_img]:transition-transform [&_img]:duration-500 group-hover:[&_img]:scale-105 [&>div:last-child]:hidden sm:[&>div:last-child]:block"
          />
        </Link>

        {/* Right Utility Icons */}
        <div className="flex items-center gap-2 sm:gap-5">
          <motion.button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search creations"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="flex items-center gap-1.5 p-2 text-[#4A3028] transition-colors hover:text-[#B99A62]"
          >
            <Search className="h-[18px] w-[18px]" strokeWidth={1.6} />
            <span className="hidden text-[11px] font-medium uppercase tracking-[0.18em] xl:inline">
              Search
            </span>
          </motion.button>

          <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.96 }} transition={{ duration: 0.18 }}>
            <Link
              to={isAuthenticated ? "/account" : "/login"}
              aria-label={isAuthenticated ? "My Account" : "Sign In"}
              className="flex items-center gap-1.5 p-2 text-[#4A3028] transition-colors hover:text-[#B99A62]"
            >
              <User className="h-[18px] w-[18px]" strokeWidth={1.6} />
              <span className="hidden max-w-[90px] truncate text-[11px] font-medium uppercase tracking-[0.18em] xl:inline">
                {accountLabel}
              </span>
            </Link>
          </motion.div>

          {isAuthenticated && (
            <motion.button
              type="button"
              onClick={handleLogout}
              aria-label="Logout"
              title="Logout"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.96 }}
              transition={{ duration: 0.18 }}
              className="hidden items-center gap-1 p-2 text-[#81766F] transition-colors hover:text-[#4A3028] sm:flex"
            >
              <LogOut className="h-4 w-4" strokeWidth={1.6} />
            </motion.button>
          )}

          <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.97 }} transition={{ duration: 0.18 }}>
            <Link
              to="/cart"
              aria-label={`Shopping bag with ${totalCount} items`}
              className="relative flex items-center gap-2 border border-[#4A3028]/20 bg-white/60 px-3 py-1.5 text-[#4A3028] transition-colors hover:border-[#4A3028] hover:bg-[#4A3028] hover:text-[#F7F1E9]"
            >
              <ShoppingBag className="h-4 w-4" strokeWidth={1.6} />
              <span className="hidden text-[11px] font-medium uppercase tracking-[0.18em] sm:inline">
                Bag
              </span>
              <motion.span
                key={totalCount}
                initial={{ scale: 0.75 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.25 }}
                className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#B99A62] px-1 text-[10px] font-semibold text-white"
              >
                {totalCount}
              </motion.span>
            </Link>
          </motion.div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[95] bg-[#331F19]/50 backdrop-blur-[2px] lg:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.38, ease: EDITORIAL_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="flex h-full w-80 max-w-[85vw] flex-col justify-between bg-[#F7F1E9] p-6"
            >
              <div>
                <div className="flex items-center justify-between border-b border-[#4A3028]/12 pb-5">
                  <BrandLogo size="sm" showText={true} />
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close navigation menu"
                    className="p-2 text-[#4A3028]"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <nav className="mt-8 flex flex-col gap-5">
                  {NAV_LINKS.map((item, idx) => (
                    <motion.div
                      key={item.label}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        delay: 0.08 + idx * 0.05,
                        ease: EDITORIAL_EASE,
                      }}
                    >
                      <Link
                        to={item.isHash ? `${location.pathname}#footer-contact` : item.to}
                        onClick={(e) => handleNavClick(item, e)}
                        className="block font-editorial text-3xl text-[#4A3028] transition-colors hover:text-[#B99A62]"
                      >
                        {item.label}
                      </Link>
                    </motion.div>
                  ))}
                  <div className="editorial-rule my-2" />
                  {isAuthenticated ? (
                    <>
                      <Link
                        to="/account"
                        onClick={() => setMobileOpen(false)}
                        className="text-xs font-medium uppercase tracking-[0.22em] text-[#4A3028] hover:text-[#B99A62]"
                      >
                        My Account ({accountLabel})
                      </Link>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="text-left text-xs font-medium uppercase tracking-[0.22em] text-[#81766F] hover:text-[#4A3028]"
                      >
                        Logout
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        to="/login"
                        onClick={() => setMobileOpen(false)}
                        className="text-xs font-medium uppercase tracking-[0.22em] text-[#81766F] hover:text-[#4A3028]"
                      >
                        Account / Login
                      </Link>
                      <Link
                        to="/signup"
                        onClick={() => setMobileOpen(false)}
                        className="text-xs font-medium uppercase tracking-[0.22em] text-[#81766F] hover:text-[#4A3028]"
                      >
                        Create Account
                      </Link>
                    </>
                  )}
                  <Link
                    to="/cart"
                    onClick={() => setMobileOpen(false)}
                    className="text-xs font-medium uppercase tracking-[0.22em] text-[#81766F] hover:text-[#4A3028]"
                  >
                    Shopping Bag ({totalCount})
                  </Link>
                </nav>
              </div>

              <div className="border-t border-[#4A3028]/12 pt-5">
                <p className="font-editorial-italic text-lg text-[#4A3028]">
                  &ldquo;{SITE_CONFIG.tagline}&rdquo;
                </p>
                <a
                  href={SITE_CONFIG.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-block text-[11px] uppercase tracking-[0.2em] text-[#B99A62]"
                >
                  Instagram {SITE_CONFIG.instagramHandle}
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
