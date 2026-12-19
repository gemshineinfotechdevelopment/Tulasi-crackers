import { useSearchParams, Link } from "react-router-dom";
import { useMemo, useState, useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "framer-motion";
import { getProducts, getCategories } from "@/lib/api";
import { Product, Category } from "@/data/products";
import { useSiteSettings, getDiscountPrice } from "@/context/SiteSettingsContext";
import { useCart } from "@/context/CartContext";
import ProductCard from "@/components/ProductCard";
import UserHeader from "@/components/layout/UserHeader";
import UserFooter from "@/components/layout/UserFooter";
import { Button } from "@/components/ui/button";
import { Search, X, ShoppingBag, Home, ChevronRight, SlidersHorizontal, FileText, Sparkles } from "lucide-react";
import { GsapReveal, prefersReducedMotion } from "@/components/motion/MotionPrimitives";
import { openPriceListModal } from "@/components/PriceListModal";

gsap.registerPlugin(ScrollTrigger);

const Catalog = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [selectedCategory, setSelectedCategory] = useState<string>("All Categories");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("default");

  const { settings } = useSiteSettings();
  const { items, setIsCartOpen } = useCart();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const gridRef = useRef<HTMLDivElement>(null);

  const totalItems = items.reduce((acc, item) => acc + item.quantity, 0);
  const totalPrice = items.reduce((acc, item) => {
    const dp = getDiscountPrice(
      item.product.price,
      item.product.hasDiscount,
      settings.discountPercent,
      item.product.netRate,
      item.product.displayNetRate
    );
    return acc + dp * item.quantity;
  }, 0);

  useEffect(() => {
    let active = true;
    const loadAll = async () => {
      try {
        const [prodData, catData] = await Promise.all([getProducts(), getCategories()]);
        if (!active) return;
        setProducts(Array.isArray(prodData) ? prodData : []);
        setCategories(Array.isArray(catData) ? catData : []);
      } catch (err) {
        console.error("Failed to fetch catalog:", err);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadAll();
    const interval = setInterval(loadAll, 30000);
    window.addEventListener("focus", loadAll);
    return () => {
      active = false;
      clearInterval(interval);
      window.removeEventListener("focus", loadAll);
    };
  }, []);

  // Sync URL params (?category=...&type=day|night&search=...)
  useEffect(() => {
    const catParam = searchParams.get("category");
    const typeParam = searchParams.get("type");
    const searchParam = searchParams.get("search");

    if (searchParam !== null) {
      setSearchQuery(searchParam);
    }

    if (typeParam === "day") {
      setSelectedCategory("Day Crackers");
      return;
    }
    if (typeParam === "night") {
      setSelectedCategory("Night Crackers");
      return;
    }

    if (catParam && catParam !== "all") {
      const found = categories.find((c) => {
        const cId = c._id || c.id;
        const slug = c.name.toLowerCase().replace(/\s+/g, "-");
        return (
          cId === catParam ||
          slug === catParam.toLowerCase() ||
          c.name.toLowerCase() === catParam.toLowerCase()
        );
      });
      setSelectedCategory(found ? found.name : catParam);
    } else if (catParam === "all") {
      setSelectedCategory("All Categories");
    }
  }, [searchParams, categories]);

  const uniqueCategoryNames = useMemo(() => {
    const names = categories.map((c) => c.name);
    return ["All Categories", "Day Crackers", "Night Crackers", ...names];
  }, [categories]);

  const filtered = useMemo(() => {
    let result = products;

    if (selectedCategory !== "All Categories") {
      if (selectedCategory.toLowerCase() === "day crackers") {
        result = result.filter((p) => p.crackerType === "Day Crackers" || !p.crackerType);
      } else if (selectedCategory.toLowerCase() === "night crackers") {
        result = result.filter((p) => p.crackerType === "Night Crackers");
      } else {
        result = result.filter((p) => {
          const cat = p.category as unknown as { _id?: string; id?: string; name?: string } | string;
          const catId = typeof cat === "object" && cat !== null ? cat._id || cat.id || "" : cat;
          const catName =
            typeof cat === "object" && cat !== null
              ? cat.name || ""
              : categories.find((c) => (c._id || c.id) === catId)?.name || String(catId || "");
          return (
            catName.toLowerCase() === selectedCategory.toLowerCase() ||
            String(catId).toLowerCase() === selectedCategory.toLowerCase()
          );
        });
      }
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result
        .filter((p) => {
          const cat = p.category as unknown as { name?: string } | string;
          const catName = typeof cat === "object" && cat !== null ? cat.name || "" : String(cat || "");
          return (
            p.name.toLowerCase().includes(q) ||
            (p.brand && p.brand.toLowerCase().includes(q)) ||
            (catName && catName.toLowerCase().includes(q))
          );
        })
        .sort((a, b) => {
          const aStarts = a.name.toLowerCase().startsWith(q);
          const bStarts = b.name.toLowerCase().startsWith(q);
          if (aStarts && !bStarts) return -1;
          if (!aStarts && bStarts) return 1;
          return 0;
        });
    }

    if (sortBy === "price-low") {
      result = [...result].sort(
        (a, b) =>
          getDiscountPrice(a.price, a.hasDiscount, settings.discountPercent, a.netRate, a.displayNetRate) -
          getDiscountPrice(b.price, b.hasDiscount, settings.discountPercent, b.netRate, b.displayNetRate)
      );
    } else if (sortBy === "price-high") {
      result = [...result].sort(
        (a, b) =>
          getDiscountPrice(b.price, b.hasDiscount, settings.discountPercent, b.netRate, b.displayNetRate) -
          getDiscountPrice(a.price, a.hasDiscount, settings.discountPercent, a.netRate, a.displayNetRate)
      );
    } else if (sortBy === "name-az") {
      result = [...result].sort((a, b) => a.name.localeCompare(b.name));
    }

    return result;
  }, [products, categories, selectedCategory, searchQuery, sortBy, settings.discountPercent]);

  const isTypingSearch = searchQuery.trim().length > 0;

  // Reveal catalog cards via GSAP ScrollTrigger.batch once per filter/sort view;
  // during live typing search keep all matched items immediately visible to avoid flicker.
  const filterKey = `${selectedCategory}::${sortBy}`;
  useEffect(() => {
    const container = gridRef.current;
    if (!container || loading || filtered.length === 0 || prefersReducedMotion() || isTypingSearch) {
      if (container) {
        container.querySelectorAll<HTMLElement>("[data-catalog-card]").forEach((el) => {
          el.style.opacity = "1";
          el.style.transform = "none";
        });
      }
      return;
    }

    const isMobile = window.innerWidth < 768;
    const ctx = gsap.context(() => {
      const cards = container.querySelectorAll<HTMLElement>("[data-catalog-card]");
      if (!cards.length) return;

      gsap.set(cards, { opacity: 0, y: isMobile ? 20 : 35 });

      ScrollTrigger.batch(cards, {
        start: "top 85%",
        once: true,
        onEnter: (batch) => {
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            duration: isMobile ? 0.5 : 0.68,
            stagger: isMobile ? 0.05 : 0.09,
            ease: "power3.out",
            clearProps: "transform,opacity",
          });

          const badges = batch
            .map((el) => el.querySelector<HTMLElement>("[data-discount-badge]"))
            .filter((el): el is HTMLElement => Boolean(el));

          if (badges.length) {
            gsap.fromTo(
              badges,
              { opacity: 0, scale: 0.88 },
              {
                opacity: 1,
                scale: 1,
                duration: 0.45,
                delay: 0.12,
                stagger: isMobile ? 0.04 : 0.08,
                ease: "power2.out",
                clearProps: "transform,opacity",
              }
            );
          }
        },
      });
    }, gridRef);

    return () => ctx.revert();
  }, [loading, filterKey, isTypingSearch]);

  const handleCategorySelect = (catName: string) => {
    setSelectedCategory(catName);
    const params = new URLSearchParams(searchParams);
    params.delete("type");
    if (catName === "All Categories") {
      params.delete("category");
    } else {
      const foundCat = categories.find((c) => c.name === catName);
      params.set("category", foundCat ? foundCat._id || foundCat.id || catName : catName);
    }
    setSearchParams(params);
  };

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
    const params = new URLSearchParams(searchParams);
    if (query) params.set("search", query);
    else params.delete("search");
    setSearchParams(params, { replace: true });
  };

  const displayCategoryCountLabel =
    selectedCategory === "All Categories"
      ? `${categories.length || 0} Categories Available`
      : selectedCategory;

  return (
    <div className="min-h-screen flex flex-col bg-[#F7EFE3] text-[#35251F]">
      <UserHeader />

      {/* Soft Bluish Editorial Catalog Header */}
      <section className="relative overflow-hidden bg-gradient-to-r from-[#F7EFE3] via-white to-[#F7EFE3] text-[#450D19] py-6 sm:py-8 border-b border-[#D8BD91]/60">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 right-10 w-72 h-72 rounded-full bg-[#D8BD91]/25 blur-3xl"
        />
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex items-center gap-2 text-xs text-[#35251F]/70 mb-2.5">
            <Link to="/" className="inline-flex items-center gap-1 hover:text-[#641626] font-medium transition-colors">
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#35251F]/40" />
            <span className="text-[#641626] font-bold">All Products</span>
          </div>

          <GsapReveal className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="font-editorial text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-tight text-double-shade-dark pb-0.5">
                {selectedCategory === "All Categories" ? "Fireworks Catalog" : selectedCategory}
              </h1>
              <p className="font-subtitle text-xs sm:text-sm text-[#35251F]/75 mt-1.5 font-medium">
                {loading
                  ? "Loading catalog..."
                  : `Showing ${filtered.length} ${filtered.length === 1 ? "product" : "products"} directly from Sivakasi`}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/90 border border-[#D8BD91] text-[#641626] text-xs font-bold shadow-2xs">
                <Sparkles className="w-3.5 h-3.5 text-[#D8BD91]" />
                <span>{displayCategoryCountLabel}</span>
              </span>
              <button
                type="button"
                onClick={openPriceListModal}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#641626] hover:bg-[#450D19] text-[#F7EFE3] text-xs font-bold uppercase tracking-wider shadow-sm transition-colors cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5 text-[#D8BD91]" />
                <span>View Price List</span>
              </button>
            </div>
          </GsapReveal>
        </div>
      </section>

      {/* Sticky Filter & Search Toolbar */}
      <div className="sticky top-16 z-30 bg-[#F7EFE3]/95 backdrop-blur-xl border-b border-[#D8BD91]/60 shadow-xs">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-3 space-y-3">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#641626]/60 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Search sparklers, flower pots, rockets, combos..."
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="w-full h-10 pl-10 pr-9 rounded-xl border border-[#D8BD91] bg-white focus:bg-white text-sm text-[#35251F] placeholder:text-[#35251F]/45 outline-none focus:border-[#641626] transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => handleSearchChange("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-[#D8BD91]/30 text-[#641626] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex-1 sm:flex-none">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#641626] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  aria-label="Sort products"
                  className="w-full sm:w-44 h-10 pl-8 pr-4 rounded-xl border border-[#D8BD91] bg-white text-xs font-semibold text-[#35251F] outline-none focus:border-[#641626] cursor-pointer"
                >
                  <option value="default">Sort: Featured</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="name-az">Name: A to Z</option>
                </select>
              </div>

              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                className="h-10 px-4 rounded-xl bg-[#641626] hover:bg-[#450D19] text-[#F7EFE3] flex items-center gap-2 shadow-sm transition-colors cursor-pointer shrink-0"
                title="Open Cart"
                aria-label={`Open cart, ${totalItems} items, ₹${totalPrice.toLocaleString("en-IN")}`}
              >
                <div className="relative">
                  <ShoppingBag className="w-4 h-4 text-[#D8BD91]" />
                  {totalItems > 0 && (
                    <span className="absolute -top-2 -right-2 bg-[#D8BD91] text-[#450D19] text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center">
                      {totalItems}
                    </span>
                  )}
                </div>
                <span className="text-xs font-bold tabular-nums">
                  ₹{Math.round(totalPrice).toLocaleString("en-IN")}
                </span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
            {uniqueCategoryNames.map((cat) => {
              const active = selectedCategory.toLowerCase() === cat.toLowerCase();
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleCategorySelect(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border ${
                    active
                      ? "bg-[#641626] text-[#F7EFE3] border-[#641626] shadow-xs"
                      : "bg-white text-[#35251F] border-[#D8BD91]/70 hover:border-[#641626]/50 hover:text-[#641626]"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Product Grid */}
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 flex-1">
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4 lg:gap-5">
            {Array.from({ length: 10 }).map((_, i) => (
              <div
                key={i}
                className="rounded-2xl bg-white border border-[#D8BD91]/50 overflow-hidden animate-pulse"
              >
                <div className="aspect-square bg-[#F7EFE3]" />
                <div className="p-4 space-y-2.5">
                  <div className="h-3 bg-[#F7EFE3] rounded w-1/2 mx-auto" />
                  <div className="h-4 bg-[#D8BD91]/30 rounded w-4/5 mx-auto" />
                  <div className="h-9 bg-[#F7EFE3] rounded-xl w-full mt-2" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length > 0 ? (
          <div ref={gridRef}>
            <motion.div
              key={filterKey}
              initial={{ opacity: 0.65, scale: 0.99 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.24, ease: "easeOut" }}
              className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4 lg:gap-5"
            >
              {filtered.map((p) => {
                const cat = p.category as unknown as { _id?: string; id?: string; name?: string } | string;
                const catId = typeof cat === "object" && cat !== null ? cat._id || cat.id : cat;
                const catFallbackName = typeof cat === "object" && cat !== null ? cat.name || "" : String(cat || "");
                return (
                  <ProductCard
                    key={p._id || p.id || p.name}
                    product={p}
                    categoryName={categories.find((c) => (c._id || c.id) === catId)?.name || catFallbackName}
                  />
                );
              })}
            </motion.div>
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-[#D8BD91] max-w-xl mx-auto my-6 px-6">
            <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-[#F7EFE3] text-[#641626] mb-4 border border-[#D8BD91]/60">
              <Search className="h-7 w-7 opacity-60" />
            </div>
            <h2 className="font-editorial text-2xl font-bold text-[#450D19]">No matching products</h2>
            <p className="text-sm text-[#35251F]/70 mt-1.5 mb-6">
              Try clearing your search term or selecting another collection above.
            </p>
            <Button
              className="bg-none bg-gradient-to-r from-[#FAD065] via-[#EF9A28] to-[#FAD065] hover:from-[#EF9A28] hover:to-[#FAD065] text-[#5C0411] border border-[#EABF83] shadow-sm px-7 py-5 rounded-full font-extrabold text-xs uppercase tracking-wider cursor-pointer"
              onClick={() => {
                handleCategorySelect("All Categories");
                handleSearchChange("");
                setSortBy("default");
              }}
            >
              Reset All Filters
            </Button>
          </div>
        )}
      </main>

      <UserFooter />
    </div>
  );
};

export default Catalog;
