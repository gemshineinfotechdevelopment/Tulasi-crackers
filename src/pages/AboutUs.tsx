import React, { useState } from "react";
import { Link } from "react-router-dom";
import UserHeader from "@/components/layout/UserHeader";
import UserFooter from "@/components/layout/UserFooter";
import { useSiteSettings } from "@/context/SiteSettingsContext";
import skyCrackersImg from "@/assets/sky-crackers.jpeg";
import {
  Award,
  ShieldCheck,
  Sparkles,
  Truck,
  Medal,
  Tag,
  Leaf,
  Check,
  Package,
  Users,
  Building2,
  PartyPopper,
  FileCheck2,
  ArrowRight,
  Phone,
  Flame,
} from "lucide-react";

const pillars = [
  {
    step: "01",
    title: "Factory-Direct Pricing",
    desc: "Sourced directly from Sivakasi production units with zero middleman markups, giving you genuine wholesale rates.",
    icon: Tag,
  },
  {
    step: "02",
    title: "Trusted Sivakasi Brands",
    desc: "Carefully curated crackers from heritage manufacturers known for consistent performance and vibrant displays.",
    icon: Medal,
  },
  {
    step: "03",
    title: "Weather-Safe Packing",
    desc: "Every estimate order is packed in sturdy, moisture-resistant cartons designed for safe interstate transport.",
    icon: Package,
  },
  {
    step: "04",
    title: "Reliable Dispatch Desk",
    desc: "Dedicated team coordinating with licensed transport partners so your parcel reaches your town safely on time.",
    icon: Truck,
  },
];

const audienceCards = [
  {
    title: "Family Diwali Packs",
    subtitle: "Kids-safe sparklers, flower pots, chakkars & curated family gift boxes.",
    icon: Users,
    tag: "Homes & Families",
  },
  {
    title: "Weddings & Receptions",
    subtitle: "Grand aerial sky shots, colour fountains & celebratory cold-sparkle displays.",
    icon: PartyPopper,
    tag: "Grand Events",
  },
  {
    title: "Corporate Festive Gifting",
    subtitle: "Custom-budgeted assorted cracker boxes packed neatly for employees & clients.",
    icon: Building2,
    tag: "Bulk & B2B",
  },
  {
    title: "Community Celebrations",
    subtitle: "High-impact night garlands & multi-shot sequences for temple & society fests.",
    icon: Flame,
    tag: "Festivals",
  },
];

const qualityChecklist = [
  "100% Authentic Sivakasi Pyrotechnic Craftsmanship",
  "Low-Smoke & Eco-Conscious Green Cracker Options",
  "Batch-Checked Quality Before Every Dispatch",
  "Moisture-Proof & Tamper-Evident Carton Packing",
  "Transparent Digital Price Estimator & Offline Billing",
];

const AboutUs: React.FC = () => {
  const { settings } = useSiteSettings();
  const brandName = settings.siteName || "Thulasi Crackers";
  const phoneNum = settings.contact?.phone || "+91 95859 75756";
  const cleanPhone = phoneNum.replace(/[^0-9]/g, "");

  const [activeTab, setActiveTab] = useState<"pillars" | "serve" | "compliance">("pillars");

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans text-gray-800 antialiased">
      <UserHeader />

      {/* Gradient Blue Hero Banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#041B4D] via-[#0A3D91] to-[#38BDF8] text-white py-14 sm:py-20 px-4 border-b border-[#F4C542]/25">
        <img
          src={skyCrackersImg}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-luminosity"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/4 w-96 h-96 rounded-full bg-sky-300/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 right-1/4 w-80 h-80 rounded-full bg-[#F4C542]/15 blur-3xl"
        />

        <div className="container mx-auto max-w-6xl relative z-10 text-center space-y-5">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-[#F4C542]/40 text-[#F4C542] text-[11px] font-black tracking-widest uppercase shadow-sm">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Sivakasi Heritage • Direct Factory Wholesale</span>
          </div>

          <h1 className="font-display text-3xl sm:text-5xl font-black uppercase tracking-wide leading-tight">
            Lighting Up Celebrations With{" "}
            <span className="text-[#F4C542]">{brandName}</span>
          </h1>

          <p className="text-blue-100/90 text-xs sm:text-base max-w-2xl mx-auto leading-relaxed font-medium">
            Rooted in Sivakasi—India&apos;s fireworks capital—we connect families and bulk buyers
            directly to genuine, safety-tested crackers at honest factory prices.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Link
              to="/catalog"
              className="inline-flex items-center gap-2 bg-[#F4C542] hover:bg-amber-300 text-[#041B4D] font-black text-xs sm:text-sm uppercase tracking-wider px-6 py-3 rounded-xl shadow-lg transition-transform hover:scale-105"
            >
              <span>Explore All Products</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/quick-enquiry"
              className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 text-white border border-white/30 font-black text-xs sm:text-sm uppercase tracking-wider px-6 py-3 rounded-xl shadow-lg backdrop-blur-sm transition-transform hover:scale-105"
            >
              <span>Quick Estimate</span>
            </Link>
          </div>

          {/* Highlight Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-3xl mx-auto pt-4">
            {[
              { value: "1985", label: "Sivakasi Legacy" },
              { value: "500+", label: "Cracker Varieties" },
              { value: "100%", label: "Quality Checked" },
              { value: "Pan-India", label: "Transport Network" },
            ].map((stat, idx) => (
              <div
                key={idx}
                className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-2xl py-3 px-4 text-center"
              >
                <div className="font-display text-xl sm:text-2xl font-black text-[#F4C542]">
                  {stat.value}
                </div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-blue-100 mt-0.5">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <main className="container mx-auto px-4 py-10 sm:py-14 max-w-6xl flex-1 space-y-12">
        {/* Visual Gallery Showcase */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
          <div className="md:col-span-7 relative rounded-3xl overflow-hidden border border-gray-200 shadow-md min-h-[240px] sm:min-h-[300px] group">
            <img
              src="/celebration_hero.png"
              alt="Sivakasi Festive Fireworks Celebration"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#041B4D]/90 via-[#0A3D91]/25 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 text-white">
              <span className="inline-block bg-[#F4C542] text-[#041B4D] text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full mb-2">
                Sivakasi Tradition
              </span>
              <h2 className="font-display text-lg sm:text-2xl font-black uppercase tracking-wide">
                Authentic Sparklers, Fountains &amp; Aerial Displays
              </h2>
            </div>
          </div>

          <div className="md:col-span-5 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 gap-5">
            <div className="relative rounded-3xl overflow-hidden border border-gray-200 bg-white shadow-sm min-h-[140px] flex items-center gap-4 p-4 group">
              <img
                src="/family_star_kit.png"
                alt="Family Star Cracker Combo Pack"
                className="w-24 h-24 sm:w-28 sm:h-28 object-contain shrink-0 group-hover:scale-105 transition-transform duration-300"
              />
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-[#0A3D91] bg-gradient-to-r from-blue-50 to-sky-50 border border-blue-100 px-2.5 py-0.5 rounded-full inline-block mb-1.5">
                  Family Combos
                </span>
                <h3 className="font-extrabold text-sm text-gray-900">
                  Curated Celebration Kits
                </h3>
                <p className="text-[11px] text-gray-500 font-medium mt-0.5 leading-relaxed">
                  Balanced assortments for kids &amp; family Diwali nights.
                </p>
              </div>
            </div>

            <div className="relative rounded-3xl overflow-hidden border border-sky-400/30 bg-gradient-to-br from-[#041B4D] via-[#0A3D91] to-[#38BDF8] text-white shadow-md min-h-[140px] flex items-center gap-4 p-4 group">
              <img
                src="/grand_sky_delight.png"
                alt="Grand Sky Delight Fireworks Box"
                className="w-24 h-24 sm:w-28 sm:h-28 object-contain shrink-0 drop-shadow-lg group-hover:scale-105 transition-transform duration-300"
              />
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider bg-[#F4C542] text-[#041B4D] px-2.5 py-0.5 rounded-full inline-block mb-1.5">
                  Wholesale Packs
                </span>
                <h3 className="font-extrabold text-sm text-white">
                  Premium Sky Collections
                </h3>
                <p className="text-[11px] text-blue-100 font-medium mt-0.5 leading-relaxed">
                  High-value boxes packed safely for pan-India transport.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Our Story & Safety Promise */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left: Who We Are */}
          <div className="lg:col-span-7 bg-white border border-gray-200 rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <span className="text-[10px] font-black uppercase tracking-widest text-[#0A3D91] bg-gradient-to-r from-blue-50 to-sky-50 border border-blue-100 px-3 py-1 rounded-full inline-block">
                Our Story &amp; Mission
              </span>

              <h2 className="font-display text-2xl sm:text-3xl font-black bg-gradient-to-r from-[#041B4D] via-[#0A3D91] to-[#0EA5E9] bg-clip-text text-transparent uppercase tracking-wide leading-tight">
                Craftsmanship, Safety &amp; Honest Pricing Since Day One
              </h2>

              <div className="w-16 h-1 bg-gradient-to-r from-[#041B4D] via-[#0A3D91] to-[#38BDF8] rounded-full" />

              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed font-medium">
                {brandName} began as a dedicated family-run enterprise in Sivakasi with one clear
                goal: delivering authentic, brightly burning fireworks without inflated retail
                margins. Every item in our catalog is hand-picked for consistent ignition, rich
                colours, and dependable family safety.
              </p>

              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed font-medium">
                Whether you are shopping for a joyful home Diwali, planning wedding sky displays, or
                ordering corporate festive hampers, our digital estimator helps you plan your list
                in minutes and get seamless support from our Sivakasi dispatch team.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="bg-slate-50 border border-gray-200/80 rounded-2xl p-4 flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#041B4D] via-[#0A3D91] to-[#0EA5E9] text-white flex items-center justify-center shrink-0 shadow-sm">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-extrabold text-xs uppercase tracking-wider text-gray-900">
                    Certified Standards
                  </h4>
                  <p className="text-[11px] text-gray-500 font-medium mt-0.5 leading-relaxed">
                    Compliant with Indian safety &amp; green cracker guidelines.
                  </p>
                </div>
              </div>

              <div className="bg-slate-50 border border-gray-200/80 rounded-2xl p-4 flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#041B4D] via-[#0A3D91] to-[#0EA5E9] text-[#F4C542] flex items-center justify-center shrink-0 shadow-sm">
                  <Leaf className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-extrabold text-xs uppercase tracking-wider text-gray-900">
                    Green Formulations
                  </h4>
                  <p className="text-[11px] text-gray-500 font-medium mt-0.5 leading-relaxed">
                    Low-emission varieties for cleaner neighbourhood celebrations.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Gradient Blue Quality & Safety Promise Card */}
          <div className="lg:col-span-5 bg-gradient-to-br from-[#041B4D] via-[#0A3D91] to-[#38BDF8] text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-sky-400/30 flex flex-col justify-between relative overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-16 -right-16 w-48 h-48 rounded-full bg-white/10 blur-2xl"
            />
            <div className="relative z-10 space-y-5">
              <div className="w-12 h-12 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center shadow-sm">
                <ShieldCheck className="w-6 h-6 text-[#F4C542]" />
              </div>

              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-[#F4C542] mb-1">
                  Our Non-Negotiable Standard
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-black uppercase tracking-wide">
                  The {brandName} Promise
                </h3>
                <p className="text-xs sm:text-sm text-blue-100/90 mt-2 leading-relaxed font-medium">
                  Every carton leaves our Sivakasi facility only after strict inspection for box
                  integrity, safety labeling, and dry storage protection.
                </p>
              </div>

              <ul className="space-y-3 pt-1">
                {qualityChecklist.map((point, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 text-xs sm:text-[13px] font-bold text-white/95 leading-snug"
                  >
                    <span className="w-5 h-5 rounded-full bg-[#F4C542] text-[#041B4D] flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative z-10 pt-6 mt-6 border-t border-white/20 flex items-center justify-between text-xs">
              <span className="text-blue-100 font-semibold">Need safety tips before lighting?</span>
              <Link
                to="/safety-tips"
                className="font-black text-[#F4C542] hover:underline inline-flex items-center gap-1"
              >
                <span>Safety Guide</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </section>

        {/* Interactive Explorer Tabs */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-center justify-center gap-2.5 bg-white border border-gray-200 p-2 rounded-2xl max-w-2xl mx-auto shadow-2xs">
            {[
              { key: "pillars", label: "Why Choose Us" },
              { key: "serve", label: "Who We Serve" },
              { key: "compliance", label: "License & Compliance" },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key as typeof activeTab)}
                className={`flex-1 min-w-[140px] px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                  activeTab === tab.key
                    ? "bg-gradient-to-r from-[#041B4D] via-[#0A3D91] to-[#0EA5E9] text-white shadow-md"
                    : "text-gray-600 hover:text-[#0A3D91] hover:bg-blue-50"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === "pillars" && (
            <div className="bg-white border border-gray-200 rounded-3xl p-6 sm:p-10 shadow-2xs">
              <div className="text-center max-w-2xl mx-auto mb-8">
                <span className="text-[10px] font-black uppercase tracking-widest text-[#0A3D91] bg-gradient-to-r from-blue-50 to-sky-50 border border-blue-100 px-3 py-1 rounded-full">
                  4 Core Advantages
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-black bg-gradient-to-r from-[#041B4D] via-[#0A3D91] to-[#0EA5E9] bg-clip-text text-transparent mt-2 uppercase tracking-wide">
                  Why Customers Trust {brandName}
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {pillars.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.step}
                      className="bg-slate-50/80 border border-gray-200/80 rounded-2xl p-5 hover:border-blue-300 hover:bg-blue-50/30 transition-all flex flex-col"
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#041B4D] via-[#0A3D91] to-[#0EA5E9] text-[#F4C542] flex items-center justify-center shadow-sm">
                          <Icon className="w-5 h-5" />
                        </div>
                        <span className="font-display text-2xl font-black text-sky-300">
                          {item.step}
                        </span>
                      </div>
                      <h3 className="font-extrabold text-sm text-gray-900 uppercase tracking-wide mb-1.5">
                        {item.title}
                      </h3>
                      <p className="text-xs text-gray-600 font-medium leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === "serve" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {audienceCards.map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.title}
                    className="bg-white border border-gray-200 rounded-2xl p-6 text-center shadow-2xs hover:shadow-lg hover:-translate-y-1 transition-all flex flex-col items-center"
                  >
                    <span className="text-[10px] font-black uppercase tracking-wider text-[#0A3D91] bg-gradient-to-r from-blue-50 to-sky-50 px-2.5 py-0.5 rounded-full mb-3 border border-blue-100">
                      {card.tag}
                    </span>
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#041B4D] via-[#0A3D91] to-[#38BDF8] text-[#F4C542] flex items-center justify-center shadow-md mb-4">
                      <Icon className="w-7 h-7" />
                    </div>
                    <h3 className="font-extrabold text-sm text-gray-900 uppercase tracking-wide mb-1.5">
                      {card.title}
                    </h3>
                    <p className="text-xs text-gray-500 font-medium leading-relaxed">
                      {card.subtitle}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === "compliance" && (
            <div className="bg-white border border-gray-200 rounded-3xl p-6 sm:p-8 shadow-2xs grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-8 space-y-3">
                <div className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[#0A3D91] bg-gradient-to-r from-blue-50 to-sky-50 border border-blue-100 px-3 py-1 rounded-full">
                  <FileCheck2 className="w-3.5 h-3.5" />
                  <span>Legal &amp; Transport Compliance</span>
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-black text-gray-900">
                  100% Transparent Offline Ordering &amp; Licensed Dispatch
                </h3>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed font-medium">
                  In accordance with the 2018 Supreme Court directive prohibiting direct online sale
                  of firecrackers, this portal functions strictly as a digital catalog and price
                  estimator. Submitted enquiries are reviewed by our Sivakasi office, confirmed
                  through official offline channels, and dispatched exclusively via licensed parcel
                  transport partners.
                </p>
              </div>
              <div className="md:col-span-4 bg-slate-50 border border-gray-200 rounded-2xl p-5 space-y-2.5 text-xs">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-gray-400 block">
                    Explosive License No.
                  </span>
                  <span className="font-extrabold text-[#0A3D91]">E/SC/TN/24/937 (E79455)</span>
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-gray-400 block">
                    GST Registration
                  </span>
                  <span className="font-extrabold text-gray-900">
                    {settings.billing?.gstNumber || "33ACBPI9592C2ZP"}
                  </span>
                </div>
                <div className="pt-1">
                  <Link
                    to="/terms"
                    className="inline-flex items-center gap-1 text-xs font-black text-[#0A3D91] hover:underline"
                  >
                    <span>Read Transport Terms</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Bottom Gradient Blue CTA Banner */}
        <section className="bg-gradient-to-r from-[#041B4D] via-[#0A3D91] to-[#38BDF8] text-white rounded-3xl p-6 sm:p-10 shadow-xl border border-[#F4C542]/25 flex flex-col lg:flex-row items-center justify-between gap-6 relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -bottom-12 w-56 h-56 rounded-full bg-[#F4C542]/15 blur-2xl"
          />
          <div className="relative z-10 text-center lg:text-left space-y-1.5">
            <span className="text-[10px] font-black uppercase tracking-widest text-[#F4C542]">
              Ready To Celebrate?
            </span>
            <h3 className="font-display text-2xl sm:text-3xl font-black uppercase tracking-wide">
              Build Your Custom Cracker Estimate Today
            </h3>
            <p className="text-xs sm:text-sm text-blue-100/90 font-medium max-w-xl">
              Explore 500+ Sivakasi items, pick value family combo packs, or contact our wholesale
              desk directly for bulk orders.
            </p>
          </div>

          <div className="relative z-10 flex flex-wrap items-center justify-center gap-3 shrink-0 w-full lg:w-auto">
            <Link
              to="/combo-packs"
              className="px-5 py-3 rounded-xl bg-[#F4C542] hover:bg-amber-300 text-[#041B4D] text-xs font-black uppercase tracking-wider transition-colors shadow-md"
            >
              View Combo Packs
            </Link>
            <Link
              to="/contact"
              className="px-5 py-3 rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 text-white text-xs font-black uppercase tracking-wider transition-colors inline-flex items-center gap-1.5"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Contact Us</span>
            </Link>
          </div>
        </section>
      </main>

      <UserFooter />
    </div>
  );
};

export default AboutUs;
