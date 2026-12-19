import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Download, FileText, FileX, Loader2, Sparkles, ArrowRight } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useSiteSettings } from "@/context/SiteSettingsContext";
import { downloadPriceListPdf } from "@/lib/api";
import { toast } from "sonner";

export const OPEN_PRICE_LIST_EVENT = "open-price-list";

export const openPriceListModal = () => {
  window.dispatchEvent(new CustomEvent(OPEN_PRICE_LIST_EVENT));
};

const PriceListModal: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const { settings, isLoading } = useSiteSettings();
  const navigate = useNavigate();

  useEffect(() => {
    const handleOpen = () => {
      setOpen(true);
    };
    window.addEventListener(OPEN_PRICE_LIST_EVENT, handleOpen);
    return () => window.removeEventListener(OPEN_PRICE_LIST_EVENT, handleOpen);
  }, []);

  const handleDownload = async () => {
    if (!settings.priceListPdf) return;
    setDownloading(true);
    try {
      const result = await downloadPriceListPdf(settings.priceListPdf);
      if (result === "downloaded") {
        toast.success("Thulasi Crackers Pricelist downloaded successfully!");
      } else {
        toast.info("Opening Thulasi Crackers Pricelist in a new tab.");
      }
    } finally {
      setDownloading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-lg rounded-3xl p-0 overflow-hidden border border-[#D8BD91]/70 shadow-2xl bg-[#F7EFE3] transition-all duration-200">
        {/* Top Gradient Header */}
        <div className="bg-gradient-to-br from-[#450D19] to-[#641626] p-6 text-[#F7EFE3] relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full bg-[#D8BD91]/20 blur-2xl"
          />
          <DialogHeader className="relative z-10 text-left space-y-1.5">
            <span className="inline-flex items-center gap-1.5 w-max px-3 py-1 rounded-full bg-[#450D19]/60 border border-[#D8BD91]/50 text-[#D8BD91] text-[10px] font-black uppercase tracking-widest">
              <Sparkles className="w-3 h-3" />
              <span>{new Date().getFullYear()} Official Catalog</span>
            </span>
            <DialogTitle className="font-display text-2xl sm:text-3xl font-black tracking-tight text-[#F7EFE3]">
              {settings.siteName || "Thulasi Crackers"} Price List
            </DialogTitle>
            <DialogDescription className="text-[#F7EFE3]/90 text-xs sm:text-sm font-medium">
              Download our latest Sivakasi wholesale price list PDF directly to your device.
            </DialogDescription>
          </DialogHeader>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {!isLoading && settings.priceListPdf ? (
            <div className="bg-white/85 border border-[#D8BD91]/60 rounded-2xl p-5 sm:p-6 flex flex-col items-center text-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#450D19] to-[#641626] text-[#D8BD91] flex items-center justify-center shadow-lg">
                <FileText className="w-8 h-8" />
              </div>
              <div>
                <h3 className="font-display font-black text-lg text-[#641626]">
                  Ready to Download
                </h3>
                <p className="text-xs text-[#35251F]/70 font-semibold mt-0.5">
                  PDF Format • Updated {new Date().getFullYear()} Factory Rates
                </p>
              </div>

              <Button
                onClick={handleDownload}
                disabled={downloading}
                className="w-full bg-none bg-[#641626] hover:bg-[#450D19] text-[#F7EFE3] font-black text-xs uppercase tracking-wider h-11 rounded-xl shadow-md cursor-pointer"
              >
                {downloading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Downloading...
                  </>
                ) : (
                  <>
                    <Download className="mr-2 h-4 w-4 text-[#D8BD91]" />
                    Download PDF
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setOpen(false);
                  navigate("/catalog");
                }}
                className="text-[#641626] hover:bg-[#D8BD91]/20 font-bold text-xs uppercase tracking-wider h-9 px-4 rounded-xl cursor-pointer"
              >
                <span>Browse Products in Catalog</span>
                <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
              </Button>
            </div>
          ) : !isLoading && !settings.priceListPdf ? (
            <div className="bg-white/80 border border-[#D8BD91]/60 rounded-2xl p-6 text-center space-y-3">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-[#F7EFE3] text-[#641626] border border-[#D8BD91] flex items-center justify-center">
                <FileX className="w-7 h-7" />
              </div>
              <div>
                <h3 className="font-display font-bold text-lg text-[#35251F]">
                  Price List Not Uploaded Yet
                </h3>
                <p className="text-xs text-[#35251F]/70 mt-1">
                  You can browse live prices directly in our All Products catalog.
                </p>
              </div>
              <Button
                type="button"
                onClick={() => {
                  setOpen(false);
                  navigate("/catalog");
                }}
                className="bg-[#641626] hover:bg-[#450D19] text-[#F7EFE3] font-bold text-xs uppercase tracking-wider h-10 px-5 rounded-xl cursor-pointer"
              >
                <span>Open All Products</span>
                <ArrowRight className="ml-1.5 h-4 w-4" />
              </Button>
            </div>
          ) : (
            <div className="py-10 flex flex-col items-center justify-center gap-3">
              <Loader2 className="w-8 h-8 animate-spin text-[#641626]" />
              <span className="text-xs font-semibold text-[#35251F]/70">Loading price list...</span>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PriceListModal;
