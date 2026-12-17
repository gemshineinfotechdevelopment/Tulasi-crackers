import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import UserHeader from "@/components/layout/UserHeader";
import UserFooter from "@/components/layout/UserFooter";
import { animatePageHero, setupSectionScrollAnimations } from "@/components/motion/MotionPrimitives";
import {
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Droplet,
  Flame,
  Eye,
  HeartPulse,
  Shirt,
  Sparkles,
  BookOpen,
  MapPin,
  MoveRight,
  RefreshCw,
  ZapOff,
  Trash2,
  ShieldAlert,
  Award,
  AlertCircle,
  PhoneCall,
} from "lucide-react";

const dosList = [
  {
    num: "01",
    title: "Read All Instructions",
    desc: "Carefully read and follow the printed instructions and age labels on every firework before lighting.",
    icon: BookOpen,
  },
  {
    num: "02",
    title: "Open Outdoor Spaces",
    desc: "Ignite fireworks only in wide, open outdoor grounds—away from buildings, dry leaves, and vehicles.",
    icon: MapPin,
  },
  {
    num: "03",
    title: "Keep Water & Sand Ready",
    desc: "Always keep two buckets of water, dry sand, or a working garden hose within arm's reach.",
    icon: Droplet,
  },
  {
    num: "04",
    title: "Light One & Step Back",
    desc: "Use a long sparkler or agarbatti to light one item at a time, then immediately retreat to a safe distance.",
    icon: MoveRight,
  },
  {
    num: "05",
    title: "Aim Safely Away",
    desc: "Place rockets and sky shots upright on flat ground, pointing strictly away from homes, wires, and crowds.",
    icon: Eye,
  },
  {
    num: "06",
    title: "Soak & Dispose Safely",
    desc: "Douse all spent shells and embers in a bucket of water before disposing so nothing rekindles.",
    icon: RefreshCw,
  },
];

const dontsList = [
  {
    num: "01",
    title: "No Unsupervised Children",
    desc: "Never allow children to light or handle fireworks without close, active adult supervision.",
    icon: AlertTriangle,
  },
  {
    num: "02",
    title: "Never Relight Duds",
    desc: "Do not approach or try to relight a cracker that failed to ignite. Wait 20 minutes, then soak in water.",
    icon: ZapOff,
  },
  {
    num: "03",
    title: "Never Throw or Aim",
    desc: "Never throw lit crackers or aim aerial fireworks toward people, pets, balconies, or parked vehicles.",
    icon: Trash2,
  },
  {
    num: "04",
    title: "No Loose Synthetic Clothes",
    desc: "Avoid nylon, rayon, or flowing dupattas near sparks—synthetic fabrics catch fire and melt quickly.",
    icon: ShieldAlert,
  },
  {
    num: "05",
    title: "No DIY / Modifications",
    desc: "Never dismantle, combine, or light crackers inside glass bottles, tin cans, or closed containers.",
    icon: Award,
  },
  {
    num: "06",
    title: "No Pocket Storage",
    desc: "Never carry loose fireworks or sparklers in your pockets; friction or stray sparks can ignite them.",
    icon: AlertCircle,
  },
];

const essentialsKit = [
  {
    title: "Water Bucket",
    subtitle: "Cool spent shells & extinguish stray sparks immediately.",
    icon: Droplet,
    badge: "Essential #1",
  },
  {
    title: "Dry Sand Bucket",
    subtitle: "Smother ground flames quickly without splashing.",
    icon: Flame,
    badge: "Essential #2",
  },
  {
    title: "First Aid Kit",
    subtitle: "Keep sterile gauze, antiseptic & cooling burn gel handy.",
    icon: HeartPulse,
    badge: "Essential #3",
  },
  {
    title: "Cotton Attire & Shoes",
    subtitle: "Thick fitted cotton clothing and closed footwear protect skin.",
    icon: Shirt,
    badge: "Essential #4",
  },
];

const protocolSteps = [
  {
    phase: "Phase 01",
    title: "Before Lighting",
    points: [
      "Store unopened boxes in a cool, dry place out of reach of children.",
      "Clear dry grass, paper, and flammable items from the ignition zone.",
      "Wear protective footwear and tie back long hair.",
    ],
  },
  {
    phase: "Phase 02",
    title: "While Celebrating",
    points: [
      "Hold sparklers at arm's length and never wave them near faces.",
      "Maintain at least 5–10 meters distance from fountains and sky shots.",
      "Keep a safe, designated lighting spot rather than lighting everywhere.",
    ],
  },
  {
    phase: "Phase 03",
    title: "After & Disposal",
    points: [
      "Wait 15–20 minutes before collecting used shells or duds.",
      "Submerge every used item in water before putting it in waste bins.",
      "Wash hands thoroughly with soap and water after handling fireworks.",
    ],
  },
];

const SafetyTips: React.FC = () => {
  const [filter, setFilter] = useState<"all" | "dos" | "donts" | "protocol">("all");
  const essentialsRef = useRef<HTMLElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const tabContentRef = useRef<HTMLDivElement>(null);

  // Calm hero entrance & upper safety essentials reveal once on mount
  useEffect(() => {
    const heroEl = heroRef.current;
    const essentialsEl = essentialsRef.current;
    const ctx = gsap.context(() => {
      if (heroEl) animatePageHero(heroEl);
      if (essentialsEl) setupSectionScrollAnimations(essentialsEl);
    });
    return () => ctx.revert();
  }, []);

  // Re-initialize ScrollTrigger only for the tabbed safety lists when filter changes
  useEffect(() => {
    const tabEl = tabContentRef.current;
    if (!tabEl) return;
    const ctx = gsap.context(() => {
      setupSectionScrollAnimations(tabEl);
    }, tabContentRef);
    return () => ctx.revert();
  }, [filter]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7EFE3] text-[#35251F]">
      <UserHeader />

      {/* Gradient Blue Hero Banner (matches Burn First-Aid gradient) */}
      <section ref={heroRef} className="relative overflow-hidden bg-gradient-to-br from-[#450D19] via-[#641626] to-[#450D19] text-[#F7EFE3] py-12 sm:py-16 px-4 border-b border-[#D8BD91]/25">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-[#D8BD91]/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-[#D8BD91]/15 blur-3xl"
        />

        <div className="container mx-auto max-w-6xl relative z-10 text-center space-y-5">
          <div data-hero-eyebrow className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#450D19]/70 border border-[#D8BD91]/50 text-[#D8BD91] text-[11px] font-bold tracking-[0.2em] uppercase">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Thulasi Crackers Safety First Initiative</span>
          </div>

          <h1 data-hero-title className="font-editorial text-3xl sm:text-5xl font-bold tracking-tight leading-tight text-[#F7EFE3]">
            Celebrate Brightly, <span className="text-[#D8BD91] italic">Celebrate Safely</span>
          </h1>

          <p data-hero-desc className="font-subtitle text-[#F7EFE3]/90 text-xs sm:text-base max-w-2xl mx-auto font-medium">
            Every joyful Diwali starts with smart preparation. Follow these verified safety rules,
            safety essentials kit, and emergency tips to keep your family and neighborhood protected.
          </p>

          {/* Quick Summary Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-3xl mx-auto pt-3">
            {[
              { value: "6", label: "Golden Do's" },
              { value: "6", label: "Critical Don'ts" },
              { value: "4", label: "Safety Essentials" },
              { value: "100%", label: "Adult Supervision" },
            ].map((stat, idx) => (
              <div
                key={idx}
                data-hero-action
                className="bg-[#450D19]/50 backdrop-blur-sm border border-[#D8BD91]/35 rounded-2xl py-3 px-4 text-center"
              >
                <div className="font-display text-xl sm:text-2xl font-black text-[#D8BD91]">
                  {stat.value}
                </div>
                <div className="font-subtitle text-[11px] font-bold uppercase tracking-wider text-[#F7EFE3]/85 mt-0.5">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <main className="container mx-auto px-4 py-10 sm:py-14 max-w-6xl flex-1 space-y-12">
        {/* Safety Essentials Kit */}
        <section ref={essentialsRef} className="space-y-5">
          <div data-anim-heading className="text-center">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#641626] bg-white border border-[#D8BD91] px-3.5 py-1 rounded-full">
              Must-Have Before You Celebrate
            </span>
            <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#450D19] mt-3">
              Safety Essentials Kit
            </h2>
            <p className="text-xs sm:text-sm text-[#35251F]/70 font-semibold mt-1">
              Keep these 4 items beside your celebration area before lighting the very first cracker.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {essentialsKit.map((kit) => {
              const Icon = kit.icon;
              return (
                <div
                  key={kit.title}
                  data-anim-card
                  className="group bg-white border border-[#D8BD91]/60 rounded-2xl p-6 text-center shadow-2xs md:hover:shadow-lg md:hover:-translate-y-1 md:hover:border-[#641626]/50 transition-all duration-300 flex flex-col items-center"
                >
                  <span className="text-[10px] font-black uppercase tracking-wider text-[#641626] bg-[#F7EFE3] px-2.5 py-0.5 rounded-full mb-3 border border-[#D8BD91]">
                    {kit.badge}
                  </span>
                  <div
                    data-anim-icon
                    className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#450D19] to-[#641626] text-[#D8BD91] flex items-center justify-center shadow-md mb-4 transition-transform duration-300 md:group-hover:scale-105"
                  >
                    <Icon className="w-7 h-7" />
                  </div>
                  <h3 className="font-extrabold text-sm text-[#450D19] uppercase tracking-wide mb-1.5">
                    {kit.title}
                  </h3>
                  <p className="text-xs text-[#35251F]/75 font-medium leading-relaxed">
                    {kit.subtitle}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 bg-white border border-[#D8BD91]/70 p-2 rounded-2xl max-w-2xl mx-auto shadow-2xs">
          {[
            { key: "all", label: "All Guidelines" },
            { key: "dos", label: "Golden Do's (6)" },
            { key: "donts", label: "Critical Don'ts (6)" },
            { key: "protocol", label: "Protocol & First Aid" },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key as typeof filter)}
              className={`flex-1 min-w-[125px] px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                filter === tab.key
                  ? "bg-gradient-to-r from-[#450D19] to-[#641626] text-[#F7EFE3] shadow-md"
                  : "text-[#35251F]/75 hover:text-[#641626] hover:bg-[#F7EFE3]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Dynamic Filterable Safety Content */}
        <div ref={tabContentRef} className="space-y-12">
        {/* Do's & Don'ts Sections */}
        {(filter === "all" || filter === "dos" || filter === "donts") && (
          <div
            className={`grid grid-cols-1 ${
              filter === "all" ? "lg:grid-cols-2" : ""
            } gap-8 items-start`}
          >
            {/* Golden Do's */}
            {(filter === "all" || filter === "dos") && (
              <section className="space-y-4">
                <div data-anim-heading className="flex items-center justify-between bg-[#641626] text-[#F7EFE3] px-5 py-3.5 rounded-2xl shadow-sm border border-[#D8BD91]/30">
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="w-5 h-5" />
                    <h2 className="font-display text-base sm:text-lg font-black uppercase tracking-wider">
                      The Golden Do&apos;s
                    </h2>
                  </div>
                  <span className="text-[10px] font-black uppercase bg-[#450D19]/60 text-[#D8BD91] border border-[#D8BD91]/40 px-2.5 py-0.5 rounded-full">
                    Safe Practices
                  </span>
                </div>

                <div className="space-y-3">
                  {dosList.map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.num}
                        data-anim-step
                        className="group bg-white border border-[#D8BD91]/60 md:hover:border-[#641626] rounded-2xl p-4 sm:p-5 shadow-2xs md:hover:shadow-md md:hover:-translate-y-0.5 transition-all duration-300 flex items-start gap-4"
                      >
                        <div className="w-11 h-11 rounded-xl bg-[#F7EFE3] border border-[#D8BD91] text-[#641626] flex items-center justify-center shrink-0 transition-transform duration-300 md:group-hover:scale-105">
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-[10px] font-black text-[#641626] bg-[#F7EFE3] px-2 py-0.5 rounded-md border border-[#D8BD91]">
                              #{item.num}
                            </span>
                            <h3 className="font-extrabold text-sm text-[#450D19] uppercase tracking-wide">
                              {item.title}
                            </h3>
                          </div>
                          <p className="text-xs sm:text-sm text-[#35251F]/80 leading-relaxed font-medium">
                            {item.desc}
                          </p>
                        </div>
                        <CheckCircle2 className="w-5 h-5 text-[#641626] shrink-0 mt-0.5" />
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Critical Don'ts */}
            {(filter === "all" || filter === "donts") && (
              <section className="space-y-4">
                <div data-anim-heading className="flex items-center justify-between bg-[#450D19] text-[#F7EFE3] px-5 py-3.5 rounded-2xl shadow-sm border border-[#D8BD91]/30">
                  <div className="flex items-center gap-2.5">
                    <AlertTriangle className="w-5 h-5 text-[#D8BD91]" />
                    <h2 className="font-display text-base sm:text-lg font-black uppercase tracking-wider">
                      Critical Don&apos;ts
                    </h2>
                  </div>
                  <span className="text-[10px] font-black uppercase bg-[#D8BD91] text-[#450D19] px-2.5 py-0.5 rounded-full">
                    Strictly Avoid
                  </span>
                </div>

                <div className="space-y-3">
                  {dontsList.map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.num}
                        data-anim-step
                        className="group bg-white border border-[#D8BD91]/60 md:hover:border-[#450D19] rounded-2xl p-4 sm:p-5 shadow-2xs md:hover:shadow-md md:hover:-translate-y-0.5 transition-all duration-300 flex items-start gap-4"
                      >
                        <div className="w-11 h-11 rounded-xl bg-[#450D19]/10 border border-[#D8BD91] text-[#450D19] flex items-center justify-center shrink-0 transition-transform duration-300 md:group-hover:scale-105">
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-[10px] font-black text-[#450D19] bg-[#D8BD91]/35 px-2 py-0.5 rounded-md border border-[#D8BD91]">
                              #{item.num}
                            </span>
                            <h3 className="font-extrabold text-sm text-[#450D19] uppercase tracking-wide">
                              {item.title}
                            </h3>
                          </div>
                          <p className="text-xs sm:text-sm text-[#35251F]/80 leading-relaxed font-medium">
                            {item.desc}
                          </p>
                        </div>
                        <XCircle className="w-5 h-5 text-[#450D19] shrink-0 mt-0.5" />
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        )}

        {/* 3-Phase Lighting Protocol & Burn First-Aid */}
        {(filter === "all" || filter === "protocol") && (
          <div className="space-y-10">
            {/* 3-Phase Protocol */}
            <section className="space-y-5">
              <div data-anim-heading className="text-center">
                <span className="text-[10px] font-black uppercase tracking-widest text-[#641626] bg-white border border-[#D8BD91] px-3 py-1 rounded-full">
                  Step-by-Step Guide
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-black text-double-shade-dark mt-2 uppercase tracking-wide">
                  3-Phase Celebration Protocol
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {protocolSteps.map((step) => (
                  <div
                    key={step.phase}
                    data-anim-step
                    className="bg-white border border-[#D8BD91]/65 rounded-3xl p-6 shadow-2xs md:hover:shadow-lg md:hover:-translate-y-1 md:hover:border-[#641626]/60 transition-all duration-300 flex flex-col"
                  >
                    <span className="inline-block w-fit text-[10px] font-black uppercase tracking-widest bg-gradient-to-r from-[#450D19] to-[#641626] text-[#D8BD91] px-3 py-1 rounded-full mb-3">
                      {step.phase}
                    </span>
                    <h3 className="font-display text-lg font-black text-[#450D19] mb-3">
                      {step.title}
                    </h3>
                    <ul className="space-y-2.5 text-xs sm:text-sm text-[#35251F]/80 font-medium flex-1">
                      {step.points.map((pt, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#641626] mt-1.5 shrink-0" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            {/* Burn First-Aid & Emergency Strip */}
            <section data-anim-panel className="bg-gradient-to-br from-[#450D19] to-[#641626] text-[#F7EFE3] rounded-3xl p-6 sm:p-8 shadow-xl border border-[#D8BD91]/40">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-7 space-y-2.5">
                  <div className="inline-flex items-center gap-2 text-[#D8BD91] text-xs font-black uppercase tracking-widest">
                    <HeartPulse className="w-4 h-4" />
                    <span>Quick Burn First-Aid Tip</span>
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-black">
                    In Case of Minor Sparks or Burns
                  </h3>
                  <p className="text-xs sm:text-sm text-[#F7EFE3]/90 leading-relaxed font-medium">
                    Immediately pour cool (not ice-cold) running water over the affected area for
                    10–15 minutes. Do not apply oil, toothpaste, or ice. Cover gently with a clean
                    cloth and consult a doctor promptly if needed.
                  </p>
                </div>

                <div className="lg:col-span-5 bg-[#450D19]/60 backdrop-blur-sm border border-[#D8BD91]/30 rounded-2xl p-5 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[#D8BD91]">
                    <PhoneCall className="w-4 h-4" />
                    <span>Emergency Helplines (India)</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    {[
                      { code: "101", label: "Fire" },
                      { code: "108", label: "Ambulance" },
                      { code: "112", label: "Emergency" },
                    ].map((em) => (
                      <a
                        key={em.code}
                        href={`tel:${em.code}`}
                        className="bg-[#641626]/70 hover:bg-[#641626] border border-[#D8BD91]/25 rounded-xl py-2.5 px-2 transition-colors block"
                      >
                        <div className="font-display text-lg font-black text-[#F7EFE3]">{em.code}</div>
                        <div className="text-[10px] font-bold uppercase text-[#D8BD91]">
                          {em.label}
                        </div>
                      </a>
                    ))}
                  </div>
                  <div className="pt-1 text-center">
                    <Link
                      to="/catalog"
                      className="inline-block text-xs font-extrabold text-[#D8BD91] hover:underline"
                    >
                      Browse Certified Green Crackers →
                    </Link>
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}
        </div>
      </main>

      <UserFooter />
    </div>
  );
};

export default SafetyTips;
