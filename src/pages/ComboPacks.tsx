import { Link } from "react-router-dom";
import { useState, useEffect, useMemo } from "react";
import { ShieldCheck, Package, Truck, Headphones, ShoppingBag, Search, ArrowRight, Sparkles } from "lucide-react";
import UserHeader from "@/components/layout/UserHeader";
import UserFooter from "@/components/layout/UserFooter";
import { getProducts } from "@/lib/api";
import { Product } from "@/data/products";
import ProductCard from "@/components/ProductCard";
import { useCart } from "@/context/CartContext";
import { useSiteSettings, getDiscountPrice } from "@/context/SiteSettingsContext";
import { GsapReveal, GsapStaggerGrid } from "@/components/motion/MotionPrimitives";

const ComboPacks = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [priceRange, setPriceRange] = useState<"all" | "under1500" | "1500to3000" | "above3000">("all");
  const [searchTerm, setSearchTerm] = useState("");
  const { totalItems, totalPrice, setIsCartOpen } = useCart();
  const { settings } = useSiteSettings();

  useEffect(() => {
    getProducts()
      .then((prods) => setProducts(Array.isArray(prods) ? prods : []))
      .finally(() => setLoading(false));
  }, []);

  const comboPacks = useMemo(() => {
    return products.filter((p) => {
      const catName =
        typeof p.category === "object" && p.category !== null
          ? (p.category as { name?: string }).name || ""
          : String(p.category || "");
      return (
        p.name?.toLowerCase().includes("combo") ||
        p.name?.toLowerCase().includes("pack") ||
        catName.toLowerCase().includes("combo")
      );
    });
  }, [products]);

  const filteredCombos = useMemo(() => {
    return comboPacks.filter((item) => {
      const effectivePrice = getDiscountPrice(
        item.price,
        item.hasDiscount,
        settings.discountPercent,
        item.netRate,
        item.displayNetRate
      );
      if (priceRange === "under1500" && effectivePrice >= 1500) return false;
      if (priceRange === "1500to3000" && (effectivePrice < 1500 || effectivePrice > 3000)) return false;
      if (priceRange === "above3000" && effectivePrice <= 3000) return false;
      if (searchTerm.trim() && !item.name.toLowerCase().includes(searchTerm.trim().toLowerCase())) {
        return false;
      }
      return true;
    });
  }, [comboPacks, priceRange, searchTerm, settings.discountPercent]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7EFE3] text-[#35251F]">
      <UserHeader />

      {/* Editorial Combo Hero */}
      <section className="relative overflow-hidden bg-[#450D19] text-[#F7EFE3] py-14 sm:py-20">
        <img
          src="/celebration_hero.png"
          alt="Celebration Combos"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#450D19]/95 via-[#641626]/80 to-[#450D19]/85"
        />

        <GsapReveal className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10 max-w-4xl text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#450D19]/70 border border-[#D8BD91]/50 text-[#D8BD91] text-[11px] font-bold uppercase tracking-[0.2em]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Sivakasi Curated Assortments</span>
          </div>

          <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight">
            Celebration Combo Packs
          </h1>

          <p className="text-sm sm:text-base text-[#F7EFE3]/90 max-w-2xl mx-auto leading-relaxed">
            Balanced family packs combining sparklers, flower pots, chakkars, and sky aerials—packed
            safely in Sivakasi for effortless festive shopping.
          </p>
        </GsapReveal>
      </section>

      {/* Verified Highlights Bar */}
      <section className="bg-white border-b border-[#D8BD91]/60 py-4">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { icon: ShieldCheck, title: "Sivakasi Standard", sub: "Quality checked stock" },
              { icon: Package, title: "Damage-Proof Boxes", sub: "Moisture sealed packing" },
              { icon: Truck, title: "Tracked Despatch", sub: "Licensed transport network" },
              { icon: Headphones, title: "Direct Support", sub: "Phone & WhatsApp help" },
            ].map((feat) => {
              const Icon = feat.icon;
              return (
                <div key={feat.title} className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#F7EFE3] text-[#641626] border border-[#D8BD91]/60 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-bold text-xs text-[#450D19]">{feat.title}</p>
                    <p className="text-[11px] text-[#35251F]/70">{feat.sub}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Controls Row */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8 bg-white rounded-2xl border border-[#D8BD91]/65 p-4 shadow-xs">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: "all" as const, label: "All Combos" },
              { id: "under1500" as const, label: "Under ₹1,500" },
              { id: "1500to3000" as const, label: "₹1,500 – ₹3,000" },
              { id: "above3000" as const, label: "Above ₹3,000" },
            ].map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setPriceRange(pill.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer border ${
                  priceRange === pill.id
                    ? "bg-[#641626] text-[#F7EFE3] border-[#641626]"
                    : "bg-[#F7EFE3] text-[#35251F] border-[#D8BD91]/70 hover:border-[#641626]/50"
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative flex-1 sm:w-56">
              <Search className="w-4 h-4 text-[#641626]/60 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search combos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full h-9 pl-9 pr-3 rounded-xl border border-[#D8BD91] bg-[#F7EFE3]/70 text-xs text-[#35251F] outline-none focus:border-[#641626]"
              />
            </div>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="h-9 px-4 rounded-xl bg-[#641626] hover:bg-[#450D19] text-[#F7EFE3] flex items-center gap-2 text-xs font-bold cursor-pointer shrink-0 transition-colors"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-[#D8BD91]" />
              <span>
                {totalItems} • ₹{Math.round(totalPrice).toLocaleString("en-IN")}
              </span>
            </button>
          </div>
        </div>

        {/* Combo Grid */}
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-72 rounded-2xl bg-white border border-[#D8BD91]/50 animate-pulse" />
            ))}
          </div>
        ) : filteredCombos.length > 0 ? (
          <GsapStaggerGrid className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 mb-14">
            {filteredCombos.map((pack) => (
              <ProductCard key={pack._id || pack.id || pack.name} product={pack} />
            ))}
          </GsapStaggerGrid>
        ) : (
          <div className="text-center py-16 bg-white rounded-3xl border border-dashed border-[#D8BD91] mb-14 px-4">
            <h2 className="font-editorial text-2xl font-bold text-[#450D19]">
              No combo packs match this filter
            </h2>
            <p className="text-sm text-[#35251F]/70 mt-1.5 mb-5">
              Try resetting your filter or browse our full individual crackers catalog.
            </p>
            <div className="flex justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setPriceRange("all");
                  setSearchTerm("");
                }}
                className="px-5 py-2.5 rounded-full bg-[#F7EFE3] border border-[#D8BD91] hover:bg-[#D8BD91]/30 text-xs font-bold text-[#641626] cursor-pointer"
              >
                Show All Combos
              </button>
              <Link
                to="/catalog"
                className="px-5 py-2.5 rounded-full bg-[#641626] text-[#F7EFE3] text-xs font-bold hover:bg-[#450D19]"
              >
                Browse All Products
              </Link>
            </div>
          </div>
        )}

        {/* Custom Bulk / Event Enquiry Strip */}
        <GsapReveal className="rounded-3xl bg-gradient-to-r from-[#450D19] to-[#641626] text-[#F7EFE3] p-7 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6 border border-[#D8BD91]/30">
          <div className="space-y-2 text-center md:text-left">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D8BD91]">
              Weddings • Corporate Gifting • Bulk Orders
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl font-bold">
              Planning a Custom Event Pack?
            </h2>
            <p className="text-sm text-[#F7EFE3]/85 max-w-xl">
              Speak directly with our Sivakasi team to curate tailored fireworks gift boxes for
              events and family gatherings.
            </p>
          </div>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#D8BD91] hover:bg-[#F7EFE3] text-[#450D19] font-bold text-xs uppercase tracking-wider shrink-0 transition-colors"
          >
            <span>Request Custom Quote</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </GsapReveal>
      </main>

      <UserFooter />
    </div>
  );
};

export default ComboPacks;
