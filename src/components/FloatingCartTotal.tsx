import React, { useState, useEffect } from "react";
import { useCart } from "@/context/CartContext";
import { useSiteSettings, getDiscountPrice } from "@/context/SiteSettingsContext";
import { useLocation } from "react-router-dom";
import { ShoppingBag, ArrowRight } from "lucide-react";

export const FloatingCartTotal: React.FC = () => {
  const { items, isCartOpen, setIsCartOpen } = useCart();
  const { settings } = useSiteSettings();
  const location = useLocation();
  const [pastHero, setPastHero] = useState(false);

  const isHomePage = location.pathname === "/";

  useEffect(() => {
    const onScroll = () => setPastHero(window.scrollY > 420);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (
    isCartOpen ||
    (isHomePage && !pastHero) ||
    location.pathname.startsWith("/admin") ||
    location.pathname.startsWith("/cart") ||
    location.pathname.includes("quick-enquir") ||
    location.pathname.includes("quick-enquer")
  ) {
    return null;
  }

  const validItems = Array.isArray(items) ? items.filter((i) => i && i.product) : [];
  if (validItems.length === 0) return null;

  const totalCount = validItems.reduce((sum, i) => sum + (i.quantity || 0), 0);
  const totalPrice = validItems.reduce((acc, item) => {
    const dp = getDiscountPrice(
      item.product?.price || 0,
      !!item.product?.hasDiscount,
      settings?.discountPercent || 0,
      item.product?.netRate,
      !!item.product?.displayNetRate
    );
    return acc + dp * (item.quantity || 0);
  }, 0);

  if (totalPrice <= 0) return null;

  return (
    <button
      type="button"
      onClick={() => setIsCartOpen(true)}
      className="fixed bottom-4 left-3 sm:bottom-6 sm:left-6 z-40 bg-[#641626]/95 hover:bg-[#450D19] text-[#FFFFFF] px-3 py-2 sm:px-4 sm:py-2.5 rounded-full shadow-[0_10px_30px_rgba(69,13,25,0.35)] border border-[#D8BD91]/50 backdrop-blur-md cursor-pointer transition-all duration-200 hover:scale-105 active:scale-95 flex items-center gap-2 group"
      title="View Cart & Estimate"
    >
      <ShoppingBag className="w-4 h-4 text-[#D8BD91]" />
      <span className="text-xs sm:text-sm font-bold tracking-wide tabular-nums">
        {totalCount} {totalCount === 1 ? "item" : "items"} • ₹{Math.round(totalPrice).toLocaleString("en-IN")}
      </span>
      <ArrowRight className="w-3.5 h-3.5 text-[#D8BD91] group-hover:translate-x-0.5 transition-transform" />
    </button>
  );
};

export default FloatingCartTotal;
