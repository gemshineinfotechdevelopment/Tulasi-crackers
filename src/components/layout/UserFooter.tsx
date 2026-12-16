import { Link } from "react-router-dom";
import { useSiteSettings } from "@/context/SiteSettingsContext";
import { Facebook, Instagram, Youtube, MapPin, Phone, Mail, ShieldCheck, ArrowUpRight } from "lucide-react";
import { openPriceListModal } from "@/components/PriceListModal";
import { GsapStaggerGrid } from "@/components/motion/MotionPrimitives";

const FooterLink: React.FC<{ to: string; children: React.ReactNode }> = ({ to, children }) => (
  <Link
    to={to}
    className="group relative inline-flex items-center gap-1.5 text-sm text-slate-300 hover:text-amber-300 transition-colors duration-200 w-fit"
  >
    <span>{children}</span>
    <span className="absolute left-0 -bottom-0.5 h-[1px] w-0 bg-amber-300 transition-all duration-300 group-hover:w-full" />
  </Link>
);

const UserFooter = () => {
  const { settings } = useSiteSettings();

  const socialIcons = {
    facebook: <Facebook className="h-4 w-4" />,
    instagram: <Instagram className="h-4 w-4" />,
    youtube: <Youtube className="h-4 w-4" />,
  };

  const gstNumber = settings?.billing?.gstNumber?.trim() || "33ACBPI9592C2ZP";

  return (
    <footer className="relative z-20 mt-auto bg-[#03122F] text-slate-200 border-t border-white/10 overflow-hidden">
      <GsapStaggerGrid
        itemSelector="[data-footer-col]"
        stagger={0.07}
        className="container mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10 relative z-10"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Brand */}
          <div data-footer-col className="lg:col-span-4 space-y-5">
            <div>
              <span className="font-editorial font-bold text-3xl tracking-tight text-white">
                {settings.siteName || "Thulasi Crackers"}
              </span>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-amber-300 mt-1">
                Sivakasi
              </p>
            </div>

            <p className="text-sm text-slate-300/90 leading-relaxed max-w-sm">
              {settings.siteDescription ||
                "Vibrant collections of Sivakasi crackers and festive favourites curated for family celebrations across India."}
            </p>

            {/* Social Links */}
            <div className="flex items-center gap-2.5 pt-1">
              {(Object.entries(socialIcons) as [string, React.ReactNode][]).map(([platform, icon]) => {
                const rawUrl = settings.socialLinks?.[platform as keyof typeof settings.socialLinks];
                const formattedUrl =
                  rawUrl && rawUrl.trim()
                    ? rawUrl.trim().startsWith("http://") || rawUrl.trim().startsWith("https://")
                      ? rawUrl.trim()
                      : `https://${rawUrl.trim()}`
                    : "";

                if (formattedUrl) {
                  return (
                    <a
                      key={platform}
                      href={formattedUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={platform}
                      className="w-9 h-9 flex items-center justify-center rounded-full bg-white/10 border border-white/15 text-slate-200 hover:bg-amber-300 hover:text-[#03122F] hover:border-amber-300 transition-all duration-200 hover:-translate-y-0.5"
                    >
                      {icon}
                    </a>
                  );
                }
                return (
                  <span
                    key={platform}
                    title={`${platform.charAt(0).toUpperCase() + platform.slice(1)}`}
                    className="w-9 h-9 flex items-center justify-center rounded-full bg-white/5 border border-white/10 text-slate-500 cursor-default"
                  >
                    {icon}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Quick Links */}
          <div data-footer-col className="lg:col-span-2 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">
              Quick Links
            </h4>
            <nav className="flex flex-col gap-2.5">
              <FooterLink to="/">Home</FooterLink>
              <FooterLink to="/catalog">All Products</FooterLink>
              {/* <FooterLink to="/combo-packs">Combo Packs</FooterLink> */}
              <button
                type="button"
                onClick={openPriceListModal}
                className="group relative inline-flex items-center gap-1 text-sm text-slate-300 hover:text-amber-300 transition-colors duration-200 w-fit cursor-pointer text-left"
              >
                <span>Price List</span>
                <ArrowUpRight className="w-3.5 h-3.5 opacity-60 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </button>
              <FooterLink to="/about-us">About Us</FooterLink>
              <FooterLink to="/safety-tips">Safety Tips</FooterLink>
              <FooterLink to="/contact">Contact Us</FooterLink>
            </nav>
          </div>

          {/* Policies & Support */}
          <div data-footer-col className="lg:col-span-2 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">
              Policies
            </h4>
            <nav className="flex flex-col gap-2.5">
              <FooterLink to="/my-account">My Account</FooterLink>
              <FooterLink to="/my-enquiry">My Enquiries</FooterLink>
              <FooterLink to="/privacy-policy">Privacy Policy</FooterLink>
              <FooterLink to="/terms">Terms &amp; Conditions</FooterLink>
              <FooterLink to="/terms?tab=general">Refund &amp; Cancellation</FooterLink>
            </nav>
          </div>

          {/* Contact Details & Legal Info */}
          <div data-footer-col className="lg:col-span-4 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">
              Contact &amp; Address
            </h4>
            <div className="space-y-3 text-sm text-slate-300/90 leading-relaxed">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-amber-300 shrink-0 mt-1" />
                <span>
                  {settings.contact?.address ||
                    "Aanoor & Co, Sivakasi Crackers Main Market, Sivakasi - 626123, Tamil Nadu."}
                </span>
              </div>

              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-sky-400 shrink-0 mt-1" />
                <div className="text-xs space-y-1 text-slate-300">
                  <p>
                    License: <strong className="text-white">E/SC/TN/24/937 (E79455)</strong>
                  </p>
                  <p>
                    GSTIN: <strong className="text-white">{gstNumber}</strong>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-1">
                {settings.contact?.phone && (
                  <a
                    href={`tel:${settings.contact.phone.replace(/[^0-9+]/g, "")}`}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-white hover:bg-white/20 transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5 text-amber-300" />
                    {settings.contact.phone}
                  </a>
                )}
                {settings.contact?.email && (
                  <a
                    href={`mailto:${settings.contact.email}`}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-white hover:bg-white/20 transition-colors"
                  >
                    <Mail className="w-3.5 h-3.5 text-sky-300" />
                    {settings.contact.email}
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </GsapStaggerGrid>

      {/* Applicable Legal & Shopping Notice */}
      <div className="bg-[#020C21] border-t border-white/10 py-3 px-4">
        <div className="container mx-auto text-center text-[11px] text-slate-400 leading-relaxed max-w-5xl">
          <strong className="text-slate-200">Legal Notice:</strong> As per the 2018 Supreme Court
          directive, online selling of firecrackers is prohibited. This portal serves solely as an
          enquiry catalog; orders are fulfilled via licensed offline channels and transport partners.
        </div>
      </div>

      {/* Copyright */}
      <div className="bg-[#010817] border-t border-white/5 py-4 px-4">
        <div className="container mx-auto flex flex-col sm:flex-row justify-between items-center gap-2 text-[11px] text-slate-400 tracking-wider uppercase">
          <span>
            &copy; {new Date().getFullYear()} {settings.siteName || "Thulasi Crackers"}. All rights reserved.
          </span>
          <span className="text-amber-300/80 font-semibold">Sivakasi Fireworks</span>
        </div>
      </div>

      {/* Floating WhatsApp CTA */}
      <a
        href={`https://wa.me/${(settings.contact?.phone || "+919488073004").replace(/[^0-9]/g, "")}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp Enquiry"
        className="fixed bottom-5 right-4 sm:bottom-6 sm:right-6 bg-[#25D366] text-white p-3.5 rounded-full shadow-[0_8px_28px_rgba(37,211,102,0.45)] hover:shadow-[0_10px_36px_rgba(37,211,102,0.7)] hover:scale-105 active:scale-95 transition-all duration-300 z-50 flex items-center gap-2 group"
      >
        <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />
        </svg>
        <span className="hidden sm:inline max-w-0 overflow-hidden group-hover:max-w-[140px] transition-all duration-300 font-bold text-xs uppercase tracking-wider whitespace-nowrap">
          WhatsApp
        </span>
      </a>
    </footer>
  );
};

export default UserFooter;
