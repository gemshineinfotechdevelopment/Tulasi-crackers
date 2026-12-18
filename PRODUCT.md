# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary Users:** Wholesale and bulk event buyers sourcing fireworks and crackers for festivals (Diwali), weddings, and large celebrations.
- **Secondary Users (Internal):** Store administrators managing product catalogs, categories, stock, customer enquiries, order approvals, and GST billing via `/admin`.

## Product Purpose

Thulasi Crackers is an online fireworks catalog, enquiry, and order-management platform based in Sivakasi. It enables wholesale and bulk event buyers to browse categorized fireworks, compare net/retail rates and discounts, download or view the live price list, submit bulk enquiries, and receive formal GST-compliant invoices upon admin approval.

## Positioning

Sivakasi-direct factory pricing and curated firework quality backed by transparent net/retail rate sheets, custom GST invoice generation, and an enquiry-to-approval workflow tailored for wholesale and bulk event buyers.

## Operating Context

- **Ordering & Compliance Workflow:** Customers browse the catalog (`/catalog`), review rates via the Price List modal, add items to their enquiry cart (`/cart`), and submit orders through a legally compliant enquiry-based flow (accompanied by the Supreme Court fireworks compliance notice). No direct online payment gateway is used.
- **Fulfillment & Billing:** Orders enter as pending enquiries; admins review, approve/unapprove, and generate printable GST invoices (including HSN `3604`, IGST calculation, customer GSTIN/Aadhaar, transport dispatch details, and editable shop settings).
- **Devices & Channels:** Responsive storefront and admin dashboard used across desktop and mobile browsers, alongside WhatsApp contact integration.

## Capabilities and Constraints

- **Confirmed Capabilities:**
  - Dynamic product & category catalog (`/`, `/catalog`, `/product/:id`) synced with MongoDB backend APIs (`getProducts`, `getCategories`).
  - Day Crackers / Night Crackers filtering, search, sorting, and discount percentage calculation.
  - Price List modal (`PriceListModal`) and printable/PDF GST bill generation.
  - Customer authentication (`/my-account`, `/my-enquiry`) and order status tracking.
  - Full-page admin management (`/admin/*`) for products, categories, orders (with new-order notifications and approve/unapprove actions), customers, reports, and shop/billing settings.
- **Durable Constraints:**
  - Preserve all existing frontend routes, backend Express/MongoDB APIs, and database schemas.
  - Preserve the legally compliant enquiry-based ordering process (do not introduce direct online fireworks payment).
  - Preserve GST invoice/bill formatting and admin-editable shop billing details.

## Brand Commitments

- **Brand Name:** Thulasi Crackers (Sivakasi)
- **Contact & Identity:** `cracker@thulasi.com` and Sivakasi-based shop details configured in admin settings.
- **Brand Assets:** Existing hero, heritage, and product imagery under `src/assets/` and admin-uploaded category/product images.

## Evidence on Hand

- Live product, category, order, and shop-settings data served from the Express + MongoDB backend (`server/`).
- Existing legal and informational pages: Safety Tips (`/safety-tips`), About Us (`/about`), Contact Us (`/contact`), and Terms & Privacy (`/terms`, `/privacy-policy`).
- No fabricated customer reviews or unverified delivery guarantees.

## Product Principles

1. **Clarity Over Clutter for Bulk Buyers:** Keep product rates, discounts, stock availability, and net totals immediately scannable so wholesale/event buyers can build large lists quickly.
2. **Sivakasi Trust & Transparency:** Present honest factory pricing, real product data, and clear GST billing without fake discounts or exaggerated claims.
3. **Compliance First:** Honour the Supreme Court fireworks notice, enquiry-based ordering flow, and prominent safety guidance.
4. **Operational Continuity:** Every storefront update must keep admin workflows, API integrations, and mobile usability intact.
