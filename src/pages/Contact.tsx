import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { useSiteSettings } from "@/context/SiteSettingsContext";
import UserHeader from "@/components/layout/UserHeader";
import UserFooter from "@/components/layout/UserFooter";
import { animatePageHero, setupSectionScrollAnimations } from "@/components/motion/MotionPrimitives";
import {
  MapPin,
  MessageSquare,
  Phone,
  Mail,
  Clock,
  Navigation,
  CheckCircle2,
  Package,
  Truck,
  FileText,
  Sparkles,
  ArrowRight,
} from "lucide-react";

const orderProcessSteps = [
  {
    step: "01",
    title: "Immediate Review",
    desc: "Our sales desk verifies item availability and safety packing within hours of your enquiry.",
    icon: CheckCircle2,
  },
  {
    step: "02",
    title: "Custom Selection",
    desc: "Need help choosing combos for weddings, corporates, or family budgets? We curate for you.",
    icon: Package,
  },
  {
    step: "03",
    title: "Estimate Confirmation",
    desc: "Receive a transparent wholesale estimate PDF along with official offline payment instructions.",
    icon: FileText,
  },
  {
    step: "04",
    title: "Sivakasi Dispatch",
    desc: "Packed in moisture-proof cartons and dispatched legally via your preferred transport service.",
    icon: Truck,
  },
];

const Contact: React.FC = () => {
  const { settings } = useSiteSettings();
  const pageRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const heroEl = heroRef.current;
    if (!heroEl) return;
    const ctx = gsap.context(() => {
      animatePageHero(heroEl);
    }, heroRef);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const root = pageRef.current;
    if (!root) return;
    const ctx = gsap.context(() => {
      setupSectionScrollAnimations(root);
    }, pageRef);
    return () => ctx.revert();
  }, []);

  const brandName = settings.siteName || "Thulasi Crackers";
  const phoneNum = settings.contact?.phone || "+91 95859 75756";
  const cleanPhone = phoneNum.replace(/[^0-9]/g, "");
  const whatsappDigits = (settings.billing?.whatsapp || phoneNum).replace(/[^0-9]/g, "");
  const emailAddr = settings.contact?.email || "contact@thulasicrackers.com";
  const addressText =
    settings.contact?.address ||
    "3/1255/1B, Sri Ram Nagar, Paraipatti, Viswanatham, Sivakasi - 626189, Tamil Nadu";

  return (
    <div ref={pageRef} className="min-h-screen flex flex-col bg-[#FFFFFF] text-[#35251F] antialiased">
      <UserHeader />

      {/* Hero Section */}
      <section ref={heroRef} className="relative overflow-hidden bg-gradient-to-br from-[#450D19] via-[#641626] to-[#450D19] text-[#FFFFFF] py-10 sm:py-14 px-4 border-b border-[#D8BD91]/25">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/4 w-96 h-96 rounded-full bg-[#D8BD91]/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 right-1/4 w-80 h-80 rounded-full bg-[#D8BD91]/15 blur-3xl"
        />

        <div className="container mx-auto max-w-6xl relative z-10 text-center space-y-5">
          <div data-hero-eyebrow className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#450D19]/70 border border-[#D8BD91]/50 text-[#D8BD91] text-[11px] font-bold tracking-[0.2em] uppercase">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Sivakasi Direct Support &amp; Wholesale Desk</span>
          </div>

          <h1 data-hero-title className="font-editorial text-3xl sm:text-5xl font-bold tracking-tight leading-tight text-[#FFFFFF]">
            Get in Touch With <span className="text-[#D8BD91] italic">{brandName}</span>
          </h1>

          <p data-hero-desc className="font-subtitle text-[#FFFFFF]/90 text-xs sm:text-base max-w-2xl mx-auto font-medium">
            Have questions about bulk pricing, transport dispatch, or custom Diwali gift packs?
            Reach our Sivakasi headquarters directly by phone, WhatsApp, or message below.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <a
              data-hero-action
              href={`tel:${cleanPhone}`}
              className="cta-light-sweep inline-flex items-center gap-2 bg-[#D8BD91] md:hover:bg-[#FFFFFF] text-[#450D19] font-black text-xs sm:text-sm uppercase tracking-wider px-6 py-3 rounded-xl shadow-lg transition-transform md:hover:-translate-y-0.5"
            >
              <Phone className="w-4 h-4" />
              <span>Call {phoneNum}</span>
            </a>
            <a
              data-hero-action
              href={`https://wa.me/${whatsappDigits}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#641626] md:hover:bg-[#450D19] text-[#FFFFFF] border border-[#D8BD91]/60 font-black text-xs sm:text-sm uppercase tracking-wider px-6 py-3 rounded-xl shadow-lg transition-transform md:hover:-translate-y-0.5"
            >
              <MessageSquare className="w-4 h-4" />
              <span>WhatsApp Chat</span>
            </a>
          </div>
        </div>
      </section>

      <main className="container mx-auto px-4 py-8 sm:py-12 max-w-6xl flex-1 space-y-10">
        {/* Quick Contact Channel Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <a
            data-anim-card
            href={`tel:${cleanPhone}`}
            className="bg-white border border-[#D8BD91]/65 md:hover:border-[#641626] rounded-2xl p-5 shadow-2xs md:hover:shadow-lg md:hover:-translate-y-1 transition-all duration-300 group flex flex-col justify-between"
          >
            <div data-anim-icon className="w-11 h-11 rounded-xl bg-[#FFFFFF] text-[#641626] border border-[#D8BD91] flex items-center justify-center mb-4 md:group-hover:bg-[#641626] md:group-hover:text-[#FFFFFF] transition-all duration-300">
              <Phone className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-[#641626]">
                Phone Support
              </p>
              <h3 className="font-extrabold text-sm sm:text-base text-[#450D19] mt-1">
                {phoneNum}
              </h3>
              <p className="text-xs text-[#35251F]/70 mt-1 font-medium">
                Tap to call our Sivakasi support desk directly.
              </p>
            </div>
          </a>

          <a
            data-anim-card
            href={`https://wa.me/${whatsappDigits}`}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-white border border-[#D8BD91]/65 md:hover:border-[#641626] rounded-2xl p-5 shadow-2xs md:hover:shadow-lg md:hover:-translate-y-1 transition-all duration-300 group flex flex-col justify-between"
          >
            <div data-anim-icon className="w-11 h-11 rounded-xl bg-[#FFFFFF] text-[#641626] border border-[#D8BD91] flex items-center justify-center mb-4 md:group-hover:bg-[#641626] md:group-hover:text-[#FFFFFF] transition-colors duration-300">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-[#641626]">
                WhatsApp Orders
              </p>
              <h3 className="font-extrabold text-sm sm:text-base text-[#450D19] mt-1">
                Instant Sales Chat
              </h3>
              <p className="text-xs text-[#35251F]/70 mt-1 font-medium">
                Fast replies for estimates, stock &amp; bulk packs.
              </p>
            </div>
          </a>

          <a
            data-anim-card
            href={`mailto:${emailAddr}`}
            className="bg-white border border-[#D8BD91]/65 md:hover:border-[#641626] rounded-2xl p-5 shadow-2xs md:hover:shadow-lg md:hover:-translate-y-1 transition-all duration-300 group flex flex-col justify-between"
          >
            <div data-anim-icon className="w-11 h-11 rounded-xl bg-[#FFFFFF] text-[#641626] border border-[#D8BD91] flex items-center justify-center mb-4 md:group-hover:bg-[#641626] md:group-hover:text-[#FFFFFF] transition-all duration-300">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-[#641626]">
                Email Us
              </p>
              <h3 className="font-extrabold text-sm text-[#450D19] mt-1 break-all">
                {emailAddr}
              </h3>
              <p className="text-xs text-[#35251F]/70 mt-1 font-medium">
                For corporate gifting &amp; wholesale price lists.
              </p>
            </div>
          </a>

          <div data-anim-card className="bg-white border border-[#D8BD91]/65 rounded-2xl p-5 shadow-2xs md:hover:shadow-md transition-shadow duration-300 flex flex-col justify-between">
            <div data-anim-icon className="w-11 h-11 rounded-xl bg-[#FFFFFF] text-[#641626] border border-[#D8BD91] flex items-center justify-center mb-4">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-[#641626]">
                Support Hours
              </p>
              <h3 className="font-extrabold text-sm sm:text-base text-[#450D19] mt-1">
                9:00 AM – 9:00 PM
              </h3>
              <p className="text-xs text-[#35251F]/70 mt-1 font-medium">
                Open Monday to Sunday during festival season.
              </p>
            </div>
          </div>
        </div>

        {/* Factory & Headquarters + Interactive Map */}
        <section data-anim-panel className="bg-white border border-[#D8BD91]/70 rounded-3xl p-6 sm:p-8 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-between gap-5">
              <div data-anim-heading className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#450D19] to-[#641626] text-[#D8BD91] flex items-center justify-center shadow-md shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-display text-xl sm:text-2xl font-black text-[#450D19]">
                      Factory &amp; Store Location
                    </h2>
                    <p className="text-xs text-[#35251F]/70 font-semibold">
                      Sivakasi, Virudhunagar District, Tamil Nadu
                    </p>
                  </div>
                </div>

                <div className="bg-[#FFFFFF]/70 border border-[#D8BD91]/60 rounded-2xl p-5 space-y-2">
                  <p className="text-xs font-black text-[#641626] uppercase tracking-wider">
                    {brandName}
                  </p>
                  <p className="text-xs sm:text-sm text-[#35251F] font-semibold leading-relaxed">
                    {addressText}
                  </p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 pt-2 border-t border-[#D8BD91]/50 text-[11px] text-[#35251F]/75 font-semibold">
                    <span>License: E/SC/TN/24/937 (E79455)</span>
                    {settings.billing?.gstNumber && (
                      <span>GST: {settings.billing.gstNumber}</span>
                    )}
                  </div>
                </div>
              </div>

              <a
                href="https://maps.google.com/?q=9.4900027,77.8192943"
                target="_blank"
                rel="noopener noreferrer"
                className="group cta-light-sweep inline-flex items-center justify-center gap-2 bg-[#641626] hover:bg-[#450D19] text-[#FFFFFF] text-xs sm:text-sm font-black uppercase tracking-wider px-5 py-3.5 rounded-xl transition-all shadow-sm w-full sm:w-fit"
              >
                <Navigation className="w-4 h-4 md:group-hover:translate-x-0.5 transition-transform" />
                <span>Get Directions on Google Maps</span>
              </a>
            </div>

            <div className="lg:col-span-7 w-full h-[280px] sm:h-[340px] lg:h-[380px] rounded-2xl overflow-hidden border border-[#D8BD91]/70 shadow-inner relative bg-[#FFFFFF]">
              <iframe
                title={`${brandName} Map Location`}
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3561.164799444146!2d77.8192943!3d9.4900027!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3b06cfaf2705cf01%3A0xb50f0541298dbd7d!2sThulasi%20Pyro%20Park!5e1!3m2!1sen!2sin!4v1798437068561!5m2!1sen!2sin"
                style={{ border: 0, width: "100%", height: "100%" }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                className="w-full h-full block"
              />
            </div>
          </div>
        </section>

        {/* How Your Enquiry Works (4-Step Process) */}
        <section className="bg-white border border-[#D8BD91]/70 rounded-3xl p-6 sm:p-10 shadow-xs">
          <div data-anim-heading className="text-center max-w-2xl mx-auto mb-8">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#641626] bg-[#FFFFFF] border border-[#D8BD91] px-3.5 py-1 rounded-full">
              Transparent Offline Process
            </span>
            <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#450D19] mt-3">
              How Your Enquiry Works
            </h2>
            <p className="text-xs sm:text-sm text-[#35251F]/70 font-medium mt-1">
              From submitting your requirement to receiving your parcel safely at your nearest transport office.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {orderProcessSteps.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  data-anim-step
                  className="group bg-[#FFFFFF]/70 border border-[#D8BD91]/60 rounded-2xl p-5 md:hover:border-[#641626] md:hover:bg-white md:hover:-translate-y-1 md:hover:shadow-md transition-all duration-300 flex flex-col"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#450D19] to-[#641626] text-[#D8BD91] flex items-center justify-center shadow-sm transition-transform duration-300 md:group-hover:scale-105">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="font-display text-2xl font-black text-[#D8BD91]">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="font-extrabold text-sm text-[#450D19] uppercase tracking-wide mb-1.5">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#35251F]/80 font-medium leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>

          <div data-anim-panel className="mt-8 pt-6 border-t border-[#D8BD91]/40 flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#450D19] text-[#FFFFFF] rounded-2xl p-5 sm:p-6">
            <div>
              <h4 className="font-editorial text-lg sm:text-xl font-bold">
                Ready to build your custom crackers estimate?
              </h4>
              <p className="text-xs text-[#FFFFFF]/85 mt-0.5 font-medium">
                Explore all crackers in our catalog or check our Transport Terms before ordering.
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0 w-full sm:w-auto">
              <Link
                to="/terms"
                className="flex-1 sm:flex-none text-center px-4 py-2.5 rounded-xl border border-[#D8BD91]/50 hover:bg-[#641626] text-[#FFFFFF] text-xs font-extrabold uppercase tracking-wider transition-colors"
              >
                Transport Terms
              </Link>
              <Link
                to="/catalog"
                className="group cta-light-sweep flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#D8BD91] hover:bg-[#FFFFFF] text-[#450D19] text-xs font-black uppercase tracking-wider transition-colors shadow-sm"
              >
                <span>Browse Products</span>
                <ArrowRight className="w-3.5 h-3.5 md:group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <UserFooter />
    </div>
  );
};

export default Contact;
