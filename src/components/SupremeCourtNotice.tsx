import React, { useState } from "react";
import { useLocation } from "react-router-dom";
import { AlertTriangle } from "lucide-react";

const SupremeCourtNotice: React.FC = () => {
  const [isOpen, setIsOpen] = useState(true);
  const location = useLocation();

  if (!isOpen || location.pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="sc-notice-title"
      className="fixed inset-0 z-[200] bg-black/65 backdrop-blur-xs flex items-end justify-center p-3 sm:p-6 pb-4 sm:pb-6 animate-in fade-in duration-200"
    >
      <div className="bg-[#F7EFE3] rounded-2xl max-w-xl w-full shadow-2xl border-2 border-[#D8BD91] overflow-hidden animate-notice-slide-up">
        <div className="bg-gradient-to-r from-[#450D19] to-[#641626] px-6 py-4 flex items-center gap-3 text-[#F7EFE3]">
          <div className="w-10 h-10 rounded-full bg-[#D8BD91]/20 border border-[#D8BD91]/60 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5 text-[#D8BD91]" />
          </div>
          <h2 id="sc-notice-title" className="font-display text-base sm:text-lg font-extrabold tracking-wide uppercase">
            Important Warning Notice
          </h2>
        </div>

        <div className="p-6 space-y-5 text-center">
          <p className="text-sm sm:text-[15px] text-[#35251F] font-semibold leading-relaxed">
            As per the 2018 Supreme Court order, online sale of firecrackers is strictly prohibited. This website is intended for inquiry and catalog browsing purposes only. We process orders through official offline channels only. ⚠️
          </p>

          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="w-full sm:w-auto min-w-[140px] px-8 py-2.5 bg-[#641626] hover:bg-[#450D19] text-[#F7EFE3] font-extrabold text-sm uppercase tracking-wider rounded-xl shadow-md hover:shadow-lg transition-all active:scale-95 cursor-pointer"
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
};

export default SupremeCourtNotice;
