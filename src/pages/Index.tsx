import { useState, useEffect, useRef, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Sparkles,
  FileText,
  Award,
  ShieldCheck,
  BadgeIndianRupee,
  HeartHandshake,
  Calendar,
  Gem,
  Truck,
  Headphones,
  MapPin,
  Phone,
  Clock,
  Navigation,
  ChevronLeft,
  ChevronRight,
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
import dayCrackersImg from "@/assets/day-crackers.jpg";
import nightCrackersImg from "@/assets/night crackers.jpeg";
import kidsCrackersImg from "@/assets/kids crackers.jpeg";
import giftBoxCrackersImg from "@/assets/Festive Gift Box Crackers Display.png";
import lightUpCelebrationsBanner from "@/assets/Thulasi Crackers_ Light Up Celebrations.png";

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

function getYouTubeVideoId(url: string): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  const match = trimmed.match(
    /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
  );
  return match && match[1] ? match[1] : null;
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
  const [activeHeroIdx, setActiveHeroIdx] = useState(0);
  const [activeShortModal, setActiveShortModal] = useState<{ title: string; embedUrl: string } | null>(null);

  const validYoutubeVideos = useMemo(() => {
    return (settings.youtubeVideos || [])
      .map((v) => {
        const id = getYouTubeVideoId(v.url || "");
        if (!id) return null;
        return {
          id,
          title: v.title?.trim() || "Thulasi Crackers Short",
          thumbUrl: `https://i.ytimg.com/vi/${id}/oar2.jpg`,
          fallbackThumbUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
          embedUrl: `https://www.youtube.com/embed/${id}?autoplay=1&rel=0`,
        };
      })
      .filter(
        (v): v is { id: string; title: string; thumbUrl: string; fallbackThumbUrl: string; embedUrl: string } =>
          Boolean(v)
      );
  }, [settings.youtubeVideos]);

  const marqueeYoutubeVideos = useMemo(() => {
    if (validYoutubeVideos.length === 0) return [];
    const repeated: typeof validYoutubeVideos = [];
    while (repeated.length < Math.max(6, validYoutubeVideos.length)) {
      repeated.push(...validYoutubeVideos);
    }
    return repeated;
  }, [validYoutubeVideos]);

  const heroImages = useMemo(() => {
    const uploaded = (settings.heroBanners || []).filter(
      (url) => typeof url === "string" && url.trim().length > 0
    );
    return uploaded.length > 0 ? uploaded.slice(0, 4) : [heroCelebrationBg];
  }, [settings.heroBanners]);

  const favouritesGridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(getDiwaliCountdown());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    setActiveHeroIdx((prev) => (prev >= heroImages.length ? 0 : prev));
  }, [heroImages.length]);

  useEffect(() => {
    if (heroImages.length <= 1) return;
    const timer = setInterval(() => {
      setActiveHeroIdx((prev) => (prev + 1) % heroImages.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [heroImages.length]);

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
    <div className="min-h-screen flex flex-col bg-[#FFFFFF] text-[#4A2922] relative">
      <SparklerAmbientBg />
      <UserHeader />

      {/* =================================================================== */}
      {/* 1. FULL-WIDTH BANNER SHOWCASE (NO TEXT / NO OVERLAY / NO CROP)      */}
      {/* =================================================================== */}
      <section className="relative w-full bg-[#FFFFFF] overflow-hidden">
        <div className="relative w-full aspect-[16/9] lg:aspect-auto lg:h-[calc(100svh-6.75rem)] bg-[#42020B] flex items-center justify-center overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.img
              key={heroImages[activeHeroIdx] || heroCelebrationBg}
              src={heroImages[activeHeroIdx] || heroCelebrationBg}
              alt="Thulasi Crackers Banner"
              initial={{ opacity: 0.4 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0.4 }}
              transition={{ duration: 0.4, ease: "easeInOut" }}
              className="w-full h-full object-cover object-center block select-none"
              decoding="sync"
              fetchPriority="high"
            />
          </AnimatePresence>

          {heroImages.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous banner"
                onClick={() =>
                  setActiveHeroIdx((prev) => (prev - 1 + heroImages.length) % heroImages.length)
                }
                className="flex absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-20 w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-[#42020B]/65 hover:bg-[#5C0411] text-[#FAD065] border border-[#FAD065]/40 items-center justify-center backdrop-blur-sm transition-all cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
              <button
                type="button"
                aria-label="Next banner"
                onClick={() => setActiveHeroIdx((prev) => (prev + 1) % heroImages.length)}
                className="flex absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-20 w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-[#42020B]/65 hover:bg-[#5C0411] text-[#FAD065] border border-[#FAD065]/40 items-center justify-center backdrop-blur-sm transition-all cursor-pointer"
              >
                <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
              <div className="absolute bottom-7 sm:bottom-14 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5 sm:gap-2 bg-[#42020B]/55 backdrop-blur-sm px-2.5 py-1 rounded-full border border-[#FAD065]/30">
                {heroImages.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`Show banner ${idx + 1}`}
                    onClick={() => setActiveHeroIdx(idx)}
                    className={`h-1.5 sm:h-2 rounded-full transition-all cursor-pointer ${
                      idx === activeHeroIdx
                        ? "w-5 sm:w-6 bg-[#FAD065]"
                        : "w-1.5 sm:w-2 bg-[#FFFFFF]/65 hover:bg-[#FFFFFF]"
                    }`}
                  />
                ))}
              </div>
            </>
          )}
          {/* Blended Flowing Golden & White Ribbon at Bottom Edge of Banner */}
          <div aria-hidden="true" className="absolute -bottom-[2px] left-0 right-0 z-20 overflow-hidden leading-none pointer-events-none">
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
                fill="#FFFFFF"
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
      {/* 2. SHOP BY CATEGORY — COMPACT CARDS WITH INTENTIONAL MOBILE SCROLL  */}
      {/* =================================================================== */}
      <section id="collections" className="relative z-20 py-7 sm:py-11 bg-[#FFFFFF] overflow-hidden">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl relative z-10">
          <div className="flex items-center justify-center gap-2 sm:gap-5 mb-5 sm:mb-7">
            <div className="flex items-center flex-1 max-w-[60px] sm:max-w-[200px]">
              <div className="h-[1.5px] w-full bg-gradient-to-r from-transparent via-[#EABF83] to-[#EF9A28]" />
              <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rotate-45 bg-[#FAD065] border border-[#5C0411]/40 shrink-0 ml-1" />
            </div>
            <div className="relative inline-flex items-center justify-center px-5 sm:px-8 py-1.5 sm:py-2 rounded-full bg-gradient-to-r from-[#5C0411] via-[#97171C] to-[#5C0411] border border-[#FAD065]/75 shadow-[0_6px_20px_rgba(92,4,17,0.2)]">
              <h2 className="font-editorial text-sm sm:text-xl lg:text-2xl font-bold text-[#FFFFFF] tracking-wide whitespace-nowrap">
                Shop by Category
              </h2>
            </div>
            <div className="flex items-center flex-1 max-w-[60px] sm:max-w-[200px]">
              <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rotate-45 bg-[#FAD065] border border-[#5C0411]/40 shrink-0 mr-1" />
              <div className="h-[1.5px] w-full bg-gradient-to-l from-transparent via-[#EABF83] to-[#EF9A28]" />
            </div>
          </div>
        </div>

        <div className="relative z-10 w-full lg:container lg:mx-auto lg:max-w-6xl lg:px-8">
          {loadingData ? (
            <div className="flex lg:grid lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4 overflow-x-auto no-scrollbar pl-4 pr-8 lg:px-0">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="w-[144px] sm:w-[168px] lg:w-auto shrink-0 aspect-[4/4.1] rounded-2xl bg-[#FFFFFF] animate-pulse border border-[#EABF83]/70"
                />
              ))}
            </div>
          ) : (
            displayCategories.length > 0 && (
              <div className="flex lg:grid lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4 overflow-x-auto lg:overflow-visible snap-x snap-mandatory scroll-pl-4 pl-4 pr-8 lg:px-0 py-1.5 no-scrollbar">
                {displayCategories.map((cat) => (
                  <Link
                    key={cat._id || cat.id || cat.name}
                    to={`/catalog?category=${encodeURIComponent(cat.name)}`}
                    className="group w-[144px] sm:w-[168px] lg:w-auto shrink-0 snap-start flex flex-col justify-between rounded-2xl overflow-hidden bg-[#FFFFFF] border border-[#D8BD91]/80 hover:border-[#EF9A28] shadow-[0_6px_18px_rgba(92,4,17,0.08)] hover:-translate-y-1 hover:shadow-[0_12px_26px_rgba(92,4,17,0.14)] transition-all duration-300 p-2.5 sm:p-3"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden flex items-center justify-center p-1.5 bg-[#FFFFFF]">
                      <img
                        src={cat.image || aboutStoryCones}
                        alt={cat.name}
                        loading="lazy"
                        className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="mt-2 px-2.5 py-1.5 rounded-xl bg-[#FFFFFF] border border-[#D8BD91]/60 flex items-center justify-between gap-1.5">
                      <span className="font-editorial text-xs sm:text-[13px] font-bold text-[#4A2922] truncate">
                        {cat.name}
                      </span>
                      <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[#5C0411] group-hover:bg-[#97171C] text-[#FFFFFF] flex items-center justify-center shrink-0 transition-colors">
                        <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )
          )}
        </div>
      </section>

      {/* =================================================================== */}
      {/* 2B. MAKE EVERY CELEBRATION UNFORGETTABLE (BELOW SHOP BY CATEGORY)   */}
      {/* =================================================================== */}
      <section className="relative z-20 overflow-hidden pt-10 pb-14 sm:pt-14 sm:pb-20 bg-[#42020B] text-[#FFFFFF] text-center">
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
            <h2 className="font-editorial text-3xl sm:text-5xl font-bold leading-tight text-[#FFFFFF] pb-1">
              Make Every Celebration Unforgettable.
            </h2>
          </GsapReveal>
          <div className="flex flex-wrap items-center justify-center gap-3.5">
            <Link
              to="/catalog"
              className="cta-light-sweep group inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full bg-gradient-to-r from-[#FAD065] via-[#EF9A28] to-[#FAD065] md:hover:from-[#FFFFFF] md:hover:to-[#FAD065] text-[#5C0411] font-bold text-xs sm:text-sm uppercase tracking-[0.14em] shadow-[0_12px_32px_rgba(250,208,101,0.28)] transition-all md:hover:-translate-y-0.5"
            >
              <span>Explore Our Collection</span>
              <ArrowRight className="w-4 h-4 md:group-hover:translate-x-1 transition-transform" />
            </Link>
            <button
              type="button"
              onClick={openPriceListModal}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#42020B]/60 md:hover:bg-[#5C0411]/85 text-[#FFFFFF] border border-[#FAD065]/60 font-bold text-xs sm:text-sm uppercase tracking-[0.14em] transition-all md:hover:-translate-y-0.5 cursor-pointer"
            >
              <FileText className="w-4 h-4 text-[#FAD065]" />
              <span>View Price List</span>
            </button>
          </div>
        </div>

        {/* Organic Curved Bottom Blend into Our Products */}
        <div aria-hidden="true" className="absolute -bottom-[2px] left-0 right-0 overflow-hidden leading-none pointer-events-none">
          <svg viewBox="0 0 1440 48" preserveAspectRatio="none" className="w-full h-7 sm:h-10 fill-[#FFFFFF]">
            <path d="M0,22 C360,54 1080,-6 1440,26 L1440,48 L0,48 Z" />
          </svg>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 3. OUR PRODUCTS — DAY, NIGHT, KIDS & GIFT BOXES (4 CARDS)           */}
      {/* =================================================================== */}
      <section className="relative z-20 py-8 sm:py-12 bg-[#FFFFFF]">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6 sm:mb-8">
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

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {[
              {
                title: "Day Crackers",
                subtitle: "Sparklers, chakkars & flower pots for bright daytime joy.",
                badge: "Daytime",
                img: dayCrackersImg,
                isContain: false,
                to: "/catalog?type=day",
              },
              {
                title: "Night Crackers",
                subtitle: "Sky shots, aerial rockets & dazzling night-sky displays.",
                badge: "Nighttime",
                img: nightCrackersImg,
                isContain: false,
                to: "/catalog?type=night",
              },
              {
                title: "Kids",
                subtitle: "Gentle, low-smoke sparklers & colourful fun for children.",
                badge: "Kids Special",
                img: kidsCrackersImg,
                isContain: false,
                to: `/catalog?category=${encodeURIComponent("Kids")}`,
              },
              {
                title: "Gift Boxes",
                subtitle: "Curated family & corporate gift boxes ready to celebrate.",
                badge: "Festive Packs",
                img: giftBoxCrackersImg,
                isContain: false,
                to: `/catalog?category=${encodeURIComponent("Gift Boxes")}`,
              },
            ].map((item, idx) => (
              <motion.div
                key={item.title}
                initial={prefersReducedMotion() ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.5, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
              >
                <Link
                  to={item.to}
                  className="group flex flex-col h-full rounded-2xl overflow-hidden bg-white border border-[#D8BD91]/80 hover:border-[#641626] shadow-[0_6px_20px_rgba(92,4,17,0.08)] hover:-translate-y-1 hover:shadow-[0_14px_28px_rgba(92,4,17,0.14)] transition-all duration-300"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-white border-b border-[#D8BD91]/40 flex items-center justify-center">
                    <img
                      src={item.img}
                      alt={item.title}
                      loading="lazy"
                      className={
                        item.isContain
                          ? "w-full h-full object-contain p-3 md:group-hover:scale-105 transition-transform duration-500"
                          : "w-full h-full object-cover md:group-hover:scale-105 transition-transform duration-500"
                      }
                    />
                    <span className="absolute top-2 left-2 sm:top-3 sm:left-3 px-2 sm:px-2.5 py-0.5 rounded-full bg-[#641626] text-[#FFFFFF] text-[9px] sm:text-[10px] font-bold uppercase tracking-wider shadow-xs">
                      {item.badge}
                    </span>
                  </div>
                  <div className="p-2.5 sm:p-3.5 flex items-center justify-center">
                    <h3 className="font-editorial text-sm sm:text-lg font-bold text-[#5C0411] text-center">
                      {item.title}
                    </h3>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 4. YOUTUBE VIDEO SHOWCASE — SLOW RIGHT-TO-LEFT SCROLL               */}
      {/* =================================================================== */}
      <section className="relative z-20 pt-8 pb-8 sm:pt-12 sm:pb-12 bg-[#FFFFFF] overflow-hidden">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
          <GsapReveal>
            <div className="flex items-center justify-center gap-2 sm:gap-5 mb-3">
              <div className="flex items-center flex-1 max-w-[65px] sm:max-w-[220px]">
                <div className="h-[1.5px] w-full bg-gradient-to-r from-transparent via-[#D8BD91] to-[#EF9A28]" />
                <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rotate-45 bg-[#FAD065] border border-[#5C0411]/40 shrink-0 ml-1" />
              </div>
              <div className="relative inline-flex items-center justify-center px-5 sm:px-9 py-2 rounded-full bg-gradient-to-r from-[#5C0411] via-[#97171C] to-[#5C0411] border border-[#FAD065]/75 shadow-[0_6px_20px_rgba(92,4,17,0.22)]">
                <h2 className="font-editorial text-base sm:text-2xl font-bold text-[#FFFFFF] tracking-wide whitespace-nowrap">
                  Festive Video Showcase
                </h2>
              </div>
              <div className="flex items-center flex-1 max-w-[65px] sm:max-w-[220px]">
                <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rotate-45 bg-[#FAD065] border border-[#5C0411]/40 shrink-0 mr-1" />
                <div className="h-[1.5px] w-full bg-gradient-to-l from-transparent via-[#D8BD91] to-[#EF9A28]" />
              </div>
            </div>
            <p className="font-editorial text-sm sm:text-xl font-bold text-[#5C0411] text-center px-2 mb-5 sm:mb-8">
              Watch Our Crackers Light Up the Sky
            </p>
          </GsapReveal>
        </div>

        {marqueeYoutubeVideos.length > 0 ? (
          <div className="relative w-full overflow-hidden">
            <div className={`animate-video-marquee-slow gap-3.5 sm:gap-5 py-2 px-2 ${activeShortModal ? "paused" : ""}`}>
              {[0, 1].map((dup) => (
                <div key={dup} className="flex items-stretch gap-3.5 sm:gap-5 shrink-0">
                  {marqueeYoutubeVideos.map((video, idx) => (
                    <button
                      key={`${dup}-${idx}`}
                      type="button"
                      onClick={() => setActiveShortModal({ title: video.title, embedUrl: video.embedUrl })}
                      className="group w-[170px] sm:w-[215px] lg:w-[240px] shrink-0 rounded-2xl overflow-hidden bg-[#FFFFFF] border-2 border-[#D8BD91]/85 shadow-[0_10px_28px_rgba(92,4,17,0.12)] flex flex-col text-left cursor-pointer"
                    >
                      <div className="relative aspect-[9/16] w-full bg-[#42020B] overflow-hidden">
                        <img
                          src={video.thumbUrl}
                          alt={video.title}
                          loading="lazy"
                          onError={(e) => {
                            const img = e.currentTarget;
                            if (img.src !== video.fallbackThumbUrl) {
                              img.src = video.fallbackThumbUrl;
                            }
                          }}
                          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#240106]/65 via-transparent to-transparent" />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#FF0000] text-white flex items-center justify-center shadow-[0_8px_22px_rgba(0,0,0,0.45)] group-hover:scale-110 transition-transform duration-200">
                            <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6 ml-0.5">
                              <path d="M8 5v14l11-7z" />
                            </svg>
                          </span>
                        </div>
                      </div>
                      {video.title && (
                        <div className="px-3 py-2 bg-[#FFFFFF] border-t border-[#D8BD91]/45 w-full">
                          <p className="font-editorial text-xs sm:text-sm font-bold text-[#5C0411] truncate">
                            {video.title}
                          </p>
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="container mx-auto px-4 max-w-3xl">
            <div className="rounded-2xl border border-dashed border-[#D8BD91] bg-[#FFFFFF] p-6 text-center text-xs sm:text-sm text-[#4A2922]/75">
              No YouTube Shorts added yet. Upload Shorts links in Admin Settings to display them here.
            </div>
          </div>
        )}

        {/* Shorts Lightbox Player Modal */}
        {activeShortModal && (
          <div
            className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setActiveShortModal(null)}
          >
            <div
              className="relative w-full max-w-[360px] rounded-2xl overflow-hidden bg-[#42020B] border-2 border-[#FAD065] shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                aria-label="Close video"
                onClick={() => setActiveShortModal(null)}
                className="absolute top-2.5 right-2.5 z-20 w-8 h-8 rounded-full bg-black/70 text-white hover:bg-[#5C0411] flex items-center justify-center text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
              <div className="aspect-[9/16] w-full">
                <iframe
                  src={activeShortModal.embedUrl}
                  title={activeShortModal.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  style={{ width: "100%", height: "100%", border: 0 }}
                  className="w-full h-full block"
                />
              </div>
            </div>
          </div>
        )}
      </section>

      {/* =================================================================== */}
      {/* 5. FESTIVAL COUNTDOWN (MARQUEE BULB LIGHTINGS)                      */}
      {/* =================================================================== */}
      <section className="relative z-20 pt-6 pb-16 sm:pt-8 sm:pb-20 bg-[#FFFFFF] overflow-hidden">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
          <div className="max-w-2xl mx-auto">
            <div className="relative rounded-[32px] p-[10px] sm:p-[12px] bg-gradient-to-r from-[#EF9A28] via-[#FAD065] to-[#EF9A28] shadow-[0_0_36px_rgba(250,208,101,0.55),0_18px_42px_rgba(92,4,17,0.28)]">
              {/* Top & Bottom Marquee Bulbs */}
              <div aria-hidden="true" className="absolute top-[2px] left-6 right-6 flex justify-between pointer-events-none">
                {Array.from({ length: 14 }).map((_, i) => (
                  <span
                    key={`top-bulb-${i}`}
                    className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-[#FFFFFF] shadow-[0_0_8px_3px_#FAD065]"
                  />
                ))}
              </div>
              <div aria-hidden="true" className="absolute bottom-[2px] left-6 right-6 flex justify-between pointer-events-none">
                {Array.from({ length: 14 }).map((_, i) => (
                  <span
                    key={`bot-bulb-${i}`}
                    className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-[#FFFFFF] shadow-[0_0_8px_3px_#FAD065]"
                  />
                ))}
              </div>
              {/* Left & Right Marquee Bulbs */}
              <div aria-hidden="true" className="absolute left-[2px] top-6 bottom-6 flex flex-col justify-between pointer-events-none">
                {Array.from({ length: 6 }).map((_, i) => (
                  <span
                    key={`left-bulb-${i}`}
                    className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-[#FFFFFF] shadow-[0_0_8px_3px_#FAD065]"
                  />
                ))}
              </div>
              <div aria-hidden="true" className="absolute right-[2px] top-6 bottom-6 flex flex-col justify-between pointer-events-none">
                {Array.from({ length: 6 }).map((_, i) => (
                  <span
                    key={`right-bulb-${i}`}
                    className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-[#FFFFFF] shadow-[0_0_8px_3px_#FAD065]"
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
                  <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#FFFFFF] tracking-wide">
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
                            className="font-editorial text-2xl sm:text-3xl font-bold text-[#FFFFFF] leading-none tabular-nums block"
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
                  <p className="font-subtitle text-xs sm:text-sm font-medium text-[#FFFFFF]/95">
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
        </div>

      </section>

      {/* =================================================================== */}
      {/* 6. WHY CHOOSE THULASI CRACKERS? — SHORT & CRISP                     */}
      {/* =================================================================== */}
      <section className="relative z-20 pt-14 pb-20 sm:pt-16 sm:pb-24 bg-gradient-to-r from-[#450D19] via-[#641626] to-[#450D19] text-[#FFFFFF] overflow-hidden">
        {/* Seamless White Curved Top Divider */}
        <div aria-hidden="true" className="absolute -top-[1px] left-0 right-0 overflow-hidden leading-none pointer-events-none">
          <svg viewBox="0 0 1440 48" preserveAspectRatio="none" className="w-full h-7 sm:h-10 fill-[#FFFFFF]">
            <path d="M0,0 L1440,0 L1440,18 C1020,56 420,-4 0,32 Z" />
          </svg>
        </div>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl relative z-10">
          <GsapReveal>
            <div className="flex items-center justify-center gap-3 sm:gap-5 mb-8">
              <div className="hidden sm:flex items-center flex-1 max-w-[140px]">
                <div className="h-[1px] w-full bg-gradient-to-r from-transparent to-[#D8BD91]" />
                <span className="w-2 h-2 rotate-45 bg-[#D8BD91] shrink-0 ml-1" />
              </div>
              <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#FFFFFF] text-center tracking-wide">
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
                    <p className="text-sm sm:text-base font-bold text-[#FFFFFF]">{item.title}</p>
                    <p className="text-xs text-[#D8BD91]">{item.subtitle}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Organic Curved Section Divider into Banner */}
        <div aria-hidden="true" className="absolute -bottom-[2px] left-0 right-0 overflow-hidden leading-none pointer-events-none">
          <svg viewBox="0 0 1440 48" preserveAspectRatio="none" className="w-full h-7 sm:h-10 fill-[#FFFFFF]">
            <path d="M0,18 C480,54 960,-6 1440,30 L1440,48 L0,48 Z" />
          </svg>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 7. THULASI CRACKERS: LIGHT UP CELEBRATIONS BANNER                   */}
      {/* =================================================================== */}
      <section className="relative z-20 py-8 sm:py-12 bg-[#FFFFFF]">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
          <GsapReveal delay={0.08} duration={0.55} className="w-full flex justify-center">
            <Link
              to="/catalog"
              aria-label="Thulasi Crackers — Light Up Celebrations"
              className="block w-full max-w-5xl hover:scale-[1.01] transition-transform duration-300"
            >
              <img
                src={lightUpCelebrationsBanner}
                alt="Thulasi Crackers — Light Up Celebrations"
                width={2013}
                height={535}
                decoding="sync"
                className="w-full h-auto object-contain block select-none drop-shadow-[0_10px_24px_rgba(92,4,17,0.14)]"
              />
            </Link>
          </GsapReveal>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 8. VISIT OUR SIVAKASI STORE — THULASI PYRO PARK MAP SHOWCASE        */}
      {/* =================================================================== */}
      <section className="relative z-20 pt-2 pb-12 sm:pt-4 sm:pb-16 bg-[#FFFFFF]">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
          <div className="rounded-3xl bg-white border border-[#D8BD91]/80 shadow-[0_10px_30px_rgba(92,4,17,0.08)] p-4 sm:p-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 items-stretch">
                {/* Left Store Info Card */}
                <div className="lg:col-span-5 flex flex-col justify-between gap-5">
                  <div className="space-y-3.5">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#5C0411] text-[#FAD065] text-[10px] font-bold uppercase tracking-widest">
                      <MapPin className="w-3 h-3" />
                      <span>Visit Our Sivakasi Store</span>
                    </span>
                    <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#5C0411] leading-snug">
                      Thulasi Pyro Park
                    </h2>
                    <p className="font-subtitle text-xs sm:text-sm text-[#35251F]/80 leading-relaxed">
                      {settings.contact?.address ||
                        "3/1255/1B, Sri Ram Nagar, Paraipatti, Viswanatham, Sivakasi - 626189, Tamil Nadu"}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5 pt-1">
                      <div className="flex items-center gap-3 p-3 rounded-xl border border-[#D8BD91]/60 bg-white">
                        <div className="w-9 h-9 rounded-lg bg-[#5C0411]/10 text-[#5C0411] flex items-center justify-center shrink-0">
                          <Clock className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-[#97171C]">
                            Store Hours
                          </p>
                          <p className="text-xs font-semibold text-[#35251F]">
                            9:00 AM – 9:00 PM Daily
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 p-3 rounded-xl border border-[#D8BD91]/60 bg-white">
                        <div className="w-9 h-9 rounded-lg bg-[#5C0411]/10 text-[#5C0411] flex items-center justify-center shrink-0">
                          <Phone className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-[#97171C]">
                            Direct Support
                          </p>
                          <p className="text-xs font-semibold text-[#35251F]">
                            {settings.contact?.phone || "+91 95859 75756"}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <a
                      href="https://maps.google.com/?q=9.4900027,77.8192943"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#641626] hover:bg-[#450D19] text-white font-bold text-xs uppercase tracking-wider shadow-sm transition-colors flex-1 sm:flex-none"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      <span>Get Directions</span>
                    </a>
                    <a
                      href={`tel:${(settings.contact?.phone || "+919585975756").replace(/[^0-9+]/g, "")}`}
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white border border-[#D8BD91] hover:border-[#641626] text-[#641626] font-bold text-xs uppercase tracking-wider transition-colors flex-1 sm:flex-none"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>Call Store</span>
                    </a>
                  </div>
                </div>

                {/* Right Interactive Map Frame */}
                <div className="lg:col-span-7 relative w-full h-[260px] sm:h-[340px] lg:h-[380px] rounded-2xl overflow-hidden border border-[#D8BD91]/80 shadow-inner bg-white">
                  <div className="hidden sm:inline-flex items-center gap-1.5 absolute top-3 left-3 z-10 px-3 py-1.5 rounded-full bg-white/95 backdrop-blur-md border border-[#D8BD91] shadow-sm text-[11px] font-bold text-[#5C0411] pointer-events-none">
                    <MapPin className="w-3.5 h-3.5 text-[#97171C]" />
                    <span>Thulasi Pyro Park • Sivakasi</span>
                  </div>
                  <iframe
                    title="Thulasi Pyro Park Location Map"
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3561.164799444146!2d77.8192943!3d9.4900027!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3b06cfaf2705cf01%3A0xb50f0541298dbd7d!2sThulasi%20Pyro%20Park!5e1!3m2!1sen!2sin!4v1798437068561!5m2!1sen!2sin"
                    style={{ border: 0, width: "100%", height: "100%" }}
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="strict-origin-when-cross-origin"
                    className="w-full h-full block"
                  />
                </div>
              </div>
            </div>
        </div>
      </section>

      <UserFooter />
    </div>
  );
};

export default Index;
