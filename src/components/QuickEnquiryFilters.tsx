import React from "react";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/context/CartContext";

interface QuickEnquiryFiltersProps {
  selectedBrand: string;
  setSelectedBrand: (brand: string) => void;
  uniqueBrands: string[];
  selectedCategory: string;
  setSelectedCategory: (category: string) => void;
  uniqueCategoryNames: string[];
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  totalPrice: number;
  totalItems: number;
  showTableHeader?: boolean;
  isNavbarHidden?: boolean;
}

export const QuickEnquiryFilters: React.FC<QuickEnquiryFiltersProps> = ({
  selectedBrand,
  setSelectedBrand,
  uniqueBrands,
  selectedCategory,
  setSelectedCategory,
  uniqueCategoryNames,
  searchQuery,
  setSearchQuery,
  totalPrice,
  totalItems,
  showTableHeader = true,
  isNavbarHidden = false,
}) => {
  const { setIsCartOpen } = useCart();

  return (
    <div className={`fixed left-0 right-0 z-40 bg-white border-b border-gray-200 shadow-md py-2 sm:py-3 px-2.5 sm:px-4 transition-all duration-300 ${isNavbarHidden ? "top-0" : "top-[84px] sm:top-[100px] md:top-[108px]"
      }`}>
      <div className="container mx-auto">
        {/* Filters & Cart Summary Row */}
        <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-2 sm:gap-4">
          <div className="flex flex-col md:flex-row items-stretch md:items-center w-full md:w-auto gap-2 sm:gap-3">

            {/* Top Row in Mobile: All Categories (All Brands filter commented out) */}
            <div className="flex flex-row items-center gap-2 w-full md:w-auto">
              {/* <select
                value={selectedBrand}
                onChange={e => setSelectedBrand(e.target.value)}
                className="flex-1 md:flex-none md:w-40 p-1.5 sm:p-2.5 rounded-lg sm:rounded-xl border border-[#D8BD91] text-xs sm:text-sm font-bold outline-none focus:border-[#641626] text-[#35251F] bg-white shadow-xs appearance-none cursor-pointer truncate pr-6 sm:pr-8"
                style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 24 24\' stroke=\'%238b2ce0\'%3E%3Cpath stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'2\' d=\'M19 9l-7 7-7-7\'%3E%3C/path%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 0.4rem center', backgroundSize: '0.75rem' }}
              >
                {uniqueBrands.map(b => <option key={b} value={b}>{b}</option>)}
              </select> */}

              <select
                value={selectedCategory}
                onChange={e => setSelectedCategory(e.target.value)}
                className="w-full md:w-52 p-1.5 sm:p-2.5 rounded-lg sm:rounded-xl border border-[#D8BD91] text-xs sm:text-sm font-bold outline-none focus:border-[#641626] text-[#35251F] bg-white shadow-xs appearance-none cursor-pointer truncate pr-6 sm:pr-8"
                style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 24 24\' stroke=\'%238b2ce0\'%3E%3Cpath stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'2\' d=\'M19 9l-7 7-7-7\'%3E%3C/path%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 0.4rem center', backgroundSize: '0.75rem' }}
              >
                {uniqueCategoryNames.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            {/* Bottom Row in Mobile / 3rd Column in Desktop: Search Input Option */}
            <div className="relative w-full md:w-64">
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full px-3 sm:pr-4 p-1.5 sm:py-2.5 rounded-lg sm:rounded-xl border border-[#D8BD91] text-xs sm:text-sm font-medium outline-none focus:border-[#641626] bg-white shadow-xs text-[#35251F] font-sans placeholder:text-[#35251F]/45"
              />
            </div>
          </div>

          {/* Cart Icon & Amount Box (Checkout text removed) */}
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="w-full md:w-auto bg-gradient-to-r from-[#450D19] to-[#641626] hover:brightness-110 text-[#F7EFE3] rounded-lg sm:rounded-2xl px-3.5 sm:px-5 py-2 sm:py-2.5 flex items-center justify-center gap-3 shadow-md sm:shadow-lg border border-[#D8BD91]/40 cursor-pointer hover:scale-[1.02] active:scale-95 transition-all shrink-0"
            title="Click to view Cart"
            aria-label={`Open cart, ${totalItems} items, ₹${totalPrice.toLocaleString('en-IN')}`}
          >
            <div className="relative flex items-center justify-center">
              <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
              <span className="absolute -top-1.5 -right-2 bg-[#D8BD91] text-[#450D19] text-[9px] sm:text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-black shadow-sm border border-white">
                {totalItems}
              </span>
            </div>
            <span className="text-xs sm:text-base font-black leading-none pl-0.5">
              ₹{totalPrice.toLocaleString('en-IN')}
            </span>
          </button>
        </div>

        {/* Fixed Table Column Headers for Desktop View (Product Name, Item Code, Content, Unit Price, Qty, Subtotal) */}
        {showTableHeader && (
          <div className="hidden md:block mt-1.5 pt-1.5 border-t border-gray-100 font-sans">
            <div className="grid grid-cols-12 gap-4 bg-gray-900 text-white py-2 px-4 rounded-xl font-black text-xs uppercase tracking-wider items-center shadow-xs">
              <div className="col-span-4 flex items-center gap-2">
                <span>Product Name</span>
              </div>
              <div className="col-span-2 text-center">
                <span>Item Code</span>
              </div>
              <div className="col-span-2 text-center">
                <span>Content</span>
              </div>
              <div className="col-span-1 text-center">
                <span>Unit Price</span>
              </div>
              <div className="col-span-2 text-center">
                <span>Qty</span>
              </div>
              <div className="col-span-1 text-right pr-2">
                <span>Subtotal</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default QuickEnquiryFilters;
