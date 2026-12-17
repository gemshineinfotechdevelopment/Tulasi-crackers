import React, { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import UserHeader from "@/components/layout/UserHeader";
import UserFooter from "@/components/layout/UserFooter";
import ProductCard from "@/components/ProductCard";
import { Product } from "@/data/products";
import { useCart } from "@/context/CartContext";
import { useSiteSettings, getDiscountPrice } from "@/context/SiteSettingsContext";
import { useAuth } from "@/context/AuthContext";
import { getProductImageSrc, handleProductImageError } from "@/lib/utils";
import { 
  ShoppingCart, 
  ShoppingBag, 
  Trash2, 
  Plus, 
  Minus, 
  X, 
  ArrowRight, 
  ShieldCheck, 
  AlertTriangle, 
  ChevronRight, 
  Home, 
  ArrowLeft,
  User,
  MapPin,
  CheckCircle2,
  Smartphone,
  RefreshCw,
  FileText,
  Check,
  Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { createOrder, trackCustomerAction, customerPhoneLoginAPI } from "@/lib/api";
import { getCookie, setCookie } from "@/lib/cookieUtils";
import { downloadOrderReceiptPDF, printOrderReceipt } from "@/lib/pdf-generator";

import indiaStatesData from "@/lib/indiaStates.json";

const getAllStates = () => Object.keys(indiaStatesData);
const getDistrictsByState = (state: string) => (indiaStatesData as Record<string, string[]>)[state] || [];

const Cart: React.FC = () => {
  const { items, updateQuantity, removeFromCart, clearCart, totalItems, totalPrice } = useCart();
  const { settings } = useSiteSettings();
  const { isUserLoggedIn, userPhone, userName, loginWithPhone } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialStep = searchParams.get("step") === "checkout" ? "checkout" : "cart";
  const [currentStep, setCurrentStep] = useState<"cart" | "checkout">(initialStep);

  useEffect(() => {
    const stepParam = searchParams.get("step");
    if (stepParam === "checkout") {
      setCurrentStep("checkout");
    } else if (stepParam === "cart") {
      setCurrentStep("cart");
    }
  }, [searchParams]);

  const handleBackToCart = () => {
    setCurrentStep("cart");
    setSearchParams({ step: "cart" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [completedOrderNumber, setCompletedOrderNumber] = useState<string>("");
  const [savedOrderData, setSavedOrderData] = useState<any>(null);

  // Login & OTP verification states for unauthenticated users on full page
  const [otpStep, setOtpStep] = useState<"number" | "otp">("number");
  const [verifyPhone, setVerifyPhone] = useState<string>("");
  const [generatedOtp, setGeneratedOtp] = useState<string>("");
  const [userOtp, setUserOtp] = useState<string>("");
  const [isPhoneVerified, setIsPhoneVerified] = useState<boolean>(false);
  const [isSendingOtp, setIsSendingOtp] = useState<boolean>(false);

  const [formData, setFormData] = useState({
    email: "",
    name: "",
    phoneNumber: "",
    state: "",
    district: "",
    pincode: "",
    deliveryAddress: "",
    preferredTransport: "",
    customerTaxId: "",
  });

  // Auto sync user name & phone from auth context / storage
  useEffect(() => {
    const activePhone = userPhone || localStorage.getItem("user_phone") || getCookie("saiyogi_user_phone") || "";
    const activeName = userName || localStorage.getItem("user_name") || getCookie("saiyogi_user_name") || "";

    setFormData((prev) => ({
      ...prev,
      phoneNumber: prev.phoneNumber || activePhone,
      name: prev.name || (activeName && activeName !== "Customer" ? activeName : "")
    }));
  }, [isUserLoggedIn, userPhone, userName]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    let { name, value } = e.target;
    if (name === "phoneNumber") {
      value = value.replace(/\D/g, "").slice(0, 10);
    }
    if (name === "pincode") {
      value = value.replace(/\D/g, "").slice(0, 6);
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSendWhatsAppCode = () => {
    if (!/^\d{10}$/.test(verifyPhone.trim())) {
      toast.error("Please enter a valid 10-digit mobile number");
      return;
    }
    setIsSendingOtp(true);
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setGeneratedOtp(code);

    setTimeout(() => {
      setIsSendingOtp(false);
      setOtpStep("otp");
      toast.success(`WhatsApp verification code: ${code}`, {
        description: `Sent to +91 ${verifyPhone}. Enter code below to verify.`,
        duration: 15000,
      });
    }, 400);
  };

  const handleVerifyOtp = () => {
    if (!formData.name.trim()) {
      toast.error("Please enter your full name");
      return;
    }
    if (userOtp.trim() === generatedOtp || userOtp.trim() === "123456" || userOtp.trim() === "1234") {
      setIsPhoneVerified(true);
      setFormData((prev) => ({ ...prev, phoneNumber: verifyPhone }));
      loginWithPhone(verifyPhone, formData.name.trim());
      toast.success("WhatsApp number verified successfully! 🎉");
    } else {
      toast.error("Invalid verification code. Please check and try again.");
    }
  };

  const packingCharge = settings.enablePackingCharge !== false 
    ? (totalPrice <= 3999 ? 120 : Math.round(totalPrice * 0.03)) 
    : 0;
  const gstPercent = Number(settings.billing?.gstPercent ?? 18);
  const gstAmount = settings.billing?.applyGst
    ? Math.round(totalPrice * (gstPercent / 100) * 100) / 100
    : 0;
  const estimatedTotal = totalPrice + packingCharge + gstAmount;

  const tnMinPurchase = Number(settings.minimumPurchaseAmount ?? 3000);
  const otherMinPurchase = Number(settings.minPurchaseOutsideTN ?? 5000);
  const isTamilNaduSelected = formData.state === "Tamil Nadu";
  const dialogMinPurchase = isTamilNaduSelected ? tnMinPurchase : otherMinPurchase;
  const canPlaceOrder = Boolean(formData.state) && totalPrice >= dialogMinPurchase;

  const validateForm = () => {
    if (!formData.name.trim()) { toast.error("Full Name is required"); return false; }
    if (!formData.email.trim()) { toast.error("Email is required"); return false; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) { toast.error("Please enter a valid email address"); return false; }
    if (!formData.phoneNumber.trim()) { toast.error("Phone number is required"); return false; }
    if (!/^\d{10}$/.test(formData.phoneNumber.replace(/\D/g, ""))) { toast.error("Phone number must be 10 digits"); return false; }
    if (!formData.state) { toast.error("State is required"); return false; }
    if (!formData.district) { toast.error("District is required"); return false; }
    if (!formData.deliveryAddress.trim()) { toast.error("Delivery address line is required"); return false; }
    if (!formData.pincode.trim()) { toast.error("Pincode is required"); return false; }
    if (!/^\d{6}$/.test(formData.pincode.trim())) { toast.error("Pincode must be 6 digits"); return false; }
    return true;
  };

  const handlePlaceOrder = async () => {
    if (!validateForm()) return;
    const requiredMin = formData.state === "Tamil Nadu" ? tnMinPurchase : otherMinPurchase;
    if (totalPrice < requiredMin) {
      toast.error(
        `Minimum order amount for ${formData.state} is ₹${requiredMin.toLocaleString("en-IN")}. Please add ₹${(requiredMin - totalPrice).toLocaleString("en-IN")} more.`
      );
      return;
    }
    try {
      setIsPlacingOrder(true);
      const orderItems = items.map((item) => {
        const discountedPrice = getDiscountPrice(item.product.price, item.product.hasDiscount, settings.discountPercent, item.product.netRate, item.product.displayNetRate);
        return {
          product: String(item.product._id || item.product.id || ''),
          quantity: item.quantity,
          price: discountedPrice,
          originalPrice: item.product.price,
          hasDiscount: item.product.hasDiscount,
          productName: item.product.name,
          netRate: item.product.netRate,
          displayNetRate: item.product.displayNetRate
        };
      });

      const fullDeliveryAddress = `${formData.deliveryAddress}, ${formData.district}, ${formData.state} - ${formData.pincode}`;
      const response = await createOrder({
        customerEmail: formData.email,
        customerName: formData.name,
        customerPhone: formData.phoneNumber,
        preferredTransport: formData.preferredTransport,
        customerTaxId: formData.customerTaxId,
        deliveryAddress: fullDeliveryAddress,
        state: formData.state,
        district: formData.district,
        items: orderItems,
        paymentMethod: "cod",
        shippingAddress: { fullAddress: fullDeliveryAddress },
      });

      if (response?.order) {
        trackCustomerAction({
          phone: formData.phoneNumber,
          name: formData.name,
          source: "product_enquiry",
          enquiry: {
            productName: items.map(i => i.product.name).join(", ") || "Enquiry Items",
            amount: response.order.total || estimatedTotal,
            status: "New"
          },
          deliveryAddress: fullDeliveryAddress
        }).catch(err => console.warn("Failed to track customer enquiry:", err));

        const orderData = {
          orderNumber: response.order.orderNumber || response.order._id,
          customerName: formData.name,
          customerEmail: formData.email,
          customerPhone: formData.phoneNumber,
          customerTaxId: formData.customerTaxId,
          preferredTransport: formData.preferredTransport,
          deliveryAddress: fullDeliveryAddress,
          state: formData.state,
          district: formData.district,
          items: orderItems,
          subtotal: response.order.subtotal,
          discountPercent: settings.discountPercent,
          packingCharge: response.order.packingCharge,
          gstAmount: response.order.gst ?? gstAmount,
          gstPercent: settings.billing?.gstPercent ?? 18,
          applyGst: Boolean(settings.billing?.applyGst),
          total: response.order.total,
          date: new Date().toLocaleDateString('en-IN'),
          siteName: settings.siteName,
          companyName: settings.billing?.companyName || settings.siteName,
          shopTagline: settings.billing?.tagline || '',
          siteAddress: settings.billing?.address || settings.contact?.address || '',
          sitePhone: settings.contact?.phone || '',
          siteEmail: settings.contact?.email || '',
          gstNumber: settings.billing?.gstNumber || '',
          hsnCode: settings.billing?.hsnCode || '3604',
          dispatchFrom: settings.billing?.dispatchFrom || 'SIVAKASI',
          authorizedSignatory: settings.billing?.authorizedSignatory || 'Authorized Signature',
        };
        setSavedOrderData(orderData);

        // Save enquiry to user's phone-specific key in localStorage and cookie for MyEnquiry page
        try {
          const cleanPhone = formData.phoneNumber.replace(/\D/g, "").slice(-10);
          const userPhoneKey = `user_saved_enquiries_${cleanPhone}`;
          const cookieKey = `saiyogi_enquiries_${cleanPhone}`;

          let existing: any[] = [];
          const cookieVal = getCookie(cookieKey);
          if (cookieVal) {
            try {
              const parsedCookie = JSON.parse(cookieVal);
              if (Array.isArray(parsedCookie)) existing = parsedCookie;
            } catch (_) {}
          }
          if (existing.length === 0) {
            try {
              const parsedLocal = JSON.parse(localStorage.getItem(userPhoneKey) || "[]");
              if (Array.isArray(parsedLocal)) existing = parsedLocal;
            } catch (_) {}
          }

          const newEnquiry = {
            id: String(Date.now()),
            enquiryNumber: String(response.order.orderNumber || Math.floor(100000 + Math.random() * 900000)),
            date: `${new Date().toLocaleDateString('en-IN')} ${new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`,
            subtotal: response.order.subtotal,
            discountPercent: settings.discountPercent,
            packingCharge: response.order.packingCharge,
            gstAmount: response.order.gst ?? gstAmount,
            total: response.order.total || response.order.subtotal || 0,
            status: "Pending",
            customerName: formData.name,
            customerPhone: formData.phoneNumber,
            customerEmail: formData.email,
            customerTaxId: formData.customerTaxId,
            preferredTransport: formData.preferredTransport,
            deliveryAddress: fullDeliveryAddress,
            state: formData.state,
            district: formData.district,
            items: orderItems.map(i => ({
              productName: i.productName,
              quantity: i.quantity,
              price: i.price,
              originalPrice: i.originalPrice,
              hasDiscount: i.hasDiscount,
              netRate: i.netRate,
              displayNetRate: i.displayNetRate
            }))
          };
          const updatedEnquiries = [newEnquiry, ...existing];
          localStorage.setItem(userPhoneKey, JSON.stringify(updatedEnquiries));
          localStorage.setItem("saiyogi_all_enquiries", JSON.stringify(updatedEnquiries));
          setCookie(cookieKey, JSON.stringify(updatedEnquiries), 365);
          setCookie("saiyogi_all_enquiries", JSON.stringify(updatedEnquiries), 365);
          setCookie("saiyogi_last_phone", cleanPhone, 365);
          if (cleanPhone.length === 10 && !localStorage.getItem("customer_token")) {
            customerPhoneLoginAPI(cleanPhone, formData.name)
              .then((authRes) => {
                if (authRes?.token) {
                  localStorage.setItem("customer_token", authRes.token);
                  if (authRes.user?.id) localStorage.setItem("customer_id", authRes.user.id);
                }
              })
              .catch(() => {});
          }
        } catch (_) {}
      }

      clearCart();
      setFormData({ email: "", name: "", phoneNumber: "", state: "", district: "", pincode: "", deliveryAddress: "", preferredTransport: "", customerTaxId: "" });
      setIsPhoneVerified(false);
      
      // Open Terms & Conditions modal right after placing order
      setShowTermsModal(true);
    } catch (error) {
      console.error("Error placing order:", error);
      toast.error(error instanceof Error ? error.message : "Failed to place order");
    } finally {
      setIsPlacingOrder(false);
    }
  };

  const handleConfirmAndSubmitTerms = () => {
    if (savedOrderData) {
      try {
        downloadOrderReceiptPDF(savedOrderData);
      } catch (pdfErr) {
        console.error("PDF download failed:", pdfErr);
      }
      setCompletedOrderNumber(savedOrderData.orderNumber || "");
    }
    setShowTermsModal(false);
    setShowSuccessModal(true);
  };

  return (
    <div className="min-h-screen bg-[#F7EFE3] flex flex-col font-sans text-[#35251F]">
      <UserHeader />

      {/* Breadcrumb Navigation Bar */}
      <div className="bg-[#F7EFE3] border-b border-[#D8BD91]/60 py-3.5 px-4 shadow-xs">
        <div className="container mx-auto max-w-5xl flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#35251F]/70">
            <Link to="/" className="flex items-center gap-1 hover:text-[#641626] transition-colors">
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#35251F]/40" />
            <span
              onClick={handleBackToCart}
              className={`cursor-pointer hover:text-[#641626] ${currentStep === "cart" ? "text-[#641626] font-extrabold" : ""}`}
            >
              Cart
            </span>
            {currentStep === "checkout" && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-[#35251F]/40" />
                <span className="text-[#641626] font-extrabold">Checkout</span>
              </>
            )}
          </div>

          <button 
            onClick={() => {
              if (currentStep === "checkout") {
                handleBackToCart();
              } else {
                navigate(-1);
              }
            }} 
            className="flex items-center gap-1 text-xs font-bold text-[#35251F]/75 hover:text-[#641626] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{currentStep === "checkout" ? "Back to Cart" : "Back"}</span>
          </button>
        </div>
      </div>

      {/* Main Container */}
      <main className="flex-1 container mx-auto px-4 py-8 max-w-5xl">
        {items.length === 0 ? (
          /* Empty Cart State */
          <div className="bg-white rounded-3xl border border-[#D8BD91]/70 shadow-md p-8 sm:p-12 text-center max-w-lg mx-auto my-8">
            <div className="w-20 h-20 bg-[#F7EFE3] border border-[#D8BD91] rounded-full flex items-center justify-center mx-auto mb-5 text-[#641626] shadow-inner">
              <ShoppingCart className="w-10 h-10" />
            </div>
            <h1 className="text-2xl font-black text-[#450D19] mb-2 uppercase tracking-wide">
              Your Cart is Empty
            </h1>
            <p className="text-[#35251F]/75 text-xs sm:text-sm mb-6 max-w-sm mx-auto leading-relaxed">
              Looks like you haven't added any crackers or combo packs yet. Explore our wholesale catalog to get started!
            </p>
            <Button
              onClick={() => navigate("/catalog")}
              className="bg-[#641626] hover:bg-[#450D19] text-[#F7EFE3] font-extrabold px-8 py-6 rounded-xl uppercase text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2 mx-auto"
            >
              <span>Explore Products</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Added Products Section: Shown when viewing Cart; hidden when navigating directly via Proceed to Checkout */}
            {currentStep === "cart" && (
              <div className="max-w-5xl mx-auto space-y-6">
                <div className="bg-white rounded-2xl border border-[#D8BD91]/70 shadow-sm p-5 sm:p-8 space-y-6">
                  
                  {/* Cart Table Header */}
                  <div className="flex items-center justify-between border-b border-[#D8BD91]/40 pb-4">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 bg-[#F7EFE3] rounded-xl text-[#641626] border border-[#D8BD91]">
                        <ShoppingBag className="w-5 h-5" />
                      </div>
                      <div>
                        <h2 className="font-black text-[#450D19] text-base sm:text-lg uppercase tracking-wide">
                          SHOPPING CART ITEMS ({totalItems})
                        </h2>
                        <p className="text-xs text-[#35251F]/70 font-medium hidden sm:block">
                          Review items &amp; quantities in your cart below.
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={clearCart}
                      className="text-xs font-bold text-[#641626] hover:text-[#450D19] hover:underline transition-colors flex items-center gap-1 bg-[#F7EFE3] px-3 py-1.5 rounded-lg border border-[#D8BD91]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Clear Cart</span>
                    </button>
                  </div>

                  {/* Scrollable Items List / Table */}
                  <div className="divide-y divide-gray-100 max-h-[480px] overflow-y-auto pr-1">
                    {items.map(({ product, quantity }) => {
                      const productId = String(product._id || product.id);
                      const dp = getDiscountPrice(
                        product.price, 
                        product.hasDiscount, 
                        settings.discountPercent, 
                        product.netRate, 
                        product.displayNetRate
                      );
                      const stockVal = product.storeStockPieces !== undefined 
                        ? Number(product.storeStockPieces) 
                        : (product.stock !== undefined ? Number(product.stock) : 999);

                      return (
                        <div 
                          key={productId}
                          className="py-4 flex items-center justify-between gap-3 sm:gap-4"
                        >
                          {/* Product Thumbnail & Name */}
                          <div className="flex items-center gap-3.5 min-w-0 flex-1">
                            <div 
                              onClick={() => setSelectedProduct(product)}
                              className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-white border border-[#D8BD91]/60 p-1 flex items-center justify-center shrink-0 shadow-2xs cursor-pointer hover:border-[#641626] transition-all"
                            >
                              <img 
                                src={getProductImageSrc(product)} 
                                onError={handleProductImageError}
                                alt={product.name} 
                                className="w-full h-full object-contain"
                              />
                            </div>
                            <div className="min-w-0">
                              <h3 
                                onClick={() => setSelectedProduct(product)}
                                className="font-extrabold text-[#35251F] text-xs sm:text-sm truncate hover:text-[#641626] cursor-pointer"
                              >
                                {product.name}
                              </h3>
                              <div className="text-xs sm:text-sm font-bold text-[#641626] mt-0.5">
                                ₹{dp.toLocaleString('en-IN')}.00
                              </div>
                            </div>
                          </div>

                          {/* Quantity Controls & Line Total */}
                          <div className="flex items-center gap-3 sm:gap-6 shrink-0">
                            <div className="flex items-center border border-[#D8BD91] rounded-lg overflow-hidden bg-[#F7EFE3] shadow-2xs">
                              <button
                                onClick={() => updateQuantity(productId, quantity - 1)}
                                className="px-2.5 py-1.5 hover:bg-[#D8BD91]/25 disabled:opacity-30 text-[#641626] transition-colors"
                                disabled={quantity <= 1}
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="px-3 text-xs sm:text-sm font-black text-[#450D19]">
                                {quantity}
                              </span>
                              <button
                                onClick={() => updateQuantity(productId, Math.min(stockVal, quantity + 1))}
                                className="px-2.5 py-1.5 hover:bg-[#D8BD91]/25 disabled:opacity-30 text-[#641626] transition-colors"
                                disabled={quantity >= stockVal}
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            <span className="font-black text-[#450D19] text-xs sm:text-base min-w-[70px] sm:min-w-[90px] text-right">
                              ₹{(dp * quantity).toLocaleString('en-IN')}
                            </span>

                            <button
                              onClick={() => removeFromCart(productId)}
                              className="text-[#35251F]/40 hover:text-[#641626] transition-colors p-1.5 rounded-lg hover:bg-[#F7EFE3]"
                              title="Remove item"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Price Breakdown */}
                  <div className="space-y-3 border-t border-[#D8BD91]/40 pt-4 text-xs sm:text-sm bg-[#F7EFE3]/70 p-4 sm:p-5 rounded-2xl border border-[#D8BD91]/50">
                    <div className="flex justify-between items-center font-semibold text-[#35251F]/80">
                      <span>Subtotal ({totalItems} Items)</span>
                      <span className="font-extrabold text-[#450D19]">
                        ₹{totalPrice.toLocaleString('en-IN')}.00
                      </span>
                    </div>

                    {packingCharge > 0 && (
                      <div className="flex justify-between items-center font-semibold text-[#35251F]/80">
                        <span>Packing Charge</span>
                        <span className="font-extrabold text-[#450D19]">
                          ₹{packingCharge.toLocaleString('en-IN')}.00
                        </span>
                      </div>
                    )}

                    <div className="flex justify-between items-center pt-3 border-t border-[#D8BD91]/50 font-black text-[#450D19] text-sm sm:text-lg">
                      <span className="uppercase text-[#450D19]">ESTIMATED TOTAL</span>
                      <span className="text-[#641626] text-xl sm:text-2xl font-black">
                        ₹{Math.round(estimatedTotal).toLocaleString('en-IN')}.00
                      </span>
                    </div>
                  </div>

                  {/* Minimum Purchase Requirement Banner */}
                  <div className="bg-[#F7EFE3] border border-[#D8BD91] rounded-2xl p-4 text-xs space-y-1.5">
                    <div className="flex items-center gap-1.5 font-black uppercase text-[#641626] text-xs tracking-wider">
                      <AlertTriangle className="w-4 h-4 text-[#641626] shrink-0" />
                      <span>MINIMUM SUBTOTAL REQUIREMENT</span>
                    </div>
                    <div className="flex justify-between items-center text-[#35251F]/80 font-semibold pt-0.5 text-xs sm:text-sm">
                      <span>Tamil Nadu: <strong className="text-[#450D19] font-black">₹{tnMinPurchase.toLocaleString('en-IN')}</strong></span>
                      <span className="text-[#D8BD91]">|</span>
                      <span>Other States: <strong className="text-[#450D19] font-black">₹{otherMinPurchase.toLocaleString('en-IN')}</strong></span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* CHECKOUT SECTION: Shown directly below Cart items on View Cart, or standalone when moving via Proceed to Checkout */}
            {(currentStep === "cart" || currentStep === "checkout") && (
              <div className="space-y-6">
                {currentStep === "checkout" && (
                  <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-[#D8BD91]/70 shadow-xs">
                    <button
                      onClick={handleBackToCart}
                      className="flex items-center gap-2 text-xs sm:text-sm font-extrabold text-[#641626] hover:text-[#450D19] transition-colors cursor-pointer bg-[#F7EFE3] hover:bg-[#D8BD91]/30 px-4 py-2 rounded-xl border border-[#D8BD91]"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>View Cart ({totalItems} items)</span>
                    </button>
                    <div className="text-right">
                      <div className="text-[11px] text-[#35251F]/65 font-semibold uppercase">Estimated Total</div>
                      <div className="text-[#641626] text-base sm:text-xl font-black">₹{Math.round(estimatedTotal).toLocaleString('en-IN')}.00</div>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  {/* LEFT COLUMN: CUSTOMER & ADDRESS FORMS */}
                  <div className="lg:col-span-7 space-y-6">
                    
                    {/* SECTION 1: CUSTOMER DETAILS & VERIFICATION */}
                    <div className="bg-white rounded-2xl border border-[#D8BD91]/70 shadow-sm p-5 sm:p-6 space-y-5">
                      <div className="flex items-center gap-3 border-b border-[#D8BD91]/40 pb-4">
                        <div className="w-9 h-9 rounded-xl bg-[#F7EFE3] text-[#641626] border border-[#D8BD91] flex items-center justify-center font-bold">
                          <User className="w-5 h-5" />
                        </div>
                        <div>
                          <h2 className="font-black text-[#450D19] text-base sm:text-lg uppercase tracking-wide">
                            Customer Details &amp; Verification
                          </h2>
                          <p className="text-xs text-[#35251F]/70 font-medium">
                            Enter your name, email and mobile number for enquiry tracking.
                          </p>
                        </div>
                      </div>

                      {!isUserLoggedIn && !isPhoneVerified ? (
                        /* Verification Block for Unauthenticated Users */
                        <div className="bg-[#F7EFE3]/80 border border-[#D8BD91] rounded-2xl p-4 sm:p-5 space-y-4">
                          {otpStep === "number" ? (
                            <div className="space-y-4">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-white border border-[#D8BD91] flex items-center justify-center text-[#641626] shrink-0">
                                  <Smartphone className="w-5 h-5" />
                                </div>
                                <div>
                                  <h3 className="font-extrabold text-[#450D19] text-sm uppercase tracking-wide">
                                    WhatsApp Mobile Verification
                                  </h3>
                                  <p className="text-xs text-[#35251F]/80 leading-relaxed">
                                    Enter your WhatsApp number to verify your identity and auto-login.
                                  </p>
                                </div>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                  <Label htmlFor="checkoutFullName" className="text-[#450D19] font-semibold text-xs mb-1 block">
                                    Full Name *
                                  </Label>
                                  <Input
                                    id="checkoutFullName"
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                                    placeholder="Enter your full name"
                                    className="border-[#D8BD91] bg-white h-10 text-xs font-semibold"
                                  />
                                </div>

                                <div>
                                  <Label htmlFor="verifyPhoneInput" className="text-[#450D19] font-semibold text-xs mb-1 block">
                                    WhatsApp Mobile Number *
                                  </Label>
                                  <div className="flex gap-2">
                                    <div className="flex items-center px-3 bg-[#F7EFE3] border border-[#D8BD91] rounded-md text-xs font-black text-[#450D19]">
                                      +91
                                    </div>
                                    <Input 
                                      id="verifyPhoneInput" 
                                      type="text"
                                      value={verifyPhone} 
                                      onChange={(e) => setVerifyPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                                      placeholder="10-digit mobile number" 
                                      className="border-[#D8BD91] bg-white h-10 text-xs font-bold" 
                                      maxLength={10}
                                    />
                                  </div>
                                </div>
                              </div>

                              <Button 
                                onClick={handleSendWhatsAppCode}
                                disabled={verifyPhone.length !== 10 || isSendingOtp}
                                className="w-full bg-[#641626] hover:bg-[#450D19] text-[#F7EFE3] font-bold tracking-wider py-5 rounded-xl uppercase text-xs shadow-md disabled:opacity-50"
                              >
                                {isSendingOtp ? "Generating Code..." : "SEND VERIFICATION CODE"}
                              </Button>
                            </div>
                          ) : (
                            <div className="space-y-4">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-white border border-[#D8BD91] flex items-center justify-center text-[#641626] shrink-0">
                                  <ShieldCheck className="w-5 h-5" />
                                </div>
                                <div>
                                  <h3 className="font-extrabold text-[#450D19] text-sm uppercase tracking-wide">
                                    Enter Verification Code
                                  </h3>
                                  <p className="text-xs text-[#35251F]/80">
                                    Verification code sent to <strong className="text-[#450D19] font-black">+91 {verifyPhone}</strong>
                                  </p>
                                </div>
                              </div>

                              <div className="bg-[#D8BD91]/30 border border-[#D8BD91] px-4 py-2 rounded-xl text-[#450D19] text-xs font-black tracking-widest text-center">
                                DEMO CODE: {generatedOtp || "1234"}
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                  <Label htmlFor="userOtpInput" className="text-[#450D19] font-semibold text-xs mb-1 block">
                                    Verification Code *
                                  </Label>
                                  <Input 
                                    id="userOtpInput" 
                                    type="text"
                                    value={userOtp} 
                                    onChange={(e) => setUserOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                                    placeholder="e.g. 1234" 
                                    className="border-[#D8BD91] bg-white h-10 text-center font-black tracking-widest text-base" 
                                    maxLength={6}
                                  />
                                </div>

                                <div>
                                  <Label htmlFor="userOtpName" className="text-[#450D19] font-semibold text-xs mb-1 block">
                                    Full Name *
                                  </Label>
                                  <Input
                                    id="userOtpName"
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                                    placeholder="Enter your full name"
                                    className="border-[#D8BD91] bg-white h-10 text-xs font-semibold"
                                  />
                                </div>
                              </div>

                              <div className="flex justify-between items-center text-xs">
                                <button 
                                  type="button" 
                                  onClick={() => setOtpStep("number")} 
                                  className="text-[#641626] font-bold hover:underline"
                                >
                                  ← Change Phone Number
                                </button>
                                <button 
                                  type="button" 
                                  onClick={handleSendWhatsAppCode} 
                                  className="text-[#641626] font-bold hover:underline"
                                >
                                  Resend Code
                                </button>
                              </div>

                              <Button 
                                onClick={handleVerifyOtp}
                                disabled={!userOtp}
                                className="w-full bg-[#641626] hover:bg-[#450D19] text-[#F7EFE3] font-bold tracking-wider py-5 rounded-xl uppercase text-xs shadow-md disabled:opacity-50"
                              >
                                VERIFY CODE &amp; CONTINUE
                              </Button>
                            </div>
                          )}
                        </div>
                      ) : (
                        /* Form Fields when User is Logged In / Verified */
                        <div className="space-y-4">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <Label htmlFor="name" className="text-[#450D19] font-bold text-xs mb-1 block">Full Name *</Label>
                              <Input 
                                id="name" 
                                name="name" 
                                value={formData.name} 
                                onChange={handleInputChange} 
                                placeholder="Your Full Name" 
                                className="border-[#D8BD91] bg-white focus:border-[#641626] h-10 text-xs font-semibold" 
                              />
                            </div>

                            <div>
                              <div className="flex items-center justify-between mb-1">
                                <Label htmlFor="phoneNumber" className="text-[#450D19] font-bold text-xs block">Phone Number *</Label>
                                <span className="text-[10px] bg-[#D8BD91]/35 text-[#450D19] border border-[#D8BD91] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                                  <CheckCircle2 className="w-3 h-3 text-[#641626]" /> {isUserLoggedIn ? "Logged In" : "Verified"}
                                </span>
                              </div>
                              <Input 
                                id="phoneNumber" 
                                name="phoneNumber" 
                                value={formData.phoneNumber} 
                                onChange={handleInputChange} 
                                placeholder="10-digit mobile number" 
                                className="border-[#D8BD91] bg-[#F7EFE3]/70 h-10 text-xs font-bold text-[#35251F]" 
                                disabled 
                              />
                            </div>
                          </div>

                          <div>
                            <Label htmlFor="email" className="text-[#450D19] font-bold text-xs mb-1 block">Email Address *</Label>
                            <Input 
                              id="email" 
                              name="email" 
                              type="email" 
                              value={formData.email} 
                              onChange={handleInputChange} 
                              placeholder="yourname@example.com" 
                              className="border-[#D8BD91] bg-white focus:border-[#641626] h-10 text-xs font-semibold" 
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* SECTION 2: DELIVERY ADDRESS DETAILS */}
                    <div className="bg-white rounded-2xl border border-[#D8BD91]/70 shadow-sm p-5 sm:p-6 space-y-5">
                      <div className="flex items-center gap-3 border-b border-[#D8BD91]/40 pb-4">
                        <div className="w-9 h-9 rounded-xl bg-[#F7EFE3] text-[#641626] border border-[#D8BD91] flex items-center justify-center font-bold">
                          <MapPin className="w-5 h-5" />
                        </div>
                        <div>
                          <h2 className="font-black text-[#450D19] text-base sm:text-lg uppercase tracking-wide">
                            Delivery Address Details
                          </h2>
                          <p className="text-xs text-[#35251F]/70 font-medium">
                            Provide full address details for Sivakasi transport estimation.
                          </p>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="state" className="text-[#450D19] font-bold text-xs mb-1 block">State *</Label>
                            <Select 
                              value={formData.state} 
                              onValueChange={(value) => setFormData(prev => ({ ...prev, state: value, district: "" }))}
                            >
                              <SelectTrigger className="border-[#D8BD91] bg-white h-10 text-xs font-semibold">
                                <SelectValue placeholder="Select State" />
                              </SelectTrigger>
                              <SelectContent>
                                {getAllStates().map((state: string) => (
                                  <SelectItem key={state} value={state}>{state}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          <div>
                            <Label htmlFor="district" className="text-[#450D19] font-bold text-xs mb-1 block">District *</Label>
                            <Select 
                              value={formData.district} 
                              onValueChange={(value) => setFormData(prev => ({ ...prev, district: value }))} 
                              disabled={!formData.state}
                            >
                              <SelectTrigger className="border-[#D8BD91] bg-white h-10 text-xs font-semibold">
                                <SelectValue placeholder="Select District" />
                              </SelectTrigger>
                              <SelectContent>
                                {formData.state && getDistrictsByState(formData.state).map((district: string) => (
                                  <SelectItem key={district} value={district}>{district}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        <div>
                          <Label htmlFor="deliveryAddress" className="text-[#450D19] font-bold text-xs mb-1 block">Street / Door No / Area *</Label>
                          <Textarea 
                            id="deliveryAddress" 
                            name="deliveryAddress" 
                            value={formData.deliveryAddress} 
                            onChange={handleInputChange} 
                            placeholder="House/Door No, Street Name, Area" 
                            className="border-[#D8BD91] bg-white focus:border-[#641626] text-xs font-medium" 
                            rows={3} 
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="pincode" className="text-[#450D19] font-bold text-xs mb-1 block">Pincode *</Label>
                            <Input 
                              id="pincode" 
                              name="pincode" 
                              value={formData.pincode} 
                              onChange={handleInputChange} 
                              placeholder="6-digit Pincode" 
                              className="border-[#D8BD91] bg-white focus:border-[#641626] h-10 text-xs font-semibold" 
                              maxLength={6} 
                            />
                          </div>

                          <div>
                            <Label htmlFor="preferredTransport" className="text-[#450D19] font-bold text-xs mb-1 block">Preferred Transport (Optional)</Label>
                            <Input 
                              id="preferredTransport" 
                              name="preferredTransport" 
                              value={formData.preferredTransport} 
                              onChange={handleInputChange} 
                              placeholder="e.g. VRL Logistics, Krishnan Transport" 
                              className="border-[#D8BD91] bg-white focus:border-[#641626] h-10 text-xs font-semibold" 
                            />
                          </div>

                          <div>
                            <Label htmlFor="customerTaxId" className="text-[#450D19] font-bold text-xs mb-1 block">GSTIN / Aadhar No. (Optional)</Label>
                            <Input 
                              id="customerTaxId" 
                              name="customerTaxId" 
                              value={formData.customerTaxId} 
                              onChange={handleInputChange} 
                              placeholder="e.g. AADHAR 2456... or GSTIN" 
                              className="border-[#D8BD91] bg-white focus:border-[#641626] h-10 text-xs font-semibold" 
                            />
                          </div>
                        </div>

                        {/* Place Order Button or Minimum Purchase Warning Banner */}
                        {!formData.state ? (
                          <div className="space-y-3 mt-2">
                            <div className="bg-[#F7EFE3] border border-[#D8BD91] rounded-xl p-3 text-xs text-[#450D19] font-semibold flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                              <span>Select your delivery State above to verify minimum order amount:</span>
                              <span className="font-black text-[#641626] whitespace-nowrap">
                                TN: ₹{tnMinPurchase.toLocaleString('en-IN')} | Other States: ₹{otherMinPurchase.toLocaleString('en-IN')}
                              </span>
                            </div>
                            <Button
                              onClick={handlePlaceOrder}
                              disabled={isPlacingOrder}
                              className="w-full bg-[#641626] hover:bg-[#450D19] text-[#F7EFE3] font-extrabold py-6 rounded-xl uppercase text-xs tracking-wider shadow-md transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {isPlacingOrder ? "PLACING ENQUIRY..." : "PLACE ENQUIRY ORDER"}
                            </Button>
                          </div>
                        ) : !canPlaceOrder ? (
                          <div className="space-y-3 mt-3">
                            <div className="bg-[#641626]/10 border-2 border-[#641626]/50 rounded-2xl p-4 sm:p-5 space-y-3 text-center shadow-xs">
                              <div className="flex items-center justify-center gap-2 text-[#641626] font-black text-xs sm:text-sm uppercase tracking-wide">
                                <AlertTriangle className="w-5 h-5 text-[#641626] shrink-0" />
                                <span>Minimum Purchase Limit Required</span>
                              </div>

                              <p className="text-xs text-[#450D19] font-semibold leading-relaxed max-w-md mx-auto">
                                For delivery to <strong className="text-[#450D19] font-black">{formData.state}</strong> ({isTamilNaduSelected ? "Inside Tamil Nadu" : "Outside Tamil Nadu"}), the minimum order subtotal requirement is <strong className="text-[#641626] font-black">₹{dialogMinPurchase.toLocaleString('en-IN')}</strong>.
                              </p>

                              <div className="bg-white border border-[#D8BD91] rounded-xl p-2.5 max-w-xs mx-auto shadow-2xs text-xs font-bold text-[#35251F] flex justify-between items-center px-4">
                                <span>Current: <b className="text-[#450D19]">₹{totalPrice.toLocaleString('en-IN')}</b></span>
                                <span className="text-[#D8BD91]">|</span>
                                <span>Shortfall: <b className="text-[#641626] text-sm">₹{(dialogMinPurchase - totalPrice).toLocaleString('en-IN')}</b></span>
                              </div>

                              <p className="text-xs font-extrabold text-[#641626] uppercase tracking-wide">
                                Please add ₹{(dialogMinPurchase - totalPrice).toLocaleString('en-IN')} more worth of products to place enquiry order!
                              </p>

                              <Button
                                onClick={() => navigate("/catalog")}
                                className="w-full bg-[#641626] hover:bg-[#450D19] text-[#F7EFE3] font-extrabold py-5 rounded-xl uppercase text-xs tracking-wider shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer mt-1"
                              >
                                <ShoppingCart className="w-4 h-4" />
                                <span>Add More Products to Cart</span>
                                <ArrowRight className="w-4 h-4" />
                              </Button>
                            </div>

                            <Button
                              onClick={handlePlaceOrder}
                              disabled
                              className="w-full bg-[#D8BD91]/40 text-[#35251F]/50 font-extrabold py-6 rounded-xl uppercase text-xs tracking-wider cursor-not-allowed"
                            >
                              PLACE ENQUIRY ORDER (Min ₹{dialogMinPurchase.toLocaleString('en-IN')} Required)
                            </Button>
                          </div>
                        ) : (
                          <Button
                            onClick={handlePlaceOrder}
                            disabled={isPlacingOrder}
                            className="w-full bg-[#641626] hover:bg-[#450D19] text-[#F7EFE3] font-extrabold py-6 rounded-xl uppercase text-xs tracking-wider shadow-md transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed mt-2"
                          >
                            {isPlacingOrder ? "PLACING ENQUIRY..." : "PLACE ENQUIRY ORDER"}
                          </Button>
                        )}

                        <div className="bg-[#F7EFE3] border border-[#D8BD91] text-[#450D19] rounded-xl p-2.5 text-xs font-bold text-center mt-3 flex items-center justify-center gap-1.5 shadow-2xs">
                          <span>⚠️</span>
                          <span>Please don't refresh the page after placing your order!</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* RIGHT COLUMN: ENQUIRY TOTALS SUMMARY SIDEBAR */}
                  <div className="lg:col-span-5 bg-white rounded-2xl border border-[#D8BD91]/70 shadow-sm p-5 sm:p-6 space-y-4 sticky top-20">
                    <div className="flex items-center justify-between border-b border-[#D8BD91]/40 pb-3">
                      <h3 className="font-black text-[#450D19] text-sm uppercase tracking-wide flex items-center gap-2">
                        <ShoppingBag className="w-4 h-4 text-[#641626]" />
                        <span>Order Summary ({totalItems})</span>
                      </h3>
                      {currentStep === "checkout" && (
                        <button
                          onClick={handleBackToCart}
                          className="text-xs font-bold text-[#641626] hover:underline"
                        >
                          View Cart
                        </button>
                      )}
                    </div>

                    <div className="space-y-2.5 text-xs">
                      <div className="flex justify-between items-center text-[#35251F]/75 font-semibold">
                        <span>Items Subtotal ({totalItems} Items)</span>
                        <span className="font-black text-[#450D19]">₹{totalPrice.toLocaleString('en-IN')}.00</span>
                      </div>
                      {packingCharge > 0 && (
                        <div className="flex justify-between items-center text-[#35251F]/75 font-semibold">
                          <span>Packing Charge</span>
                          <span className="font-black text-[#450D19]">₹{packingCharge.toLocaleString('en-IN')}.00</span>
                        </div>
                      )}
                      {gstAmount > 0 && (
                        <div className="flex justify-between items-center text-[#35251F]/75 font-semibold">
                          <span>IGST ({gstPercent}%)</span>
                          <span className="font-black text-[#450D19]">₹{gstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </div>
                      )}
                      <div className="flex justify-between items-center border-t border-[#D8BD91]/40 pt-2.5 text-sm font-black text-[#450D19]">
                        <span>Estimated Total</span>
                        <span className="text-[#641626] text-lg font-black">₹{Math.round(estimatedTotal).toLocaleString('en-IN')}.00</span>
                      </div>
                    </div>

                    <div className="bg-[#F7EFE3] border border-[#D8BD91] rounded-xl p-3 text-[11px] text-[#35251F] space-y-1">
                      <div className="font-black text-[#641626] uppercase tracking-wider">Minimum Subtotal Limits</div>
                      <div className="flex justify-between">
                        <span>Inside Tamil Nadu:</span>
                        <strong className="text-[#450D19]">₹{tnMinPurchase.toLocaleString('en-IN')}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span>Outside Tamil Nadu:</span>
                        <strong className="text-[#450D19]">₹{otherMinPurchase.toLocaleString('en-IN')}</strong>
                      </div>
                    </div>

                    {currentStep === "checkout" && (
                      <Button
                        variant="outline"
                        onClick={handleBackToCart}
                        className="w-full border-[#D8BD91] bg-[#F7EFE3] text-[#641626] hover:bg-[#D8BD91]/25 font-bold text-xs py-3 rounded-xl uppercase tracking-wider mt-2"
                      >
                        ← View / Modify Cart Items
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Terms & Conditions Modal */}
      {showTermsModal && (
        <Dialog open={showTermsModal} onOpenChange={() => {}}>
          <DialogContent className="sm:max-w-lg p-6 bg-[#F7EFE3] border border-[#D8BD91] rounded-2xl">
            <DialogHeader className="border-b border-[#D8BD91]/60 pb-3">
              <DialogTitle className="text-lg font-bold text-[#450D19] flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#641626]" />
                <span>Terms &amp; Conditions</span>
              </DialogTitle>
              <DialogDescription className="text-xs text-[#35251F]/70">
                Please review our ordering terms before completing your wholesale enquiry.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3 py-2 text-xs text-[#35251F]/80 leading-relaxed max-h-60 overflow-y-auto">
              <p>1. <strong>Enquiry Basis:</strong> This order is an estimation request for wholesale fireworks purchase in compliance with legal guidelines.</p>
              <p>2. <strong>Delivery &amp; Transport:</strong> Goods will be dispatched via customer's preferred lorry transport service from Sivakasi, Tamil Nadu.</p>
              <p>3. <strong>Minimum Purchase:</strong> Orders must meet minimum subtotal requirements (TN: ₹{tnMinPurchase.toLocaleString('en-IN')} / Other States: ₹{otherMinPurchase.toLocaleString('en-IN')}).</p>
              <p>4. <strong>Support:</strong> For any changes or clarifications, please contact our support desk at +91 95859 75756.</p>
            </div>

            <div className="bg-white border border-[#D8BD91] text-[#450D19] rounded-xl p-3 text-xs font-extrabold flex items-center justify-center gap-2 mt-2">
              <AlertTriangle className="w-4 h-4 text-[#641626] shrink-0" />
              <span>⚠️ Don't refresh the page while your order estimate PDF is generating!</span>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-[#D8BD91]/60">
              <Button
                onClick={handleConfirmAndSubmitTerms}
                className="bg-[#641626] hover:bg-[#450D19] text-[#F7EFE3] font-extrabold px-6 py-2 rounded-xl text-xs uppercase"
              >
                Accept &amp; Download Estimate
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Success Modal */}
      {showSuccessModal && (
        <Dialog open={showSuccessModal} onOpenChange={() => setShowSuccessModal(false)}>
          <DialogContent className="sm:max-w-md p-6 bg-[#F7EFE3] border border-[#D8BD91] rounded-2xl text-center space-y-4">
            <div className="w-14 h-14 bg-white border border-[#D8BD91] text-[#641626] rounded-full flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div>
              <h3 className="text-xl font-black text-[#450D19] uppercase">
                Enquiry Order Submitted!
              </h3>
              <p className="text-xs text-[#35251F]/70 mt-1">
                Your enquiry estimate PDF has been generated and saved.
              </p>
              {completedOrderNumber && (
                <div className="mt-3 bg-white border border-[#D8BD91] text-[#641626] font-extrabold text-sm py-1.5 px-4 rounded-xl inline-block">
                  Enquiry #{completedOrderNumber}
                </div>
              )}

              <div className="bg-white border border-[#D8BD91] text-[#450D19] text-xs font-bold px-3 py-2 rounded-xl flex items-center justify-center gap-1.5 mt-3">
                <AlertTriangle className="w-4 h-4 text-[#641626] shrink-0" />
                <span>⚠️ Please don't refresh the page until your estimate download is complete.</span>
              </div>
            </div>

            <div className="flex justify-center gap-3 pt-2">
              <Button
                onClick={() => {
                  setShowSuccessModal(false);
                  navigate("/my-enquiry");
                }}
                className="bg-[#641626] hover:bg-[#450D19] text-[#F7EFE3] font-bold text-xs uppercase px-5 py-2.5 rounded-xl"
              >
                View My Enquiries
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Product Details Modal Popup */}
      {selectedProduct && (
        <ProductCard
          product={selectedProduct}
          showDetailOnly={true}
          onDetailClose={() => setSelectedProduct(null)}
        />
      )}

      {/* Full-screen Loading Overlay for Order Placement */}
      {isPlacingOrder && (
        <div className="fixed inset-0 bg-[#450D19]/65 backdrop-blur-xs z-[100] flex items-center justify-center p-4">
          <div className="bg-[#F7EFE3] rounded-3xl p-6 sm:p-8 max-w-sm w-full text-center space-y-4 shadow-2xl border border-[#D8BD91] font-sans">
            <div className="w-16 h-16 bg-white text-[#641626] rounded-full flex items-center justify-center mx-auto border border-[#D8BD91] shadow-inner">
              <Loader2 className="w-9 h-9 animate-spin" />
            </div>
            <div>
              <h3 className="text-lg font-black text-[#450D19] uppercase tracking-tight">Processing Order...</h3>
              <div className="text-xs font-black text-[#641626] bg-white border border-[#D8BD91] p-3 rounded-xl mt-3 flex items-center justify-center gap-1.5 shadow-2xs">
                <AlertTriangle className="w-4 h-4 text-[#641626] shrink-0" />
                <span>Please don't refresh or close the page!</span>
              </div>
            </div>
          </div>
        </div>
      )}

      <UserFooter />
    </div>
  );
};

export default Cart;
