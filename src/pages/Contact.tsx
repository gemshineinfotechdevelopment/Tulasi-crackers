import React from "react";
import { Link } from "react-router-dom";
import { useSiteSettings } from "@/context/SiteSettingsContext";
import UserHeader from "@/components/layout/UserHeader";
import UserFooter from "@/components/layout/UserFooter";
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

  const brandName = settings.siteName || "Thulasi Crackers";
  const phoneNum = settings.contact?.phone || "+91 95859 75756";
  const cleanPhone = phoneNum.replace(/[^0-9]/g, "");
  const whatsappDigits = (settings.billing?.whatsapp || phoneNum).replace(/[^0-9]/g, "");
  const emailAddr = settings.contact?.email || "contact@thulasicrackers.com";
  const addressText =
    settings.contact?.address ||
    "3/1255/1B, Sri Ram Nagar, Paraipatti, Viswanatham, Sivakasi - 626189, Tamil Nadu";

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans text-gray-800 antialiased">
      <UserHeader />

      {/* Gradient Blue Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#041B4D] via-[#0A3D91] to-[#38BDF8] text-white py-14 sm:py-20 px-4 border-b border-[#F4C542]/25">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/4 w-96 h-96 rounded-full bg-sky-300/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 right-1/4 w-80 h-80 rounded-full bg-[#F4C542]/10 blur-3xl"
        />

        <div className="container mx-auto max-w-6xl relative z-10 text-center space-y-5">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-[#F4C542]/40 text-[#F4C542] text-[11px] font-black tracking-widest uppercase shadow-sm">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Sivakasi Direct Support &amp; Wholesale Desk</span>
          </div>

          <h1 className="font-display text-3xl sm:text-5xl font-black uppercase tracking-wide leading-tight">
            Get in Touch With <span className="text-[#F4C542]">{brandName}</span>
          </h1>

          <p className="text-blue-100/90 text-xs sm:text-base max-w-2xl mx-auto leading-relaxed font-medium">
            Have questions about bulk pricing, transport dispatch, or custom Diwali gift packs?
            Reach our Sivakasi headquarters directly by phone, WhatsApp, or message below.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <a
              href={`tel:${cleanPhone}`}
              className="inline-flex items-center gap-2 bg-[#F4C542] hover:bg-amber-300 text-[#041B4D] font-black text-xs sm:text-sm uppercase tracking-wider px-6 py-3 rounded-xl shadow-lg transition-transform hover:scale-105"
            >
              <Phone className="w-4 h-4" />
              <span>Call {phoneNum}</span>
            </a>
            <a
              href={`https://wa.me/${whatsappDigits}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#1ebe5b] text-white font-black text-xs sm:text-sm uppercase tracking-wider px-6 py-3 rounded-xl shadow-lg transition-transform hover:scale-105"
            >
              <MessageSquare className="w-4 h-4" />
              <span>WhatsApp Chat</span>
            </a>
          </div>
        </div>
      </section>

      <main className="container mx-auto px-4 py-10 sm:py-14 max-w-6xl flex-1 space-y-12">
        {/* Quick Contact Channel Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <a
            href={`tel:${cleanPhone}`}
            className="bg-white border border-gray-200 hover:border-[#0A3D91] rounded-2xl p-5 shadow-2xs hover:shadow-lg transition-all group flex flex-col justify-between"
          >
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-50 to-sky-50 text-[#0A3D91] border border-blue-100 flex items-center justify-center mb-4 group-hover:bg-gradient-to-br group-hover:from-[#041B4D] group-hover:via-[#0A3D91] group-hover:to-[#0EA5E9] group-hover:text-white transition-all">
              <Phone className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-[#0A3D91]">
                Phone Support
              </p>
              <h3 className="font-extrabold text-sm sm:text-base text-gray-900 mt-1">
                {phoneNum}
              </h3>
              <p className="text-xs text-gray-500 mt-1 font-medium">
                Tap to call our Sivakasi support desk directly.
              </p>
            </div>
          </a>

          <a
            href={`https://wa.me/${whatsappDigits}`}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-white border border-gray-200 hover:border-emerald-400 rounded-2xl p-5 shadow-2xs hover:shadow-lg transition-all group flex flex-col justify-between"
          >
            <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center mb-4 group-hover:bg-[#25D366] group-hover:text-white transition-colors">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-emerald-600">
                WhatsApp Orders
              </p>
              <h3 className="font-extrabold text-sm sm:text-base text-gray-900 mt-1">
                Instant Sales Chat
              </h3>
              <p className="text-xs text-gray-500 mt-1 font-medium">
                Fast replies for estimates, stock &amp; bulk packs.
              </p>
            </div>
          </a>

          <a
            href={`mailto:${emailAddr}`}
            className="bg-white border border-gray-200 hover:border-[#0A3D91] rounded-2xl p-5 shadow-2xs hover:shadow-lg transition-all group flex flex-col justify-between"
          >
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-50 to-sky-50 text-[#0A3D91] border border-blue-100 flex items-center justify-center mb-4 group-hover:bg-gradient-to-br group-hover:from-[#041B4D] group-hover:via-[#0A3D91] group-hover:to-[#0EA5E9] group-hover:text-white transition-all">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-[#0A3D91]">
                Email Us
              </p>
              <h3 className="font-extrabold text-sm text-gray-900 mt-1 break-all">
                {emailAddr}
              </h3>
              <p className="text-xs text-gray-500 mt-1 font-medium">
                For corporate gifting &amp; wholesale price lists.
              </p>
            </div>
          </a>

          <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-2xs flex flex-col justify-between">
            <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-700 border border-amber-200 flex items-center justify-center mb-4">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-amber-700">
                Support Hours
              </p>
              <h3 className="font-extrabold text-sm sm:text-base text-gray-900 mt-1">
                9:00 AM – 9:00 PM
              </h3>
              <p className="text-xs text-gray-500 mt-1 font-medium">
                Open Monday to Sunday during festival season.
              </p>
            </div>
          </div>
        </section>

        {/* Factory & Headquarters + Interactive Map */}
        <section className="bg-white border border-gray-200 rounded-3xl p-6 sm:p-8 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-between gap-5">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#041B4D] via-[#0A3D91] to-[#0EA5E9] text-white flex items-center justify-center shadow-md shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-display text-xl sm:text-2xl font-black text-gray-900">
                      Factory &amp; Store Location
                    </h2>
                    <p className="text-xs text-gray-500 font-semibold">
                      Sivakasi, Virudhunagar District, Tamil Nadu
                    </p>
                  </div>
                </div>

                <div className="bg-slate-50 border border-gray-200/80 rounded-2xl p-5 space-y-2">
                  <p className="text-xs font-black text-[#0A3D91] uppercase tracking-wider">
                    {brandName}
                  </p>
                  <p className="text-xs sm:text-sm text-gray-700 font-semibold leading-relaxed">
                    {addressText}
                  </p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 pt-2 border-t border-gray-200/60 text-[11px] text-gray-500 font-semibold">
                    <span>License: E/SC/TN/24/937 (E79455)</span>
                    {settings.billing?.gstNumber && (
                      <span>GST: {settings.billing.gstNumber}</span>
                    )}
                  </div>
                </div>
              </div>

              <a
                href="https://maps.google.com/?q=Sivakasi,Tamil+Nadu+626123"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#041B4D] via-[#0A3D91] to-[#0EA5E9] hover:brightness-110 text-white text-xs sm:text-sm font-black uppercase tracking-wider px-5 py-3.5 rounded-xl transition-all shadow-sm w-full sm:w-fit"
              >
                <Navigation className="w-4 h-4" />
                <span>Get Directions on Google Maps</span>
              </a>
            </div>

            <div className="lg:col-span-7 w-full min-h-[280px] sm:min-h-[340px] rounded-2xl overflow-hidden border border-gray-200 shadow-inner relative bg-slate-100">
              <iframe
                title={`${brandName} Map Location`}
                src="https://www.google.com/maps?q=Sivakasi,Tamil+Nadu+626123&output=embed"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-full absolute inset-0"
              />
            </div>
          </div>
        </section>

        {/* How Your Enquiry Works (4-Step Process) */}
        <section className="bg-white border border-gray-200 rounded-3xl p-6 sm:p-10 shadow-2xs">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <span className="text-[10px] font-black uppercase tracking-widest text-[#0A3D91] bg-gradient-to-r from-blue-50 to-sky-50 border border-blue-100 px-3 py-1 rounded-full">
              Transparent Offline Process
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-black bg-gradient-to-r from-[#041B4D] via-[#0A3D91] to-[#0EA5E9] bg-clip-text text-transparent mt-2 uppercase tracking-wide">
              How Your Enquiry Works
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 font-medium mt-1">
              From submitting your requirement to receiving your parcel safely at your nearest transport office.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {orderProcessSteps.map((item) => {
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

          <div className="mt-8 pt-6 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4 bg-gradient-to-r from-[#041B4D] via-[#0A3D91] to-[#38BDF8] text-white rounded-2xl p-5 sm:p-6">
            <div>
              <h4 className="font-display text-base sm:text-lg font-black">
                Ready to build your custom crackers estimate?
              </h4>
              <p className="text-xs text-blue-100 mt-0.5 font-medium">
                Use Quick Enquiry for fast tabular selection or check our Transport Terms before ordering.
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0 w-full sm:w-auto">
              <Link
                to="/terms"
                className="flex-1 sm:flex-none text-center px-4 py-2.5 rounded-xl border border-white/30 hover:bg-white/10 text-white text-xs font-extrabold uppercase tracking-wider transition-colors"
              >
                Transport Terms
              </Link>
              <Link
                to="/quick-enquiry"
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#F4C542] hover:bg-amber-300 text-[#041B4D] text-xs font-black uppercase tracking-wider transition-colors shadow-sm"
              >
                <span>Quick Enquiry</span>
                <ArrowRight className="w-3.5 h-3.5" />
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
