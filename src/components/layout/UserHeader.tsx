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

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 w-full ${
          isHidden ? "-translate-y-full" : "translate-y-0"
        } ${
          scrolled
            ? "bg-gradient-to-r from-[#42020B]/95 via-[#5C0411]/95 to-[#42020B]/95 backdrop-blur-xl shadow-[0_8px_28px_rgba(92,4,17,0.28)] border-b border-[#EABF83]/45 text-[#FFF8ED]"
            : "bg-gradient-to-r from-[#5C0411] via-[#7A0C18] to-[#5C0411] border-b border-[#EABF83]/40 text-[#FFF8ED]"
        }`}
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Brand */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
            {settings?.logo && (
              <img
                src={settings.logo}
                alt={settings.siteName || "Thulasi Crackers"}
                className="h-11 sm:h-12 w-auto max-w-[140px] sm:max-w-[170px] object-contain rounded-lg transition-transform duration-300 group-hover:scale-105"
              />
            )}
            <div className="flex flex-col">
              <span className="font-nav-brand font-bold text-lg sm:text-xl tracking-wide leading-none text-[#FAD065]">
                {settings?.siteName || "Thulasi Crackers"}
              </span>
              <span className="font-nav-link text-[10px] font-bold uppercase tracking-[0.26em] text-[#FFF8ED]/80 mt-1">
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
                    active ? "text-[#FAD065]" : "text-white hover:text-[#FAD065]"
                  }`}
                >
                  <span>{item.label}</span>
                  {active ? (
                    <motion.span
                      layoutId="desktop-nav-underline"
                      transition={{ type: "spring", stiffness: 360, damping: 30 }}
                      className="absolute left-3.5 right-3.5 bottom-1 h-[2px] rounded-full bg-[#FAD065] shadow-[0_0_8px_rgba(250,208,101,0.65)]"
                    />
                  ) : (
                    <span className="absolute left-3.5 right-3.5 bottom-1 h-[1.5px] rounded-full origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300 bg-[#FAD065]" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleUserClick}
              className="h-9 px-3 rounded-full border border-[#D8BD91] bg-[#F7EFE3] hover:bg-[#D8BD91]/25 text-[#641626] transition-all duration-200 flex items-center gap-2 cursor-pointer shadow-2xs"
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
              className="relative h-9 px-3.5 rounded-full bg-[#641626] hover:bg-[#450D19] text-[#F7EFE3] border border-[#D8BD91]/40 shadow-sm transition-all duration-200 flex items-center gap-2 cursor-pointer"
              title="Open Cart"
            >
              <ShoppingCart className="h-4 w-4 text-[#D8BD91]" />
              <span className="hidden sm:inline font-nav-link text-xs font-bold tracking-wider uppercase">Cart</span>
              {totalItems > 0 && (
                <span className="bg-[#D8BD91] text-[#35251F] text-[10px] font-extrabold min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="lg:hidden h-9 w-9 rounded-full flex items-center justify-center border border-[#D8BD91] bg-[#F7EFE3] text-[#641626] hover:bg-[#D8BD91]/25 transition-colors"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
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
              className="relative h-full w-[82vw] max-w-[320px] bg-[#450D19] text-[#F7EFE3] shadow-2xl flex flex-col border-r border-[#D8BD91]/25"
            >
              <div className="p-5 flex items-center justify-between border-b border-[#D8BD91]/20">
                <div>
                  <span className="font-editorial font-bold text-xl tracking-tight text-[#F7EFE3]">
                    {settings?.siteName || "Thulasi Crackers"}
                  </span>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[#D8BD91] mt-0.5">
                    Sivakasi
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  className="p-2 rounded-full bg-[#641626] hover:bg-[#D8BD91]/20 text-[#F7EFE3] transition-colors"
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
                          ? "bg-[#F7EFE3] text-[#641626]"
                          : "text-[#F7EFE3]/90 hover:bg-[#641626] hover:text-[#F7EFE3]"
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
                  className="flex-1 text-center py-2.5 rounded-lg bg-[#641626] hover:bg-[#641626]/80 text-[#F7EFE3] border border-[#D8BD91]/30 font-semibold transition-colors"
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

      {/* Consistent 64px header spacer across all routes so the full hero banner stays unobscured */}
      <div className="w-full shrink-0 h-16" />
    </>
  );
};

export default UserHeader;
