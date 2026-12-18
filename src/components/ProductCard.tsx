import { ShoppingCart, X, Plus, Minus, Eye } from "lucide-react";
import { Product } from "@/data/products";
import { useCart } from "@/context/CartContext";
import { useSiteSettings, getDiscountPrice } from "@/context/SiteSettingsContext";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useState, useMemo } from "react";
import { cn, getProductImageSrc, handleProductImageError } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";

interface ProductCardProps {
  product: Product;
  categoryName?: string;
  onCardClick?: () => void;
  className?: string;
  showDetailOnly?: boolean;
  onDetailClose?: () => void;
  compact?: boolean;
}

const ProductCard = ({
  product,
  categoryName,
  onCardClick,
  className,
  showDetailOnly,
  onDetailClose,
  compact = false,
}: ProductCardProps) => {
  const [showDetails, setShowDetails] = useState(!!showDetailOnly);

  const handleCloseDetails = () => {
    setShowDetails(false);
    if (onDetailClose) onDetailClose();
  };

  const { items, addToCart, updateQuantity, removeFromCart } = useCart();
  const { settings } = useSiteSettings();

  const productId = String(product._id || product.id || "");
  const cartItem = useMemo(
    () => items.find((i) => i && i.product && String(i.product._id || i.product.id || "") === productId),
    [items, productId]
  );
  const quantity = cartItem?.quantity || 0;

  // Reuse existing price/discount logic; derive accurate Discount % = ((Original - Selling) / Original) * 100
  const isNetRate = !!product.netRate && product.netRate > 0 && !!product.displayNetRate;
  const sellingPrice = getDiscountPrice(
    product.price,
    product.hasDiscount,
    settings.discountPercent,
    product.netRate,
    product.displayNetRate
  );
  const originalPrice =
    product.originalPrice && product.originalPrice > sellingPrice
      ? product.originalPrice
      : product.oldPrice && product.oldPrice > sellingPrice
        ? product.oldPrice
        : product.price;

  const hasValidDiscount = !isNetRate && originalPrice > sellingPrice && originalPrice > 0;
  const discountPercent = hasValidDiscount
    ? Math.round(((originalPrice - sellingPrice) / originalPrice) * 100)
    : 0;
  const showDiscountBadge = discountPercent > 0;

  const stockVal =
    product.storeStockPieces !== undefined
      ? Number(product.storeStockPieces)
      : product.stock !== undefined
        ? Number(product.stock)
        : 0;
  const isOutOfStock = stockVal <= 0;
  const selectedAmount = quantity * sellingPrice;

  const resolvedCategory =
    categoryName ||
    (typeof product.category === "object" && product.category !== null
      ? (product.category as { name?: string }).name
      : product.category);

  // Transition to alternate product image cleanly only if product data provides one
  const extraImages = (product as Product & { images?: string[] }).images;
  const alternateImage = Array.isArray(extraImages) && extraImages.length > 1 ? extraImages[1] : null;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) {
      toast.error(`${product.name} is out of stock`);
      return;
    }
    addToCart(product);
    toast.success(`${product.name} added to cart`);
  };

  const handleIncrement = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) {
      toast.error(`${product.name} is out of stock`);
      return;
    }
    if (quantity >= stockVal) {
      toast.error("Not enough stock available");
      return;
    }
    if (quantity === 0) {
      addToCart(product, 1);
      toast.success(`${product.name} added to cart`);
    } else {
      updateQuantity(productId, quantity + 1);
    }
  };

  const handleDecrement = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (quantity > 1) {
      updateQuantity(productId, quantity - 1);
    } else if (quantity === 1) {
      removeFromCart(productId);
    }
  };

  const QuantitySelector = ({ selectorClass }: { selectorClass?: string }) => (
    <div
      className={cn("flex items-center justify-center gap-1.5 w-full", selectorClass)}
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        onClick={handleDecrement}
        disabled={quantity <= 0}
        aria-label="Decrease quantity"
        className="h-8 w-8 sm:h-9 sm:w-9 flex items-center justify-center rounded-xl bg-[#F7EFE3] border border-[#D8BD91] text-[#641626] md:hover:border-[#641626] md:hover:bg-[#D8BD91]/25 active:scale-95 transition-all font-bold shadow-xs disabled:opacity-40 cursor-pointer"
      >
        <Minus className="h-3.5 w-3.5 stroke-[2.5]" />
      </button>
      <span className="flex-1 max-w-[60px] h-8 sm:h-9 flex items-center justify-center font-bold text-[#F7EFE3] bg-[#641626] rounded-xl text-xs sm:text-sm shadow-xs tabular-nums">
        {quantity}
      </span>
      <button
        type="button"
        onClick={handleIncrement}
        disabled={isOutOfStock || quantity >= stockVal}
        aria-label="Increase quantity"
        className="h-8 w-8 sm:h-9 sm:w-9 flex items-center justify-center rounded-xl bg-[#F7EFE3] border border-[#D8BD91] text-[#641626] md:hover:border-[#641626] md:hover:bg-[#D8BD91]/25 active:scale-95 transition-all font-bold shadow-xs disabled:opacity-40 cursor-pointer"
      >
        <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
      </button>
    </div>
  );

  return (
    <>
      {!showDetailOnly && (
        <div className="group h-full" data-stagger-item data-catalog-card>
          <div
            className={cn(
              compact
                ? "rounded-[14px] overflow-hidden bg-gradient-to-b from-[#FCEBD0] via-[#F8DCBA] to-[#F3CA9E] border border-[#EABF83] md:hover:border-[#EF9A28] shadow-[0_10px_24px_rgba(92,4,17,0.15)] transition-all duration-300 ease-out md:hover:-translate-y-1 md:hover:shadow-[0_16px_32px_rgba(92,4,17,0.22),0_0_14px_rgba(250,208,101,0.25)] flex flex-col h-full relative cursor-pointer"
                : "rounded-2xl overflow-hidden bg-[#FFF8ED] border border-[#EABF83] md:hover:border-[#EF9A28] shadow-[0_10px_28px_rgba(92,4,17,0.15)] transition-all duration-300 ease-out md:hover:-translate-y-1 md:hover:shadow-[0_18px_38px_rgba(92,4,17,0.22),0_0_16px_rgba(239,154,40,0.22)] flex flex-col h-full relative cursor-pointer",
              className
            )}
            onClick={() => (onCardClick ? onCardClick() : setShowDetails(true))}
          >
            {/* Top-Right Selected Cart Subtotal Pill */}
            {quantity > 0 && (
              <div className="absolute top-2.5 right-2.5 sm:top-3 sm:right-3 z-20">
                <span className="bg-[#450D19] text-[#D8BD91] text-[10px] sm:text-[11px] font-bold px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full shadow-md border border-[#D8BD91]/30 tabular-nums">
                  ₹{selectedAmount.toLocaleString("en-IN")}
                </span>
              </div>
            )}

            {/* Consistent Product Image Container */}
            <div
              className={cn(
                "relative overflow-hidden border-b border-[#EABF83]/60",
                compact ? "h-[96px] p-2 bg-transparent" : "aspect-square bg-[#F7EFE3]/70 p-3 sm:p-4"
              )}
            >
              <img
                src={getProductImageSrc(product)}
                alt={product.name}
                width={400}
                height={400}
                className={cn(
                  "w-full h-full object-contain transition-all duration-300 ease-out md:group-hover:scale-105 mix-blend-multiply",
                  alternateImage && "md:group-hover:opacity-0"
                )}
                loading="lazy"
                onError={handleProductImageError}
              />

              {alternateImage && (
                <img
                  src={alternateImage}
                  alt={`${product.name} alternate view`}
                  width={400}
                  height={400}
                  loading="lazy"
                  className="hidden md:block absolute inset-0 w-full h-full object-contain p-3 sm:p-4 opacity-0 group-hover:opacity-100 group-hover:scale-105 transition-all duration-300 ease-out mix-blend-multiply pointer-events-none"
                />
              )}

              {/* Subtle Desktop Quick View Hint */}
              <div className="hidden md:flex absolute inset-0 bg-[#450D19]/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 items-center justify-center pointer-events-none">
                <span className="inline-flex items-center gap-1.5 bg-[#F7EFE3]/95 backdrop-blur-sm text-[#641626] text-[11px] font-bold px-3.5 py-1.5 rounded-full shadow-md translate-y-2 group-hover:translate-y-0 transition-transform duration-300 uppercase tracking-wider border border-[#D8BD91]/50">
                  <Eye className="w-3.5 h-3.5 text-[#641626]" />
                  View Details
                </span>
              </div>

              {/* TOP-LEFT Discount Badge (Exact 12px offset on desktop, compact pill on mobile, NO bounce/flash) */}
              {showDiscountBadge && (
                <span
                  data-discount-badge
                  className="absolute top-2.5 left-2.5 sm:top-3 sm:left-3 z-10 inline-flex items-center px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md bg-gradient-to-r from-[#641626] to-[#450D19] text-[#F7EFE3] text-[10px] sm:text-[11px] font-bold tracking-wide shadow-[0_2px_8px_rgba(69,13,25,0.28)] ring-1 ring-[#D8BD91]/40 select-none pointer-events-none"
                >
                  {discountPercent}% OFF
                </span>
              )}

              {isNetRate && (
                <span className="absolute top-2.5 left-2.5 sm:top-3 sm:left-3 z-10 bg-[#641626] text-[#F7EFE3] text-[10px] font-bold px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md shadow-xs uppercase tracking-wider select-none pointer-events-none">
                  Net Rate
                </span>
              )}

              {isOutOfStock ? (
                <span className="absolute inset-0 flex items-center justify-center bg-[#F7EFE3]/75 backdrop-blur-[2px] z-10">
                  <span className="bg-[#450D19] text-[#F7EFE3] text-xs font-bold px-3.5 py-1 rounded-full shadow-md uppercase tracking-wider">
                    Sold Out
                  </span>
                </span>
              ) : (
                stockVal < 20 && (
                  <span className="absolute bottom-2 left-2.5 sm:left-3 bg-[#F7EFE3] text-[#450D19] border border-[#D8BD91] text-[10px] font-semibold px-2 py-0.5 rounded-full z-10">
                    Only {stockVal} left
                  </span>
                )
              )}
            </div>

            {/* Structured Product Details */}
            <div className={cn("flex-1 flex flex-col justify-between", compact ? "p-2.5 gap-1.5" : "p-3 sm:p-4 gap-2.5")}>
              <div className="space-y-0.5 text-center">
                {!compact && resolvedCategory && (
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#35251F]/60 truncate">
                    {resolvedCategory}
                  </p>
                )}
                <h3
                  className={cn(
                    "product-title-font font-bold text-[#4A2922] leading-snug flex items-center justify-center transition-transform duration-300 md:group-hover:-translate-y-0.5",
                    compact ? "text-xs sm:text-sm line-clamp-1 min-h-[1.25rem]" : "text-sm sm:text-[15px] line-clamp-2 min-h-[2.5rem]"
                  )}
                >
                  {product.name}
                </h3>
                {!compact && product.quantity && (
                  <span className="inline-block bg-[#F7EFE3] text-[#35251F] border border-[#D8BD91]/60 text-[10px] font-semibold px-2 py-0.5 rounded-md">
                    {product.quantity}
                  </span>
                )}
              </div>

              <div className={compact ? "space-y-1.5" : "space-y-2.5"}>
                {/* Original & Selling Price (Static for clear legibility) */}
                <div className="flex items-baseline justify-center gap-1.5 flex-wrap min-h-[20px]">
                  <span className={cn("font-bold text-[#97171C] leading-none tabular-nums", compact ? "text-sm sm:text-base" : "text-lg sm:text-xl")}>
                    ₹{sellingPrice.toLocaleString("en-IN")}
                  </span>
                  {hasValidDiscount && (
                    <span className="text-xs text-[#35251F]/45 line-through font-medium tabular-nums">
                      ₹{originalPrice.toLocaleString("en-IN")}
                    </span>
                  )}
                  {isNetRate && (
                    <span className="text-[10px] text-[#641626] font-semibold uppercase tracking-wider">
                      Fixed
                    </span>
                  )}
                </div>

                <div className="w-full" onClick={(e) => e.stopPropagation()}>
                  {quantity > 0 ? (
                    <QuantitySelector />
                  ) : (
                    <button
                      type="button"
                      onClick={handleAddToCart}
                      disabled={isOutOfStock}
                      className={cn(
                        "cta-light-sweep w-full h-9 sm:h-10 rounded-xl flex items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-wider transition-all duration-300 active:scale-[0.98] select-none",
                        isOutOfStock
                          ? "bg-[#F7EFE3] text-[#35251F]/40 cursor-not-allowed border border-[#D8BD91]/50"
                          : "bg-[#641626] md:group-hover:bg-[#450D19] md:group-hover:shadow-md text-[#F7EFE3] shadow-xs cursor-pointer"
                      )}
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                      <span>{isOutOfStock ? "Sold Out" : "Add to Cart"}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quick View Modal */}
      <AnimatePresence>
        {showDetails && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[100] bg-[#450D19]/70 backdrop-blur-md overflow-y-auto p-4 flex items-center justify-center"
            onClick={handleCloseDetails}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="relative bg-white max-w-lg md:max-w-2xl w-full rounded-3xl overflow-hidden shadow-2xl border border-[#D8BD91]/70 flex flex-col md:flex-row my-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={handleCloseDetails}
                aria-label="Close modal"
                className="absolute top-4 right-4 z-10 bg-[#F7EFE3] border border-[#D8BD91] rounded-full p-2 hover:bg-[#D8BD91]/30 transition-colors shadow-sm cursor-pointer"
              >
                <X className="h-4 w-4 text-[#641626]" />
              </button>

              <div className="relative w-full md:w-1/2 aspect-square md:aspect-auto bg-[#F7EFE3] p-6 md:p-8 flex items-center justify-center border-b md:border-b-0 md:border-r border-[#D8BD91]/40">
                {showDiscountBadge && (
                  <span className="absolute top-3 left-3 z-10 inline-flex items-center px-2.5 py-1 rounded-md bg-gradient-to-r from-[#641626] to-[#450D19] text-[#F7EFE3] text-xs font-bold shadow-sm border border-[#D8BD91]/40">
                    {discountPercent}% OFF
                  </span>
                )}
                <img
                  src={getProductImageSrc(product)}
                  alt={product.name}
                  width={400}
                  height={400}
                  onError={handleProductImageError}
                  className="w-full h-full object-contain max-h-[320px] md:max-h-[380px] mix-blend-multiply"
                />
              </div>

              <div className="p-6 md:p-8 flex-1 flex flex-col justify-center">
                {resolvedCategory && (
                  <span className="text-[11px] text-[#641626] font-bold uppercase tracking-[0.18em] mb-1.5">
                    {resolvedCategory}
                  </span>
                )}

                <h2 className="product-title-font text-2xl font-bold text-[#450D19] mb-2 leading-tight">
                  {product.name}
                </h2>

                {product.quantity && (
                  <div className="mb-3">
                    <span className="inline-block bg-[#F7EFE3] text-[#35251F] border border-[#D8BD91]/70 text-xs font-semibold px-2.5 py-0.5 rounded-md">
                      Pack: {product.quantity}
                    </span>
                  </div>
                )}

                <div className="flex items-baseline gap-3 mb-5">
                  <span className="text-3xl font-extrabold text-[#450D19] tabular-nums">
                    ₹{sellingPrice.toLocaleString("en-IN")}
                  </span>
                  {hasValidDiscount && (
                    <span className="text-lg text-[#35251F]/45 line-through font-medium tabular-nums">
                      ₹{originalPrice.toLocaleString("en-IN")}
                    </span>
                  )}
                </div>

                {product.description && (
                  <p className="text-sm text-[#35251F]/80 mb-6 leading-relaxed">{product.description}</p>
                )}

                <div className="space-y-3">
                  {quantity > 0 ? (
                    <div className="flex items-center gap-4">
                      <QuantitySelector selectorClass="max-w-[180px]" />
                      <span className="text-xs font-bold text-[#641626]">In Cart</span>
                    </div>
                  ) : (
                    <Button
                      className={cn(
                        "cta-light-sweep w-full h-12 rounded-xl text-sm font-bold uppercase tracking-wider transition-colors",
                        isOutOfStock
                          ? "bg-[#F7EFE3] text-[#35251F]/45 cursor-not-allowed border border-[#D8BD91]/50"
                          : "bg-[#641626] hover:bg-[#450D19] text-[#F7EFE3] shadow-md"
                      )}
                      onClick={handleAddToCart}
                      disabled={isOutOfStock}
                    >
                      {isOutOfStock ? "Out of Stock" : "Add to Cart"}
                    </Button>
                  )}

                  <div className="flex items-center justify-between text-xs text-[#35251F]/70 pt-1">
                    <span>
                      {isOutOfStock
                        ? "Currently unavailable"
                        : `${stockVal} units available in Sivakasi stock`}
                    </span>
                    {productId && (
                      <Link
                        to={`/product/${productId}`}
                        onClick={handleCloseDetails}
                        className="font-semibold text-[#641626] hover:underline"
                      >
                        Full Details
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default ProductCard;
