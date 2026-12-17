import React from 'react';
import UserHeader from '@/components/layout/UserHeader';
import UserFooter from '@/components/layout/UserFooter';
import { useSiteSettings } from '@/context/SiteSettingsContext';
import aboutWorkshopHero from '@/assets/about-workshop-hero.jpg';
import aboutStoryHands from '@/assets/about-story-hands.jpg';
import aboutStoryCones from '@/assets/about-story-cones.jpg';
import aboutCtaSky from '@/assets/about-cta-sky.jpg';
import { ShieldCheck, Wallet, Users, Truck } from 'lucide-react';
import { GsapReveal } from '@/components/motion/MotionPrimitives';

const GoldenBurstSvg: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 36 32"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <path
      d="M5 24C10 17 15 11 21 5"
      stroke="#D8BD91"
      strokeWidth="3"
      strokeLinecap="round"
    />
    <path
      d="M11 27C18 22 24 18 31 15"
      stroke="#D8BD91"
      strokeWidth="3"
      strokeLinecap="round"
    />
    <path
      d="M15 30C21 29 27 28 33 28"
      stroke="#D8BD91"
      strokeWidth="2.8"
      strokeLinecap="round"
    />
  </svg>
);

const FireworkLineArtSvg: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 180 180"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <g stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.28">
      <line x1="90" y1="90" x2="90" y2="18" />
      <line x1="90" y1="90" x2="90" y2="162" />
      <line x1="90" y1="90" x2="18" y2="90" />
      <line x1="90" y1="90" x2="162" y2="90" />
      <line x1="90" y1="90" x2="39" y2="39" />
      <line x1="90" y1="90" x2="141" y2="141" />
      <line x1="90" y1="90" x2="141" y2="39" />
      <line x1="90" y1="90" x2="39" y2="141" />
      <line x1="90" y1="90" x2="62" y2="24" />
      <line x1="90" y1="90" x2="118" y2="24" />
      <line x1="90" y1="90" x2="156" y2="62" />
      <line x1="90" y1="90" x2="156" y2="118" />
      <line x1="90" y1="90" x2="118" y2="156" />
      <line x1="90" y1="90" x2="62" y2="156" />
      <line x1="90" y1="90" x2="24" y2="118" />
      <line x1="90" y1="90" x2="24" y2="62" />
      <circle cx="90" cy="12" r="2" fill="currentColor" />
      <circle cx="150" y1="30" r="2" fill="currentColor" />
      <circle cx="168" y1="90" r="2" fill="currentColor" />
      <circle cx="30" y1="30" r="2" fill="currentColor" />
      <circle cx="12" y1="90" r="2" fill="currentColor" />
      <circle cx="30" y1="150" r="2" fill="currentColor" />
    </g>
  </svg>
);

const StarburstIcon: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
    <g stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
      <line x1="16" y1="4" x2="16" y2="11" />
      <line x1="16" y1="21" x2="16" y2="28" />
      <line x1="4" y1="16" x2="11" y2="16" />
      <line x1="21" y1="16" x2="28" y2="16" />
      <line x1="7.5" y1="7.5" x2="12.5" y2="12.5" />
      <line x1="19.5" y1="19.5" x2="24.5" y2="24.5" />
      <line x1="24.5" y1="7.5" x2="19.5" y2="12.5" />
      <line x1="12.5" y1="19.5" x2="7.5" y2="24.5" />
      <line x1="11" y1="5.5" x2="13.5" y2="10.5" />
      <line x1="21" y1="5.5" x2="18.5" y2="10.5" />
      <line x1="26.5" y1="11" x2="21.5" y2="13.5" />
      <line x1="26.5" y1="21" x2="21.5" y2="18.5" />
      <line x1="21" y1="26.5" x2="18.5" y2="21.5" />
      <line x1="11" y1="26.5" x2="13.5" y2="21.5" />
      <line x1="5.5" y1="21" x2="10.5" y2="18.5" />
      <line x1="5.5" y1="11" x2="10.5" y2="13.5" />
    </g>
    <circle cx="16" cy="16" r="2" fill="currentColor" />
  </svg>
);

const whyChooseItems = [
  {
    title: 'Premium Quality',
    desc: 'Safe & reliable\nfireworks.',
    bgCircle: 'bg-[#F7EFE3] border border-[#D8BD91]/70',
    renderIcon: () => <ShieldCheck className="w-7 h-7 text-[#641626]" strokeWidth={1.9} />,
  },
  {
    title: 'Wide Variety',
    desc: 'All types of crackers\nfor every occasion.',
    bgCircle: 'bg-[#D8BD91]/25 border border-[#D8BD91]/80',
    renderIcon: () => <StarburstIcon className="w-7 h-7 text-[#641626]" />,
  },
  {
    title: 'Best Prices',
    desc: 'Great value\nfor your celebrations.',
    bgCircle: 'bg-[#641626]/10 border border-[#D8BD91]/70',
    renderIcon: () => <Wallet className="w-7 h-7 text-[#641626]" strokeWidth={1.85} />,
  },
  {
    title: 'Customer Satisfaction',
    desc: 'Your happiness\nis our priority.',
    bgCircle: 'bg-[#F7EFE3] border border-[#D8BD91]/70',
    renderIcon: () => <Users className="w-7 h-7 text-[#641626]" strokeWidth={1.85} />,
  },
  {
    title: 'On-Time Delivery',
    desc: 'Reach you\nwith care.',
    bgCircle: 'bg-[#D8BD91]/25 border border-[#D8BD91]/80',
    renderIcon: () => <Truck className="w-7 h-7 text-[#641626]" strokeWidth={1.85} />,
  },
];

export const AboutUs: React.FC = () => {
  const { settings } = useSiteSettings();
  const siteName = settings.siteName || 'Thulasi Crackers';

  return (
    <div className="min-h-screen flex flex-col bg-[#F7EFE3] text-[#35251F]">
      <UserHeader />

      {/* 1. Workshop Hero Banner */}
      <section className="relative w-full overflow-hidden min-h-[240px] sm:min-h-[310px] lg:min-h-[350px] flex items-center bg-[#450D19]">
        <img
          src={aboutWorkshopHero}
          alt="Thulasi Crackers Sivakasi Workshop"
          className="absolute inset-0 w-full h-full object-cover object-center sm:object-right"
        />
        {/* Soft vignette over left-center for legible crisp white text */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#450D19]/80 via-[#641626]/50 to-transparent"
        />

        <div className="relative z-10 max-w-6xl mx-auto w-full px-5 sm:px-8 lg:px-10 py-10 sm:py-14">
          <div className="max-w-md md:ml-[18%] lg:ml-[20%]">
            <div className="relative inline-flex items-start">
              <h1
                className="text-4xl sm:text-5xl lg:text-[54px] font-bold text-white leading-none drop-shadow-md tracking-wide"
                style={{ fontFamily: "'Kaushan Script', cursive" }}
              >
                About Us
              </h1>
              <GoldenBurstSvg className="w-7 h-7 sm:w-8 sm:h-8 -mt-2 ml-1.5 drop-shadow" />
            </div>

            <p className="mt-3 text-base sm:text-lg text-white/95 font-medium leading-snug drop-shadow">
              Spreading joy and lights
              <br />
              for every celebration.
            </p>

            {/* Curved golden swoosh underline */}
            <svg
              viewBox="0 0 180 14"
              fill="none"
              aria-hidden="true"
              className="w-36 sm:w-44 h-3.5 mt-1.5"
            >
              <path
                d="M3 10C48 3 115 2 176 5"
                stroke="#D8BD91"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>
      </section>

      {/* 2. Our Story Section with Tilted Photo Collage */}
      <section className="relative overflow-hidden py-12 sm:py-16">
        {/* Faint decorative starburst background line art */}
        <FireworkLineArtSvg className="hidden md:block pointer-events-none absolute top-4 left-2 w-40 h-40 text-[#D8BD91]" />
        <FireworkLineArtSvg className="hidden md:block pointer-events-none absolute bottom-4 right-2 w-44 h-44 text-[#D8BD91]" />

        <GsapReveal className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-5 space-y-5">
              <div className="flex items-center gap-3.5">
                <span className="inline-block w-7 h-[3px] rounded-full bg-[#D8BD91]" />
                <h2 className="text-3xl sm:text-[34px] font-serif font-bold text-[#641626] tracking-tight">
                  Our Story
                </h2>
              </div>

              <div
                className="space-y-4 text-[15.5px] sm:text-[16.5px] text-[#35251F] leading-[1.75] tracking-[0.01em] pl-0 sm:pl-10"
                style={{ fontFamily: "'Jost', sans-serif" }}
              >
                <p style={{ fontFamily: "'Jost', sans-serif" }}>
                  {siteName} was founded with a simple mission — to bring happiness,
                  colour and excitement to every celebration. What started as a small shop
                  with a big dream has now grown into a trusted name in the world of
                  crackers.
                </p>
                <p style={{ fontFamily: "'Jost', sans-serif" }}>
                  We have been serving families for years with high-quality, safe and
                  vibrant fireworks, making every festival and special occasion more
                  memorable.
                </p>
              </div>
            </div>

            {/* Right 3-Photo Polaroid Collage */}
            <div className="lg:col-span-7 relative">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 rounded-full bg-[#D8BD91]/35 blur-2xl"
              />

              <div className="relative grid grid-cols-12 gap-3 sm:gap-4 items-center">
                {/* Main Left Close-Up Photo */}
                <div className="col-span-7 relative">
                  <div className="relative rounded-2xl bg-white p-1.5 shadow-xl border border-[#D8BD91]/50 -rotate-1 hover:rotate-0 transition-transform duration-300">
                    <div className="overflow-hidden rounded-xl aspect-[4/3]">
                      <img
                        src={aboutStoryHands}
                        alt="Artisan inspecting quality Sivakasi crackers"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                  {/* Bottom-left yellow burst doodle */}
                  <GoldenBurstSvg className="w-8 h-8 sm:w-9 sm:h-9 -rotate-[135deg] absolute -bottom-2 -left-4 pointer-events-none" />
                </div>

                {/* Right Stacked Pair */}
                <div className="col-span-5 flex flex-col gap-3 sm:gap-4">
                  {/* Top-Right Night Sky Fireworks with Tape */}
                  <div className="relative rounded-2xl bg-white p-1.5 shadow-lg border border-[#D8BD91]/50 rotate-2 hover:rotate-0 transition-transform duration-300">
                    <span
                      aria-hidden="true"
                      className="absolute -top-2 left-1/2 -translate-x-1/2 w-10 h-3.5 bg-[#D8BD91]/70 border border-[#D8BD91] rotate-[-3deg] shadow-sm rounded-[2px] z-10"
                    />
                    <div className="overflow-hidden rounded-xl aspect-[4/3]">
                      <img
                        src={aboutCtaSky}
                        alt="Celebration sky fireworks display"
                        className="w-full h-full object-cover object-bottom"
                      />
                    </div>
                  </div>

                  {/* Bottom-Right Colorful Flower Pots & Sparklers */}
                  <div className="relative rounded-2xl bg-white p-1.5 shadow-lg border border-[#D8BD91]/50 -rotate-1 hover:rotate-0 transition-transform duration-300">
                    <div className="overflow-hidden rounded-xl aspect-[4/3]">
                      <img
                        src={aboutStoryCones}
                        alt="Colourful flower pots and festive crackers"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    {/* Right yellow burst doodle */}
                    <GoldenBurstSvg className="w-7 h-7 sm:w-8 sm:h-8 rotate-12 absolute -top-5 -right-3 pointer-events-none" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </GsapReveal>
      </section>

      {/* 3. Why Choose Us? 5-Pillar Strip */}
      <GsapReveal className="max-w-6xl mx-auto w-full px-5 sm:px-8 lg:px-10 pb-8 sm:pb-10">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-b from-white via-[#F7EFE3]/70 to-white border border-[#D8BD91]/70 shadow-sm px-5 sm:px-8 py-9 sm:py-11">
          {/* Corner line-art firework sketches */}
          <FireworkLineArtSvg className="pointer-events-none absolute -top-6 -left-6 w-44 h-44 text-[#D8BD91]" />
          <FireworkLineArtSvg className="pointer-events-none absolute -top-4 -right-6 w-44 h-44 text-[#D8BD91]" />

          {/* Section Title */}
          <div className="relative z-10 flex items-center justify-center gap-3.5 mb-8 sm:mb-10">
            <span className="inline-block w-7 h-[2.5px] rounded-full bg-[#D8BD91]" />
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#641626] text-center">
              Why Choose Us?
            </h2>
            <span className="inline-block w-7 h-[2.5px] rounded-full bg-[#D8BD91]" />
          </div>

          {/* 5 Pastel Feature Columns with Dividers */}
          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-7 lg:gap-0 lg:divide-x lg:divide-[#D8BD91]/50">
            {whyChooseItems.map((item) => (
              <div
                key={item.title}
                className="flex flex-col items-center text-center px-4"
              >
                <div
                  className={`w-16 h-16 rounded-full ${item.bgCircle} flex items-center justify-center shadow-sm mb-4`}
                >
                  {item.renderIcon()}
                </div>
                <h3 className="text-[15px] font-bold text-[#641626] leading-snug">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs sm:text-[13px] text-[#35251F]/75 whitespace-pre-line leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </GsapReveal>

      {/* 4. Bottom Celebration Twilight Banner */}
      <GsapReveal className="max-w-6xl mx-auto w-full px-5 sm:px-8 lg:px-10 pb-12 sm:pb-16">
        <div className="relative overflow-hidden rounded-2xl shadow-lg bg-[#450D19] py-8 sm:py-10 px-5 sm:px-10 text-center">
          <img
            src={aboutCtaSky}
            alt="Festive sky silhouette with fireworks"
            className="absolute inset-0 w-full h-full object-cover object-bottom"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#450D19]/75 via-[#641626]/70 to-[#450D19]/75"
          />

          <div className="relative z-10 max-w-3xl mx-auto">
            <div className="inline-flex items-center justify-center gap-2 sm:gap-3">
              <GoldenBurstSvg className="w-6 h-6 sm:w-7 sm:h-7 -scale-x-100 -rotate-12 shrink-0" />
              <h2
                className="text-2xl sm:text-3xl lg:text-[36px] font-bold text-white leading-tight drop-shadow"
                style={{ fontFamily: "'Kaushan Script', cursive" }}
              >
                Let&apos;s Make Your Celebrations Brighter!
              </h2>
              <GoldenBurstSvg className="w-6 h-6 sm:w-7 sm:h-7 -rotate-12 shrink-0" />
            </div>
            <p className="mt-2.5 text-xs sm:text-sm md:text-[15px] text-[#F7EFE3]/95 font-medium drop-shadow-sm">
              Choose {siteName} for safe, colourful and unforgettable moments.
            </p>
          </div>
        </div>
      </GsapReveal>

      {/* Commented out: Why Customers Trust Cracker Hub section
      <section className="py-12 md:py-16 max-w-6xl mx-auto px-4 w-full">
        ...
      </section>
      */}

      {/* Commented out: Ready To Celebrate? section
      <section className="py-10 bg-[#F7EFE3] border-t border-[#D8BD91]/40">
        ...
      </section>
      */}

      <UserFooter />
    </div>
  );
};

export default AboutUs;
