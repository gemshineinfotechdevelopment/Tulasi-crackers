---
trigger: always_on
description: Automatically run Impeccable design, typography, alignment, contrast, and visual checks on every UI change.
---

# Impeccable Automatic Design & Visual Check

Whenever you create, edit, or polish any frontend/UI file (`.tsx`, `.jsx`, `.css`, `.html`, or layout/component files) in this workspace:

1. **Run Impeccable Detector (when engine is available):**
   - Run `.agent\skills\impeccable\scripts\impeccable.cmd detect <modified-file>` (or check `impeccable.cmd hooks status`) to catch mechanical defects automatically.
   - Fix any real design, contrast, overflow, or token issues it reports before finishing.

2. **Mandatory Craft Floor & Visual Review:**
   - **Typography & Fonts:** Verify font families (`font-editorial`, `font-subtitle`, `font-nav-brand`, `font-nav-link`), readable sizes, balanced line wrapping, no clipped/truncated headings, and `tabular-nums` on prices/countdowns.
   - **Alignment & Spacing:** Check flex/grid alignment, consistent card heights, padding symmetry, and zero horizontal overflow (`overflow-x`) on both desktop and mobile viewports.
   - **Contrast & Palette:** Enforce the Burgundy + Gold + Cream palette (`#5C0411`, `#97171C`, `#FAD065`, `#EF9A28`, `#EABF83`, `#FFF8ED`, `#4A2922`, `#8B5E50`) with >= 4.5:1 contrast for body text and >= 3:1 for large headings/icons.
   - **Visual Polish & States:** Verify hover states, focus rings, `mix-blend-multiply` / clean image framing, shadow depth (`rgba(92,4,17,0.15)`), loading/empty states, and `prefers-reduced-motion` support.
   - **Product Truth:** Preserve `PRODUCT.md` constraints (wholesale/bulk buyer clarity, Sivakasi-direct positioning, enquiry-only checkout, and GST billing integrity).

3. **Build Verification:**
   - Run `npm run build` after UI edits to confirm zero TypeScript or CSS/bundling errors.
