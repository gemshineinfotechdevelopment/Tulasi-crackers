import { useParams, Link } from "react-router-dom";
import { ShoppingCart, ArrowLeft, Minus, Plus, X, ShieldCheck, PackageCheck, Sparkles, ZoomIn } from "lucide-react";
import { useEffect, useState } from "react";
import { getProductById, getProducts } from "@/lib/api";
import { Product } from "@/data/products";
import { useCart } from "@/context/CartContext";
import { useSiteSettings, getDiscountPrice } from "@/context/SiteSettingsContext";
import { Button } from "@/components/ui/button";
import ProductCard from "@/components/ProductCard";
import { DiscountTag } from "@/components/ui/DiscountTag";
import UserHeader from "@/components/layout/UserHeader";
import UserFooter from "@/components/layout/UserFooter";
import { toast } from "sonner";
import { getProductImageSrc, handleProductImageError } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

const ProductDetail = () => {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { settings } = useSiteSettings();
  const [qty, setQty] = useState(1);
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showImageModal, setShowImageModal] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setQty(1);
    getProductById(id)
      .then((p) => {
        setProduct(p);
        return getProducts().then((all) => {
          const safeAll = Array.isArray(all) ? all : [];
          const currentId = String(p._id || p.id || "");
          const pCatObj = p.category as unknown as { _id?: string; id?: string; name?: string } | string;
          const pCat = typeof pCatObj === "object" && pCatObj !== null ? pCatObj._id || pCatObj.id || pCatObj.name : pCatObj;

          setRelated(
            safeAll
              .filter((x) => {
                const xId = String(x._id || x.id || "");
                const xCatObj = x.category as unknown as { _id?: string; id?: string; name?: string } | string;
                const xCat = typeof xCatObj === "object" && xCatObj !== null ? xCatObj._id || xCatObj.id || xCatObj.name : xCatObj;
                return xCat === pCat && xId !== currentId;
              })
              .slice(0, 4)
          );
        });
      })
      .catch((err) => {
        console.error("Failed to load product details:", err);
        setProduct(null);
        setRelated([]);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F7EFE3]">
        <UserHeader />
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin rounded-full h-11 w-11 border-b-2 border-[#641626]" />
        </div>
        <UserFooter />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F7EFE3]">
        <UserHeader />
        <div className="flex-1 flex items-center justify-center px-4">
          <div className="text-center bg-white rounded-3xl border border-[#D8BD91]/70 p-10 max-w-md w-full shadow-sm">
            <h1 className="font-editorial text-2xl font-bold mb-3 text-[#450D19]">Product Not Found</h1>
            <p className="text-sm text-[#35251F]/70 mb-6">This product may no longer be active in the catalog.</p>
            <Button asChild className="bg-[#641626] hover:bg-[#450D19] text-[#F7EFE3] rounded-full px-6">
              <Link to="/catalog">Back to Catalog</Link>
            </Button>
          </div>
        </div>
        <UserFooter />
      </div>
    );
  }

  const isNetRate = !!product.netRate && product.netRate > 0 && !!product.displayNetRate;
  const discountPrice = getDiscountPrice(
    product.price,
    product.hasDiscount,
    settings.discountPercent,
    product.netRate,
    product.displayNetRate
  );
  const discount = product.hasDiscount && !isNetRate ? settings.discountPercent : 0;

  const stockVal =
    product.storeStockPieces !== undefined
      ? Number(product.storeStockPieces)
      : product.stock !== undefined
        ? Number(product.stock)
        : 0;
  const isOutOfStock = stockVal <= 0;

  const categoryLabel =
    typeof product.category === "object" && product.category !== null
      ? (product.category as { name?: string }).name
      : product.category;

  const handleAdd = () => {
    if (isOutOfStock) {
      toast.error(`${product.name} is out of stock`);
      return;
    }
    addToCart(product, qty);
    toast.success(`${qty}x ${product.name} added to cart`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7EFE3] text-[#35251F]">
      <UserHeader />

      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex-1">
        <Link
          to="/catalog"
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#35251F]/75 hover:text-[#641626] transition-colors mb-6"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Catalog
        </Link>

        <div className="bg-white rounded-3xl border border-[#D8BD91]/70 shadow-sm p-5 sm:p-8 lg:p-10 mb-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Image Showcase */}
            <div className="lg:col-span-6">
              <button
                type="button"
                onClick={() => setShowImageModal(true)}
                className="group relative w-full rounded-2xl overflow-hidden bg-[#F7EFE3]/70 border border-[#D8BD91]/60 aspect-square p-6 sm:p-10 flex items-center justify-center cursor-zoom-in"
              >
                <img
                  src={getProductImageSrc(product)}
                  onError={handleProductImageError}
                  alt={product.name}
                  className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500 mix-blend-multiply"
                />
                <span className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 bg-[#F7EFE3]/95 backdrop-blur-sm text-xs font-semibold text-[#641626] px-3 py-1.5 rounded-full border border-[#D8BD91] shadow-xs">
                  <ZoomIn className="w-3.5 h-3.5" /> Zoom
                </span>
              </button>
            </div>

            {/* Product Details */}
            <div className="lg:col-span-6 space-y-6">
              <div className="space-y-2">
                {categoryLabel && (
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#641626]">
                    {categoryLabel} {product.crackerType ? `• ${product.crackerType}` : ""}
                  </p>
                )}
                <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#450D19] leading-tight">
                  {product.name}
                </h1>
                {product.quantity && (
                  <span className="inline-block bg-[#F7EFE3] text-[#35251F] border border-[#D8BD91]/70 text-xs font-semibold px-3 py-1 rounded-md">
                    Pack / Unit: {product.quantity}
                  </span>
                )}
              </div>

              {/* Price Hierarchy */}
              <div className="flex flex-wrap items-center gap-3 pb-5 border-b border-[#D8BD91]/40">
                <span className="text-4xl font-extrabold text-[#450D19] tabular-nums">
                  ₹{discountPrice.toLocaleString("en-IN")}
                </span>
                {discount > 0 && product.price > discountPrice && (
                  <>
                    <span className="text-xl text-[#35251F]/45 line-through font-medium tabular-nums">
                      ₹{product.price.toLocaleString("en-IN")}
                    </span>
                    <DiscountTag discount={discount} className="w-12 h-auto" />
                  </>
                )}
                {isNetRate && (
                  <span className="px-3 py-1 rounded-full bg-[#F7EFE3] text-[#641626] border border-[#D8BD91] text-xs font-bold uppercase tracking-wider">
                    Net Rate
                  </span>
                )}
              </div>

              {product.description && (
                <p className="text-sm sm:text-base text-[#35251F]/80 leading-relaxed">{product.description}</p>
              )}

              {/* Stock indicator */}
              <div className="flex items-center gap-2 text-sm">
                <span className="font-semibold text-[#35251F]">Availability:</span>
                {!isOutOfStock ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F7EFE3] text-[#641626] border border-[#D8BD91] text-xs font-bold">
                    In Stock ({stockVal} available)
                  </span>
                ) : (
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#450D19]/10 text-[#450D19] border border-[#450D19]/30 text-xs font-bold">
                    Out of Stock
                  </span>
                )}
              </div>

              {/* Purchase Controls */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                <div className="flex items-center justify-between sm:justify-start border border-[#D8BD91] rounded-xl bg-[#F7EFE3] h-12 px-1">
                  <button
                    type="button"
                    onClick={() => setQty(Math.max(1, qty - 1))}
                    className="w-10 h-10 rounded-lg hover:bg-white text-[#641626] flex items-center justify-center transition-colors disabled:opacity-40 cursor-pointer"
                    disabled={isOutOfStock || qty <= 1}
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="px-5 font-bold text-[#450D19] tabular-nums">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty(Math.min(stockVal, qty + 1))}
                    className="w-10 h-10 rounded-lg hover:bg-white text-[#641626] flex items-center justify-center transition-colors disabled:opacity-40 cursor-pointer"
                    disabled={isOutOfStock || qty >= stockVal}
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <Button
                  onClick={handleAdd}
                  disabled={isOutOfStock}
                  className={`flex-1 h-12 rounded-xl text-sm font-bold uppercase tracking-wider ${
                    isOutOfStock
                      ? "bg-[#F7EFE3] text-[#35251F]/45 cursor-not-allowed border border-[#D8BD91]/50"
                      : "bg-[#641626] hover:bg-[#450D19] text-[#F7EFE3] shadow-md"
                  }`}
                >
                  <ShoppingCart className="h-4 w-4 mr-2" />
                  {isOutOfStock ? "Out of Stock" : "Add to Cart"}
                </Button>
              </div>

              {/* Trust Badges */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-[#D8BD91]/40">
                {[
                  { icon: ShieldCheck, text: "Sivakasi Standard" },
                  { icon: PackageCheck, text: "Moisture-Safe Pack" },
                  { icon: Sparkles, text: "GST Invoice Ready" },
                ].map((badge) => {
                  const Icon = badge.icon;
                  return (
                    <div key={badge.text} className="flex items-center gap-2 text-xs text-[#35251F]/80 font-medium">
                      <Icon className="w-4 h-4 text-[#641626] shrink-0" />
                      <span>{badge.text}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <section>
            <h2 className="font-editorial text-2xl sm:text-3xl font-bold mb-6 text-[#450D19]">
              Related Fireworks
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-5">
              {related.map((p) => (
                <ProductCard key={p._id || p.id || p.name} product={p} />
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Smooth Zoom Lightbox */}
      <AnimatePresence>
        {showImageModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowImageModal(false)}
            className="fixed inset-0 z-[100] bg-[#450D19]/85 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-3xl w-full bg-white rounded-3xl p-4 sm:p-6 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setShowImageModal(false)}
                className="absolute top-4 right-4 bg-[#F7EFE3] hover:bg-[#D8BD91]/30 rounded-full p-2 transition-colors cursor-pointer border border-[#D8BD91]"
                aria-label="Close zoom view"
              >
                <X className="h-5 w-5 text-[#641626]" />
              </button>
              <img
                src={getProductImageSrc(product)}
                onError={handleProductImageError}
                alt={product.name}
                className="w-full max-h-[75vh] object-contain mx-auto"
              />
              <p className="text-center font-bold text-[#450D19] mt-4 text-sm sm:text-base">{product.name}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <UserFooter />
    </div>
  );
};

export default ProductDetail;
