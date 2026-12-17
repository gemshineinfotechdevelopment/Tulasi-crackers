import React, { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import UserHeader from "@/components/layout/UserHeader";
import UserFooter from "@/components/layout/UserFooter";
import { useAuth } from "@/context/AuthContext";
import { useSiteSettings } from "@/context/SiteSettingsContext";
import { getMyEnquiries } from "@/lib/api";
import { FileText, User, ShoppingBag } from "lucide-react";
import { loadUserEnquiries, EnquiryItem, formatAddress, formatString } from "@/lib/enquiryUtils";
import { downloadOrderReceiptPDF, OrderData } from "@/lib/pdf-generator";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { getCookie, setCookie } from "@/lib/cookieUtils";

const getEnquiryStatus = (ord: any): string => {
  const pStatus = String(ord.packingStatus || "").toLowerCase();
  const mainStatus = String(ord.status || "").toLowerCase();

  if (pStatus === 'packed' || mainStatus === 'shipped') {
    return "Shipped";
  }
  if (ord.approved || mainStatus === 'approved') {
    return "Approved";
  }
  if (mainStatus && mainStatus !== 'pending' && mainStatus !== 'unpacked') {
    return ord.status;
  }
  return "Pending";
};

const MyAccount: React.FC = () => {
  const { userPhone, userName, isUserLoggedIn, openLoginModal } = useAuth();
  const { settings } = useSiteSettings();
  const [searchParams, setSearchParams] = useSearchParams();
  
  const initialTab = searchParams.get("tab") === "enquiry" ? "enquiry" : "account";
  const [activeTab, setActiveTab] = useState<"account" | "enquiry">(initialTab);

  const [enquiries, setEnquiries] = useState<EnquiryItem[]>([]);
  const [selectedEnquiry, setSelectedEnquiry] = useState<EnquiryItem | null>(null);

  useEffect(() => {
    const tabParam = searchParams.get("tab");
    if (tabParam === "enquiry") {
      setActiveTab("enquiry");
    } else if (tabParam === "account") {
      setActiveTab("account");
    }
  }, [searchParams]);

  useEffect(() => {
    const effectivePhone = userPhone || getCookie("saiyogi_user_phone") || localStorage.getItem("user_phone");
    if (isUserLoggedIn && effectivePhone) {
      const cleanPhone = effectivePhone.replace(/\D/g, "").slice(-10);
      const localCookieItems = loadUserEnquiries(cleanPhone);
      setEnquiries(localCookieItems);

      const fetchServerOrders = () => {
        getMyEnquiries()
          .then((backendOrders) => {
            if (Array.isArray(backendOrders) && backendOrders.length > 0) {
              const matching = backendOrders.filter((ord: any) => {
                const ordPhone = (ord.customerPhone || "").replace(/\D/g, "").slice(-10);
                return !ordPhone || ordPhone === cleanPhone;
              });

              if (matching.length > 0) {
                const convertedBackend: EnquiryItem[] = matching.map((ord: any) => ({
                  id: String(ord._id || ord.id || Date.now()),
                  enquiryNumber: String(ord.orderNumber || ord._id),
                  date: ord.createdAt
                    ? `${new Date(ord.createdAt).toLocaleDateString('en-IN')} ${new Date(ord.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`
                    : (ord.date || new Date().toLocaleDateString('en-IN')),
                  subtotal: ord.subtotal || ord.total || 0,
                  discountPercent: ord.discountPercent !== undefined ? ord.discountPercent : settings.discountPercent,
                  packingCharge: ord.packingCharge,
                  total: ord.total || ord.subtotal || 0,
                  status: getEnquiryStatus(ord) as any,
                  customerName: formatString(ord.customerName, "Customer"),
                  customerPhone: formatString(ord.customerPhone, effectivePhone),
                  customerEmail: formatString(ord.customerEmail, ""),
                  deliveryAddress: formatAddress(ord.deliveryAddress || ord.shippingAddress),
                  state: ord.deliveryAddress?.state || ord.state || "",
                  district: ord.deliveryAddress?.district || ord.district || "",
                  items: Array.isArray(ord.items)
                    ? ord.items.map((i: any) => ({
                        productName: formatString(i.productName || i.product?.name, "Product"),
                        quantity: i.quantity || 1,
                        price: i.price || 0,
                        originalPrice: i.originalPrice !== undefined ? i.originalPrice : (i.product?.price || i.price || 0),
                        hasDiscount: i.hasDiscount !== undefined ? i.hasDiscount : i.product?.hasDiscount,
                        netRate: i.netRate !== undefined ? i.netRate : i.product?.netRate,
                        displayNetRate: i.displayNetRate !== undefined ? i.displayNetRate : i.product?.displayNetRate,
                      }))
                    : [],
                }));

                const latestLocal = loadUserEnquiries(cleanPhone);
                const map = new Map<string, EnquiryItem>();
                latestLocal.forEach((item) => map.set(item.enquiryNumber, item));
                convertedBackend.forEach((item) => map.set(item.enquiryNumber, item));

                const merged = Array.from(map.values());
                setEnquiries(merged);
                localStorage.setItem(`user_saved_enquiries_${cleanPhone}`, JSON.stringify(merged));
                setCookie(`saiyogi_enquiries_${cleanPhone}`, JSON.stringify(merged), 30);
              }
            }
          })
          .catch(() => {});
      };

      fetchServerOrders();
      const interval = setInterval(fetchServerOrders, 4000);
      const onVisibilityChange = () => {
        if (!document.hidden) fetchServerOrders();
      };
      window.addEventListener("focus", fetchServerOrders);
      document.addEventListener("visibilitychange", onVisibilityChange);
      return () => {
        clearInterval(interval);
        window.removeEventListener("focus", fetchServerOrders);
        document.removeEventListener("visibilitychange", onVisibilityChange);
      };
    } else {
      setEnquiries([]);
    }
  }, [userPhone, isUserLoggedIn, settings.discountPercent]);

  const displayName = userName || getCookie("saiyogi_user_name") || localStorage.getItem("user_name") || "Customer";
  const displayPhone = userPhone || getCookie("saiyogi_user_phone") || localStorage.getItem("user_phone") || "-";

  const handleTabChange = (tab: "account" | "enquiry") => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  const handleDownloadEstimate = (enquiry: EnquiryItem) => {
    const pdfData: OrderData = {
      orderNumber: enquiry.enquiryNumber,
      customerName: formatString(enquiry.customerName, "Customer"),
      customerPhone: formatString(enquiry.customerPhone, userPhone || ""),
      customerEmail: formatString(enquiry.customerEmail, ""),
      customerTaxId: enquiry.customerTaxId || "",
      preferredTransport: enquiry.preferredTransport || "",
      deliveryAddress: formatAddress(enquiry.deliveryAddress),
      state: enquiry.state || "",
      district: enquiry.district || "",
      date: enquiry.date,
      subtotal: enquiry.subtotal || enquiry.total,
      discountPercent: enquiry.discountPercent !== undefined ? enquiry.discountPercent : settings.discountPercent,
      packingCharge: enquiry.packingCharge,
      gstAmount: enquiry.gstAmount,
      total: enquiry.total,
      items: Array.isArray(enquiry.items) ? enquiry.items.map((item: any) => ({
        productName: formatString(item.productName, "Product"),
        quantity: item.quantity || 1,
        price: item.price !== undefined ? item.price : 0,
        originalPrice: item.originalPrice !== undefined ? item.originalPrice : (item.price || 0),
        hasDiscount: item.hasDiscount,
        netRate: item.netRate,
        displayNetRate: item.displayNetRate,
      })) : [],
      siteName: settings.siteName,
      companyName: settings.billing?.companyName || settings.siteName,
      shopTagline: settings.billing?.tagline || "",
      siteAddress: settings.billing?.address || settings.contact?.address || "Sattur, Virudhunagar District, Tamil Nadu",
      sitePhone: settings.contact?.phone || "+91 95859 75756",
      siteEmail: settings.contact?.email || "contact@thulasicrackers.com",
      gstNumber: settings.billing?.gstNumber || "",
      hsnCode: settings.billing?.hsnCode || "3604",
      gstPercent: settings.billing?.gstPercent ?? 18,
      applyGst: Boolean(settings.billing?.applyGst),
      dispatchFrom: settings.billing?.dispatchFrom || "SIVAKASI",
      authorizedSignatory: settings.billing?.authorizedSignatory || "Authorized Signature",
    };

    toast.info("Generating estimate PDF...");
    downloadOrderReceiptPDF(pdfData);
  };
  return (
    <div className="min-h-screen flex flex-col bg-[#F7EFE3] font-sans text-[#35251F]">
      {/* Header */}
      <UserHeader />

      {/* Breadcrumb Header Bar */}
      <div className="bg-[#F7EFE3] border-b border-[#D8BD91]/50 py-3.5 px-4 sm:px-12">
        <div className="max-w-5xl mx-auto flex items-center gap-2 text-xs text-[#35251F]/70 font-medium">
          <Link to="/" className="hover:text-[#641626] transition-colors">
            Home
          </Link>
          <span>/</span>
          <span className="text-[#641626] font-bold">My Account</span>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 py-8 px-4 sm:px-12 max-w-5xl mx-auto w-full">
        {/* Navigation Tabs Bar */}
        <div className="flex items-center gap-3 border-b border-[#D8BD91]/60 mb-8">
          <button
            onClick={() => handleTabChange("account")}
            className={`pb-3 text-sm font-bold flex items-center gap-2 transition-colors cursor-pointer border-b-2 ${
              activeTab === "account"
                ? "border-[#641626] text-[#641626]"
                : "border-transparent text-[#35251F]/60 hover:text-[#641626]"
            }`}
          >
            <User className="w-4 h-4" />
            <span>Account Details</span>
          </button>
          <button
            onClick={() => handleTabChange("enquiry")}
            className={`pb-3 text-sm font-bold flex items-center gap-2 transition-colors cursor-pointer border-b-2 ${
              activeTab === "enquiry"
                ? "border-[#641626] text-[#641626]"
                : "border-transparent text-[#35251F]/60 hover:text-[#641626]"
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>My Enquiry</span>
          </button>
        </div>


        {activeTab === "account" ? (
          <div className="space-y-8">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#450D19] mb-6">
                My Account
              </h1>

              {/* User Account Details Table */}
              <div className="space-y-4 text-xs sm:text-sm text-[#35251F] font-medium max-w-2xl bg-white p-6 rounded-2xl border border-[#D8BD91]/60 shadow-2xs">
                <div className="grid grid-cols-12 items-center py-2 border-b border-[#D8BD91]/40 pb-3">
                  <span className="col-span-4 font-bold text-[#450D19]">Name</span>
                  <span className="col-span-1 text-center font-bold">:</span>
                  <span className="col-span-7 text-[#35251F] font-semibold">{displayName}</span>
                </div>

                <div className="grid grid-cols-12 items-center py-2 border-b border-[#D8BD91]/40 pb-3">
                  <span className="col-span-4 font-bold text-[#450D19]">Mobile Number</span>
                  <span className="col-span-1 text-center font-bold">:</span>
                  <span className="col-span-7 text-[#35251F] font-semibold">{displayPhone}</span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div>
            <h1 className="text-2xl sm:text-3xl font-medium text-[#450D19] mb-8">
              My Enquiry
            </h1>

            {!isUserLoggedIn && (
              <div className="mb-6 bg-white border border-[#D8BD91] text-[#35251F] p-4 rounded-2xl text-xs font-semibold flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xs">
                <div>
                  <span>ℹ️ Log in with your mobile number to view and track your active inquiries and download PDF receipts.</span>
                </div>
                <button
                  onClick={openLoginModal}
                  className="bg-[#641626] hover:bg-[#450D19] text-[#F7EFE3] text-xs font-bold px-4 py-2 rounded-xl transition-all shadow-md shrink-0 cursor-pointer uppercase tracking-wider"
                >
                  Login with Mobile
                </button>
              </div>
            )}

            {/* Enquiry Table */}
            <div className="overflow-x-auto bg-white rounded-lg border-b border-[#D8BD91]/60">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="border-b border-[#D8BD91] text-xs font-bold text-[#450D19] pb-3">
                    <th className="py-3 px-2 w-12 text-center">#</th>
                    <th className="py-3 px-4">Enquiry Number</th>
                    <th className="py-3 px-6 text-left">Total</th>
                    <th className="py-3 px-6 text-left">Status</th>
                    <th className="py-3 px-4 text-right"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D8BD91]/40 text-xs sm:text-sm">
                  {enquiries.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-12 text-center text-[#35251F]/50 font-medium">
                        No enquiries found.
                      </td>
                    </tr>
                  ) : (
                    enquiries.map((item, index) => (
                      <tr key={item.id || index} className="hover:bg-[#F7EFE3]/50 transition-colors">
                        <td className="py-4 px-2 text-center text-[#35251F]/65 font-medium">
                          {index + 1}
                        </td>
                        <td className="py-4 px-4">
                          <div className="font-semibold text-[#35251F]">{item.enquiryNumber}</div>
                          <div className="text-[11px] text-[#641626] font-medium mt-0.5">
                            {item.date}
                          </div>
                        </td>
                        <td className="py-4 px-6 font-bold text-[#641626]">
                          ₹ {item.total.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                        </td>
                        <td className="py-4 px-6">
                          <span className={
                            item.status === 'Shipped'
                              ? 'bg-[#641626] text-[#F7EFE3] border border-[#641626] text-xs font-black px-2.5 py-1 rounded-full inline-flex items-center gap-1 shadow-2xs'
                              : item.status === 'Approved'
                              ? 'bg-[#D8BD91]/30 text-[#450D19] border border-[#D8BD91] text-xs font-black px-2.5 py-1 rounded-full inline-flex items-center gap-1 shadow-2xs'
                              : 'bg-[#F7EFE3] text-[#35251F] border border-[#D8BD91]/70 text-xs font-bold px-2.5 py-1 rounded-full inline-flex items-center gap-1 shadow-2xs'
                          }>
                            {item.status === 'Shipped' ? '🚚 Shipped' : item.status === 'Approved' ? '✓ Approved' : item.status || 'Pending'}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-right">
                          <div className="flex items-center justify-end gap-3 text-xs">
                            <button
                              onClick={() => setSelectedEnquiry(item)}
                              className="text-[#641626] hover:text-[#450D19] font-medium cursor-pointer flex items-center gap-1 transition-colors"
                            >
                              View
                            </button>
                            <button
                              onClick={() => handleDownloadEstimate(item)}
                              className="text-[#641626] hover:text-[#450D19] font-medium cursor-pointer flex items-center gap-1 transition-colors"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              <span>Estimate</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Enquiry Details Modal */}
      {selectedEnquiry && (
        <Dialog open={!!selectedEnquiry} onOpenChange={() => setSelectedEnquiry(null)}>
          <DialogContent className="sm:max-w-lg p-6 bg-[#F7EFE3] border border-[#D8BD91] rounded-2xl">
            <DialogHeader className="border-b border-[#D8BD91]/60 pb-3">
              <DialogTitle className="text-lg font-bold text-[#450D19] flex items-center justify-between">
                <span>Enquiry #{selectedEnquiry.enquiryNumber}</span>
                <span className="text-xs bg-[#641626] text-[#D8BD91] font-bold px-2.5 py-1 rounded-full border border-[#D8BD91]/50">
                  {selectedEnquiry.status}
                </span>
              </DialogTitle>
              <p className="text-xs text-[#35251F]/70 mt-1">Date: {selectedEnquiry.date}</p>
            </DialogHeader>

            <div className="space-y-4 py-2 text-xs">
              <div className="bg-white p-3.5 rounded-xl space-y-1.5 text-[#35251F] border border-[#D8BD91]/50">
                <div><strong className="text-[#450D19]">Name:</strong> {formatString(selectedEnquiry.customerName, "Customer")}</div>
                <div><strong className="text-[#450D19]">Phone:</strong> {formatString(selectedEnquiry.customerPhone, "-")}</div>
                <div><strong className="text-[#450D19]">Delivery Address:</strong> {formatAddress(selectedEnquiry.deliveryAddress)}</div>
              </div>

              <div>
                <h4 className="font-bold text-[#450D19] mb-2 uppercase text-[11px] tracking-wider">Enquired Products</h4>
                <div className="space-y-2 border border-[#D8BD91]/60 bg-white rounded-xl p-3 max-h-48 overflow-y-auto">
                  {(Array.isArray(selectedEnquiry.items) ? selectedEnquiry.items : []).length === 0 ? (
                    <div className="text-gray-400 italic py-2 text-center">No item breakdown available</div>
                  ) : (
                    (Array.isArray(selectedEnquiry.items) ? selectedEnquiry.items : []).map((prod, idx) => (
                      <div key={idx} className="flex justify-between items-center text-xs pb-1.5 border-b border-gray-50 last:border-0 last:pb-0">
                        <div>
                          <span className="font-semibold text-[#35251F]">{formatString(prod.productName, "Product")}</span>
                          <span className="text-[#35251F]/55 ml-2">x {prod.quantity || 1}</span>
                        </div>
                        <span className="font-bold text-[#450D19]">₹ {((prod.price || 0) * (prod.quantity || 1)).toLocaleString("en-IN")}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="flex justify-between items-center pt-2 border-t border-[#D8BD91]/60 text-sm">
                <span className="font-bold text-[#35251F]">Grand Total:</span>
                <span className="font-black text-[#641626] text-base">
                  ₹ {selectedEnquiry.total.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-3">
              <button
                onClick={() => setSelectedEnquiry(null)}
                className="px-4 py-2 bg-white border border-[#D8BD91] hover:bg-[#D8BD91]/25 text-[#35251F] rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                Close
              </button>
              <button
                onClick={() => handleDownloadEstimate(selectedEnquiry)}
                className="px-4 py-2 bg-[#641626] hover:bg-[#450D19] text-[#F7EFE3] rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <FileText className="w-4 h-4" />
                <span>Download Estimate</span>
              </button>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Footer */}
      <UserFooter />
    </div>
  );
};

export default MyAccount;
