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
import heroCelebrationBg from "@/assets/hero-celebration-bg.jpg";
import aboutWorkshopHero from "@/assets/about-workshop-hero.jpg";
import aboutCtaSky from "@/assets/about-cta-sky.jpg";
import royalCelebrationTransparent from "@/assets/royal-celebration-transparent.png";

gsap.registerPlugin(ScrollTrigger);

const HERO_WORDS = ["Make", "Every", "Celebration", "Unforgettable."];

const Index = () => {
  const { settings } = useSiteSettings();
  const navigate = useNavigate();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [activeFilter, setActiveFilter] = useState<"all" | "day" | "night">("all");

  const heroRef = useRef<HTMLElement>(null);
  const favouritesGridRef = useRef<HTMLDivElement>(null);
  const promiseSectionRef = useRef<HTMLElement>(null);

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

  // Coordinated GSAP Full-Screen Hero Choreography
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      tl.from(".hero-bg-image", {
        opacity: 0,
        scale: 1.07,
        duration: 1.05,
        ease: "power2.out",
      })
        .from(".hero-eyebrow", { y: 14, opacity: 0, duration: 0.45 }, "-=0.8")
        .from(".hero-word", { y: 30, opacity: 0, stagger: 0.08, duration: 0.6 }, "-=0.45")
        .from(".hero-subtitle", { y: 16, opacity: 0, duration: 0.5 }, "-=0.4")
        .from(".hero-cta", { y: 14, stagger: 0.08, duration: 0.45, clearProps: "transform" }, "-=0.35");

      // Desktop ambient drift + scroll parallax only (skipped on mobile)
      if (window.innerWidth >= 768) {
        gsap.to(".hero-bg-ambient", {
          scale: 1.04,
          duration: 14,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });

        gsap.to(".hero-bg-parallax", {
          yPercent: 10,
          ease: "none",
          scrollTrigger: {
            trigger: hero,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }
    }, heroRef);

    return () => ctx.revert();
  }, []);

  // Featured Products subtle scroll-triggered stagger & image reveal on grid mount
  useEffect(() => {
    const grid = favouritesGridRef.current;
    if (!grid || loadingData || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const cards = grid.querySelectorAll("[data-stagger-item]");
      if (!cards.length) return;
      gsap.from(cards, {
        opacity: 0,
        y: 26,
        duration: 0.6,
        stagger: 0.06,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: grid,
          start: "top 86%",
          once: true,
        },
      });
    }, favouritesGridRef);

    // Refresh ScrollTrigger positions once dynamic products/categories have altered page height
    const rafId = requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      cancelAnimationFrame(rafId);
      ctx.revert();
    };
  }, [loadingData]);

  // "Why Choose Thulasi Crackers?" Sivakasi Promise scroll choreography
  useEffect(() => {
    const section = promiseSectionRef.current;
    if (!section || prefersReducedMotion()) return;
    const isMobile = window.innerWidth < 768;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 80%",
          once: true,
        },
        defaults: { ease: "power3.out" },
      });

      tl.from("[data-promise-head]", {
        opacity: 0,
        y: 22,
        duration: 0.6,
        stagger: 0.08,
        clearProps: "transform,opacity",
      })
        .from(
          "[data-promise-center]",
          {
            opacity: 0,
            scale: 0.9,
            y: 20,
            duration: 0.78,
            clearProps: "transform,opacity",
          },
          "-=0.35"
        )
        .from(
          "[data-promise-left]",
          {
            opacity: 0,
            x: isMobile ? 0 : -28,
            y: isMobile ? 20 : 0,
            duration: 0.65,
            stagger: 0.14,
            clearProps: "transform,opacity",
          },
          "-=0.55"
        )
        .from(
          "[data-promise-right]",
          {
            opacity: 0,
            x: isMobile ? 0 : 28,
            y: isMobile ? 20 : 0,
            duration: 0.65,
            stagger: 0.14,
            clearProps: "transform,opacity",
          },
          "<0.05"
        )
        .from(
          "[data-promise-badge-icon]",
          {
            scale: 0.78,
            rotation: -6,
            duration: 0.5,
            stagger: 0.08,
            ease: "back.out(1.5)",
            clearProps: "transform",
          },
          "-=0.5"
        );

      if (!isMobile) {
        gsap.to("[data-promise-float]", {
          y: -7,
          duration: 3.4,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      }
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
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#0F172A]">
      <UserHeader />

      {/* =================================================================== */}
      {/* 1. FULL-WIDTH 1920x960 HERO BANNER                                  */}
      {/* =================================================================== */}
      <section
        ref={heroRef}
        className="relative w-full min-h-[540px] md:min-h-[580px] lg:aspect-[2/1] lg:max-h-[calc(100svh-4rem)] flex items-center overflow-hidden bg-[#92C7FF]"
      >
        {/* Crisp 1920x960 Fireworks Celebration Image (No shadow overlay, Never lazy-loaded) */}
        <div className="hero-bg-parallax absolute inset-0 z-[1] pointer-events-none">
          <div className="hero-bg-ambient w-full h-full">
            <img
              src={heroCelebrationBg}
              alt="Thulasi Crackers festive fireworks celebration"
              width={1920}
              height={960}
              className="hero-bg-image w-full h-full object-cover object-[72%_center] md:object-center"
              decoding="sync"
            />
          </div>
        </div>

        {/* Right-Side Hero Content Stack (z-12 sits cleanly above z-6 fireworks canvas) */}
        <div className="relative z-[12] container mx-auto px-5 sm:px-8 lg:px-12 py-10 md:py-12 flex justify-center md:justify-end">
          <div className="w-full max-w-xl md:max-w-[500px] lg:max-w-[560px] text-center md:text-left">
            <p className="hero-eyebrow text-[11px] sm:text-xs font-bold uppercase tracking-[0.3em] text-[#0A3D91] mb-3">
              THULASI CRACKERS &bull; SIVAKASI
            </p>

            <h1 className="font-editorial text-3xl sm:text-5xl lg:text-[50px] xl:text-[58px] font-bold leading-[1.08] tracking-tight text-[#03122F] mb-3.5 sm:mb-4">
              {HERO_WORDS.map((word, idx) => (
                <span
                  key={word}
                  className={`hero-word inline-block mr-2.5 sm:mr-3 ${
                    idx === HERO_WORDS.length - 1 ? "text-[#0A3D91] italic font-semibold" : ""
                  }`}
                >
                  {word}
                </span>
              ))}
            </h1>

            <p className="hero-subtitle font-subtitle text-sm sm:text-base md:text-lg text-[#0F274D] max-w-lg mx-auto md:mx-0 leading-relaxed mb-6 font-medium">
              Celebrate every special moment with our collection of festive crackers and celebration
              favourites.
            </p>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
              <Link
                to="/catalog"
                className="hero-cta cta-light-sweep group inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-[#0A3D91] md:hover:bg-[#03122F] text-white text-xs sm:text-sm font-bold uppercase tracking-[0.14em] shadow-[0_12px_30px_rgba(10,61,145,0.28)] md:hover:shadow-[0_14px_36px_rgba(3,18,47,0.36)] transition-all duration-200 md:hover:-translate-y-0.5"
              >
                <span>EXPLORE PRODUCTS</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 md:group-hover:translate-x-1" />
              </Link>
              <button
                type="button"
                onClick={openPriceListModal}
                className="hero-cta group inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-white/95 md:hover:bg-white text-[#03122F] border border-[#0A3D91]/25 text-xs sm:text-sm font-bold uppercase tracking-[0.12em] shadow-sm md:hover:shadow-md transition-all duration-200 md:hover:-translate-y-0.5 cursor-pointer"
              >
                <FileText className="w-4 h-4 text-[#0A3D91]" />
                <span>VIEW PRICE LIST</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 3. CATEGORY SHOWCASE — "Explore Our Collections"                    */}
      {/* =================================================================== */}
      <section id="collections" className="relative z-20 overflow-hidden py-20 sm:py-24 bg-[#FAF9F6]">
        {/* Background Ambient Parallax Glows */}
        <ParallaxMedia
          aria-hidden="true"
          className="hidden md:block pointer-events-none absolute -top-24 right-0 w-96 h-96 opacity-40"
          yPercent={14}
        >
          <div className="w-full h-full rounded-full bg-sky-100 blur-3xl" />
        </ParallaxMedia>

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div className="max-w-xl">
              <GsapReveal>
                <h2 className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-bold text-double-shade-dark tracking-tight pb-1">
                  Explore Our Collections
                </h2>
              </GsapReveal>
              <GsapReveal delay={0.1}>
                <p className="font-subtitle text-sm sm:text-base text-slate-600 mt-2">
                  Find the perfect favourites for your celebrations.
                </p>
              </GsapReveal>
            </div>
            <Link
              to="/catalog"
              className="group inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#0A3D91] hover:text-[#03122F] transition-colors self-start md:self-auto"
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
                  className="aspect-[4/3] rounded-2xl bg-slate-200/70 animate-pulse"
                />
              ))}
            </div>
          ) : displayCategories.length > 0 ? (
            <GsapStaggerGrid
              clipImageSelector="[data-cat-img]"
              stagger={0.07}
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6"
            >
              {displayCategories.map((cat) => (
                <button
                  key={cat._id || cat.id || cat.name}
                  type="button"
                  data-stagger-item
                  onClick={() => navigate(`/catalog?category=${encodeURIComponent(cat.name)}`)}
                  className="group relative rounded-2xl overflow-hidden bg-white border border-slate-200/85 text-left shadow-xs md:hover:-translate-y-1.5 md:hover:shadow-[0_18px_38px_rgba(10,61,145,0.12)] md:hover:border-sky-300/80 transition-all duration-300 cursor-pointer flex flex-col"
                >
                  <div className="relative w-full aspect-[4/3] overflow-hidden bg-[#041B4D]">
                    <img
                      data-cat-img
                      src={cat.image || "/celebration_hero.png"}
                      alt={cat.name}
                      width={480}
                      height={360}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-700 ease-out md:group-hover:scale-108"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#03122F]/35 via-transparent to-transparent opacity-60 md:group-hover:opacity-20 transition-opacity duration-300"
                    />
                  </div>
                  <div className="relative px-4 py-3.5 flex items-center justify-between gap-2 bg-white">
                    <span
                      aria-hidden="true"
                      className="absolute top-0 left-0 h-[2px] w-0 bg-gradient-to-r from-[#0A3D91] to-[#0EA5E9] md:group-hover:w-full transition-all duration-300"
                    />
                    <h3 className="font-editorial text-sm sm:text-base font-bold text-[#03122F] truncate transition-colors duration-200 md:group-hover:text-[#0A3D91]">
                      {cat.name}
                    </h3>
                    <span className="w-7 h-7 rounded-full bg-sky-50 text-[#0A3D91] flex items-center justify-center shrink-0 md:group-hover:bg-[#0A3D91] md:group-hover:text-white transition-colors duration-300">
                      <ArrowRight className="w-3.5 h-3.5 md:group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </div>
                </button>
              ))}
            </GsapStaggerGrid>
          ) : (
            <div className="text-center py-12 rounded-2xl bg-white border border-slate-200">
              <p className="text-sm text-slate-600 mb-4">
                Browse our full fireworks inventory in the product catalog.
              </p>
              <Link
                to="/catalog"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#03122F] text-white text-xs font-bold uppercase tracking-wider"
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
      <section className="relative z-20 py-20 sm:py-24 bg-white border-y border-slate-200/70">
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
                      ? "bg-[#03122F] text-white border-[#03122F]"
                      : "bg-[#FAF9F6] text-slate-600 border-slate-200 hover:border-[#0A3D91]/40 hover:text-[#03122F]"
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
                <div key={idx} className="aspect-[3/4] rounded-2xl bg-slate-100 animate-pulse" />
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
                  className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6"
                >
                  {featuredProducts.map((product) => (
                    <ProductCard key={product._id || product.id || product.name} product={product} />
                  ))}
                </motion.div>
              </AnimatePresence>
            </div>
          ) : (
            <div className="text-center py-12 rounded-2xl bg-[#FAF9F6] border border-slate-200">
              <p className="text-sm text-slate-600">No products available for this filter.</p>
            </div>
          )}

          <div className="mt-12 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              to="/catalog"
              className="cta-light-sweep group inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full bg-[#03122F] md:hover:bg-[#0A3D91] text-white text-xs sm:text-sm font-bold uppercase tracking-[0.14em] transition-colors"
            >
              <span>View All Products</span>
              <ArrowRight className="w-4 h-4 md:group-hover:translate-x-1 transition-transform" />
            </Link>
            <button
              type="button"
              onClick={openPriceListModal}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#FAF9F6] md:hover:bg-sky-50 text-[#0A3D91] border border-sky-200 text-xs sm:text-sm font-bold uppercase tracking-[0.14em] transition-colors cursor-pointer"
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
      <section className="relative z-20 overflow-hidden py-24 sm:py-28 bg-gradient-to-r from-[#03122F] via-[#0A3D91] to-[#0284C7] text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_78%_28%,rgba(56,189,248,0.28)_0%,transparent_58%)]"
        />
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Editorial Staggered Copy (Sticky feel on desktop) */}
            <div className="lg:col-span-6 space-y-6 lg:sticky lg:top-28">
              <GsapReveal delay={0}>
                <p className="font-subtitle text-xs font-bold uppercase tracking-[0.24em] text-amber-300">
                  Our Heritage
                </p>
              </GsapReveal>
              <GsapReveal delay={0.1}>
                <h2 className="font-editorial text-3xl sm:text-5xl font-bold leading-tight text-double-shade-light pb-1">
                  Celebrations Begin With Beautiful Moments.
                </h2>
              </GsapReveal>
              <GsapReveal delay={0.18}>
                <p className="font-subtitle text-sm sm:text-base text-sky-100/95 leading-relaxed max-w-xl">
                  Rooted in Sivakasi, {settings.siteName || "Thulasi Crackers"} brings families
                  together with carefully sourced, vibrant fireworks that honour traditional Indian
                  festivities with reliable craftsmanship.
                </p>
              </GsapReveal>
              <GsapReveal delay={0.24}>
                <Link
                  to="/about-us"
                  className="group inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-amber-300 hover:text-white transition-colors"
                >
                  <span>Our Story</span>
                  <ArrowRight className="w-4 h-4 md:group-hover:translate-x-1 transition-transform" />
                </Link>
              </GsapReveal>
            </div>

            {/* Masked Parallax Workshop Image */}
            <GsapReveal variant="clip-up" duration={0.95} className="lg:col-span-6">
              <ParallaxMedia
                yPercent={7}
                className="rounded-3xl overflow-hidden border border-white/15 shadow-2xl aspect-[4/3] bg-[#03122F]"
              >
                <img
                  src={aboutWorkshopHero}
                  alt="Thulasi Crackers craft in Sivakasi"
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
        className="relative z-20 overflow-hidden bg-white border-y border-slate-200/80"
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-22">
          {/* Header Block */}
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
            <div
              data-promise-head
              className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 border border-sky-200 px-4 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#0A3D91] mb-3.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#0EA5E9]" />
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
              className="font-subtitle text-sm sm:text-base text-slate-600 leading-relaxed mt-2"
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
                className="group flex-1 rounded-2xl bg-[#F8FAFF] border border-slate-200/90 p-6 flex flex-col justify-between md:hover:bg-white md:hover:border-sky-300 md:hover:shadow-lg transition-all duration-300"
              >
                <div className="flex items-start justify-between gap-4 mb-5">
                  <div
                    data-promise-badge-icon
                    className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-md shadow-amber-500/20 flex items-center justify-center shrink-0 transition-transform duration-300 md:group-hover:scale-110"
                  >
                    <Award className="w-6 h-6" />
                  </div>
                  <span className="font-editorial text-2xl font-bold text-slate-200 group-hover:text-sky-200 transition-colors">
                    01
                  </span>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#03122F] mb-1.5">Quality Craftsmanship</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Quality &amp; innovation are the foundation of every sparkler, fountain, and
                    aerial we curate.
                  </p>
                </div>
              </div>

              <div
                data-promise-left
                className="group flex-1 rounded-2xl bg-[#F8FAFF] border border-slate-200/90 p-6 flex flex-col justify-between md:hover:bg-white md:hover:border-sky-300 md:hover:shadow-lg transition-all duration-300"
              >
                <div className="flex items-start justify-between gap-4 mb-5">
                  <div
                    data-promise-badge-icon
                    className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/20 flex items-center justify-center shrink-0 transition-transform duration-300 md:group-hover:scale-110"
                  >
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <span className="font-editorial text-2xl font-bold text-slate-200 group-hover:text-sky-200 transition-colors">
                    02
                  </span>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#03122F] mb-1.5">Safe &amp; Tested</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Crackers sourced from verified Sivakasi makers using fine, reliable raw
                    materials.
                  </p>
                </div>
              </div>
            </div>

            {/* Center Illuminated Sapphire Spotlight Pedestal (True Transparent PNG) */}
            <div
              data-promise-center
              className="lg:col-span-4 order-1 lg:order-2 rounded-3xl bg-gradient-to-br from-[#03122F] via-[#06245E] to-[#0A3D91] p-6 sm:p-7 flex flex-col items-center justify-between text-center text-white relative overflow-hidden shadow-xl min-h-[340px]"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.28)_0%,transparent_68%)]"
              />
              <span className="relative z-10 text-[10px] font-bold uppercase tracking-[0.22em] text-amber-300">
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
                className="relative z-10 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-white hover:text-[#F4C542] transition-colors"
              >
                <span>Browse All Favorites</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Right Stack (03, 04) */}
            <div className="lg:col-span-4 flex flex-col gap-5 order-3">
              <div
                data-promise-right
                className="group flex-1 rounded-2xl bg-[#F8FAFF] border border-slate-200/90 p-6 flex flex-col justify-between md:hover:bg-white md:hover:border-sky-300 md:hover:shadow-lg transition-all duration-300"
              >
                <div className="flex items-start justify-between gap-4 mb-5">
                  <div
                    data-promise-badge-icon
                    className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#0A3D91] to-[#0EA5E9] text-white shadow-md shadow-sky-500/20 flex items-center justify-center shrink-0 transition-transform duration-300 md:group-hover:scale-110"
                  >
                    <BadgeIndianRupee className="w-6 h-6" />
                  </div>
                  <span className="font-editorial text-2xl font-bold text-slate-200 group-hover:text-sky-200 transition-colors">
                    03
                  </span>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#03122F] mb-1.5">Genuine Factory Price</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Honest Sivakasi pricing so families enjoy maximum celebration value every
                    season.
                  </p>
                </div>
              </div>

              <div
                data-promise-right
                className="group flex-1 rounded-2xl bg-[#F8FAFF] border border-slate-200/90 p-6 flex flex-col justify-between md:hover:bg-white md:hover:border-sky-300 md:hover:shadow-lg transition-all duration-300"
              >
                <div className="flex items-start justify-between gap-4 mb-5">
                  <div
                    data-promise-badge-icon
                    className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-600 text-white shadow-md shadow-indigo-500/20 flex items-center justify-center shrink-0 transition-transform duration-300 md:group-hover:scale-110"
                  >
                    <HeartHandshake className="w-6 h-6" />
                  </div>
                  <span className="font-editorial text-2xl font-bold text-slate-200 group-hover:text-sky-200 transition-colors">
                    04
                  </span>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#03122F] mb-1.5">
                    Customer Satisfaction
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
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
      {/* 7. SAFETY INFORMATION (LIGHT & COMPACT)                             */}
      {/* =================================================================== */}
      <section className="relative z-20 py-16 sm:py-20 bg-[#FAF9F6]">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <GsapReveal className="rounded-3xl bg-white border border-slate-200 p-7 sm:p-10 shadow-xs">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5 space-y-3">
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#0A3D91]">
                  <AlertCircle className="w-4 h-4" />
                  <span>Safety &amp; Responsibility</span>
                </div>
                <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-double-shade-dark pb-0.5">
                  Celebrate Thoughtfully
                </h2>
                <p className="font-subtitle text-sm text-slate-600 leading-relaxed">
                  Review full safety practices before your festivities.
                </p>
                <Link
                  to="/safety-tips"
                  className="group inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#0A3D91] hover:text-[#03122F] pt-1"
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
                    className="flex items-start gap-3 p-4 rounded-2xl bg-[#FAF9F6] border border-slate-100"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#0A3D91] shrink-0 mt-0.5" />
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{tip}</p>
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
      <section className="relative z-20 overflow-hidden py-24 sm:py-28 bg-[#03122F] text-white text-center">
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
          className="absolute inset-0 bg-gradient-to-b from-[#03122F]/70 via-[#03122F]/55 to-[#03122F]/90"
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
              className="cta-light-sweep group inline-flex items-center gap-2.5 px-8 py-4 rounded-full bg-[#F4C542] md:hover:bg-amber-300 text-[#03122F] font-bold text-xs sm:text-sm uppercase tracking-[0.14em] shadow-[0_12px_32px_rgba(244,197,66,0.28)] md:hover:shadow-[0_14px_38px_rgba(244,197,66,0.42)] transition-all md:hover:-translate-y-0.5"
            >
              <span>Explore Our Collection</span>
              <ArrowRight className="w-4 h-4 md:group-hover:translate-x-1 transition-transform" />
            </Link>
            <button
              type="button"
              onClick={openPriceListModal}
              className="inline-flex items-center gap-2 px-7 py-4 rounded-full bg-white/10 md:hover:bg-white/20 text-white border border-white/25 font-bold text-xs sm:text-sm uppercase tracking-[0.14em] transition-all md:hover:-translate-y-0.5 cursor-pointer"
            >
              <FileText className="w-4 h-4 text-[#F4C542]" />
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
