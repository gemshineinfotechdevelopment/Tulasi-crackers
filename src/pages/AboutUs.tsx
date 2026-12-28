import React from "react";
import { Link } from "react-router-dom";
import UserHeader from "@/components/layout/UserHeader";
import UserFooter from "@/components/layout/UserFooter";
import { useSiteSettings } from "@/context/SiteSettingsContext";
import aboutWorkshopHero from "@/assets/about-workshop-hero.jpg";
import aboutStoryHands from "@/assets/about-story-hands.jpg";
import aboutStoryCones from "@/assets/about-story-cones.jpg";
import aboutCtaSky from "@/assets/about-cta-sky.jpg";
import {
  ShieldCheck,
  Wallet,
  Users,
  Truck,
  Sparkles,
  Award,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { GsapReveal } from "@/components/motion/MotionPrimitives";

const whyChooseItems = [
  {
    title: "Premium Quality",
    desc: "Safe, tested, and reliable Sivakasi fireworks.",
    icon: ShieldCheck,
  },
  {
    title: "Wide Variety",
    desc: "Day & night crackers curated for every celebration.",
    icon: Sparkles,
  },
  {
    title: "Factory Pricing",
    desc: "Transparent wholesale & retail rates with great value.",
    icon: Wallet,
  },
  {
    title: "Trusted by Families",
    desc: "Dedicated service built on years of customer trust.",
    icon: Users,
  },
  {
    title: "On-Time Dispatch",
    desc: "Moisture-proof packing delivered safely via transport.",
    icon: Truck,
  },
];

export const AboutUs: React.FC = () => {
  const { settings } = useSiteSettings();
  const siteName = settings.siteName || "Thulasi Crackers";

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFFFF] text-[#35251F] antialiased">
      <UserHeader />

      {/* 1. Editorial Hero Banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#450D19] via-[#641626] to-[#450D19] text-[#FFFFFF] py-10 sm:py-16 px-4 border-b border-[#D8BD91]/30">
        <img
          src={aboutWorkshopHero}
          alt={`${siteName} Sivakasi Workshop`}
          className="absolute inset-0 w-full h-full object-cover opacity-20"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-[#D8BD91]/15 blur-3xl"
        />
        <div className="container mx-auto max-w-6xl relative z-10 text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#450D19]/75 border border-[#D8BD91]/50 text-[#D8BD91] text-[11px] font-bold tracking-[0.2em] uppercase">
            <Award className="w-3.5 h-3.5" />
            <span>Sivakasi Heritage &amp; Craft</span>
          </div>
          <h1 className="font-editorial text-3xl sm:text-5xl font-bold tracking-tight leading-tight text-[#FFFFFF]">
            About <span className="text-[#D8BD91] italic">{siteName}</span>
          </h1>
          <p className="font-subtitle text-[#FFFFFF]/90 text-xs sm:text-base max-w-2xl mx-auto">
            Spreading joy, colour, and safe festive light from Sivakasi to family celebrations across India.
          </p>
        </div>
      </section>

      <main className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-12 sm:space-y-16 flex-1">
        {/* 2. Editorial Row 1: Our Story (Text Left, Image Right) */}
        <GsapReveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#97171C]">
                Our Story
              </p>
              <h2 className="font-editorial text-2xl sm:text-4xl font-bold text-[#5C0411] tracking-tight leading-snug">
                A Legacy of Safe &amp; Joyful Celebrations
              </h2>
              <p className="font-subtitle text-sm sm:text-base text-[#35251F]/85 leading-relaxed">
                {siteName} was founded with a simple mission — to bring happiness, colour, and
                excitement to every festival. What began as a dedicated Sivakasi shop has grown into
                a trusted name for families, weddings, and wholesale buyers.
              </p>
              <p className="font-subtitle text-sm sm:text-base text-[#35251F]/85 leading-relaxed">
                Every item in our catalog is carefully selected for consistent ignition, vibrant
                effects, and strict safety compliance so your celebrations stay bright and worry-free.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                {[
                  "Direct Sivakasi Sourcing",
                  "Licensed & Safety Tested",
                  "Wholesale & Family Packs",
                  "Transparent Pricing",
                ].map((point) => (
                  <div key={point} className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#450D19]">
                    <CheckCircle2 className="w-4 h-4 text-[#641626] shrink-0" />
                    <span>{point}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-2xl overflow-hidden border border-[#D8BD91]/75 shadow-[0_12px_30px_rgba(92,4,17,0.12)] bg-white p-2">
                <div className="overflow-hidden rounded-xl aspect-[4/3]">
                  <img
                    src={aboutStoryHands}
                    alt="Artisan inspecting quality Sivakasi crackers"
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                </div>
              </div>
            </div>
          </div>
        </GsapReveal>

        {/* 3. Editorial Row 2: Craftsmanship & Variety (Image Left, Text Right) */}
        <GsapReveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6 order-2 lg:order-1">
              <div className="rounded-2xl overflow-hidden border border-[#D8BD91]/75 shadow-[0_12px_30px_rgba(92,4,17,0.12)] bg-white p-2">
                <div className="overflow-hidden rounded-xl aspect-[4/3]">
                  <img
                    src={aboutStoryCones}
                    alt="Colourful flower pots and festive crackers"
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 order-1 lg:order-2 space-y-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#97171C]">
                Quality &amp; Variety
              </p>
              <h2 className="font-editorial text-2xl sm:text-4xl font-bold text-[#5C0411] tracking-tight leading-snug">
                Curated for Every Moment &amp; Budget
              </h2>
              <p className="font-subtitle text-sm sm:text-base text-[#35251F]/85 leading-relaxed">
                From gentle kids&apos; sparklers and colourful flower pots to grand aerial sky shots,
                we offer a curated range across day and night categories.
              </p>
              <p className="font-subtitle text-sm sm:text-base text-[#35251F]/85 leading-relaxed">
                Each enquiry is packed in moisture-resistant cartons at our Sivakasi facility and
                dispatched through trusted transport partners for reliable delivery.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  to="/catalog"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#641626] hover:bg-[#450D19] text-[#FFFFFF] text-xs font-bold uppercase tracking-wider shadow-sm transition-colors"
                >
                  <span>Browse All Products</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/safety-tips"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white border border-[#D8BD91] hover:border-[#641626] text-[#641626] text-xs font-bold uppercase tracking-wider transition-colors"
                >
                  <span>Safety Guidelines</span>
                </Link>
              </div>
            </div>
          </div>
        </GsapReveal>

        {/* 4. Why Choose Us — 5-Pillar Grid */}
        <GsapReveal>
          <div className="rounded-3xl bg-white border border-[#D8BD91]/70 shadow-xs px-5 sm:px-8 py-8 sm:py-10">
            <div className="text-center mb-7 sm:mb-9 space-y-1.5">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#97171C]">
                Our Promise
              </p>
              <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#5C0411]">
                Why Choose {siteName}?
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 sm:gap-5">
              {whyChooseItems.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="flex flex-col items-center text-center p-4 rounded-2xl border border-[#D8BD91]/45 bg-white hover:border-[#EF9A28] hover:-translate-y-0.5 hover:shadow-sm transition-all duration-300"
                  >
                    <div className="w-12 h-12 rounded-full bg-[#FFFFFF] border border-[#D8BD91] text-[#641626] flex items-center justify-center shadow-2xs mb-3">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-editorial text-sm sm:text-[15px] font-bold text-[#450D19]">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs text-[#35251F]/75 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </GsapReveal>

        {/* 5. Bottom Celebration CTA Banner */}
        <GsapReveal>
          <div className="relative overflow-hidden rounded-3xl shadow-lg bg-[#450D19] py-8 sm:py-11 px-5 sm:px-10 text-center">
            <img
              src={aboutCtaSky}
              alt="Festive sky silhouette with fireworks"
              className="absolute inset-0 w-full h-full object-cover object-bottom opacity-35"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-[#450D19]/85 via-[#641626]/75 to-[#450D19]/85"
            />
            <div className="relative z-10 max-w-2xl mx-auto space-y-4">
              <h2 className="font-editorial text-2xl sm:text-4xl font-bold text-[#FFFFFF] leading-tight">
                Let&apos;s Make Your Celebrations Brighter
              </h2>
              <p className="font-subtitle text-xs sm:text-sm text-[#FFFFFF]/90">
                Explore our Sivakasi wholesale catalog or reach our support team for custom festive orders.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <Link
                  to="/catalog"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#FAD065] via-[#EF9A28] to-[#FAD065] text-[#5C0411] font-extrabold text-xs uppercase tracking-wider shadow-md hover:-translate-y-0.5 transition-transform"
                >
                  <span>Explore Catalog</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#450D19]/80 border border-[#D8BD91]/60 text-[#FFFFFF] font-bold text-xs uppercase tracking-wider hover:bg-[#450D19] transition-colors"
                >
                  <span>Contact Us</span>
                </Link>
              </div>
            </div>
          </div>
        </GsapReveal>
      </main>

      <UserFooter />
    </div>
  );
};

export default AboutUs;
