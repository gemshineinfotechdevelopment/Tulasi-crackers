import { Link, useNavigate } from "react-router-dom";
import { Play, ChevronLeft, ChevronRight, X, ShieldCheck, Sparkles, Tag, Award, Smile, Calendar, ArrowRight, Handshake, ChevronDown, Sun, Moon, ShoppingBag, ClipboardList, Truck } from "lucide-react";
import thulasiLogo from "@/assets/thulasi-logo.png";
import UserHeader from "@/components/layout/UserHeader";
import UserFooter from "@/components/layout/UserFooter";
import { useSiteSettings } from "@/context/SiteSettingsContext";
import promiseCrackersImg from "@/assets/promise-crackers.png";
import heroCelebrationBg from "@/assets/hero-celebration-bg.jpg";
import { useState, useEffect, useRef, useMemo } from "react";
import { getProducts, getCategories } from "@/lib/api";
import { Product, Category } from "@/data/products";
import ProductCard from "@/components/ProductCard";
import { getUpcomingDiwaliInfo, calculateTimeLeft, UpcomingDiwaliInfo } from "@/lib/diwaliCountdown";

// Static Data based on the design
const staticDayCrackers: Product[] = [
  { id: 1, name: "Whistling Birds", price: 240, image: "/sky_rocket_box.png", crackerType: "Day Crackers" },
  { id: 2, name: "Flower Pots Big", price: 450, image: "/flower_pots.png", crackerType: "Day Crackers" },
  { id: 3, name: "1000 Wala", price: 1200, image: "/sky_rocket_box.png", crackerType: "Day Crackers" },
  { id: 4, name: "King Of Kings", price: 350, image: "/flower_pots.png", crackerType: "Day Crackers" },
  { id: 5, name: "Twinkling Star", price: 150, image: "/sky_rocket_box.png", crackerType: "Day Crackers" },
  { id: 6, name: "Chakkra Special", price: 280, image: "/flower_pots.png", crackerType: "Day Crackers" },
];

const staticNightCrackers: Product[] = [
  { id: 13, name: "Aerial Sky Shots", price: 850, image: "/sky_rocket_box.png", crackerType: "Night Crackers" },
  { id: 14, name: "Multi Color Fountain", price: 520, image: "/flower_pots.png", crackerType: "Night Crackers" },
  { id: 15, name: "Golden Willow Rocket", price: 690, image: "/sky_rocket_box.png", crackerType: "Night Crackers" },
  { id: 16, name: "Crackling Sparkler", price: 310, image: "/flower_pots.png", crackerType: "Night Crackers" },
  { id: 17, name: "Night Queen Shells", price: 1450, image: "/sky_rocket_box.png", crackerType: "Night Crackers" },
  { id: 18, name: "Dazzling Star Flowerpot", price: 480, image: "/flower_pots.png", crackerType: "Night Crackers" },
];

const premiumCategories = [
  { name: "Sparklers", image: "/flower_pots.png", categoryId: "cat-1" },
  { name: "Flower Pots", image: "/sky_rocket_box.png", categoryId: "cat-2" },
  { name: "Rockets & Sky Shots", image: "/sky_rocket_box.png", categoryId: "cat-3" },
  { name: "Ground Chakkars", image: "/flower_pots.png", categoryId: "cat-4" },
  { name: "Combo Packs", image: "/family_star_kit.png", categoryId: "cat-5" },
  { name: "Gift Boxes", image: "/bestseller_pack.png", categoryId: "all" },
];

const RevealSection = ({
  children,
  className = "",
  variant = "fade-up",
}: {
  children: React.ReactNode;
  className?: string;
  variant?: "fade-up" | "zoom-up" | "slide-left" | "slide-right";
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          setVisible(entry.isIntersecting);
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -20px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="overflow-x-hidden">
      <div
        ref={ref}
        className={`scroll-reveal scroll-reveal-${variant} ${visible ? "is-revealed" : ""} ${className}`}
      >
        {children}
      </div>
    </div>
  );
};

const Index = () => {
  const navigate = useNavigate();
  const { settings } = useSiteSettings();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [playingVideo, setPlayingVideo] = useState<string | null>(null);
  const [activePromiseCard, setActivePromiseCard] = useState<number | null>(null);
  const [promiseVisible, setPromiseVisible] = useState(false);
  const [activeOrderStep, setActiveOrderStep] = useState(0);
  const [orderStepPaused, setOrderStepPaused] = useState(false);
  const promiseRef = useRef<HTMLElement>(null);
  const [activeCrackerTab, setActiveCrackerTab] = useState<'day' | 'night'>('day');
  const videoScrollRef = useRef<HTMLDivElement>(null);
  const crackerScrollRef = useRef<HTMLDivElement>(null);

  const comboPacksList = useMemo(() => {
    return products.filter((p) => {
      const name = (p.name || "").toLowerCase();
      const cat = p.category as any;
      const catId = typeof cat === "object" && cat !== null ? cat._id || cat.id : cat;
      const catName =
        typeof cat === "object" && cat !== null
          ? String(cat.name || "").toLowerCase()
          : String(
            categories.find((c) => (c._id || c.id) === catId)?.name || cat || ""
          ).toLowerCase();
      return (
        name.includes("combo") ||
        name.includes("pack") ||
        catName.includes("combo") ||
        catName.includes("pack")
      );
    });
  }, [products, categories]);

  const [comboPairIdx, setComboPairIdx] = useState(0);

  useEffect(() => {
    if (comboPacksList.length !== 3) {
      setComboPairIdx(0);
      return;
    }
    const pairTimer = setInterval(() => {
      setComboPairIdx((prev) => (prev + 1) % 3);
    }, 2800);
    return () => clearInterval(pairTimer);
  }, [comboPacksList.length]);

  useEffect(() => {
    if (orderStepPaused) return;
    const stepTimer = setInterval(() => {
      setActiveOrderStep((prev) => (prev + 1) % 3);
    }, 2600);
    return () => clearInterval(stepTimer);
  }, [orderStepPaused]);

  const scrollRow = (ref: React.RefObject<HTMLDivElement>, direction: 'left' | 'right') => {
    if (ref.current) {
      const scrollAmount = direction === 'left' ? -380 : 380;
      ref.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  const scrollVideos = (direction: 'left' | 'right') => {
    if (videoScrollRef.current) {
      const scrollAmount = direction === 'left' ? -380 : 380;
      videoScrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  // Dynamic Diwali date & Live countdown
  const [diwaliInfo, setDiwaliInfo] = useState<UpcomingDiwaliInfo>(() => getUpcomingDiwaliInfo());
  const [timeLeft, setTimeLeft] = useState(() => calculateTimeLeft(diwaliInfo.targetDate));

  useEffect(() => {
    const updateCountdown = () => {
      const info = getUpcomingDiwaliInfo();
      setDiwaliInfo(info);
      setTimeLeft(calculateTimeLeft(info.targetDate));
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const loadAll = () => {
      getProducts().then((prods) => {
        setProducts(Array.isArray(prods) ? prods : []);
      });
      getCategories().then((cats) => {
        setCategories(Array.isArray(cats) ? cats : []);
      });
    };

    loadAll();

    const interval = setInterval(loadAll, 5000);
    const onFocus = () => loadAll();
    window.addEventListener('focus', onFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', onFocus);
    };
  }, []);

  // Trigger 4-corner entrance animation when scrolled into view
  useEffect(() => {
    const el = promiseRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setPromiseVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          setPromiseVisible(entry.isIntersecting);
        });
      },
      { threshold: 0.12 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Listen for YouTube video ENDED (0), PAUSED (2), or UNSTARTED (-1) events to automatically resume marquee scrolling
  useEffect(() => {
    const handleYTMessage = (event: MessageEvent) => {
      try {
        let data = event.data;
        if (typeof data === "string") {
          if (!data.includes("playerState") && !data.includes("onStateChange") && !data.includes("infoDelivery")) {
            return;
          }
          data = JSON.parse(data);
        }
        if (!data) return;

        // YT.PlayerState: 1 = PLAYING, 2 = PAUSED, 0 = ENDED, -1 = UNSTARTED
        const playerState = data.info?.playerState !== undefined
          ? data.info.playerState
          : (typeof data.info === 'number' ? data.info : undefined);

        if (playerState !== undefined) {
          if (playerState === 0 || playerState === 2 || playerState === -1) {
            setPlayingVideo(null);
          }
        }
      } catch (err) {
        // Ignore non-JSON messages
      }
    };

    window.addEventListener("message", handleYTMessage);
    return () => window.removeEventListener("message", handleYTMessage);
  }, []);





  return (
    <div className="min-h-screen flex flex-col bg-white relative font-sans">
      <UserHeader />

      {/* Hero Section — Full-Screen Fit & Razor-Sharp Sky Celebration Showcase */}
      <section className="w-full select-none overflow-hidden">
        <div
          className="relative w-full overflow-hidden md:h-[calc(100vh-100px)] md:min-h-[460px] md:max-h-[756px] flex flex-col md:block"
          style={{
            background:
              "linear-gradient(180deg, #74BEFB 0%, #A9D9FD 20%, #BBDEFC 40%, #C5E5FE 62%, #8DC0EE 80%, #BADCFF 88%, #A3CFFC 100%)",
          }}
        >
          {/* Hero Visual: Keeps full 16:9 composition uncropped and crisp without upscaling blur */}
          <div className="relative w-full aspect-[16/9] md:aspect-auto md:absolute md:inset-0 overflow-hidden">
            <img
              src={heroCelebrationBg}
              alt="Celebrate Every Moment — Thulasi Crackers"
              width={1344}
              height={756}
              decoding="sync"
              className="w-full h-full object-cover object-left md:h-full md:w-auto md:max-w-none md:object-contain md:object-left md:[mask-image:linear-gradient(to_right,black_0%,black_78%,transparent_99%)] md:[-webkit-mask-image:linear-gradient(to_right,black_0%,black_78%,transparent_99%)] contrast-[1.04] saturate-[1.06]"
            />
            {/* Soft bottom fade on mobile into sky-blue content area */}
            <div
              aria-hidden="true"
              className="md:hidden absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#CFE9FB] to-transparent"
            />
          </div>

          {/* Right-Side Typography & CTA Button (Stacked cleanly below image on mobile) */}
          <div className="relative z-10 w-full md:absolute md:inset-y-0 md:right-0 md:w-[50%] lg:w-[48%] flex items-center justify-center px-5 pb-8 pt-2 sm:px-8 md:py-8 md:pr-10 lg:pr-16">
              <div className="text-center max-w-xl mx-auto flex flex-col items-center">
                {/* Headline Line 1 + Decorative Yellow Sparkle Rays */}
                <div className="relative inline-block">
                  <h1 className="font-display font-bold italic text-[#0B3B8C] text-xl sm:text-3xl md:text-3xl lg:text-[36px] xl:text-[42px] tracking-tight leading-tight">
                    Make Every Celebration
                  </h1>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 36 32"
                    className="hidden sm:block absolute -top-3 -right-8 w-7 h-7 md:w-8 md:h-8 text-[#FACC15]"
                    fill="none"
                  >
                    <path d="M6 16L17 4" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
                    <path d="M12 20L30 13" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
                    <path d="M12 26L27 27" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
                  </svg>
                </div>

                {/* Script Headline Line 2 + Golden Curved Underline */}
                <div className="relative inline-block mt-0.5 sm:mt-1 mb-4 sm:mb-5">
                  <span className="font-brush text-[#0A3580] text-4xl sm:text-5xl md:text-6xl lg:text-[72px] xl:text-[82px] leading-[1.02] -rotate-2 inline-block drop-shadow-[0_2px_8px_rgba(255,255,255,0.85)]">
                    Unforgettable.
                  </span>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 320 24"
                    className="w-[88%] max-w-[290px] h-4 sm:h-5 mx-auto -mt-1 text-[#FACC15]"
                    fill="none"
                  >
                    <path
                      d="M8 15C85 5 210 4 312 12"
                      stroke="currentColor"
                      strokeWidth="5"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>

                {/* Flanking Divider Lines + Subtitle */}
                <div className="flex items-center justify-center gap-3 sm:gap-5 w-full max-w-md mb-5 sm:mb-6">
                  <span className="h-[1.5px] flex-1 max-w-[56px] bg-[#0B3B8C]/40 rounded-full" />
                  <p className="text-[#0B3B8C] text-xs sm:text-sm md:text-[15px] font-bold leading-snug">
                    Premium Quality Crackers for
                    <br />
                    a Brighter &amp; Happier Celebration!
                  </p>
                  <span className="h-[1.5px] flex-1 max-w-[56px] bg-[#0B3B8C]/40 rounded-full" />
                </div>

                {/* Clickable Explore Our Collection CTA Button */}
                <Link
                  to="/catalog"
                  className="group inline-flex items-center justify-center gap-2.5 bg-gradient-to-b from-[#1751AD] to-[#083075] hover:from-[#0EA5E9] hover:to-[#0A3D91] text-white font-bold text-xs sm:text-sm md:text-base px-7 sm:px-9 py-3 sm:py-3.5 rounded-full shadow-[0_10px_24px_rgba(8,48,117,0.35)] border border-sky-300/40 transition-all duration-300 hover:scale-105 active:scale-95"
                >
                  <span>Explore Our Collection</span>
                  <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
        </div>
      </section>

      {/* Supreme Court Order Disclaimer Marquee
      <div className="bg-red-600 text-white py-2 overflow-hidden flex items-center relative z-20">
        <div className="animate-marquee whitespace-nowrap text-sm md:text-base font-semibold tracking-wide flex items-center gap-4">
          <span>⚠️ As per the 2018 Supreme Court order, online sale of firecrackers is strictly prohibited. This website is intended for inquiry and catalog browsing purposes only. We process orders through official offline channels only. ⚠️</span>
          <span>⚠️ As per the 2018 Supreme Court order, online sale of firecrackers is strictly prohibited. This website is intended for inquiry and catalog browsing purposes only. We process orders through official offline channels only. ⚠️</span>
          <span>⚠️ As per the 2018 Supreme Court order, online sale of firecrackers is strictly prohibited. This website is intended for inquiry and catalog browsing purposes only. We process orders through official offline channels only. ⚠️</span>
        </div>
      </div> */}



      {/* Day & Night Crackers — Manual Tab Switch with Day / Midnight Night Theme */}
      {(() => {
        const isDay = activeCrackerTab === 'day';
        const targetType = isDay ? 'Day Crackers' : 'Night Crackers';
        const filteredList = products.filter((p) => p.crackerType === targetType);
        const displayList =
          filteredList.length > 0
            ? filteredList
            : isDay
              ? products.length > 0
                ? products.filter((p) => !p.crackerType || p.crackerType === 'Day Crackers')
                : staticDayCrackers
              : staticNightCrackers;

        const targetTotal = 16;
        let repeatTimes = Math.max(2, Math.ceil(targetTotal / (displayList.length || 1)));
        if (repeatTimes % 2 !== 0) repeatTimes += 1;
        let repeatedList: Product[] = [];
        for (let i = 0; i < repeatTimes; i++) {
          repeatedList = repeatedList.concat(displayList);
        }

        return (
          <RevealSection variant="fade-up">
            <section
              className={`py-12 sm:py-16 relative overflow-hidden transition-colors duration-500 ${isDay
                ? 'bg-gradient-to-br from-[#FFFDF5] via-[#FFF9E6] to-[#FEF3C7]/60 border-b border-amber-200/70 text-gray-900'
                : 'bg-gradient-to-br from-[#041B4D] via-[#0A2568] to-[#1E1B4B] border-b border-indigo-900/70 text-white'
                }`}
            >
              {/* Theme Ambient Backdrop */}
              {isDay ? (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-amber-300/25 blur-3xl"
                />
              ) : (
                <>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-24 left-1/4 w-80 h-80 rounded-full bg-sky-400/15 blur-3xl"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-24 right-1/4 w-80 h-80 rounded-full bg-purple-500/20 blur-3xl"
                  />
                  <span aria-hidden="true" className="pointer-events-none absolute top-10 left-[12%] w-1.5 h-1.5 rounded-full bg-[#F4C542] animate-twinkle" />
                  <span aria-hidden="true" className="pointer-events-none absolute top-16 right-[18%] w-2 h-2 rounded-full bg-sky-300 animate-twinkle" />
                  <span aria-hidden="true" className="pointer-events-none absolute bottom-12 left-[22%] w-1.5 h-1.5 rounded-full bg-white/80 animate-twinkle" />
                  <span aria-hidden="true" className="pointer-events-none absolute bottom-14 right-[10%] w-2 h-2 rounded-full bg-[#F4C542] animate-twinkle" />
                </>
              )}

              <div className="container mx-auto px-4 max-w-6xl text-center mb-6 sm:mb-8 relative z-10">
                {/* Top Pill Badge */}
                <span
                  className={`inline-flex items-center gap-1.5 text-[10px] sm:text-xs font-black px-4 py-1.5 uppercase tracking-widest mb-3 rounded-full shadow-2xs transition-colors duration-300 ${isDay
                    ? 'bg-amber-100 border border-amber-300/80 text-amber-900'
                    : 'bg-white/10 border border-sky-300/30 text-[#F4C542] backdrop-blur-sm'
                    }`}
                >
                  <span>{isDay ? '☀️ DAYTIME CELEBRATIONS ☀️' : '🌙 NIGHT SKY SPECTACLE 🌙'}</span>
                </span>

                {/* Dynamic Title */}
                <div className="flex items-center justify-center gap-2.5 sm:gap-3">
                  <span
                    className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center shadow-md shrink-0 transition-colors duration-300 ${isDay
                      ? 'bg-gradient-to-br from-amber-500 to-orange-500 text-white'
                      : 'bg-[#F4C542] text-[#041B4D]'
                      }`}
                  >
                    {isDay ? <Sun className="w-4 h-4 sm:w-5 sm:h-5" /> : <Moon className="w-4 h-4 sm:w-5 sm:h-5" />}
                  </span>
                  <h2 className="font-display font-black text-2xl sm:text-3xl md:text-4xl uppercase tracking-wider">
                    <span className={isDay ? 'text-[#041B4D]' : 'text-white'}>
                      {isDay ? 'DAY' : 'NIGHT'}
                    </span>{' '}
                    <span className={isDay ? 'text-orange-500' : 'text-[#F4C542]'}>
                      CRACKERS
                    </span>
                  </h2>
                </div>

                {/* Dynamic Subtitle */}
                <p
                  className={`text-[11px] sm:text-xs font-bold uppercase tracking-wider mt-2 max-w-xl mx-auto transition-colors duration-300 ${isDay ? 'text-amber-900/75' : 'text-blue-100/85'
                    }`}
                >
                  {isDay
                    ? 'Bright & vibrant fireworks for daytime celebrations'
                    : 'Dazzling lights, rockets & aerial fireworks for night sky'}
                </p>

                {/* Toggle Switcher Pill + Left/Right Scroll Buttons */}
                <div className="flex items-center justify-center gap-1.5 sm:gap-3 mt-5 sm:mt-6 px-1">
                  <button
                    type="button"
                    onClick={() => scrollRow(crackerScrollRef, 'left')}
                    className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full border flex items-center justify-center transition-all shadow-sm cursor-pointer shrink-0 ${isDay
                      ? 'bg-white border-amber-200 hover:bg-orange-500 hover:text-white hover:border-orange-500 text-amber-800'
                      : 'bg-white/15 border-white/25 hover:bg-[#F4C542] hover:text-[#041B4D] hover:border-[#F4C542] text-white backdrop-blur-md'
                      }`}
                    aria-label="Scroll Crackers Left"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <div
                    className={`inline-flex items-center p-1 sm:p-1.5 rounded-full shadow-inner gap-1 max-w-full border transition-colors duration-300 ${isDay
                      ? 'bg-white/90 border-amber-200/80'
                      : 'bg-white/10 border-white/20 backdrop-blur-md'
                      }`}
                  >
                    <button
                      type="button"
                      onClick={() => setActiveCrackerTab('day')}
                      className={`inline-flex items-center gap-1 sm:gap-1.5 px-3 sm:px-6 py-1.5 sm:py-2.5 rounded-full text-[10px] sm:text-xs font-black uppercase tracking-wider whitespace-nowrap transition-all duration-300 cursor-pointer ${isDay
                        ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md'
                        : 'text-blue-100 hover:text-white'
                        }`}
                    >
                      <Sun className={`w-3.5 h-3.5 shrink-0 ${isDay ? 'text-white' : 'text-amber-300'}`} />
                      <span>Day Crackers</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveCrackerTab('night')}
                      className={`inline-flex items-center gap-1 sm:gap-1.5 px-3 sm:px-6 py-1.5 sm:py-2.5 rounded-full text-[10px] sm:text-xs font-black uppercase tracking-wider whitespace-nowrap transition-all duration-300 cursor-pointer ${!isDay
                        ? 'bg-[#F4C542] text-[#041B4D] shadow-md'
                        : 'text-gray-700 hover:text-[#041B4D]'
                        }`}
                    >
                      <Moon className={`w-3.5 h-3.5 shrink-0 ${!isDay ? 'text-[#041B4D]' : 'text-[#0A3D91]'}`} />
                      <span>Night Crackers</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => scrollRow(crackerScrollRef, 'right')}
                    className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full border flex items-center justify-center transition-all shadow-sm cursor-pointer shrink-0 ${isDay
                      ? 'bg-white border-amber-200 hover:bg-orange-500 hover:text-white hover:border-orange-500 text-amber-800'
                      : 'bg-white/15 border-white/25 hover:bg-[#F4C542] hover:text-[#041B4D] hover:border-[#F4C542] text-white backdrop-blur-md'
                      }`}
                    aria-label="Scroll Crackers Right"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Full-Width Edge-to-Edge Product Scroller */}
              <div
                key={activeCrackerTab}
                ref={crackerScrollRef}
                className="w-full overflow-x-auto no-scrollbar scroll-smooth pt-4 pb-4 select-none relative z-10 animate-fade-in"
              >
                <div className="flex flex-nowrap gap-4 sm:gap-6 w-max animate-continuous-rtl hover:[animation-play-state:paused] transition-all duration-500">
                  {repeatedList.map((item, idx) => {
                    const prodId = item._id || item.id;
                    return (
                      <div
                        key={`${activeCrackerTab}-${prodId}-${idx}`}
                        className="w-[155px] sm:w-[175px] md:w-[190px] shrink-0 relative group/card"
                      >
                        <div className="absolute -top-2.5 right-2 z-20 pointer-events-none">
                          <span
                            className={`text-white text-[9px] font-black px-2.5 py-0.5 rounded-full shadow-md uppercase tracking-wider flex items-center gap-0.5 border ${isDay
                              ? 'bg-gradient-to-r from-amber-500 to-orange-500 border-amber-300'
                              : 'bg-gradient-to-r from-purple-600 to-indigo-600 border-purple-300'
                              }`}
                          >
                            {isDay ? '☀️ DAY' : '🌙 NIGHT'}
                          </span>
                        </div>
                        <ProductCard
                          product={item as Product}
                          onCardClick={() => navigate(`/catalog?category=${encodeURIComponent(targetType)}`)}
                          className={
                            isDay
                              ? 'bg-white border-amber-200 hover:border-orange-400 hover:shadow-xl hover:shadow-amber-500/15 transition-all duration-300'
                              : 'bg-white border-indigo-300/60 hover:border-[#F4C542] hover:shadow-2xl hover:shadow-sky-400/20 transition-all duration-300'
                          }
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          </RevealSection>
        );
      })()}

      {/* Videos Section: Shown only when admin adds at least 1 valid YouTube URL */}
      {(() => {
        const validVideos = (settings?.youtubeVideos || []).filter(
          (v: any) => v && typeof v.url === "string" && v.url.trim().length > 0
        );
        if (validVideos.length === 0) return null;

        const isSingleVideo = validVideos.length === 1;
        const displayVideos = isSingleVideo
          ? validVideos
          : [...validVideos, ...validVideos, ...validVideos];

        const getYouTubeId = (url: string) => {
          if (!url) return null;
          const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=|shorts\/)([^#&?]*).*/;
          const match = url.match(regExp);
          return match && match[2].length === 11 ? match[2] : null;
        };

        return (
          <RevealSection variant="zoom-up">
            <section className="py-16 bg-gradient-to-b from-[#F4F9FF] via-white to-[#F8FAFC] border-b border-blue-100/60 relative overflow-hidden">
              <div className="container mx-auto px-4 max-w-6xl relative">
                {/* Left Decorative Garland */}
                <div className="absolute -left-3 sm:left-0 md:-left-12 lg:-left-20 top-1/2 -translate-y-1/2 z-30 pointer-events-none hidden xs:flex flex-col items-center">
                  <img
                    src="/garland_crackers.png"
                    alt="Left Garland Decoration"
                    className="w-14 sm:w-20 md:w-28 lg:w-36 h-auto drop-shadow-2xl"
                  />
                </div>

                {/* Right Decorative Garland */}
                <div className="absolute -right-3 sm:right-0 md:-right-12 lg:-right-20 top-1/2 -translate-y-1/2 z-30 pointer-events-none hidden xs:flex flex-col items-center">
                  <img
                    src="/garland_crackers.png"
                    alt="Right Garland Decoration"
                    className="w-14 sm:w-20 md:w-28 lg:w-36 h-auto drop-shadow-2xl scale-x-[-1]"
                  />
                </div>

                <div className="text-center mb-10">
                  <span className="bg-gradient-to-r from-[#041B4D]/10 via-[#0A3D91]/10 to-sky-400/20 text-[#0A3D91] text-[10px] font-black px-3.5 py-1.5 uppercase tracking-widest mb-3 inline-block rounded-full border border-sky-200/60">
                    ✨ Watch the Magic ✨
                  </span>
                  <h2 className="font-black bg-gradient-to-r from-[#041B4D] via-[#0A3D91] to-[#0EA5E9] bg-clip-text text-transparent text-2xl md:text-3xl uppercase tracking-widest mb-2 font-display">
                    Fireworks Showcase
                  </h2>
                  <p className="text-gray-500 text-xs mt-2 max-w-md mx-auto">
                    Click on any video to watch our premium Sivakasi crackers light up the night sky!
                  </p>
                </div>

                <div className="relative flex items-center justify-center">
                  {!isSingleVideo && (
                    <button
                      onClick={() => scrollVideos('left')}
                      className="absolute -left-2 md:-left-6 z-20 w-10 h-10 rounded-full bg-white/90 text-[#0A3D91] border border-gray-200 flex items-center justify-center shadow-lg hover:bg-[#F4C542] hover:text-[#1A1A1A] transition-all cursor-pointer"
                      aria-label="Scroll Left"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                  )}

                  <div
                    ref={videoScrollRef}
                    className={`w-full py-4 px-2 select-none ${isSingleVideo ? "flex justify-center" : "overflow-x-auto no-scrollbar scroll-smooth"
                      }`}
                  >
                    <div
                      className={
                        isSingleVideo
                          ? "w-full max-w-xl mx-auto"
                          : `flex flex-nowrap gap-3 sm:gap-6 w-max animate-marquee ${playingVideo ? "paused" : "hover:[animation-play-state:paused]"
                          }`
                      }
                      style={!isSingleVideo && playingVideo ? { animationPlayState: "paused" } : undefined}
                    >
                      {displayVideos.map((video: any, idx: number) => {
                        const isYouTube = video.url && video.url.includes("youtu");
                        const ytId = isYouTube ? getYouTubeId(video.url) : null;
                        const videoId = isYouTube ? ytId || `yt-${idx}` : video.id || `vid-${idx}`;
                        const isPlaying = playingVideo === `${videoId}-${idx}`;
                        const thumbnail =
                          isYouTube && ytId
                            ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`
                            : video.thumbnail || "/fireworks_bg.png";

                        return (
                          <div
                            key={`showcase-video-${idx}`}
                            className={`relative rounded-xl sm:rounded-2xl overflow-hidden aspect-video bg-black group cursor-pointer shadow-lg transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl border border-white/40 ${isSingleVideo
                              ? "w-full"
                              : "min-w-[210px] sm:min-w-[280px] md:min-w-[360px] shrink-0"
                              }`}
                            onClick={() => setPlayingVideo(isPlaying ? null : `${videoId}-${idx}`)}
                          >
                            {isPlaying ? (
                              <>
                                {isYouTube && ytId ? (
                                  <iframe
                                    width="100%"
                                    height="100%"
                                    src={`https://www.youtube.com/embed/${ytId}?autoplay=1&rel=0&enablejsapi=1&origin=${encodeURIComponent(window.location.origin)}`}
                                    title={video.title || "Fireworks Video"}
                                    frameBorder="0"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                    className="w-full h-full"
                                  ></iframe>
                                ) : (
                                  <video
                                    src={video.url}
                                    autoPlay
                                    onPause={() => setPlayingVideo(null)}
                                    onEnded={() => setPlayingVideo(null)}
                                    playsInline
                                    className="w-full h-full object-cover"
                                  />
                                )}
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setPlayingVideo(null);
                                  }}
                                  className="absolute top-2 right-2 z-30 w-7 h-7 bg-black/70 hover:bg-[#0A3D91] text-white rounded-full flex items-center justify-center backdrop-blur-sm transition-all cursor-pointer shadow-md"
                                  title="Stop Video"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </>
                            ) : (
                              <img
                                src={thumbnail}
                                alt={video.title || "Fireworks Video"}
                                className="w-full h-full object-cover opacity-80 group-hover:opacity-95 transition-opacity"
                              />
                            )}

                            {!isPlaying && (
                              <div className="absolute inset-0 flex flex-col justify-between p-2.5 sm:p-4 bg-gradient-to-t from-black/70 via-transparent to-black/30">
                                {video.title && (
                                  <span className="text-white font-bold text-[10px] sm:text-xs bg-black/50 px-2 sm:px-3 py-0.5 sm:py-1 rounded-full backdrop-blur-sm self-start truncate max-w-[85%]">
                                    {video.title}
                                  </span>
                                )}
                                <div className="absolute inset-0 flex items-center justify-center">
                                  <div className="w-10 h-10 sm:w-14 sm:h-14 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center border border-white/40 shadow-xl transition-all duration-300 group-hover:scale-110 group-hover:bg-[#0A3D91] group-hover:border-[#F4C542]">
                                    <Play className="text-white fill-white w-4 h-4 sm:w-6 sm:h-6 ml-0.5" />
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {!isSingleVideo && (
                    <button
                      onClick={() => scrollVideos('right')}
                      className="absolute -right-2 md:-right-6 z-20 w-10 h-10 rounded-full bg-white/90 text-[#0A3D91] border border-gray-200 flex items-center justify-center shadow-lg hover:bg-[#F4C542] hover:text-[#1A1A1A] transition-all cursor-pointer"
                      aria-label="Scroll Right"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </div>
            </section>
          </RevealSection>
        );
      })()}

      {/* Shop By Category (excludes Combo categories, which are shown under products/Combo Packs) */}
      {(() => {
        const sourceCategories = categories.length > 0 ? categories : premiumCategories;
        const visibleCategories = sourceCategories.filter(
          (cat: any) => !String(cat?.name || "").toLowerCase().includes("combo")
        );
        if (visibleCategories.length === 0) return null;

        return (
          <RevealSection variant="slide-left">
            <section className="py-14 sm:py-16 bg-gradient-to-b from-white via-[#F0F7FF]/70 to-white border-b border-blue-100/60">
              <div className="text-center mb-10 container mx-auto px-4">
                <h2 className="font-black bg-gradient-to-r from-[#041B4D] via-[#0A3D91] to-[#0EA5E9] bg-clip-text text-transparent text-3xl sm:text-4xl uppercase tracking-tight mb-2 font-display">
                  Shop By Category
                </h2>
                <p className="text-gray-600 text-xs font-bold uppercase tracking-wider">
                  Explore our wide selection of premium fireworks crafted for spectacular celebrations
                </p>
              </div>

              {/* Infinite scrolling categories marquee */}
              <div className="relative w-full overflow-hidden py-4 mb-8">
                <div className="flex flex-nowrap gap-3 sm:gap-6 animate-marquee hover:[animation-play-state:paused] w-max select-none">
                  {[...visibleCategories, ...visibleCategories, ...visibleCategories].map((cat: any, i: number) => {
                    const categoryParam = cat.name || cat.id || cat._id || cat.categoryId || '';
                    return (
                      <div
                        key={`${cat.id || cat._id || cat.name || 'cat'}-${i}`}
                        onClick={() => navigate(`/catalog?category=${encodeURIComponent(categoryParam)}`)}
                        className="bg-white border border-gray-200 p-2.5 sm:p-4 flex flex-col items-center text-center shadow-md rounded-xl sm:rounded-2xl w-[135px] sm:w-[170px] md:w-[200px] shrink-0 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:border-[#0A3D91]/20 group cursor-pointer"
                      >
                        <div className="w-full aspect-square bg-gray-50 flex items-center justify-center p-1.5 sm:p-2 mb-2 sm:mb-3 rounded-lg sm:rounded-xl overflow-hidden relative border border-gray-100/50">
                          <img
                            src={cat.image || "/sky_rocket_box.png"}
                            alt={cat.name}
                            className="max-w-full max-h-full object-contain transition-transform duration-300 group-hover:scale-110"
                          />
                          <span className="absolute top-1.5 left-1.5 sm:top-2 sm:left-2 bg-gradient-to-r from-[#041B4D] via-[#0A3D91] to-[#0EA5E9] text-[#F4C542] font-black text-[8px] sm:text-[9px] px-1.5 sm:px-2.5 py-0.5 rounded-full shadow uppercase">
                            SHOP
                          </span>
                        </div>
                        <h3 className="font-bold text-[10px] sm:text-xs text-gray-800 uppercase text-center min-h-[26px] sm:min-h-[32px] line-clamp-2 transition-colors group-hover:text-[#0A3D91] mb-2 sm:mb-3">{cat.name}</h3>

                        <div className="w-full mt-auto">
                          <button className="w-full bg-gradient-to-r from-[#041B4D] via-[#0A3D91] to-[#0EA5E9] text-white py-1 sm:py-1.5 rounded-md sm:rounded-lg text-[9px] sm:text-xs font-bold hover:bg-none hover:bg-[#F4C542] hover:text-[#1A1A1A] transition-all uppercase shadow-xs">
                            View Products
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          </RevealSection>
        );
      })()}

      {/* How to Order in 3 Simple Steps — Interactive Animated Flow */}
      <RevealSection variant="fade-up">
        <section
          className="py-10 sm:py-20 bg-gradient-to-b from-[#F0F7FF] via-white to-[#F8FAFC] border-b border-blue-100/70 relative overflow-hidden"
          onMouseLeave={() => setOrderStepPaused(false)}
        >
          {/* Soft decorative glow blobs */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -left-20 w-72 h-72 rounded-full bg-sky-300/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -right-20 w-80 h-80 rounded-full bg-[#F4C542]/15 blur-3xl"
          />

          <div className="container mx-auto px-4 max-w-6xl relative z-10">
            <div className="text-center mb-6 sm:mb-12">
              <span className="inline-flex items-center gap-1.5 bg-white text-[#0A3D91] border border-sky-200 text-[10px] font-black px-4 py-1.5 uppercase tracking-widest mb-3 rounded-full shadow-xs">
                <Sparkles className="w-3.5 h-3.5 text-[#F4C542] animate-pulse" />
                <span>Easy Ordering Guide</span>
              </span>
              <h2 className="font-display font-black bg-gradient-to-r from-[#041B4D] via-[#0A3D91] to-[#0EA5E9] bg-clip-text text-transparent text-2xl sm:text-3xl md:text-4xl uppercase tracking-tight">
                Order in 3 Simple Steps
              </h2>
              <p className="text-gray-600 text-xs sm:text-sm font-semibold mt-1.5 max-w-md mx-auto">
                Fast, transparent &amp; hassle-free fireworks ordering straight from Sivakasi
              </p>
            </div>

            {/* Mobile Step Selector Track */}
            <div className="flex md:hidden items-center justify-center gap-2 mb-5">
              {["01", "02", "03"].map((label, idx) => {
                const isCurrent = activeOrderStep === idx;
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => {
                      setOrderStepPaused(true);
                      setActiveOrderStep(idx);
                    }}
                    className={`h-8 px-3.5 rounded-full text-[11px] font-black uppercase tracking-wider transition-all duration-300 border cursor-pointer ${isCurrent
                      ? "bg-gradient-to-r from-[#041B4D] via-[#0A3D91] to-[#0EA5E9] text-[#F4C542] border-[#041B4D] shadow-md scale-105"
                      : "bg-white text-gray-500 border-blue-100"
                      }`}
                  >
                    Step {label}
                  </button>
                );
              })}
            </div>

            {/* Animated Desktop Progress Track */}
            <div className="hidden md:block relative max-w-4xl mx-auto mb-8 px-12">
              <div className="h-1.5 w-full rounded-full bg-blue-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#0A3D91] via-[#0EA5E9] to-[#F4C542] animate-flow-line transition-all duration-700 ease-out"
                  style={{ width: `${((activeOrderStep + 1) / 3) * 100}%` }}
                />
              </div>
              <div className="flex justify-between items-center -mt-3">
                {[0, 1, 2].map((idx) => {
                  const isDoneOrActive = idx <= activeOrderStep;
                  const isCurrent = idx === activeOrderStep;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onMouseEnter={() => {
                        setOrderStepPaused(true);
                        setActiveOrderStep(idx);
                      }}
                      onClick={() => {
                        setOrderStepPaused(true);
                        setActiveOrderStep(idx);
                      }}
                      className={`relative w-5 h-5 rounded-full border-2 transition-all duration-500 cursor-pointer flex items-center justify-center ${isCurrent
                        ? "bg-[#F4C542] border-[#041B4D] scale-125 shadow-md shadow-amber-400/50"
                        : isDoneOrActive
                          ? "bg-[#0EA5E9] border-white shadow-sm"
                          : "bg-white border-blue-200"
                        }`}
                      aria-label={`Highlight Step ${idx + 1}`}
                    >
                      {isCurrent && (
                        <span className="absolute inset-0 rounded-full bg-[#F4C542] animate-ping opacity-50" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 relative">
              {[
                {
                  step: "01",
                  title: "Browse & Pick Crackers",
                  desc: "Explore Day, Night, Sparklers, Sky Shots & Combo collections and add your favourites to the cart.",
                  icon: ShoppingBag,
                  cta: "Browse Catalog",
                  to: "/catalog",
                  accent: "from-[#041B4D] via-[#0A3D91] to-[#0EA5E9]",
                  ringColor: "border-sky-400 shadow-sky-500/20",
                  badgeBg: "bg-blue-50 text-[#0A3D91] border-blue-200",
                  ctaText: "text-[#0A3D91]",
                },
                {
                  step: "02",
                  title: "Submit Free Estimate",
                  desc: `Place your order estimate in seconds (Min. ₹${settings?.minimumPurchaseAmount ?? 500} in TN • ₹${settings?.minPurchaseOutsideTN ?? 1000} Outside TN).`,
                  icon: ClipboardList,
                  cta: "Review Cart",
                  to: "/cart",
                  accent: "from-amber-500 via-orange-500 to-[#F4C542]",
                  ringColor: "border-amber-400 shadow-amber-500/20",
                  badgeBg: "bg-amber-50 text-amber-800 border-amber-200",
                  ctaText: "text-amber-700",
                },
                {
                  step: "03",
                  title: "Safe Packing & Dispatch",
                  desc: "Our team confirms your order quickly and dispatches securely packed boxes via trusted transport.",
                  icon: Truck,
                  cta: "Contact Support",
                  to: "/contact",
                  accent: "from-emerald-600 via-teal-500 to-cyan-500",
                  ringColor: "border-teal-400 shadow-teal-500/20",
                  badgeBg: "bg-teal-50 text-teal-800 border-teal-200",
                  ctaText: "text-teal-700",
                },
              ].map((item, idx) => {
                const StepIcon = item.icon;
                const isActive = activeOrderStep === idx;
                return (
                  <div
                    key={item.step}
                    onMouseEnter={() => {
                      setOrderStepPaused(true);
                      setActiveOrderStep(idx);
                    }}
                    onClick={() => navigate(item.to)}
                    className={`group relative bg-white rounded-xl sm:rounded-2xl p-5 sm:p-6 border-2 transition-all duration-500 flex flex-col justify-between cursor-pointer overflow-hidden ${isActive
                      ? `${item.ringColor} shadow-xl md:shadow-2xl md:-translate-y-2`
                      : "border-blue-100/80 shadow-sm hover:shadow-xl md:hover:-translate-y-1.5 hover:border-sky-300"
                      }`}
                  >
                    {/* Top animated accent bar */}
                    <div
                      className={`absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r ${item.accent} transition-opacity duration-500 ${isActive ? "opacity-100 animate-flow-line" : "opacity-35 group-hover:opacity-100"
                        }`}
                    />

                    <div>
                      <div className="flex items-center justify-between mb-4 sm:mb-5 pt-1">
                        <div className="relative">
                          {isActive && (
                            <span
                              aria-hidden="true"
                              className={`absolute -inset-1.5 rounded-2xl bg-gradient-to-br ${item.accent} opacity-25 blur-sm animate-pulse`}
                            />
                          )}
                          <div
                            className={`relative w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br ${item.accent} text-white flex items-center justify-center shadow-lg transition-transform duration-500 ${isActive ? "scale-105 sm:scale-110 animate-step-float" : "group-hover:scale-105"
                              }`}
                          >
                            <StepIcon className="w-5 h-5 sm:w-6 sm:h-6" />
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-0.5 sm:gap-1">
                          <span
                            className={`text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full border ${isActive ? item.badgeBg : "bg-gray-50 text-gray-500 border-gray-200"
                              }`}
                          >
                            Step {item.step}
                          </span>
                          <span
                            className={`font-display font-black text-2xl sm:text-3xl transition-colors duration-300 select-none ${isActive ? "text-blue-200" : "text-slate-100 group-hover:text-blue-100"
                              }`}
                          >
                            {item.step}
                          </span>
                        </div>
                      </div>

                      <h3 className="font-display font-black text-[#041B4D] text-base sm:text-lg uppercase tracking-wide mb-1.5 sm:mb-2 group-hover:text-[#0A3D91] transition-colors">
                        {item.title}
                      </h3>
                      <p className="text-gray-600 text-xs sm:text-sm leading-relaxed mb-4 sm:mb-5">
                        {item.desc}
                      </p>
                    </div>

                    <div className={`pt-3 border-t border-gray-100 flex items-center justify-between text-xs font-extrabold uppercase tracking-wider transition-colors ${isActive ? item.ctaText : "text-[#0A3D91]"}`}>
                      <span>{item.cta}</span>
                      <span className={`w-7 h-7 rounded-full flex items-center justify-center transition-all duration-300 ${isActive ? `bg-gradient-to-r ${item.accent} text-white translate-x-0.5` : "bg-blue-50 text-[#0A3D91] group-hover:translate-x-1"
                        }`}>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </RevealSection>

      {/* Combo Packs: Dynamic display by count (0 hidden, 1-2 static, 3 blinking pairs 1-2/2-3/3-1, >3 LTR rotation) */}
      {(() => {
        const count = comboPacksList.length;
        if (count === 0) return null;

        let baseBatch: Product[] = [];
        if (count > 3) {
          const minCardsPerHalf = 8;
          while (baseBatch.length < minCardsPerHalf) {
            baseBatch = baseBatch.concat(comboPacksList);
          }
        }
        const displayList = count > 3 ? [...baseBatch, ...baseBatch] : [];
        const pairItems =
          count === 3
            ? [comboPacksList[comboPairIdx % 3], comboPacksList[(comboPairIdx + 1) % 3]]
            : [];

        return (
          <RevealSection variant="slide-right">
            <section className="py-12 sm:py-16 bg-gradient-to-b from-[#FFFDF5] via-[#FFF9EB]/70 to-white border-b border-amber-100/70">
              <div className="text-center mb-8 sm:mb-10 container mx-auto px-4">
                <span className="bg-gradient-to-r from-[#041B4D]/10 via-[#0A3D91]/10 to-sky-400/20 text-[#0A3D91] text-[10px] font-black px-3.5 py-1.5 uppercase tracking-widest mb-3 inline-block rounded-full border border-sky-200/60">
                  🎁 GREAT VALUE COMBOS 🎁
                </span>
                <h2 className="font-black bg-gradient-to-r from-[#041B4D] via-[#0A3D91] to-[#0EA5E9] bg-clip-text text-transparent text-2xl sm:text-3xl md:text-4xl uppercase tracking-widest mb-2 font-display">
                  Combo Packs
                </h2>
                <p className="text-gray-700 text-xs font-bold uppercase">
                  Our Special combo packages for you and your whole family
                </p>
              </div>

              {count === 1 ? (
                <div className="container mx-auto px-4 py-4 flex justify-center">
                  {comboPacksList.map((item: Product, idx: number) => (
                    <div
                      key={`combo-static-${item._id || item.id || idx}`}
                      className="w-full max-w-[280px] sm:max-w-[300px] md:max-w-[320px]"
                    >
                      <ProductCard product={item} />
                    </div>
                  ))}
                </div>
              ) : count === 2 ? (
                <div className="container mx-auto px-3 sm:px-4 py-4 grid grid-cols-2 sm:flex sm:flex-wrap sm:justify-center gap-3 sm:gap-6 max-w-4xl">
                  {comboPacksList.map((item: Product, idx: number) => (
                    <div
                      key={`combo-static-${item._id || item.id || idx}`}
                      className="w-full sm:w-[280px] md:w-[320px]"
                    >
                      <ProductCard product={item} />
                    </div>
                  ))}
                </div>
              ) : count === 3 ? (
                <div className="container mx-auto px-3 sm:px-4 py-4 grid grid-cols-2 sm:flex sm:flex-wrap sm:justify-center gap-3 sm:gap-6 max-w-4xl">
                  {pairItems.map((item: Product, idx: number) => (
                    <div
                      key={`combo-pair-${comboPairIdx}-${idx}-${item._id || item.id || idx}`}
                      className="w-full sm:w-[280px] md:w-[320px] animate-combo-blink"
                    >
                      <ProductCard product={item} />
                    </div>
                  ))}
                </div>
              ) : (
                /* > 3 combos: Seamless infinite Left-to-Right rotation */
                <div className="relative w-full overflow-hidden py-4">
                  <div
                    className="flex flex-nowrap animate-continuous-ltr hover:[animation-play-state:paused] w-max select-none"
                    style={{
                      gap: 0,
                      animationDuration: `${Math.max(22, baseBatch.length * 3.5)}s`,
                    }}
                  >
                    {displayList.map((item: Product, idx: number) => (
                      <div
                        key={`combo-marquee-${item._id || item.id || idx}-${idx}`}
                        className="w-[175px] sm:w-[240px] md:w-[300px] shrink-0 px-2 sm:px-3"
                      >
                        <ProductCard product={item} />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          </RevealSection>
        );
      })()}

      {/* Dynamic Diwali Celebration Countdown - Modern Split Showcase (Directly below Combo Packs) */}
      <RevealSection variant="zoom-up">
        <section className="py-10 sm:py-20 bg-white border-b border-gray-100">
          <div className="container mx-auto px-3 sm:px-4 max-w-6xl">
            <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden bg-gradient-to-br from-[#041B4D] via-[#0A3D91] to-[#38BDF8] p-5 sm:p-10 lg:p-12 shadow-2xl border border-sky-300/30 text-white">
              {/* Ambient decorative glow orbs */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -left-16 w-72 h-72 rounded-full bg-sky-300/20 blur-3xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-24 -right-16 w-80 h-80 rounded-full bg-[#F4C542]/15 blur-3xl"
              />

              <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-center">
                {/* Left Column: Festival Info & CTAs */}
                <div className="lg:col-span-6 space-y-3.5 sm:space-y-4 text-center lg:text-left">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-[#F4C542]/40 text-[#F4C542] text-[10px] sm:text-xs font-black tracking-widest uppercase shadow-sm">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Countdown to Lights</span>
                  </div>

                  <h2 className="font-display font-black text-2xl sm:text-4xl lg:text-[40px] uppercase tracking-wide leading-tight">
                    Diwali Celebration{" "}
                    <span className="text-[#F4C542] drop-shadow-sm">{diwaliInfo.year}</span>
                  </h2>

                  <p className="text-blue-100/90 text-xs sm:text-sm leading-relaxed max-w-lg mx-auto lg:mx-0 font-medium">
                    Celebrate the festival of lights on{" "}
                    <strong className="text-white font-extrabold">{diwaliInfo.formattedDate}</strong>.
                    Explore our Sivakasi wholesale collections early and lock in your family combo packs
                    before the festive rush.
                  </p>

                  <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center lg:justify-start gap-2.5 sm:gap-3 pt-2">
                    <Link
                      to="/catalog"
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#F4C542] hover:bg-amber-300 text-[#041B4D] font-black text-xs uppercase tracking-wider px-5 py-3 rounded-xl shadow-lg transition-transform hover:scale-105"
                    >
                      <span>Explore All Products</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      to="/combo-packs"
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white/15 hover:bg-white/25 border border-white/30 text-white font-black text-xs uppercase tracking-wider px-5 py-3 rounded-xl backdrop-blur-sm transition-transform hover:scale-105"
                    >
                      <span>Combo Packs</span>
                    </Link>
                  </div>
                </div>

                {/* Right Column: Glassmorphic Live Countdown Console */}
                <div className="lg:col-span-6">
                  <div className="bg-[#041B4D]/45 backdrop-blur-xl border border-white/20 rounded-2xl p-4 sm:p-6 shadow-inner space-y-4">
                    {/* Console Top Bar */}
                    <div className="flex flex-wrap items-center justify-center sm:justify-between gap-2 pb-3 border-b border-white/15 text-[11px]">
                      <div className="flex items-center gap-2 font-black uppercase tracking-widest text-sky-200">
                        <span className="w-2 h-2 rounded-full bg-[#F4C542] animate-ping" />
                        <span>Live Festival Timer</span>
                      </div>
                      <div className="inline-flex items-center gap-1.5 bg-white/10 border border-white/15 px-3 py-1 rounded-full text-white font-bold">
                        <Calendar className="w-3.5 h-3.5 text-[#F4C542]" />
                        <span>{diwaliInfo.formattedDate}</span>
                      </div>
                    </div>

                    {/* 4 Countdown Units with Progress Bars — Single Centered Row on Mobile & Desktop */}
                    <div className="grid grid-cols-4 gap-1.5 sm:gap-3 max-w-md sm:max-w-none mx-auto">
                      {[
                        { label: "Days", val: timeLeft.days, max: 365 },
                        { label: "Hours", val: timeLeft.hours, max: 24 },
                        { label: "Minutes", val: timeLeft.minutes, max: 60 },
                        { label: "Seconds", val: timeLeft.seconds, max: 60 },
                      ].map((item, i) => {
                        const pct = Math.min(100, Math.max(6, Math.round((item.val / item.max) * 100)));
                        return (
                          <div
                            key={i}
                            className="rounded-xl bg-gradient-to-b from-white/15 to-white/5 border border-white/20 hover:border-[#F4C542] px-1.5 py-2.5 sm:p-4 text-center shadow-lg transition-all duration-300 hover:-translate-y-1 flex flex-col items-center justify-between min-w-0"
                          >
                            <span className="font-display font-black text-lg sm:text-3xl text-[#F4C542] tabular-nums tracking-tight leading-none">
                              {String(item.val).padStart(2, '0')}
                            </span>
                            <span className="text-[8px] sm:text-[10px] font-bold text-blue-100 uppercase tracking-wider sm:tracking-widest mt-1.5 sm:mt-2 truncate w-full">
                              {item.label}
                            </span>
                            <div className="w-full h-1 bg-white/10 rounded-full mt-2 sm:mt-2.5 overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-[#F4C542] to-[#38BDF8] rounded-full transition-all duration-500"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </RevealSection>

      {/* Why Choose Thulasi Crackers — Exact 3-Column Layout + 4 Corners Scroll Animation */}
      <section
        ref={promiseRef}
        className="py-12 sm:py-24 bg-gradient-to-b from-[#FFFDF5] via-[#FFF9EC] to-[#FFFDF5] relative overflow-hidden border-b border-amber-100/70"
      >
        <div className="container mx-auto px-4 sm:px-6 max-w-7xl relative z-10">
          {/* Header */}
          <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-16">
            <h2 className="font-display text-2xl sm:text-4xl lg:text-5xl font-black bg-gradient-to-r from-[#041B4D] via-[#0A3D91] to-[#0EA5E9] bg-clip-text text-transparent leading-tight">
              Why Choose Thulasi Crackers?
            </h2>
            <p className="text-xs sm:text-base text-gray-600 font-medium mt-2.5 sm:mt-3 leading-relaxed max-w-xl mx-auto">
              When you celebrate Diwali with your loved ones, you deserve genuine quality,
              tested safety, and honest factory pricing.
            </p>
          </div>

          {/* 3-Column Desktop Layout: Left Features | Center Crackers Visual | Right Features */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-6 lg:gap-8 items-center">
            {/* Left Column: Quality (Top-Left) & Safe to Use (Bottom-Left) */}
            <div className="md:col-span-4 grid grid-cols-2 md:flex md:flex-col gap-5 sm:gap-10 md:gap-16 order-2 md:order-1">
              {/* Quality */}
              <div
                className={`flex flex-col items-center text-center transition-all duration-700 ease-out transform ${promiseVisible
                  ? "translate-x-0 translate-y-0 opacity-100"
                  : "-translate-x-8 md:-translate-x-16 -translate-y-6 md:-translate-y-12 opacity-0"
                  }`}
              >
                <div className="w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-2 sm:mb-3">
                  <svg viewBox="0 0 48 48" className="w-11 h-11 sm:w-14 sm:h-14 drop-shadow-sm" fill="none">
                    <path d="M18 29L15 44L24 39L33 44L30 29" fill="#EF4444" />
                    <circle cx="24" cy="20" r="13" fill="#FBBF24" />
                    <circle cx="24" cy="20" r="10" fill="#F59E0B" />
                    <path d="M19.5 20L22.5 23L28.5 17" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <h3 className="font-black text-base sm:text-xl text-[#0A3D91] mb-1 sm:mb-1.5">
                  Quality
                </h3>
                <p className="text-xs sm:text-[15px] text-gray-600 font-medium leading-relaxed max-w-[290px] sm:max-w-[310px]">
                  Quality &amp; innovation are the key behind our success
                </p>
              </div>

              {/* Safe to Use */}
              <div
                className={`flex flex-col items-center text-center transition-all duration-700 ease-out delay-150 transform ${promiseVisible
                  ? "translate-x-0 translate-y-0 opacity-100"
                  : "translate-x-8 md:-translate-x-16 -translate-y-6 md:translate-y-12 opacity-0"
                  }`}
              >
                <div className="w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-2 sm:mb-3">
                  <svg viewBox="0 0 48 48" className="w-11 h-11 sm:w-14 sm:h-14 drop-shadow-sm" fill="none">
                    <path d="M24 5L8 12V23C8 33.2 14.8 41.9 24 44C33.2 41.9 40 33.2 40 23V12L24 5Z" fill="#10B981" />
                    <circle cx="24" cy="24" r="9" fill="#ECFDF5" />
                    <path d="M20 24L22.8 26.8L28.2 21.4" stroke="#10B981" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <h3 className="font-black text-base sm:text-xl text-[#0A3D91] mb-1 sm:mb-1.5">
                  Safe to Use
                </h3>
                <p className="text-xs sm:text-[15px] text-gray-600 font-medium leading-relaxed max-w-[290px] sm:max-w-[310px]">
                  Crackers we offer are safe &amp; are made from fine quality raw materials
                </p>
              </div>
            </div>

            {/* Center Column: Crackers Assortment Visual */}
            <div
              className={`md:col-span-4 flex justify-center items-center order-1 md:order-2 transition-all duration-700 ease-out delay-100 transform ${promiseVisible ? "scale-100 opacity-100" : "scale-75 opacity-0"
                }`}
            >
              <div className="relative flex items-center justify-center">
                <div
                  aria-hidden="true"
                  className="absolute w-52 h-52 sm:w-72 sm:h-72 lg:w-80 lg:h-80 rounded-full bg-amber-200/35 blur-2xl"
                />
                <img
                  src={promiseCrackersImg}
                  alt="Thulasi Crackers Collection"
                  className="relative w-52 h-52 sm:w-72 sm:h-72 md:w-80 md:h-80 lg:w-96 lg:h-96 object-contain drop-shadow-2xl"
                />
              </div>
            </div>

            {/* Right Column: Genuine Price (Top-Right) & Customer Satisfaction (Bottom-Right) */}
            <div className="md:col-span-4 grid grid-cols-2 md:flex md:flex-col gap-5 sm:gap-10 md:gap-16 order-3">
              {/* Genuine Price */}
              <div
                className={`flex flex-col items-center text-center transition-all duration-700 ease-out delay-100 transform ${promiseVisible
                  ? "translate-x-0 translate-y-0 opacity-100"
                  : "-translate-x-8 md:translate-x-16 translate-y-6 md:-translate-y-12 opacity-0"
                  }`}
              >
                <div className="w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-2 sm:mb-3">
                  <svg viewBox="0 0 48 48" className="w-11 h-11 sm:w-14 sm:h-14 drop-shadow-sm" fill="none">
                    <path d="M25.2 7H38C39.6569 7 41 8.34315 41 10V22.8C41 23.5956 40.6839 24.3587 40.1213 24.9213L24.9213 40.1213C23.7497 41.2929 21.8503 41.2929 20.6787 40.1213L7.87868 27.3213C6.70711 26.1497 6.70711 24.2503 7.87868 23.0787L23.0787 7.87868C23.6413 7.31607 24.4044 7 25.2 7Z" fill="#EC4899" />
                    <circle cx="33.5" cy="14.5" r="2.8" fill="#FFFFFF" />
                  </svg>
                </div>
                <h3 className="font-black text-base sm:text-xl text-[#0A3D91] mb-1 sm:mb-1.5">
                  Genuine Price
                </h3>
                <p className="text-xs sm:text-[15px] text-gray-600 font-medium leading-relaxed max-w-[290px] sm:max-w-[310px]">
                  Quality products at economic price is the main motto for us
                </p>
              </div>

              {/* Customer Satisfaction */}
              <div
                className={`flex flex-col items-center text-center transition-all duration-700 ease-out delay-200 transform ${promiseVisible
                  ? "translate-x-0 translate-y-0 opacity-100"
                  : "translate-x-8 md:translate-x-16 translate-y-6 md:translate-y-12 opacity-0"
                  }`}
              >
                <div className="w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-2 sm:mb-3">
                  <svg viewBox="0 0 48 48" className="w-11 h-11 sm:w-14 sm:h-14 drop-shadow-sm" fill="none">
                    <path d="M24 6L26.2 10.6L31.2 11.3L27.6 14.8L28.5 19.8L24 17.4L19.5 19.8L20.4 14.8L16.8 11.3L21.8 10.6L24 6Z" fill="#FBBF24" stroke="#78350F" strokeWidth="1.2" />
                    <path d="M12 13L13.5 16.1L17 16.6L14.5 19L15.1 22.5L12 20.8L8.9 22.5L9.5 19L7 16.6L10.5 16.1L12 13Z" fill="#FBBF24" stroke="#78350F" strokeWidth="1.2" />
                    <path d="M36 13L37.5 16.1L41 16.6L38.5 19L39.1 22.5L36 20.8L32.9 22.5L33.5 19L31 16.6L34.5 16.1L36 13Z" fill="#FBBF24" stroke="#78350F" strokeWidth="1.2" />
                    <circle cx="24" cy="34" r="8.5" fill="#FDE68A" stroke="#92400E" strokeWidth="1.5" />
                    <path d="M20.5 35.5C21.3 37 22.6 37.8 24 37.8C25.4 37.8 26.7 37 27.5 35.5" stroke="#92400E" strokeWidth="1.6" strokeLinecap="round" />
                    <circle cx="21.2" cy="32.2" r="1" fill="#92400E" />
                    <circle cx="26.8" cy="32.2" r="1" fill="#92400E" />
                  </svg>
                </div>
                <h3 className="font-black text-base sm:text-xl text-[#0A3D91] mb-1 sm:mb-1.5">
                  Customer Satisfaction
                </h3>
                <p className="text-xs sm:text-[15px] text-gray-600 font-medium leading-relaxed max-w-[290px] sm:max-w-[310px]">
                  Our quality and timely delivery has attracted customers easily
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Trust Cards: Premium Quality, Trusted Partners, Authentic Brands */}
      <RevealSection variant="fade-up">
        <section className="py-12 sm:py-20 bg-gradient-to-b from-[#F0F7FF]/80 via-[#F8FAFC] to-white border-t border-blue-100/60">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="text-center mb-8 sm:mb-10">
              <span className="bg-gradient-to-r from-[#041B4D]/10 via-[#0A3D91]/10 to-sky-400/20 text-[#0A3D91] text-[10px] font-black px-3.5 py-1.5 uppercase tracking-widest mb-3 inline-block rounded-full border border-sky-200/60">
                ✨ Why Choose Us ✨
              </span>
              <h2 className="font-black bg-gradient-to-r from-[#041B4D] via-[#0A3D91] to-[#0EA5E9] bg-clip-text text-transparent text-2xl sm:text-3xl uppercase tracking-wider font-display">
                Our Quality Promise
              </h2>
              <p className="text-gray-500 text-xs font-semibold mt-1.5">
                Tap any card below to reveal how we ensure the best fireworks experience
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 items-start">
              {[
                {
                  title: "Premium Quality",
                  tag: "01 • Quality",
                  headline: "Best Quality from Verified Manufacturers",
                  detail:
                    "Every batch is hand-checked for safe ignition, vivid colours, and dependable performance straight from certified Sivakasi units.",
                  ctaLabel: "Browse Catalog",
                  ctaTo: "/catalog",
                  icon: ShieldCheck,
                  gradient: "from-[#041B4D] via-[#0A3D91] to-[#38BDF8]",
                  borderClass: "border-sky-300/30",
                },
                {
                  title: "Trusted Partners",
                  tag: "02 • Partnership",
                  headline: "We collab with Top Partners from Sivakasi",
                  detail:
                    "Direct collaborations with leading Sivakasi production partners eliminate middlemen and bring true wholesale savings to your family.",
                  ctaLabel: "About Our Story",
                  ctaTo: "/about-us",
                  icon: Handshake,
                  gradient: "from-[#064E3B] via-[#059669] to-[#2DD4BF]",
                  borderClass: "border-emerald-300/30",
                },
                {
                  title: "Authentic Brands",
                  tag: "03 • Genuine",
                  headline: "We are Selling Crackers from Authentic Brands",
                  detail:
                    "100% original sealed packs from Standard, Ajanta, Coronation, Vadivel, Sony & Sri Kaliswari with transparent pricing.",
                  ctaLabel: "Shop Brands",
                  ctaTo: "/catalog",
                  icon: Award,
                  gradient: "from-[#2E1065] via-[#6D28D9] to-[#A855F7]",
                  borderClass: "border-purple-300/30",
                },
              ].map((card, idx) => {
                const Icon = card.icon;
                const isOpen = activePromiseCard === idx;

                return (
                  <div
                    key={card.title}
                    className={`relative rounded-2xl sm:rounded-3xl overflow-hidden bg-gradient-to-br ${card.gradient} text-white shadow-xl transition-all duration-300 border ${isOpen
                      ? "border-[#F4C542] ring-2 ring-[#F4C542]/40 shadow-2xl md:scale-[1.01]"
                      : `${card.borderClass} hover:border-white/50 md:hover:-translate-y-1 hover:shadow-2xl`
                      }`}
                  >
                    {/* Subtle decorative glow */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full bg-white/10 blur-2xl"
                    />

                    <button
                      type="button"
                      onClick={() => setActivePromiseCard(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full text-left p-5 sm:p-7 flex items-center justify-between gap-3 sm:gap-4 cursor-pointer relative z-10"
                    >
                      <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                        <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl bg-white/15 border border-white/25 backdrop-blur-sm flex items-center justify-center shrink-0 shadow-md">
                          <Icon className="w-6 h-6 sm:w-7 sm:h-7 text-[#F4C542]" />
                        </div>
                        <div className="min-w-0">
                          <span className="text-[10px] font-black uppercase tracking-widest text-[#F4C542] block mb-0.5 sm:mb-1">
                            {card.tag}
                          </span>
                          <h3 className="font-display text-lg sm:text-2xl font-black uppercase tracking-wide text-white leading-tight">
                            {card.title}
                          </h3>
                          <span className="text-[11px] font-semibold text-blue-100/90 mt-1 inline-block">
                            {isOpen ? "Click to hide" : "Click to view details"}
                          </span>
                        </div>
                      </div>

                      <div
                        className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/15 border border-white/25 flex items-center justify-center shrink-0 transition-transform duration-300 ${isOpen ? "rotate-180 bg-[#F4C542] text-[#041B4D] border-[#F4C542]" : "text-white"
                          }`}
                      >
                        <ChevronDown className="w-4 h-4 stroke-[2.5]" />
                      </div>
                    </button>

                    {/* Smooth Expandable Details Inside Card */}
                    <div
                      className={`grid transition-all duration-300 ease-in-out ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                        }`}
                    >
                      <div className="overflow-hidden">
                        <div className="px-5 sm:px-7 pb-5 sm:pb-6 pt-2 border-t border-white/20 space-y-3 bg-[#041B4D]/35 backdrop-blur-md">
                          <p className="font-display text-base sm:text-lg font-extrabold text-[#F4C542] leading-snug">
                            {card.headline}
                          </p>
                          <p className="text-xs sm:text-[13px] text-blue-50/95 leading-relaxed font-medium">
                            {card.detail}
                          </p>
                          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white border-2 border-[#F4C542] p-1 flex items-center justify-center shadow-sm overflow-hidden">
                              <img
                                src={settings?.logo || thulasiLogo}
                                alt="Thulasi Crackers"
                                className="w-full h-full object-contain"
                              />
                            </div>
                            <Link
                              to={card.ctaTo}
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center gap-1.5 bg-[#F4C542] hover:bg-amber-300 text-[#041B4D] font-black text-[11px] uppercase tracking-wider px-4 py-2 rounded-xl shadow-sm transition-colors"
                            >
                              <span>{card.ctaLabel}</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </RevealSection>

      <UserFooter />
    </div>
  );
};

export default Index;
