import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateStr: string | undefined | null) {
  if (!dateStr) return "";
  try {
    const dateOnly = dateStr.includes('T') ? dateStr.split('T')[0] : dateStr;
    const parts = dateOnly.split('-');
    if (parts.length !== 3) return dateStr;
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  } catch (e) {
    return dateStr;
  }
}

import type { SyntheticEvent } from "react";

export const COMPANY_LOGO_SRC = "/saiyogi-logo-1.png";

/**
 * Returns company logo when a product is out of stock or has no uploaded image.
 */
export function getProductImageSrc(
  product?: { image?: string; storeStockPieces?: number; stock?: number } | null
): string {
  if (!product) return COMPANY_LOGO_SRC;
  const stockVal =
    product.storeStockPieces !== undefined
      ? Number(product.storeStockPieces)
      : product.stock !== undefined
      ? Number(product.stock)
      : 0;
  if (stockVal <= 0 || !product.image || !product.image.trim()) {
    return COMPANY_LOGO_SRC;
  }
  return product.image;
}

/**
 * Falls back to the company logo once if a product image URL fails to load.
 */
export function handleProductImageError(e: SyntheticEvent<HTMLImageElement>) {
  const img = e.currentTarget;
  if (!img.dataset.logoFallbackApplied) {
    img.dataset.logoFallbackApplied = "1";
    img.src = COMPANY_LOGO_SRC;
  }
}

export function getLocalDate() {
  const d = new Date();
  const offset = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - offset).toISOString().split('T')[0];
}
