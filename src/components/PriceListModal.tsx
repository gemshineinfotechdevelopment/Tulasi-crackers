import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Download, FileText, FileX, Loader2, Sparkles, ArrowRight, Eye, ExternalLink } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useSiteSettings } from "@/context/SiteSettingsContext";
import { toast } from "sonner";

export const OPEN_PRICE_LIST_EVENT = "open-price-list";

export const openPriceListModal = () => {
  window.dispatchEvent(new CustomEvent(OPEN_PRICE_LIST_EVENT));
};

const PriceListModal: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const { settings, isLoading } = useSiteSettings();
  const navigate = useNavigate();

  useEffect(() => {
    const handleOpen = () => {
      setShowPreview(false);
      setOpen(true);
    };
    window.addEventListener(OPEN_PRICE_LIST_EVENT, handleOpen);
    return () => window.removeEventListener(OPEN_PRICE_LIST_EVENT, handleOpen);
  }, []);

  const handleDownload = async () => {
    if (!settings.priceListPdf) return;
    setDownloading(true);
    try {
      let pdfUrl = settings.priceListPdf;
      if (pdfUrl.includes("/upload/") && !pdfUrl.includes("fl_attachment")) {
        pdfUrl = pdfUrl.replace("/upload/", "/upload/fl_attachment:Thulasi_Crackers_Pricelist/");
      }

      const response = await fetch(pdfUrl);
      if (!response.ok) throw new Error("Download request failed");
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = "Thulasi Crackers Pricelist.pdf";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);

      toast.success("Thulasi Crackers Pricelist downloaded successfully!");
    } catch (error) {
      console.error("Direct blob download failed, fallback to attachment link:", error);
      let fallbackUrl = settings.priceListPdf;
      if (fallbackUrl.includes("/upload/") && !fallbackUrl.includes("fl_attachment")) {
        fallbackUrl = fallbackUrl.replace("/upload/", "/upload/fl_attachment:Thulasi_Crackers_Pricelist/");
      }
      const link = document.createElement("a");
      link.href = fallbackUrl;
      link.download = "Thulasi Crackers Pricelist.pdf";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent
        className={`${
          showPreview && settings.priceListPdf ? "sm:max-w-3xl" : "sm:max-w-lg"
        } rounded-3xl p-0 overflow-hidden border border-sky-200/60 shadow-2xl bg-white transition-all duration-200`}
      >
        {/* Top Gradient Header */}
        <div className="bg-gradient-to-br from-[#041B4D] via-[#0A3D91] to-[#0EA5E9] p-6 text-white relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full bg-[#F4C542]/20 blur-2xl"
          />
          <DialogHeader className="relative z-10 text-left space-y-1.5">
            <span className="inline-flex items-center gap-1.5 w-max px-3 py-1 rounded-full bg-white/15 border border-[#F4C542]/40 text-[#F4C542] text-[10px] font-black uppercase tracking-widest">
              <Sparkles className="w-3 h-3" />
              <span>{new Date().getFullYear()} Official Catalog</span>
            </span>
            <DialogTitle className="font-display text-2xl sm:text-3xl font-black tracking-tight text-white">
              {settings.siteName || "Thulasi Crackers"} Price List
            </DialogTitle>
            <DialogDescription className="text-blue-100/90 text-xs sm:text-sm font-medium">
              Download our latest Sivakasi wholesale price list PDF directly to your device.
            </DialogDescription>
          </DialogHeader>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {!isLoading && settings.priceListPdf ? (
            <div className="bg-gradient-to-b from-slate-50 to-blue-50/50 border border-blue-100 rounded-2xl p-4 sm:p-5 flex flex-col items-center text-center gap-4">
              {showPreview ? (
                <div className="w-full space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-600 px-1">
                    <span>Price List Preview</span>
                    <a
                      href={settings.priceListPdf}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#0A3D91] hover:underline font-bold"
                    >
                      <span>Open in New Tab</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                  <iframe
                    src={settings.priceListPdf}
                    title={`${settings.siteName || "Thulasi Crackers"} Price List PDF`}
                    className="w-full h-[55vh] rounded-xl border border-blue-100 bg-white"
                  />
                </div>
              ) : (
                <>
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#041B4D] via-[#0A3D91] to-[#0EA5E9] text-[#F4C542] flex items-center justify-center shadow-lg">
                    <FileText className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="font-display font-black text-lg text-[#041B4D]">
                      Ready to View &amp; Download
                    </h3>
                    <p className="text-xs text-gray-500 font-semibold mt-0.5">
                      PDF Format • Updated {new Date().getFullYear()} Factory Rates
                    </p>
                  </div>
                </>
              )}

              <div className="flex flex-col sm:flex-row gap-2.5 w-full pt-1">
                <Button
                  type="button"
                  onClick={() => setShowPreview((prev) => !prev)}
                  variant="outline"
                  className="flex-1 border-blue-300 bg-white text-[#0A3D91] hover:bg-blue-50 font-black text-xs uppercase tracking-wider h-11 rounded-xl cursor-pointer"
                >
                  <Eye className="mr-2 h-4 w-4" />
                  {showPreview ? "Hide Preview" : "View Price List"}
                </Button>
                <Button
                  onClick={handleDownload}
                  disabled={downloading}
                  className="flex-1 bg-gradient-to-r from-[#041B4D] via-[#0A3D91] to-[#0EA5E9] hover:brightness-110 text-white font-black text-xs uppercase tracking-wider h-11 rounded-xl shadow-md cursor-pointer"
                >
                  {downloading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Downloading...
                    </>
                  ) : (
                    <>
                      <Download className="mr-2 h-4 w-4 text-[#F4C542]" />
                      Download PDF
                    </>
                  )}
                </Button>
              </div>
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setOpen(false);
                  navigate("/catalog");
                }}
                className="text-[#0A3D91] hover:bg-blue-50/70 font-bold text-xs uppercase tracking-wider h-9 px-4 rounded-xl cursor-pointer"
              >
                <span>Browse Products in Catalog</span>
                <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
              </Button>
            </div>
          ) : !isLoading && !settings.priceListPdf ? (
            <div className="bg-slate-50 border border-gray-200 rounded-2xl p-6 text-center space-y-3">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-gray-200/80 text-gray-500 flex items-center justify-center">
                <FileX className="w-7 h-7" />
              </div>
              <div>
                <h3 className="font-display font-bold text-lg text-gray-900">
                  Price List Not Uploaded Yet
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  You can browse live prices directly in our All Products catalog.
                </p>
              </div>
              <Button
                type="button"
                onClick={() => {
                  setOpen(false);
                  navigate("/catalog");
                }}
                className="bg-gradient-to-r from-[#041B4D] via-[#0A3D91] to-[#0EA5E9] text-white font-bold text-xs uppercase tracking-wider h-10 px-5 rounded-xl cursor-pointer"
              >
                <span>Open All Products</span>
                <ArrowRight className="ml-1.5 h-4 w-4" />
              </Button>
            </div>
          ) : (
            <div className="py-10 flex flex-col items-center justify-center gap-3">
              <Loader2 className="w-8 h-8 animate-spin text-[#0A3D91]" />
              <span className="text-xs font-semibold text-gray-500">Loading price list...</span>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PriceListModal;
