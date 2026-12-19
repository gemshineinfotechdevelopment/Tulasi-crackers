import { useState, useEffect, useRef, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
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
  Gem,
  Truck,
  Headphones,
} from "lucide-react";
import UserHeader from "@/components/layout/UserHeader";
import UserFooter from "@/components/layout/UserFooter";
import ProductCard from "@/components/ProductCard";
import { useSiteSettings } from "@/context/SiteSettingsContext";
import { openPriceListModal } from "@/components/PriceListModal";
import { getProducts, getCategories } from "@/lib/api";
import { Product, Category } from "@/data/products";
import { GsapReveal, prefersReducedMotion } from "@/components/motion/MotionPrimitives";
import { SparklerAmbientBg } from "@/components/motion/SparklerAmbientBg";
import heroCelebrationBg from "@/assets/Family Festival Fireworks Celebration.png";
import aboutStoryCones from "@/assets/about-story-cones.jpg";
import aboutCtaSky from "@/assets/Diwali.jpg";
import redirectNoticeImg from "@/assets/Redirect Notice.jpg";
import diwaliOccImg from "@/assets/Diwali.jpg";
import birthdayOccImg from "@/assets/download (1).jpg";
import weddingOccImg from "@/assets/wedding.jpg";
import briaCutoutImg from "@/assets/bria-rmbg3-cutout.png";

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
  const [activeCategoryIdx, setActiveCategoryIdx] = useState(0);

  const favouritesGridRef = useRef<HTMLDivElement>(null);
  const heroSectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: heroSectionRef,
    offset: ["start start", "end start"],
  });
  const heroTextY = useTransform(heroScrollProgress, [0, 1], [0, 42]);
  const heroTextOpacity = useTransform(heroScrollProgress, [0, 0.75], [1, 0.15]);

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

  useEffect(() => {
    const grid = favouritesGridRef.current;
    if (!grid || loadingData || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const cards = grid.querySelectorAll("[data-stagger-item]");
      if (!cards.length) return;
      gsap.from(cards, {
        opacity: 0,
        y: 14,
        duration: 0.45,
        stagger: 0.035,
        ease: "power2.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: grid,
          start: "top 94%",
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

  const displayCategories = useMemo(
    () => categories.filter((c) => !(c.name || "").toLowerCase().includes("combo")),
    [categories]
  );

  useEffect(() => {
    if (displayCategories.length <= 1) return;
    const timer = setInterval(() => {
      setActiveCategoryIdx((prev) => (prev + 1) % displayCategories.length);
    }, 2000);
    return () => clearInterval(timer);
  }, [displayCategories.length]);

  const featuredProducts = useMemo(() => {
    let list = products;
    if (activeFilter === "day") {
      list = products.filter((p) => p.crackerType === "Day Crackers" || !p.crackerType);
    } else if (activeFilter === "night") {
      list = products.filter((p) => p.crackerType === "Night Crackers");
    }
    return list.slice(0, 10);
  }, [products, activeFilter]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF8ED] text-[#4A2922] relative">
      <SparklerAmbientBg />
      <UserHeader />

      {/* =================================================================== */}
      {/* 1. FULL-BLEED CINEMATIC HERO SHOWCASE + BLENDED GOLD RIBBON         */}
      {/* =================================================================== */}
      <section ref={heroSectionRef} className="relative w-full bg-[#42020B] overflow-hidden">
        <div className="relative w-full aspect-[1672/941] sm:aspect-auto sm:h-[460px] lg:h-[calc(100svh-4rem)] lg:max-h-[720px] overflow-hidden">
          <img
            src={heroCelebrationBg}
            alt="Make Every Celebration Unforgettable — Thulasi Crackers"
            width={1672}
            height={941}
            className="w-full h-full object-contain sm:object-cover object-center select-none"
            decoding="sync"
            fetchPriority="high"
          />

          {/* Left-side burgundy readability gradient (lighter opacity so image shines through) */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#42020B]/75 via-[#5C0411]/45 to-[#42020B]/15 pointer-events-none z-[10]"
          />

          {/* Animated Hero Text & Centered Golden Shop Now CTA on Left Side */}
          <motion.div
            style={prefersReducedMotion() ? undefined : { y: heroTextY, opacity: heroTextOpacity }}
            className="absolute inset-y-0 left-0 w-[68%] sm:w-[64%] lg:w-[54%] z-20 flex flex-col items-center justify-center text-center px-3 sm:px-10 lg:px-14 pb-5 sm:pb-10"
          >
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="font-editorial italic text-sm sm:text-3xl md:text-4xl lg:text-[42px] text-[#FFF8ED] tracking-wide drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]"
            >
              Make Every Celebration
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.12, ease: "easeOut" }}
              className="font-brush text-[26px] sm:text-6xl md:text-7xl lg:text-[84px] text-[#FAD065] drop-shadow-[0_4px_16px_rgba(0,0,0,0.5)] leading-[1.05] mt-0.5 sm:mt-1"
            >
              Unforgettable.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.24, ease: "easeOut" }}
              className="font-subtitle text-[10px] sm:text-base md:text-lg text-[#FFF8ED]/95 mt-1 sm:mt-4 px-1 sm:px-8 max-w-[230px] sm:max-w-md leading-snug sm:leading-relaxed drop-shadow-[0_2px_8px_rgba(0,0,0,0.45)]"
            >
              Explore our premium collection of crackers
              <br className="hidden sm:inline" /> and light up your festive moments.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45, delay: 0.34, ease: "easeOut" }}
              className="mt-2 sm:mt-6 flex justify-center w-full"
            >
              <Link
                to="/catalog"
                className="cta-light-sweep group inline-flex items-center justify-center gap-1.5 sm:gap-2.5 pl-3.5 pr-1.5 py-1.5 sm:pl-7 sm:pr-2.5 sm:py-2.5 rounded-full bg-gradient-to-r from-[#FAD065] via-[#EF9A28] to-[#FAD065] md:hover:from-[#FFF8ED] md:hover:to-[#FAD065] text-[#5C0411] font-extrabold text-[11px] sm:text-sm lg:text-[15px] tracking-wide shadow-[0_12px_30px_rgba(0,0,0,0.48)] border-2 border-[#FFF8ED] transition-all duration-200 md:hover:-translate-y-0.5 active:scale-95 whitespace-nowrap"
              >
                <span>Shop Now</span>
                <span className="w-5 h-5 sm:w-7 sm:h-7 rounded-full bg-[#5C0411] text-[#FAD065] flex items-center justify-center transition-transform duration-200 md:group-hover:translate-x-0.5">
                  <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4" />
                </span>
              </Link>
            </motion.div>
          </motion.div>

          {/* Blended Flowing Golden & Cream Ribbon at Bottom Edge of Hero */}
          <div aria-hidden="true" className="absolute -bottom-[2px] left-0 right-0 z-30 overflow-hidden leading-none pointer-events-none">
            <svg viewBox="0 0 1440 64" preserveAspectRatio="none" className="w-full h-6 sm:h-14">
              <defs>
                <linearGradient id="goldRibbonGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#B87314" />
                  <stop offset="25%" stopColor="#FAD065" />
                  <stop offset="50%" stopColor="#EF9A28" />
                  <stop offset="75%" stopColor="#FAD065" />
                  <stop offset="100%" stopColor="#5C0411" />
                </linearGradient>
              </defs>
              <path
                d="M0,34 C180,58 360,10 560,36 C760,62 960,12 1160,36 C1290,50 1380,28 1440,20 L1440,64 L0,64 Z"
                fill="#F5E5CC"
              />
              <path
                d="M0,30 C180,54 360,6 560,32 C760,58 960,8 1160,32 C1290,46 1380,24 1440,16 L1440,26 C1380,34 1290,56 1160,42 C960,18 760,68 560,42 C360,16 180,64 0,40 Z"
                fill="url(#goldRibbonGrad)"
              />
            </svg>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 2. SHOP BY CATEGORY — WARM GOLD-PEACH CARDS                         */}
      {/* =================================================================== */}
      <section id="collections" className="relative z-20 py-10 sm:py-14 bg-gradient-to-b from-[#F5E5CC] to-[#F2DEC0] overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_15%,rgba(250,208,101,0.28)_0%,transparent_45%),radial-gradient(circle_at_85%_80%,rgba(239,154,40,0.2)_0%,transparent_45%)]"
        />
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl relative z-10">
          <div className="flex items-center justify-center gap-2 sm:gap-5 mb-8">
            <div className="flex items-center flex-1 max-w-[70px] sm:max-w-[200px]">
              <div className="h-[1.5px] w-full bg-gradient-to-r from-transparent via-[#EABF83] to-[#EF9A28]" />
              <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rotate-45 bg-[#FAD065] border border-[#5C0411]/40 shrink-0 ml-1" />
            </div>
            <div className="relative inline-flex items-center justify-center px-5 sm:px-9 py-2 rounded-full bg-gradient-to-r from-[#5C0411] via-[#97171C] to-[#5C0411] border border-[#FAD065]/75 shadow-[0_6px_20px_rgba(92,4,17,0.24)]">
              <h2 className="font-editorial text-base sm:text-2xl font-bold text-[#FFF8ED] tracking-wide whitespace-nowrap">
                Shop by Category
              </h2>
            </div>
            <div className="flex items-center flex-1 max-w-[70px] sm:max-w-[200px]">
              <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rotate-45 bg-[#FAD065] border border-[#5C0411]/40 shrink-0 mr-1" />
              <div className="h-[1.5px] w-full bg-gradient-to-l from-transparent via-[#EABF83] to-[#EF9A28]" />
            </div>
          </div>
        </div>

        {/* Full-width edge-to-edge scrolling marquee */}
        <div className="relative z-10 w-full">
          {loadingData ? (
            <div className="flex gap-4 overflow-hidden px-4">
              {Array.from({ length: 7 }).map((_, i) => (
                <div key={i} className="w-[195px] sm:w-[235px] shrink-0 aspect-[4/4.2] rounded-2xl bg-[#FCEBD0]/80 animate-pulse border border-[#EABF83]" />
              ))}
            </div>
          ) : (
            displayCategories.length > 0 && (
              <div className="relative w-full overflow-hidden py-2">
                <div className="animate-category-rtl flex-nowrap gap-4 sm:gap-5 px-2">
                  {[...displayCategories, ...displayCategories].map((cat, idx) => (
                    <Link
                      key={`${cat._id || cat.id || cat.name}-${idx}`}
                      to={`/catalog?category=${encodeURIComponent(cat.name)}`}
                      className="group w-[190px] sm:w-[235px] shrink-0 flex flex-col justify-between rounded-2xl sm:rounded-3xl overflow-hidden bg-gradient-to-b from-[#FCEBD0] via-[#F8DCBA] to-[#F3CA9E] border border-[#EABF83] md:hover:border-[#EF9A28] shadow-[0_12px_28px_rgba(92,4,17,0.16)] md:hover:-translate-y-1.5 md:hover:shadow-[0_18px_36px_rgba(92,4,17,0.22),0_0_16px_rgba(250,208,101,0.3)] transition-all duration-300 p-3 sm:p-4"
                    >
                      <div className="relative aspect-[4/3.2] overflow-hidden flex items-center justify-center p-2">
                        <img
                          src={cat.image || aboutStoryCones}
                          alt={cat.name}
                          loading="lazy"
                          className="w-full h-full object-contain mix-blend-multiply md:group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                      <div className="mt-2 px-3.5 py-2 rounded-full bg-[#FBEAD2]/90 border border-[#EABF83]/70 flex items-center justify-between gap-2 shadow-2xs">
                        <span className="font-editorial text-xs sm:text-sm font-bold text-[#4A2922] truncate">
                          {cat.name}
                        </span>
                        <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-[#5C0411] group-hover:bg-[#97171C] text-[#FFF8ED] flex items-center justify-center shrink-0 transition-colors">
                          <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )
          )}
        </div>
      </section>

      {/* =================================================================== */}
      {/* 2. OUR PRODUCTS â€” ASYMMETRIC BENTO SHOWCASE (ADMIN-DRIVEN)          */}
      {/* =================================================================== */}
      {/* =================================================================== */}
      {/* 2B. MAKE EVERY CELEBRATION UNFORGETTABLE (BELOW SHOP BY CATEGORY)   */}
      {/* =================================================================== */}
      <section className="relative z-20 overflow-hidden pt-14 pb-20 sm:pt-18 sm:pb-24 bg-[#42020B] text-[#FFF8ED] text-center">
        <img
          src={aboutCtaSky}
          alt="Festive sky fireworks"
          width={1920}
          height={900}
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#42020B]/75 via-[#5C0411]/55 to-[#42020B]/90"
        />
        <div className="container mx-auto px-4 relative z-10 max-w-2xl space-y-5">
          <GsapReveal>
            <h2 className="font-editorial text-3xl sm:text-5xl font-bold leading-tight text-[#FFF8ED] pb-1">
              Make Every Celebration Unforgettable.
            </h2>
          </GsapReveal>
          <div className="flex flex-wrap items-center justify-center gap-3.5">
            <Link
              to="/catalog"
              className="cta-light-sweep group inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full bg-gradient-to-r from-[#FAD065] via-[#EF9A28] to-[#FAD065] md:hover:from-[#FFF8ED] md:hover:to-[#FAD065] text-[#5C0411] font-bold text-xs sm:text-sm uppercase tracking-[0.14em] shadow-[0_12px_32px_rgba(250,208,101,0.28)] transition-all md:hover:-translate-y-0.5"
            >
              <span>Explore Our Collection</span>
              <ArrowRight className="w-4 h-4 md:group-hover:translate-x-1 transition-transform" />
            </Link>
            <button
              type="button"
              onClick={openPriceListModal}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#42020B]/60 md:hover:bg-[#5C0411]/85 text-[#FFF8ED] border border-[#FAD065]/60 font-bold text-xs sm:text-sm uppercase tracking-[0.14em] transition-all md:hover:-translate-y-0.5 cursor-pointer"
            >
              <FileText className="w-4 h-4 text-[#FAD065]" />
              <span>View Price List</span>
            </button>
          </div>
        </div>

        {/* Organic Curved Bottom Blend into Our Products */}
        <div aria-hidden="true" className="absolute -bottom-[2px] left-0 right-0 overflow-hidden leading-none pointer-events-none">
          <svg viewBox="0 0 1440 48" preserveAspectRatio="none" className="w-full h-7 sm:h-10 fill-[#FFF8ED]">
            <path d="M0,22 C360,54 1080,-6 1440,26 L1440,48 L0,48 Z" />
          </svg>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 3. OUR PRODUCTS — DAY CRACKERS & NIGHT CRACKERS                     */}
      {/* =================================================================== */}
      <section className="relative z-20 py-12 sm:py-16 bg-[#FFF8ED]">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#97171C]">
                Curated Highlights
              </p>
              <h2 className="font-editorial text-2xl sm:text-4xl font-bold text-[#5C0411] tracking-tight mt-1">
                Our Products
              </h2>
            </div>
            <Link
              to="/catalog"
              className="group inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-[#5C0411] hover:text-[#97171C]"
            >
              <span>Explore Full Catalog</span>
              <ArrowRight className="w-4 h-4 md:group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-7">
            {[
              {
                title: "Day Crackers",
                subtitle: "Sparklers, chakkars, flower pots & joyful daytime celebrations.",
                badge: "Daytime Favourites",
                img: aboutStoryCones,
                to: "/catalog?type=day",
              },
              {
                title: "Night Crackers",
                subtitle: "Sky shots, aerial rockets & dazzling night-sky displays.",
                badge: "Nighttime Spectacle",
                img: aboutCtaSky,
                to: "/catalog?type=night",
              },
            ].map((item, idx) => (
              <motion.div
                key={item.title}
                initial={prefersReducedMotion() ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.55, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
              >
                <Link
                  to={item.to}
                  className="group relative flex flex-col justify-end rounded-3xl overflow-hidden bg-[#42020B] border-2 border-[#EABF83] md:hover:border-[#EF9A28] min-h-[240px] sm:min-h-[280px] p-6 shadow-[0_14px_32px_rgba(92,4,17,0.18)] md:hover:-translate-y-1 transition-all duration-300"
                >
                  <img
                    src={item.img}
                    alt={item.title}
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover md:group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#240106]/95 via-[#5C0411]/45 to-transparent" />
                  <div className="relative z-10 flex items-end justify-between gap-4">
                    <div>
                      <span className="inline-block px-3 py-0.5 rounded-full bg-[#FAD065] text-[#5C0411] text-[10px] font-extrabold uppercase tracking-wider mb-2">
                        {item.badge}
                      </span>
                      <h3 className="font-editorial text-2xl sm:text-3xl font-bold text-[#FFF8ED]">
                        {item.title}
                      </h3>
                      <p className="font-subtitle text-xs sm:text-sm text-[#FFF8ED]/85 mt-1 max-w-xs">
                        {item.subtitle}
                      </p>
                    </div>
                    <span className="w-11 h-11 rounded-full bg-[#FAD065] text-[#5C0411] flex items-center justify-center shrink-0 md:group-hover:bg-[#FFF8ED] transition-colors shadow-md">
                      <ArrowRight className="w-5 h-5 md:group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 4. OUR FESTIVE FAVOURITES â€” COMPACT 5-COLUMN PRODUCT SHOWCASE       */}
      {/* =================================================================== */}
      <section className="relative z-20 pt-14 pb-20 sm:pt-20 sm:pb-24 bg-gradient-to-b from-[#F5E5CC] to-[#F2DEC0]">
        <div className="w-full px-3 sm:px-6 lg:px-10">
          <GsapReveal>
            <div className="flex items-center justify-center gap-2 sm:gap-5 mb-4">
              <div className="flex items-center flex-1 max-w-[65px] sm:max-w-[220px]">
                <div className="h-[1.5px] w-full bg-gradient-to-r from-transparent via-[#D8BD91] to-[#EF9A28]" />
                <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rotate-45 bg-[#FAD065] border border-[#5C0411]/40 shrink-0 ml-1" />
              </div>
              <div className="relative inline-flex items-center justify-center px-5 sm:px-9 py-2 rounded-full bg-gradient-to-r from-[#5C0411] via-[#97171C] to-[#5C0411] border border-[#FAD065]/75 shadow-[0_6px_20px_rgba(92,4,17,0.22)]">
                <h2 className="font-editorial text-base sm:text-2xl font-bold text-[#FFF8ED] tracking-wide whitespace-nowrap">
                  Our Festive Favourites
                </h2>
              </div>
              <div className="flex items-center flex-1 max-w-[65px] sm:max-w-[220px]">
                <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rotate-45 bg-[#FAD065] border border-[#5C0411]/40 shrink-0 mr-1" />
                <div className="h-[1.5px] w-full bg-gradient-to-l from-transparent via-[#D8BD91] to-[#EF9A28]" />
              </div>
            </div>
            <p className="font-editorial text-xl sm:text-2xl font-bold text-[#5C0411] text-center mb-8">
              Every Occasion Deserves a Celebration
            </p>
          </GsapReveal>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {[
              { title: "Diwali Celebrations", img: diwaliOccImg },
              { title: "Birthday Celebrations", img: birthdayOccImg },
              { title: "Wedding Celebrations", img: weddingOccImg },
              { title: "Special Occasions", img: redirectNoticeImg },
            ].map((occ, idx) => (
              <motion.div
                key={occ.title}
                initial={prefersReducedMotion() ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.52, delay: idx * 0.07, ease: [0.22, 1, 0.36, 1] }}
              >
                <Link
                  to="/catalog"
                  className="group flex flex-col h-full rounded-2xl overflow-hidden bg-[#FFF8ED] border border-[#EABF83] md:hover:border-[#EF9A28] shadow-[0_10px_24px_rgba(92,4,17,0.14)] md:hover:-translate-y-1 md:hover:shadow-[0_16px_32px_rgba(92,4,17,0.2)] transition-all duration-300"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-[#42020B]">
                    <img
                      src={occ.img}
                      alt={occ.title}
                      loading="lazy"
                      className="w-full h-full object-cover md:group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1A050B]/40 via-transparent to-transparent" />
                  </div>
                  <div className="py-2.5 px-3 text-center bg-gradient-to-r from-[#FCEBD0] to-[#F8DCBA] flex flex-col items-center gap-2 flex-1 justify-between">
                    <span className="font-editorial text-xs sm:text-sm font-bold text-[#5C0411]">
                      {occ.title}
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#5C0411] group-hover:bg-[#97171C] text-[#FFF8ED] text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-colors">
                      <span>View Products</span>
                      <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Organic Curved Section Divider */}
        <div aria-hidden="true" className="absolute -bottom-[2px] left-0 right-0 overflow-hidden leading-none pointer-events-none">
          <svg viewBox="0 0 1440 48" preserveAspectRatio="none" className="w-full h-7 sm:h-10 fill-[#42020B]">
            <path d="M0,32 C420,-4 1020,56 1440,18 L1440,48 L0,48 Z" />
          </svg>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 5. WHY CHOOSE THULASI CRACKERS? â€” SHORT & CRISP                     */}
      {/* =================================================================== */}
      <section className="relative z-20 pt-10 pb-20 sm:pt-12 sm:pb-24 bg-gradient-to-r from-[#450D19] via-[#641626] to-[#450D19] text-[#F7EFE3] overflow-hidden">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl relative z-10">
          <GsapReveal>
            <div className="flex items-center justify-center gap-3 sm:gap-5 mb-8">
              <div className="hidden sm:flex items-center flex-1 max-w-[140px]">
                <div className="h-[1px] w-full bg-gradient-to-r from-transparent to-[#D8BD91]" />
                <span className="w-2 h-2 rotate-45 bg-[#D8BD91] shrink-0 ml-1" />
              </div>
              <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#F7EFE3] text-center tracking-wide">
                Why Choose Thulasi Crackers?
              </h2>
              <div className="hidden sm:flex items-center flex-1 max-w-[140px]">
                <span className="w-2 h-2 rotate-45 bg-[#D8BD91] shrink-0 mr-1" />
                <div className="h-[1px] w-full bg-gradient-to-l from-transparent to-[#D8BD91]" />
              </div>
            </div>
          </GsapReveal>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 text-center">
            {[
              { icon: Gem, title: "Premium Quality", subtitle: "Crackers" },
              { icon: ShieldCheck, title: "Safe & Reliable", subtitle: "Celebrations" },
              { icon: Truck, title: "Fast & On-Time", subtitle: "Delivery" },
              { icon: Headphones, title: "Dedicated", subtitle: "Customer Support" },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={prefersReducedMotion() ? false : { opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.5, delay: idx * 0.07, ease: [0.22, 1, 0.36, 1] }}
                  className="flex flex-col items-center gap-2.5"
                >
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#FAD065] to-[#EF9A28] text-[#5C0411] flex items-center justify-center shadow-[0_0_22px_rgba(250,208,101,0.5)]">
                    <Icon className="w-7 h-7 stroke-[1.85]" />
                  </div>
                  <div className="leading-tight">
                    <p className="text-sm sm:text-base font-bold text-[#F7EFE3]">{item.title}</p>
                    <p className="text-xs text-[#D8BD91]">{item.subtitle}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Organic Curved Section Divider */}
        <div aria-hidden="true" className="absolute -bottom-[2px] left-0 right-0 overflow-hidden leading-none pointer-events-none">
          <svg viewBox="0 0 1440 48" preserveAspectRatio="none" className="w-full h-7 sm:h-10 fill-[#F5E5CC]">
            <path d="M0,18 C480,54 960,-6 1440,30 L1440,48 L0,48 Z" />
          </svg>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 6. FESTIVAL COUNTDOWN (MARQUEE BULB LIGHTINGS)                      */}
      {/* =================================================================== */}
      <section className="relative z-20 pt-10 pb-8 sm:pt-14 sm:pb-12 bg-gradient-to-b from-[#F5E5CC] to-[#F2DEC0] overflow-hidden">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
          <div className="max-w-2xl mx-auto">
            <div className="relative rounded-[32px] p-[10px] sm:p-[12px] bg-gradient-to-r from-[#EF9A28] via-[#FAD065] to-[#EF9A28] shadow-[0_0_36px_rgba(250,208,101,0.55),0_18px_42px_rgba(92,4,17,0.28)]">
              {/* Top & Bottom Marquee Bulbs */}
              <div aria-hidden="true" className="absolute top-[2px] left-6 right-6 flex justify-between pointer-events-none">
                {Array.from({ length: 14 }).map((_, i) => (
                  <span
                    key={`top-bulb-${i}`}
                    className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-[#FFF8ED] shadow-[0_0_8px_3px_#FAD065]"
                  />
                ))}
              </div>
              <div aria-hidden="true" className="absolute bottom-[2px] left-6 right-6 flex justify-between pointer-events-none">
                {Array.from({ length: 14 }).map((_, i) => (
                  <span
                    key={`bot-bulb-${i}`}
                    className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-[#FFF8ED] shadow-[0_0_8px_3px_#FAD065]"
                  />
                ))}
              </div>
              {/* Left & Right Marquee Bulbs */}
              <div aria-hidden="true" className="absolute left-[2px] top-6 bottom-6 flex flex-col justify-between pointer-events-none">
                {Array.from({ length: 6 }).map((_, i) => (
                  <span
                    key={`left-bulb-${i}`}
                    className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-[#FFF8ED] shadow-[0_0_8px_3px_#FAD065]"
                  />
                ))}
              </div>
              <div aria-hidden="true" className="absolute right-[2px] top-6 bottom-6 flex flex-col justify-between pointer-events-none">
                {Array.from({ length: 6 }).map((_, i) => (
                  <span
                    key={`right-bulb-${i}`}
                    className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-[#FFF8ED] shadow-[0_0_8px_3px_#FAD065]"
                  />
                ))}
              </div>

              <div className="rounded-[22px] bg-gradient-to-b from-[#97171C] via-[#5C0411] to-[#3D020A] border border-[#FAD065]/70 px-5 py-6 sm:px-8 sm:py-8 text-center">
                {/* Top Header */}
                <div className="flex items-center justify-center gap-3 mb-5">
                  <div className="hidden sm:flex items-center gap-1.5">
                    <span className="w-8 h-[1px] bg-[#FAD065]/80" />
                    <span className="w-2 h-2 rotate-45 bg-[#FAD065]" />
                  </div>
                  <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#FFF8ED] tracking-wide">
                    Festival Countdown
                  </h2>
                  <div className="hidden sm:flex items-center gap-1.5">
                    <span className="w-2 h-2 rotate-45 bg-[#FAD065]" />
                    <span className="w-8 h-[1px] bg-[#FAD065]/80" />
                  </div>
                </div>

                {/* 4 Inner Countdown Boxes */}
                <div className="grid grid-cols-4 gap-2.5 sm:gap-4 max-w-lg mx-auto">
                  {[
                    { label: "Days", value: String(countdown.days).padStart(2, "0") },
                    { label: "Hours", value: String(countdown.hours).padStart(2, "0") },
                    { label: "Mins", value: String(countdown.minutes).padStart(2, "0") },
                    { label: "Secs", value: String(countdown.seconds).padStart(2, "0") },
                  ].map((unit) => (
                    <div
                      key={unit.label}
                      className="rounded-2xl bg-[#38020A] border-2 border-[#EABF83] px-2 py-3.5 sm:py-4 text-center shadow-[0_0_14px_rgba(250,208,101,0.22),inset_0_0_12px_rgba(250,208,101,0.12)]"
                    >
                      <div className="relative h-8 sm:h-10 flex items-center justify-center overflow-hidden">
                        <AnimatePresence mode="popLayout" initial={false}>
                          <motion.span
                            key={unit.value}
                            initial={{ y: 10, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: -10, opacity: 0 }}
                            transition={{ duration: 0.22, ease: "easeOut" }}
                            className="font-editorial text-2xl sm:text-3xl font-bold text-[#FFF8ED] leading-none tabular-nums block"
                          >
                            {unit.value}
                          </motion.span>
                        </AnimatePresence>
                      </div>
                      <div className="mt-1 text-[11px] sm:text-xs font-medium text-[#FAD065]">
                        {unit.label}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Bottom Tagline */}
                <div className="flex items-center justify-center gap-3 mt-5">
                  <div className="hidden sm:flex items-center gap-1.5">
                    <span className="w-8 h-[1px] bg-[#FAD065]/80" />
                    <span className="w-2 h-2 rotate-45 bg-[#FAD065]" />
                  </div>
                  <p className="font-subtitle text-xs sm:text-sm font-medium text-[#FFF8ED]/95">
                    Don&apos;t miss the festive magic!
                  </p>
                  <div className="hidden sm:flex items-center gap-1.5">
                    <span className="w-2 h-2 rotate-45 bg-[#FAD065]" />
                    <span className="w-8 h-[1px] bg-[#FAD065]/80" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Cutout Crackers Showcase Below Festival Countdown (Exact In-Place Interactive Shop Now Button) */}
          <GsapReveal delay={0.08} duration={0.6} className="mt-6 sm:mt-8 w-full flex justify-center">
            <div className="relative w-full max-w-4xl">
              <img
                src={briaCutoutImg}
                alt="Thulasi Crackers Festive Collection"
                decoding="sync"
                onClick={() => navigate("/catalog")}
                className="w-full h-auto object-contain select-none block cursor-pointer"
              />
              <Link
                to="/catalog"
                aria-label="Shop Now — Explore Our Premium Crackers"
                className="cta-light-sweep group absolute left-[61.8%] top-[70.8%] -translate-x-1/2 -translate-y-1/2 w-[23.6%] min-h-[26px] h-[16%] rounded-full bg-gradient-to-b from-[#FFF1B8] via-[#FAD065] to-[#E69B2E] md:hover:from-[#5C0411] md:hover:to-[#97171C] text-[#4A1C07] md:hover:text-[#FFF8ED] font-extrabold text-[9px] sm:text-sm md:text-base lg:text-lg tracking-wide shadow-[0_6px_22px_rgba(250,208,101,0.55),inset_0_1px_2px_rgba(255,255,255,0.85)] border border-[#FFF8ED]/80 flex items-center justify-center gap-1 sm:gap-2 transition-all duration-200 md:hover:scale-[1.03] active:scale-95 whitespace-nowrap cursor-pointer z-20"
              >
                <span>Shop Now</span>
                <ArrowRight className="w-2.5 h-2.5 sm:w-4 sm:h-4 md:w-5 md:h-5 transition-transform duration-200 md:group-hover:translate-x-0.5" />
              </Link>
            </div>
          </GsapReveal>
        </div>

        {/* Organic Curved Section Divider */}
        <div aria-hidden="true" className="absolute -bottom-[2px] left-0 right-0 overflow-hidden leading-none pointer-events-none">
          <svg viewBox="0 0 1440 48" preserveAspectRatio="none" className="w-full h-7 sm:h-10 fill-[#F5E5CC]">
            <path d="M0,28 C380,-4 1060,54 1440,20 L1440,48 L0,48 Z" />
          </svg>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 7. SAFETY INFORMATION                                               */}
      {/* =================================================================== */}
      <section className="relative z-20 pt-6 pb-12 sm:pt-8 sm:pb-14 bg-gradient-to-b from-[#F5E5CC] to-[#F2DEC0]">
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
                  "Always follow the safety instructions printed on product packaging.",
                  "Use crackers only in open outdoor spaces under adult supervision.",
                  "Keep water and sand nearby and safely soak spent shells after use.",
                  "Store fireworks securely away from children, pets, and heat sources.",
                ].map((tip) => (
                  <div
                    key={tip}
                    className="flex items-start gap-3 p-4 rounded-2xl bg-gradient-to-r from-[#FCEBD0] to-[#F6D7A8] border border-[#EF9A28]/80 shadow-[0_6px_18px_rgba(92,4,17,0.1)]"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#5C0411] shrink-0 mt-1" />
                    <p className="font-subtitle text-xs sm:text-sm font-medium text-[#4A2922]">{tip}</p>
                  </div>
                ))}
              </div>
            </div>
          </GsapReveal>
        </div>
      </section>

      <UserFooter />
    </div>
  );
};

export default Index;
