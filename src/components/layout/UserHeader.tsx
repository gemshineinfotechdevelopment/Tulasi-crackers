import { Link, useNavigate, useLocation } from "react-router-dom";
import { ShoppingCart, Menu, X, User } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useSiteSettings } from "@/context/SiteSettingsContext";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";

interface UserHeaderProps {
  isHidden?: boolean;
}

const UserHeader: React.FC<UserHeaderProps> = ({ isHidden = false }) => {
  const { totalItems, setIsCartOpen } = useCart();
  const { settings } = useSiteSettings();
  const { isUserLoggedIn, userPhone, userName, openLoginModal, logoutUser } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path: string) => {
    const currentPath = location.pathname;
    const currentSearch = location.search;

    if (path === '/') {
      return currentPath === '/';
    }
    if (path === '/about-us') {
      return currentPath === '/about-us' || currentPath === '/about';
    }
    if (path === '/catalog') {
      return currentPath === '/catalog' || currentPath.startsWith('/product/');
    }
    return currentPath === path;
  };

  const getLinkClass = (path: string) => {
    const active = isActive(path);
    return active
      ? "bg-gradient-to-r from-[#041B4D] via-[#0A3D91] to-[#0EA5E9] text-white px-3.5 py-1.5 rounded-full shadow-sm transition-all duration-200 font-extrabold"
      : "text-gray-700 hover:text-[#0A3D91] hover:bg-blue-50/80 px-3 py-1.5 rounded-full transition-all duration-200 font-bold";
  };

  const getMobileLinkClass = (path: string) => {
    const active = isActive(path);
    return active
      ? "bg-gradient-to-r from-blue-50 to-sky-50 text-[#0A3D91] font-extrabold border-l-4 border-[#0A3D91] px-3.5 py-2.5 rounded-r-xl shadow-2xs"
      : "text-gray-700 hover:text-[#0A3D91] hover:bg-slate-50 px-3.5 py-2.5 rounded-xl font-bold transition-colors";
  };

  const isHomePage = location.pathname === "/";

  const handleUserClick = () => {
    if (isUserLoggedIn) {
      openLoginModal();
    } else {
      if (totalItems > 0) {
        navigate("/cart");
      } else {
        openLoginModal();
      }
    }
  };

  return (
    <>
      <header className={`fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md shadow-md border-b border-blue-100/80 transition-transform duration-300 w-full ${isHidden ? "-translate-y-full" : "translate-y-0"}`}>
        {/* Main Header & Navbar Row */}
        <div className="container mx-auto px-4 py-2 flex items-center justify-between gap-4">
          {/* Brand Name */}
          <Link to="/" className="flex items-center shrink-0">
            <span className="font-display font-black text-2xl md:text-3xl tracking-tight bg-gradient-to-r from-[#041B4D] via-[#0A3D91] to-[#0EA5E9] bg-clip-text text-transparent leading-none">
              Thulasi
            </span>
          </Link>

          {/* Navigation Bar (Desktop) */}
          <nav className="hidden md:flex items-center gap-1.5 lg:gap-2.5 text-[14px] lg:text-[15px] font-medium tracking-wide">
            <Link to="/" className={getLinkClass('/')}>
              Home
            </Link>
            <Link to="/catalog" className={getLinkClass('/catalog')}>
              All Products
            </Link>
            {/* Commented out Quick Enquiry & Price List navbar items */}
            {/* <Link to="/quick-enquiry" className={getLinkClass('/quick-enquiry') + " relative inline-flex items-center gap-1.5"}>
              <span>Quick Enquiry</span>
              <span className="bg-[#F4C542] text-[#041B4D] text-[8px] px-1.5 py-0.5 rounded-full animate-pulse font-black uppercase leading-none shadow-2xs">NEW</span>
            </Link> */}
            {/* <button
              type="button"
              onClick={openPriceListModal}
              className="text-gray-700 hover:text-[#0A3D91] hover:bg-blue-50/80 px-3 py-1.5 rounded-full transition-all duration-200 font-bold cursor-pointer"
            >
              Price List
            </button> */}
            <Link to="/about-us" className={getLinkClass('/about-us')}>
              About Us
            </Link>
            <Link to="/safety-tips" className={getLinkClass('/safety-tips')}>
              Safety Tips
            </Link>
            <Link to="/contact" className={getLinkClass('/contact')}>
              Contact Us
            </Link>
          </nav>

          {/* Right Corner Buttons: Login & Cart Logo Button */}
          <div className="flex items-center gap-3 shrink-0">
            {/* User Symbol Button / Phone Badge */}
            <button
              onClick={handleUserClick}
              className={`p-2 sm:p-2.5 rounded-xl border transition-all flex items-center gap-1.5 shadow-md hover:scale-105 active:scale-95 cursor-pointer ${isUserLoggedIn
                ? "bg-gradient-to-r from-blue-50 to-sky-50 border-[#0A3D91] text-[#0A3D91] font-bold"
                : "bg-gray-50 border-gray-200 text-gray-700 hover:text-[#0A3D91] hover:border-[#0A3D91]"
                }`}
              title={isUserLoggedIn ? `User Account (${userName && userName !== "Customer" ? userName : (userPhone ? `+91 ${userPhone}` : "")})` : "Login"}
            >
              <User className="h-5 w-5" />
              {isUserLoggedIn && (
                <span className="hidden lg:inline text-xs font-black tracking-tight">
                  {userName && userName !== "Customer" ? userName : (userPhone ? `+91 ${userPhone}` : "Account")}
                </span>
              )}
            </button>

            {/* Cart Logo Button */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-2.5 bg-gradient-to-r from-[#041B4D] via-[#0A3D91] to-[#0EA5E9] hover:brightness-110 text-white rounded-xl transition-all flex items-center justify-center shadow-md hover:scale-105 active:scale-95 cursor-pointer"
              title="View Cart"
            >
              <ShoppingCart className="h-5 w-5 text-white" />
              {totalItems > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-[#F4C542] text-[#1A1A1A] text-[10px] font-black h-5 w-5 rounded-full flex items-center justify-center border-2 border-white shadow-sm">
                  {totalItems}
                </span>
              )}
            </button>

            {/* Mobile Menu Toggle */}
            <button className="md:hidden p-2 text-gray-700" onClick={() => setMenuOpen(!menuOpen)}>
              {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Marquee Banner between Header and Content (Home Page Only) */}
        {isHomePage && (
          <div className="relative overflow-hidden bg-gradient-to-r from-[#041B4D] via-[#0A3D91] to-[#38BDF8] text-white py-2 border-y border-sky-400/30 select-none z-[110]">
            <div className="animate-top-marquee font-bold text-[10px] md:text-xs uppercase tracking-widest py-1">
              <div className="flex gap-16 whitespace-nowrap">
                <span>{settings?.news || "✨ Welcome to Thulasi Crackers - Sivakasi's Premium Fireworks at Wholesale Price! ✨ 💥 Special Diwali Offer: Up to 50% discount on all Family Packs! 💥 🚚 Direct delivery from Sivakasi to your doorstep! 🚚 📞 WhatsApp us now to place your inquiry and custom orders! 📞"}</span>
              </div>
              <div className="flex gap-16 whitespace-nowrap">
                <span>{settings?.news || "✨ Welcome to Thulasi Crackers - Sivakasi's Premium Fireworks at Wholesale Price! ✨ 💥 Special Diwali Offer: Up to 50% discount on all Family Packs! 💥 🚚 Direct delivery from Sivakasi to your doorstep! 🚚 📞 WhatsApp us now to place your inquiry and custom orders! 📞"}</span>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Mobile Menu Drawer (Placed outside header so it doesn't get affected by header scroll-hide translate-y) */}
      <div className={`md:hidden fixed inset-0 z-[100] ${menuOpen ? "pointer-events-auto" : "pointer-events-none"}`}>
        {/* Backdrop overlay */}
        <div
          className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${menuOpen ? "opacity-100" : "opacity-0"
            }`}
          onClick={() => setMenuOpen(false)}
        />

        {/* Drawer content */}
        <div
          className={`absolute top-0 left-0 h-full w-[85vw] max-w-[320px] bg-white shadow-2xl flex flex-col transition-transform duration-300 ease-in-out ${menuOpen ? "translate-x-0" : "-translate-x-full"
            }`}
        >
          <div className="p-4 bg-gradient-to-r from-[#041B4D] via-[#0A3D91] to-[#0EA5E9] border-b border-sky-300/30 flex justify-between items-center text-white">
            <div>
              <span className="font-display font-black text-2xl tracking-tight text-white leading-none block">
                Thulasi
              </span>
              <span className="text-[9px] font-bold uppercase tracking-widest text-[#F4C542]">
                Crackers • Sivakasi
              </span>
            </div>
            <button
              onClick={() => setMenuOpen(false)}
              className="p-2 text-white/90 hover:text-white hover:bg-white/15 rounded-full transition-colors cursor-pointer"
              aria-label="Close menu"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <nav className="flex flex-col gap-2 p-4 text-sm uppercase font-bold overflow-y-auto">
            <Link to="/" onClick={() => setMenuOpen(false)} className={getMobileLinkClass('/')}>HOME</Link>
            <Link to="/catalog" onClick={() => setMenuOpen(false)} className={getMobileLinkClass('/catalog')}>ALL PRODUCTS</Link>
            {/* Commented out Quick Enquiry & Price List mobile links */}
            {/* <Link to="/quick-enquiry" onClick={() => setMenuOpen(false)} className={getMobileLinkClass('/quick-enquiry') + " flex items-center justify-between"}>
              <span>QUICK ENQUIRY</span>
              <span className="bg-[#F4C542] text-[#041B4D] text-[9px] font-black px-2 py-0.5 rounded-full">NEW</span>
            </Link> */}
            {/* <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                openPriceListModal();
              }}
              className="text-left text-gray-700 hover:text-[#0A3D91] hover:bg-slate-50 px-3.5 py-2.5 rounded-xl font-bold transition-colors uppercase cursor-pointer"
            >
              Price List
            </button> */}
            <Link to="/about-us" onClick={() => setMenuOpen(false)} className={getMobileLinkClass('/about-us')}>ABOUT US</Link>
            <Link to="/safety-tips" onClick={() => setMenuOpen(false)} className={getMobileLinkClass('/safety-tips')}>SAFETY TIPS</Link>
            <Link to="/contact" onClick={() => setMenuOpen(false)} className={getMobileLinkClass('/contact')}>CONTACT US</Link>
          </nav>
        </div>
      </div>

      {/* Responsive layout spacer so fixed header doesn't cover top of page content */}
      <div className={isHomePage ? "w-full shrink-0 h-[92px] md:h-[100px]" : "w-full shrink-0 h-[68px] md:h-[74px]"} />
    </>
  );
};

export default UserHeader;
