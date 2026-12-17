import { useState, useEffect, useRef, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  FileText,
  Award,
  ShieldCheck,
  BadgeIndianRupee,
  HeartHandshake,
  Calendar,
} from "lucide-react";
import UserHeader from "@/components/layout/UserHeader";
import UserFooter from "@/components/layout/UserFooter";
import ProductCard from "@/components/ProductCard";
import { useSiteSettings } from "@/context/SiteSettingsContext";
import { openPriceListModal } from "@/components/PriceListModal";
import { getProducts, getCategories } from "@/lib/api";
import { Product, Category } from "@/data/products";
import {
  GsapReveal,
  GsapStaggerGrid,
  ParallaxMedia,
  prefersReducedMotion,
} from "@/components/motion/MotionPrimitives";
import heroCelebrationBg from "@/assets/Unforgettable Festive Fireworks Celebration.png";
import aboutStoryCones from "@/assets/about-story-cones.jpg";
import aboutCtaSky from "@/assets/about-cta-sky.jpg";
import royalCelebrationTransparent from "@/assets/royal-celebration-transparent.png";
import redirectNoticeImg from "@/assets/Redirect Notice.jpg";

gsap.registerPlugin(ScrollTrigger);

const DIWALI_TARGET_MS = new Date("2027-10-29T00:00:00+05:30").getTime();

function getDiwaliCountdown() {
  const diff = Math.max(0, DIWALI_TARGET_MS - Date.now());
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

const Index = () => {
  const { settings } = useSiteSettings();
  const navigate = useNavigate();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [activeFilter, setActiveFilter] = useState<"all" | "day" | "night">("all");
  const [countdown, setCountdown] = useState(getDiwaliCountdown);

  const heroRef = useRef<HTMLElement>(null);
  const favouritesGridRef = useRef<HTMLDivElement>(null);
  const promiseSectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(getDiwaliCountdown());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    const fetchData = async () => {
      try {
        const [prodData, catData] = await Promise.all([getProducts(), getCategories()]);
        if (!active) return;
        setProducts(Array.isArray(prodData) ? prodData : []);
        setCategories(Array.isArray(catData) ? catData : []);
      } catch (err) {
        console.error("Failed to load store data:", err);
      } finally {
        if (active) setLoadingData(false);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 30000);
    window.addEventListener("focus", fetchData);
    return () => {
      active = false;
      clearInterval(interval);
      window.removeEventListener("focus", fetchData);
    };
  }, []);

  // Lightweight Hero entrance (immediate visibility, no slow load fade or heavy PNG parallax)
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.from(".hero-cta", {
        y: 10,
        duration: 0.35,
        ease: "power2.out",
        clearProps: "transform",
      });
    }, heroRef);

    return () => ctx.revert();
  }, []);

  // Featured Products crisp scroll-triggered stagger
  useEffect(() => {
    const grid = favouritesGridRef.current;
    if (!grid || loadingData || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const cards = grid.querySelectorAll("[data-stagger-item]");
      if (!cards.length) return;
      gsap.from(cards, {
        opacity: 0,
        y: 12,
        duration: 0.35,
        stagger: 0.03,
        ease: "power2.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: grid,
          start: "top 95%",
          once: true,
        },
      });
    }, favouritesGridRef);

    const rafId = requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      cancelAnimationFrame(rafId);
      ctx.revert();
    };
  }, [loadingData]);

  // "Why Choose Thulasi Crackers?" Sivakasi Promise snappy reveal
  useEffect(() => {
    const section = promiseSectionRef.current;
    if (!section || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 92%",
          once: true,
        },
        defaults: { ease: "power2.out" },
      });

      tl.from("[data-promise-head]", {
        opacity: 0,
        y: 12,
        duration: 0.35,
        stagger: 0.04,
        clearProps: "transform,opacity",
      })
        .from(
          "[data-promise-center]",
          {
            opacity: 0,
            scale: 0.96,
            y: 10,
            duration: 0.4,
            clearProps: "transform,opacity",
          },
          "-=0.25"
        )
        .from(
          "[data-promise-left], [data-promise-right]",
          {
            opacity: 0,
            y: 12,
            duration: 0.36,
            stagger: 0.04,
            clearProps: "transform,opacity",
          },
          "-=0.3"
        );
    }, promiseSectionRef);

    return () => ctx.revert();
  }, []);

  const displayCategories = useMemo(
    () => categories.filter((c) => !(c.name || "").toLowerCase().includes("combo")),
    [categories]
  );

  const featuredProducts = useMemo(() => {
    let list = products;
    if (activeFilter === "day") {
      list = products.filter((p) => p.crackerType === "Day Crackers" || !p.crackerType);
    } else if (activeFilter === "night") {
      list = products.filter((p) => p.crackerType === "Night Crackers");
    }
    return list.slice(0, 8);
  }, [products, activeFilter]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7EFE3] text-[#35251F]">
      <UserHeader />

      {/* =================================================================== */}
      {/* 1. FULL-WIDTH FESTIVE HERO BANNER + INTERACTIVE SHOP NOW CTA        */}
      {/* =================================================================== */}
      <section
        ref={heroRef}
        className="relative w-full aspect-[16/9] overflow-hidden bg-[#450D19]"
      >
        <img
          src={heroCelebrationBg}
          alt="Make Every Celebration Unforgettable — Thulasi Crackers"
          width={1672}
          height={941}
          className="hero-bg-image w-full h-full object-cover object-center select-none"
          decoding="sync"
          fetchPriority="high"
        />

        {/* Mask baked-in banner pill area cleanly with exact background burgundy */}
        <div
          aria-hidden="true"
          className="absolute left-[69.3%] top-[74.6%] w-[18.9%] h-[12.5%] bg-[#5B121C] rounded-full z-[10]"
        />

        {/* Real interactive React CTA button in Soft Cream & Burgundy */}
        <Link
          to="/catalog"
          className="cta-light-sweep group absolute left-[78.7%] top-[81.0%] -translate-x-1/2 -translate-y-1/2 z-30 inline-flex items-center justify-center gap-1.5 sm:gap-2.5 pl-3 pr-1.5 py-1 sm:pl-5 sm:pr-2 sm:py-1.5 md:pl-6 md:pr-2.5 md:py-2 lg:pl-7 lg:pr-2.5 lg:py-2 rounded-full bg-[#F7EFE3] md:hover:bg-white text-[#450D19] font-extrabold text-[10px] sm:text-xs md:text-sm lg:text-[15px] tracking-wide shadow-[0_12px_30px_rgba(0,0,0,0.45)] md:hover:shadow-[0_14px_34px_rgba(247,239,227,0.35)] border-2 border-[#D8BD91] transition-all duration-200 md:hover:-translate-y-0.5 active:scale-95 whitespace-nowrap"
        >
          <span>Shop Now</span>
          <span className="w-4 h-4 sm:w-6 sm:h-6 md:w-7 md:h-7 rounded-full bg-[#641626] text-[#D8BD91] flex items-center justify-center transition-transform duration-200 md:group-hover:translate-x-0.5">
            <ArrowRight className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 md:w-4 md:h-4" />
          </span>
        </Link>
      </section>

      {/* =================================================================== */}
      {/* 2. OUR PRODUCTS — ADMIN-CONTROLLED COMPACT 4-CARD SHOWCASE          */}
      {/* =================================================================== */}
      <section className="relative z-20 py-10 sm:py-14 bg-white border-b border-[#D8BD91]/40">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
          <div className="text-center mb-7">
            <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#450D19] tracking-tight">
              Our Products
            </h2>
          </div>

          {loadingData ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="aspect-[4/3] rounded-2xl bg-[#F7EFE3] animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
              {displayCategories.slice(0, 4).map((cat) => (
                <Link
                  key={cat._id || cat.id || cat.name}
                  to={`/catalog?category=${encodeURIComponent(cat.name)}`}
                  className="group flex flex-col items-center text-center"
                >
                  <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden bg-[#450D19] border border-[#D8BD91]/55 shadow-sm md:group-hover:-translate-y-1 md:group-hover:shadow-[0_14px_28px_rgba(69,13,25,0.18)] transition-all duration-300 flex flex-col justify-end p-3">
                    <img
                      src={cat.image || aboutStoryCones}
                      alt={cat.name}
                      loading="lazy"
                      className="absolute inset-0 w-full h-full object-cover md:group-hover:scale-105 transition-transform duration-500"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1A050B]/80 via-transparent to-transparent"
                    />
                    <div className="relative z-10 flex justify-center">
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#F7EFE3] text-[#450D19] group-hover:bg-[#D8BD91] text-[10px] font-extrabold uppercase tracking-wider shadow-sm transition-colors">
                        <span>Shop Now</span>
                        <ArrowRight className="w-2.5 h-2.5" />
                      </span>
                    </div>
                  </div>
                  <span className="mt-2 font-editorial text-sm sm:text-base font-bold text-[#450D19] group-hover:text-[#641626] transition-colors truncate max-w-full">
                    {cat.name}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* =================================================================== */}
      {/* 3. CATEGORY SHOWCASE — "Explore Our Collections"                    */}
      {/* =================================================================== */}
      <section id="collections" className="relative z-20 overflow-hidden py-20 sm:py-24 bg-[#F7EFE3]">
        {/* Background Ambient Parallax Glows */}
        <ParallaxMedia
          aria-hidden="true"
          className="hidden md:block pointer-events-none absolute -top-24 right-0 w-96 h-96 opacity-40"
          yPercent={14}
        >
          <div className="w-full h-full rounded-full bg-[#D8BD91]/25 blur-3xl" />
        </ParallaxMedia>

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div className="max-w-xl">
              <GsapReveal>
                <h2 className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-bold text-double-shade-dark tracking-tight pb-1">
                  Shop by Category
                </h2>
              </GsapReveal>
              <GsapReveal delay={0.1}>
                <p className="font-subtitle text-sm sm:text-base text-[#35251F]/75 mt-2">
                  Find the perfect favourites for your celebrations.
                </p>
              </GsapReveal>
            </div>
            <Link
              to="/catalog"
              className="group inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#641626] hover:text-[#450D19] transition-colors self-start md:self-auto"
            >
              <span>View All Categories</span>
              <ArrowRight className="w-4 h-4 md:group-hover:translate-x-1.5 transition-transform duration-300" />
            </Link>
          </div>

          {loadingData ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={idx}
                  className="aspect-[4/3] rounded-2xl bg-[#D8BD91]/35 animate-pulse"
                />
              ))}
            </div>
          ) : displayCategories.length > 0 ? (
            <div className="relative w-full overflow-hidden py-2">
              <div className="animate-category-rtl gap-5 px-2.5">
                {[...displayCategories, ...displayCategories].map((cat, idx) => (
                  <button
                    key={`${cat._id || cat.id || cat.name}-${idx}`}
                    type="button"
                    onClick={() => navigate(`/catalog?category=${encodeURIComponent(cat.name)}`)}
                    className="group relative w-[210px] sm:w-[250px] md:w-[270px] shrink-0 rounded-2xl overflow-hidden bg-white border border-[#D8BD91]/60 text-left shadow-xs md:hover:-translate-y-1.5 md:hover:shadow-[0_18px_38px_rgba(69,13,25,0.12)] md:hover:border-[#641626]/50 transition-all duration-300 cursor-pointer flex flex-col"
                  >
                    <div className="relative w-full aspect-[4/3] overflow-hidden bg-[#450D19]">
                      <img
                        src={cat.image || aboutStoryCones}
                        alt={cat.name}
                        width={480}
                        height={360}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 ease-out md:group-hover:scale-105"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-[#450D19]/35 via-transparent to-transparent opacity-60 md:group-hover:opacity-20 transition-opacity duration-300"
                      />
                    </div>
                    <div className="relative px-4 py-3.5 flex items-center justify-between gap-2 bg-white">
                      <span
                        aria-hidden="true"
                        className="absolute top-0 left-0 h-[2px] w-0 bg-gradient-to-r from-[#641626] to-[#D8BD91] md:group-hover:w-full transition-all duration-300"
                      />
                      <h3 className="font-editorial text-sm sm:text-base font-bold text-[#35251F] truncate transition-colors duration-200 md:group-hover:text-[#641626]">
                        {cat.name}
                      </h3>
                      <span className="w-7 h-7 rounded-full bg-[#F7EFE3] text-[#641626] flex items-center justify-center shrink-0 md:group-hover:bg-[#641626] md:group-hover:text-[#F7EFE3] transition-colors duration-300">
                        <ArrowRight className="w-3.5 h-3.5 md:group-hover:translate-x-0.5 transition-transform" />
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-12 rounded-2xl bg-white border border-[#D8BD91]/60">
              <p className="text-sm text-[#35251F]/75 mb-4">
                Browse our full fireworks inventory in the product catalog.
              </p>
              <Link
                to="/catalog"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#641626] text-[#F7EFE3] text-xs font-bold uppercase tracking-wider"
              >
                <span>Open Catalog</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* =================================================================== */}
      {/* 4. FEATURED PRODUCTS — "Discover Our Favourites"                    */}
      {/* =================================================================== */}
      <section className="relative z-20 py-20 sm:py-24 bg-white border-y border-[#D8BD91]/50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <GsapReveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
            <div>
              <h2 className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-bold text-double-shade-dark tracking-tight pb-1">
                Discover Our Favourites
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
              {[
                { id: "all" as const, label: "All" },
                { id: "day" as const, label: "Day Crackers" },
                { id: "night" as const, label: "Night Crackers" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveFilter(tab.id)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
                    activeFilter === tab.id
                      ? "bg-[#641626] text-[#F7EFE3] border-[#641626]"
                      : "bg-[#F7EFE3] text-[#35251F]/80 border-[#D8BD91]/70 hover:border-[#641626]/60 hover:text-[#641626]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </GsapReveal>

          {loadingData ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div key={idx} className="aspect-[3/4] rounded-2xl bg-[#D8BD91]/25 animate-pulse" />
              ))}
            </div>
          ) : featuredProducts.length > 0 ? (
            <div ref={favouritesGridRef}>
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeFilter}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22 }}
                  className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4"
                >
                  {featuredProducts.map((product) => (
                    <ProductCard key={product._id || product.id || product.name} product={product} />
                  ))}
                </motion.div>
              </AnimatePresence>
            </div>
          ) : (
            <div className="text-center py-12 rounded-2xl bg-[#F7EFE3] border border-[#D8BD91]/60">
              <p className="text-sm text-[#35251F]/75">No products available for this filter.</p>
            </div>
          )}

          <div className="mt-12 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              to="/catalog"
              className="cta-light-sweep group inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full bg-[#641626] md:hover:bg-[#450D19] text-[#F7EFE3] text-xs sm:text-sm font-bold uppercase tracking-[0.14em] transition-colors"
            >
              <span>View All Products</span>
              <ArrowRight className="w-4 h-4 md:group-hover:translate-x-1 transition-transform" />
            </Link>
            <button
              type="button"
              onClick={openPriceListModal}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#F7EFE3] md:hover:bg-[#D8BD91]/30 text-[#641626] border border-[#D8BD91] text-xs sm:text-sm font-bold uppercase tracking-[0.14em] transition-colors cursor-pointer"
            >
              <FileText className="w-4 h-4" />
              <span>View Price List</span>
            </button>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 5. BRAND STORY SECTION (DOUBLE-COLOR ROYAL GRADIENT + PARALLAX)     */}
      {/* =================================================================== */}
      <section className="relative z-20 overflow-hidden py-24 sm:py-28 bg-gradient-to-r from-[#450D19] via-[#641626] to-[#450D19] text-[#F7EFE3]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_78%_28%,rgba(216,189,145,0.22)_0%,transparent_58%)]"
        />
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Editorial Staggered Copy (Sticky feel on desktop) */}
            <div className="lg:col-span-6 space-y-6 lg:sticky lg:top-28">
              <GsapReveal delay={0}>
                <p className="font-subtitle text-xs font-bold uppercase tracking-[0.24em] text-[#D8BD91]">
                  Our Heritage
                </p>
              </GsapReveal>
              <GsapReveal delay={0.1}>
                <h2 className="font-editorial text-3xl sm:text-5xl font-bold leading-tight text-double-shade-light pb-1">
                  Tradition That Lights Up Every Sky.
                </h2>
              </GsapReveal>
              <GsapReveal delay={0.18}>
                <p className="font-subtitle text-sm sm:text-base text-[#F7EFE3]/90 leading-relaxed max-w-xl">
                  Rooted in Sivakasi, {settings.siteName || "Thulasi Crackers"} brings families
                  together with carefully sourced, vibrant fireworks that honour traditional Indian
                  festivities with reliable craftsmanship.
                </p>
              </GsapReveal>
              <GsapReveal delay={0.24}>
                <Link
                  to="/about-us"
                  className="group inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#D8BD91] hover:text-white transition-colors"
                >
                  <span>Our Story</span>
                  <ArrowRight className="w-4 h-4 md:group-hover:translate-x-1 transition-transform" />
                </Link>
              </GsapReveal>
            </div>

            {/* Masked Parallax Festive Cones Showcase */}
            <GsapReveal variant="clip-up" duration={0.95} className="lg:col-span-6">
              <ParallaxMedia
                yPercent={7}
                className="rounded-3xl overflow-hidden border border-[#D8BD91]/30 shadow-2xl aspect-[4/3] bg-[#450D19]"
              >
                <img
                  src={aboutStoryCones}
                  alt="Vibrant Sivakasi fountain cones and Diwali sparklers by Thulasi Crackers"
                  width={1200}
                  height={900}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </ParallaxMedia>
            </GsapReveal>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 6. WHY CHOOSE US — SAPPHIRE SPOTLIGHT BENTO SHOWCASE                */}
      {/* =================================================================== */}
      <section
        ref={promiseSectionRef}
        className="relative z-20 overflow-hidden bg-white border-y border-[#D8BD91]/55"
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-22">
          {/* Header Block */}
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
            <div
              data-promise-head
              className="inline-flex items-center gap-1.5 rounded-full bg-[#F7EFE3] border border-[#D8BD91] px-4 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#641626] mb-3.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#D8BD91]" />
              <span>THE SIVAKASI PROMISE</span>
            </div>

            <h2
              data-promise-head
              className="font-editorial text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-double-shade-dark pb-1"
            >
              Why Choose {settings.siteName || "Thulasi Crackers"}?
            </h2>

            <p
              data-promise-head
              className="font-subtitle text-sm sm:text-base text-[#35251F]/75 leading-relaxed mt-2"
            >
              Genuine quality, tested safety, and honest factory value for every festive
              celebration.
            </p>
          </div>

          {/* 3-Column Bento Grid: Zero wasted side space, transparent crate in Sapphire Spotlight */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Left Stack (01, 02) */}
            <div className="lg:col-span-4 flex flex-col gap-5 order-2 lg:order-1">
              <div
                data-promise-left
                className="group flex-1 rounded-2xl bg-[#F7EFE3]/80 border border-[#D8BD91]/60 p-6 flex flex-col justify-between md:hover:bg-white md:hover:border-[#641626]/50 md:hover:shadow-lg transition-all duration-300"
              >
                <div className="flex items-start justify-between gap-4 mb-5">
                  <div
                    data-promise-badge-icon
                    className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#641626] to-[#450D19] text-[#D8BD91] shadow-md shadow-[#641626]/20 flex items-center justify-center shrink-0 transition-transform duration-300 md:group-hover:scale-110"
                  >
                    <Award className="w-6 h-6" />
                  </div>
                  <span className="font-editorial text-2xl font-bold text-[#D8BD91]/70 group-hover:text-[#641626]/40 transition-colors">
                    01
                  </span>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#450D19] mb-1.5">Quality Craftsmanship</h3>
                  <p className="font-subtitle text-sm text-[#35251F]/75">
                    Quality &amp; innovation are the foundation of every sparkler, fountain, and
                    aerial we curate.
                  </p>
                </div>
              </div>

              <div
                data-promise-left
                className="group flex-1 rounded-2xl bg-[#F7EFE3]/80 border border-[#D8BD91]/60 p-6 flex flex-col justify-between md:hover:bg-white md:hover:border-[#641626]/50 md:hover:shadow-lg transition-all duration-300"
              >
                <div className="flex items-start justify-between gap-4 mb-5">
                  <div
                    data-promise-badge-icon
                    className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#450D19] to-[#641626] text-[#F7EFE3] border border-[#D8BD91]/40 shadow-md shadow-[#450D19]/20 flex items-center justify-center shrink-0 transition-transform duration-300 md:group-hover:scale-110"
                  >
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <span className="font-editorial text-2xl font-bold text-[#D8BD91]/70 group-hover:text-[#641626]/40 transition-colors">
                    02
                  </span>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#450D19] mb-1.5">Safe &amp; Tested</h3>
                  <p className="font-subtitle text-sm text-[#35251F]/75">
                    Crackers sourced from verified Sivakasi makers using fine, reliable raw
                    materials.
                  </p>
                </div>
              </div>
            </div>

            {/* Center Illuminated Sapphire Spotlight Pedestal (True Transparent PNG) */}
            <div
              data-promise-center
              className="lg:col-span-4 order-1 lg:order-2 rounded-3xl bg-gradient-to-br from-[#450D19] via-[#641626] to-[#450D19] p-6 sm:p-7 flex flex-col items-center justify-between text-center text-[#F7EFE3] relative overflow-hidden shadow-xl min-h-[340px]"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(216,189,145,0.24)_0%,transparent_68%)]"
              />
              <span className="relative z-10 text-[10px] font-bold uppercase tracking-[0.22em] text-[#D8BD91]">
                Sivakasi Heritage Collection
              </span>

              <div data-promise-float className="relative z-10 w-full max-w-[300px] sm:max-w-[330px] my-4">
                <img
                  src={royalCelebrationTransparent}
                  alt="Thulasi Crackers authentic festive assortment crate"
                  width={947}
                  height={785}
                  loading="lazy"
                  className="w-full h-auto object-contain drop-shadow-[0_20px_28px_rgba(0,0,0,0.48)] select-none"
                />
              </div>

              <Link
                to="/catalog"
                className="relative z-10 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#F7EFE3] hover:text-[#D8BD91] transition-colors"
              >
                <span>Browse All Favorites</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Right Stack (03, 04) */}
            <div className="lg:col-span-4 flex flex-col gap-5 order-3">
              <div
                data-promise-right
                className="group flex-1 rounded-2xl bg-[#F7EFE3]/80 border border-[#D8BD91]/60 p-6 flex flex-col justify-between md:hover:bg-white md:hover:border-[#641626]/50 md:hover:shadow-lg transition-all duration-300"
              >
                <div className="flex items-start justify-between gap-4 mb-5">
                  <div
                    data-promise-badge-icon
                    className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#641626] to-[#450D19] text-[#D8BD91] shadow-md shadow-[#641626]/20 flex items-center justify-center shrink-0 transition-transform duration-300 md:group-hover:scale-110"
                  >
                    <BadgeIndianRupee className="w-6 h-6" />
                  </div>
                  <span className="font-editorial text-2xl font-bold text-[#D8BD91]/70 group-hover:text-[#641626]/40 transition-colors">
                    03
                  </span>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#450D19] mb-1.5">Genuine Factory Price</h3>
                  <p className="font-subtitle text-sm text-[#35251F]/75">
                    Honest Sivakasi pricing so families enjoy maximum celebration value every
                    season.
                  </p>
                </div>
              </div>

              <div
                data-promise-right
                className="group flex-1 rounded-2xl bg-[#F7EFE3]/80 border border-[#D8BD91]/60 p-6 flex flex-col justify-between md:hover:bg-white md:hover:border-[#641626]/50 md:hover:shadow-lg transition-all duration-300"
              >
                <div className="flex items-start justify-between gap-4 mb-5">
                  <div
                    data-promise-badge-icon
                    className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#450D19] to-[#641626] text-[#F7EFE3] border border-[#D8BD91]/40 shadow-md shadow-[#450D19]/20 flex items-center justify-center shrink-0 transition-transform duration-300 md:group-hover:scale-110"
                  >
                    <HeartHandshake className="w-6 h-6" />
                  </div>
                  <span className="font-editorial text-2xl font-bold text-[#D8BD91]/70 group-hover:text-[#641626]/40 transition-colors">
                    04
                  </span>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#450D19] mb-1.5">
                    Customer Satisfaction
                  </h3>
                  <p className="font-subtitle text-sm text-[#35251F]/75">
                    Trusted service, careful packing, and timely dispatch that families rely on
                    year after year.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 7. DIWALI 2027 CELEBRATION COUNTDOWN (OPEN EDITORIAL + CRACKERS)    */}
      {/* =================================================================== */}
      <section className="relative z-20 py-16 sm:py-20 bg-[#F7EFE3] overflow-hidden border-b border-[#D8BD91]/40">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Crackers Visual */}
            <div className="lg:col-span-5 flex justify-center relative">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-4 rounded-full bg-[#D8BD91]/30 blur-3xl"
              />
              <img
                src={redirectNoticeImg}
                alt="Festive Crackers Collection"
                width={460}
                height={460}
                loading="lazy"
                className="relative z-10 w-64 sm:w-80 lg:w-full max-w-[380px] h-auto object-cover rounded-3xl border border-[#D8BD91]/60 shadow-[0_20px_32px_rgba(69,13,25,0.2)] select-none"
              />
            </div>

            {/* Right Countdown Editorial Stage */}
            <div className="lg:col-span-7 text-center lg:text-left space-y-6">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 rounded-full bg-white border border-[#D8BD91] px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#641626] shadow-2xs">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#641626] opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[#641626]" />
                  </span>
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Diwali Celebration &bull; 29 October 2027</span>
                </div>

                <h2 className="font-editorial text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#450D19] leading-tight">
                  Countdown to the{" "}
                  <span className="text-[#641626] italic font-semibold">Festival of Lights</span>
                </h2>

                <p className="font-subtitle text-sm sm:text-base text-[#35251F]/80 max-w-xl mx-auto lg:mx-0">
                  Pre-plan your family celebration early with factory-direct Sivakasi crackers and curated festive packs.
                </p>
              </div>

              {/* Sculpted Burgundy & Champagne Clock Tiles */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 max-w-xl mx-auto lg:mx-0">
                {[
                  {
                    label: "Days",
                    value: String(countdown.days).padStart(2, "0"),
                    progress: Math.min(1, (countdown.days % 365) / 365),
                  },
                  {
                    label: "Hours",
                    value: String(countdown.hours).padStart(2, "0"),
                    progress: countdown.hours / 24,
                  },
                  {
                    label: "Minutes",
                    value: String(countdown.minutes).padStart(2, "0"),
                    progress: countdown.minutes / 60,
                  },
                  {
                    label: "Seconds",
                    value: String(countdown.seconds).padStart(2, "0"),
                    progress: countdown.seconds / 60,
                  },
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className="group relative rounded-2xl bg-gradient-to-b from-[#641626] to-[#450D19] border border-[#D8BD91]/65 px-3 py-4 sm:py-5 text-center shadow-lg overflow-hidden md:hover:-translate-y-1 transition-transform duration-300"
                  >
                    <div className="relative h-10 sm:h-12 flex items-center justify-center overflow-hidden">
                      <AnimatePresence mode="popLayout" initial={false}>
                        <motion.span
                          key={unit.value}
                          initial={{ y: 12, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          exit={{ y: -12, opacity: 0 }}
                          transition={{ duration: 0.22, ease: "easeOut" }}
                          className="font-editorial text-3xl sm:text-4xl font-bold text-[#D8BD91] leading-none tabular-nums block"
                        >
                          {unit.value}
                        </motion.span>
                      </AnimatePresence>
                    </div>
                    <div className="mt-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#F7EFE3]/85">
                      {unit.label}
                    </div>
                    <div className="mt-3 h-[3px] w-full rounded-full bg-[#F7EFE3]/15 overflow-hidden">
                      <motion.div
                        className="h-full bg-gradient-to-r from-[#D8BD91]/70 via-[#F7EFE3] to-[#D8BD91] rounded-full origin-left"
                        animate={{ scaleX: Math.max(0.06, unit.progress) }}
                        transition={{ duration: 0.35, ease: "easeOut" }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-1">
                <Link
                  to="/catalog"
                  className="cta-light-sweep group inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#641626] md:hover:bg-[#450D19] text-[#F7EFE3] text-xs sm:text-sm font-bold uppercase tracking-[0.14em] shadow-md transition-all"
                >
                  <Sparkles className="w-4 h-4 text-[#D8BD91]" />
                  <span>Explore Fireworks</span>
                  <ArrowRight className="w-4 h-4 text-[#D8BD91] transition-transform duration-200 md:group-hover:translate-x-1" />
                </Link>
                <button
                  type="button"
                  onClick={openPriceListModal}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white md:hover:bg-[#D8BD91]/20 text-[#641626] border border-[#D8BD91] text-xs sm:text-sm font-bold uppercase tracking-[0.14em] transition-all cursor-pointer"
                >
                  <FileText className="w-4 h-4" />
                  <span>View Price List</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 8. SAFETY INFORMATION (LIGHT & COMPACT)                             */}
      {/* =================================================================== */}
      <section className="relative z-20 py-16 sm:py-20 bg-[#F7EFE3]">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <GsapReveal className="rounded-3xl bg-white border border-[#D8BD91]/65 p-7 sm:p-10 shadow-xs">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5 space-y-3">
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#641626]">
                  <AlertCircle className="w-4 h-4" />
                  <span>Safety &amp; Responsibility</span>
                </div>
                <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-double-shade-dark pb-0.5">
                  Celebrate Thoughtfully
                </h2>
                <p className="font-subtitle text-sm text-[#35251F]/75 leading-relaxed">
                  Review full safety practices before your festivities.
                </p>
                <Link
                  to="/safety-tips"
                  className="group inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#641626] hover:text-[#450D19] pt-1"
                >
                  <span>Read Safety Tips</span>
                  <ArrowRight className="w-4 h-4 md:group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  "Read and follow instructions printed on every firework package.",
                  "Use crackers only in open outdoor spaces under adult supervision.",
                  "Keep water and sand nearby and safely soak spent shells after use.",
                  "Store fireworks securely away from children, pets, and heat sources.",
                ].map((tip) => (
                  <div
                    key={tip}
                    className="flex items-start gap-3 p-4 rounded-2xl bg-[#F7EFE3]/75 border border-[#D8BD91]/50"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#641626] shrink-0 mt-1" />
                    <p className="font-subtitle text-xs sm:text-sm text-[#35251F]">{tip}</p>
                  </div>
                ))}
              </div>
            </div>
          </GsapReveal>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 8. FINAL CTA (REVEAL + LIGHT SWEEP CTA)                             */}
      {/* =================================================================== */}
      <section className="relative z-20 overflow-hidden py-24 sm:py-28 bg-[#450D19] text-[#F7EFE3] text-center">
        <ParallaxMedia className="absolute inset-0 opacity-45" yPercent={8}>
          <img
            src={aboutCtaSky}
            alt="Evening fireworks horizon"
            width={1600}
            height={900}
            loading="lazy"
            className="w-full h-full object-cover object-bottom"
          />
        </ParallaxMedia>
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#450D19]/75 via-[#641626]/55 to-[#450D19]/90"
        />

        <div className="container mx-auto px-4 sm:px-6 relative z-10 max-w-3xl space-y-7">
          <GsapReveal>
            <h2 className="font-editorial text-3xl sm:text-5xl font-bold leading-tight text-double-shade-light pb-1">
              Make Every Celebration Unforgettable.
            </h2>
          </GsapReveal>
          <div className="flex flex-wrap items-center justify-center gap-3.5">
            <Link
              to="/catalog"
              className="cta-light-sweep group inline-flex items-center gap-2.5 px-8 py-4 rounded-full bg-[#D8BD91] md:hover:bg-[#F7EFE3] text-[#450D19] font-bold text-xs sm:text-sm uppercase tracking-[0.14em] shadow-[0_12px_32px_rgba(216,189,145,0.28)] md:hover:shadow-[0_14px_38px_rgba(216,189,145,0.42)] transition-all md:hover:-translate-y-0.5"
            >
              <span>Explore Our Collection</span>
              <ArrowRight className="w-4 h-4 md:group-hover:translate-x-1 transition-transform" />
            </Link>
            <button
              type="button"
              onClick={openPriceListModal}
              className="inline-flex items-center gap-2 px-7 py-4 rounded-full bg-[#450D19]/50 md:hover:bg-[#641626]/80 text-[#F7EFE3] border border-[#D8BD91]/50 font-bold text-xs sm:text-sm uppercase tracking-[0.14em] transition-all md:hover:-translate-y-0.5 cursor-pointer"
            >
              <FileText className="w-4 h-4 text-[#D8BD91]" />
              <span>View Price List</span>
            </button>
          </div>
        </div>
      </section>

      <UserFooter />
    </div>
  );
};

export default Index;
