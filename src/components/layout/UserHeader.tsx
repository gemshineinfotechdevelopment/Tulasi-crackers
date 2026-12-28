import { Link, useNavigate, useLocation } from "react-router-dom";
import { ShoppingCart, Menu, X, User, ArrowRight } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useSiteSettings } from "@/context/SiteSettingsContext";
import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { motion, AnimatePresence } from "framer-motion";

interface UserHeaderProps {
  isHidden?: boolean;
}

const navLinks = [
  { label: "Home", path: "/" },
  { label: "All Products", path: "/catalog" },
  // { label: "Combo Packs", path: "/combo-packs" },
  { label: "About Us", path: "/about-us" },
  { label: "Safety Tips", path: "/safety-tips" },
  { label: "Contact Us", path: "/contact" },
];

const UserHeader: React.FC<UserHeaderProps> = ({ isHidden = false }) => {
  const { totalItems, setIsCartOpen } = useCart();
  const { settings } = useSiteSettings();
  const { isUserLoggedIn, userPhone, userName, openLoginModal } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const isHomePage = location.pathname === "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (path: string) => {
    const currentPath = location.pathname;
    if (path === "/") return currentPath === "/";
    if (path === "/about-us") return currentPath === "/about-us" || currentPath === "/about";
    if (path === "/catalog") return currentPath === "/catalog" || currentPath.startsWith("/product/");
    return currentPath === path;
  };

  const handleUserClick = () => {
    if (isUserLoggedIn) {
      openLoginModal();
    } else if (totalItems > 0) {
      navigate("/cart");
    } else {
      openLoginModal();
    }
  };

  const announcements = [
    settings?.news?.trim() || "",
    settings?.discountPercent && settings.discountPercent > 0
      ? `Flat ${settings.discountPercent}% OFF on Sivakasi Crackers`
      : "",
    `Minimum Order ₹${(settings?.minimumPurchaseAmount || 500).toLocaleString("en-IN")}`,
    "Direct Factory Wholesale & Retail",
    "Moisture-Proof Packing & Pan-India Dispatch",
  ].filter(Boolean);

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 w-full ${
          isHidden ? "-translate-y-full" : "translate-y-0"
        } ${
          scrolled
            ? "bg-white/95 backdrop-blur-xl shadow-[0_8px_24px_rgba(92,4,17,0.1)] border-b border-[#D8BD91]/75 text-[#35251F]"
            : "bg-white border-b border-[#D8BD91]/65 text-[#35251F]"
        }`}
      >
        {/* Top Announcement Bar */}
        <div className="w-full h-8 bg-gradient-to-r from-[#42020B] via-[#5C0411] to-[#42020B] text-white border-b border-[#FAD065]/35 overflow-hidden flex items-center">
          <div className="animate-top-marquee flex items-center hover:[animation-play-state:paused]">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex items-center gap-6 px-4 shrink-0">
                {announcements.map((text, idx) => (
                  <span
                    key={`${dup}-${idx}`}
                    className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-semibold tracking-wide text-white/95 whitespace-nowrap"
                  >
                    <span className="text-[#FAD065] text-[10px]">◆</span>
                    <span>{text}</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="container mx-auto px-3 sm:px-6 lg:px-8 h-[68px] sm:h-[76px] flex items-center justify-between gap-2 sm:gap-4">
          {/* Brand */}
          <Link to="/" className="flex items-center gap-2.5 min-w-0 flex-1 lg:flex-none group">
            {settings?.logo && (
              <img
                src={settings.logo}
                alt={settings.siteName || "Thulasi Crackers"}
                className="h-12 sm:h-14 lg:h-[60px] w-auto max-w-[150px] sm:max-w-[200px] lg:max-w-[240px] object-contain rounded-lg shrink-0 transition-transform duration-300 group-hover:scale-105"
              />
            )}
            <div className="hidden lg:flex flex-col min-w-0">
              <span className="font-nav-brand font-bold text-xs sm:text-base lg:text-lg tracking-wide leading-none text-[#5C0411] truncate">
                {settings?.siteName || "Thulasi Crackers"}
              </span>
              <span className="font-nav-link text-[8px] sm:text-[10px] font-bold uppercase tracking-[0.2em] text-[#97171C]/85 mt-0.5 sm:mt-1 truncate">
                Sivakasi
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
            {navLinks.map((item) => {
              const active = isActive(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`font-nav-link relative px-3.5 py-2 text-[14px] font-semibold transition-colors duration-200 group ${
                    active ? "text-[#5C0411]" : "text-[#35251F] hover:text-[#5C0411]"
                  }`}
                >
                  <span>{item.label}</span>
                  {active ? (
                    <motion.span
                      layoutId="desktop-nav-underline"
                      transition={{ type: "spring", stiffness: 360, damping: 30 }}
                      className="absolute left-3.5 right-3.5 bottom-1 h-[2.5px] rounded-full bg-[#5C0411]"
                    />
                  ) : (
                    <span className="absolute left-3.5 right-3.5 bottom-1 h-[2px] rounded-full origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300 bg-[#EF9A28]" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleUserClick}
              className="h-8 w-8 sm:h-9 sm:w-auto sm:px-3 rounded-full border border-[#D8BD91] bg-white hover:border-[#5C0411] text-[#5C0411] transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-2xs shrink-0"
              title={
                isUserLoggedIn
                  ? `Account (${userName && userName !== "Customer" ? userName : userPhone || "Member"})`
                  : "Login / Account"
              }
            >
              <User className="h-4 w-4 shrink-0" />
              {isUserLoggedIn && (
                <span className="hidden xl:inline font-subtitle text-xs font-semibold tracking-tight max-w-[90px] truncate">
                  {userName && userName !== "Customer" ? userName : userPhone ? `+91 ${userPhone}` : "Account"}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="relative h-8 px-2.5 sm:h-9 sm:px-3.5 rounded-full bg-[#5C0411] hover:bg-[#42020B] text-white border border-[#D8BD91]/50 shadow-sm transition-all duration-200 flex items-center gap-1.5 sm:gap-2 cursor-pointer shrink-0"
              title="Open Cart"
            >
              <ShoppingCart className="h-4 w-4 text-[#FAD065] shrink-0" />
              <span className="hidden sm:inline font-nav-link text-xs font-bold tracking-wider uppercase">Cart</span>
              {totalItems > 0 && (
                <span className="bg-[#FAD065] text-[#5C0411] text-[10px] font-extrabold min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="lg:hidden h-8 w-8 sm:h-9 sm:w-9 rounded-full flex items-center justify-center border border-[#D8BD91] bg-white text-[#5C0411] hover:border-[#5C0411] transition-colors shrink-0"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <div className="fixed inset-0 z-[70] lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-0 bg-[#450D19]/75 backdrop-blur-sm"
              onClick={() => setMenuOpen(false)}
            />

            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="relative h-full w-[82vw] max-w-[320px] bg-[#450D19] text-[#FFFFFF] shadow-2xl flex flex-col border-r border-[#D8BD91]/25"
            >
              <div className="p-5 flex items-center justify-between border-b border-[#D8BD91]/20">
                <div>
                  <span className="font-editorial font-bold text-xl tracking-tight text-[#FFFFFF]">
                    {settings?.siteName || "Thulasi Crackers"}
                  </span>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[#D8BD91] mt-0.5">
                    Sivakasi
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  className="p-2 rounded-full bg-[#641626] hover:bg-[#D8BD91]/20 text-[#FFFFFF] transition-colors"
                  aria-label="Close menu"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
                {navLinks.map((item) => {
                  const active = isActive(item.path);
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setMenuOpen(false)}
                      className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                        active
                          ? "bg-[#FFFFFF] text-[#641626]"
                          : "text-[#FFFFFF]/90 hover:bg-[#641626] hover:text-[#FFFFFF]"
                      }`}
                    >
                      <span>{item.label}</span>
                      <ArrowRight className={`w-4 h-4 ${active ? "text-[#641626]" : "text-[#D8BD91]/70"}`} />
                    </Link>
                  );
                })}
              </nav>

              <div className="p-5 border-t border-[#D8BD91]/20 bg-[#35251F]/40 text-xs flex gap-2">
                <Link
                  to="/my-account"
                  onClick={() => setMenuOpen(false)}
                  className="flex-1 text-center py-2.5 rounded-lg bg-[#641626] hover:bg-[#641626]/80 text-[#FFFFFF] border border-[#D8BD91]/30 font-semibold transition-colors"
                >
                  My Account
                </Link>
                <Link
                  to="/cart"
                  onClick={() => setMenuOpen(false)}
                  className="flex-1 text-center py-2.5 rounded-lg bg-[#D8BD91] text-[#35251F] font-bold transition-colors"
                >
                  Cart ({totalItems})
                </Link>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Consistent header spacer (32px announcement + 68px/76px navbar) so hero stays unobscured */}
      <div className="w-full shrink-0 h-[100px] sm:h-[108px]" />
    </>
  );
};

export default UserHeader;
