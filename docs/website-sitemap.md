# Website sitemap

English at the root, Marathi under `/mr` (same paths). ✓ = in `sitemap.xml`, ✗ = noindex.

| Path | Page | Rendering | Index |
|---|---|---|---|
| `/` | Home: hero, how it works, discover, 27 trees, why plant, kit, story, FAQ | static | ✓ |
| `/discover` | Nakshatra calculator + result (client-side) + manual choice | static shell | ✓ |
| `/nakshatra` | All 27 — sort by sequence / A–Z, search | static | ✓ |
| `/nakshatra/[slug]` | 27 tree profiles (summary, 7 sections, sources, CTA, prev/next) | static ×54 | ✓ |
| `/products/complete-nakshatra-tree-kit` | Product detail + add to cart | static | ✓ |
| `/family-order` | 3-step family order builder | static shell | ✓ |
| `/cart` | Cart (localStorage) | static shell | ✗ |
| `/checkout` | Checkout + Razorpay | static shell | ✗ |
| `/order/[token]` | Customer order status (unguessable token) | request-time | ✗ |
| `/journal`, `/journal/[slug]` | Journal (3 articles × 2 languages) | static | ✓ |
| `/about`, `/contact`, `/faq` | Trust pages | static | ✓ |
| `/policies/terms`, `/policies/privacy`, `/policies/cancellation-refund`, `/policies/shipping-delivery` | Draft legal pages with visible owner TODOs | static | ✓ |
| `/admin/login` | Admin sign-in | static | ✗ |
| `/admin`, `/admin/orders`, `/admin/orders/[id]`, `/admin/inquiries`, `/admin/inquiries/[id]` | Admin panel (English only; `/mr/admin` redirects) | request-time | ✗ |
| `/sitemap.xml`, `/robots.txt` | SEO | static | — |

## API

| Route | Method | Auth |
|---|---|---|
| `/api/checkout` | POST | public (origin + rate limit) |
| `/api/payments/verify`, `/api/payments/failed` | POST | public (origin + rate limit) |
| `/api/razorpay/webhook` | POST | HMAC signature |
| `/api/contact` | POST | public (origin + rate limit + honeypot) |
| `/api/auth/[...all]` | GET/POST | Better Auth |
| `/api/admin/orders/[id]` | POST (status, note, tracking, refund, resend) | admin |
| `/api/admin/orders/export` | GET (CSV) | admin |
| `/api/admin/inquiries/[id]` | POST (status, note) | admin |

## Structured data

Organization + WebSite (all pages) · Article + BreadcrumbList (tree pages) · BlogPosting + BreadcrumbList (journal) · Product (kit — no price/offer/rating while the price is a placeholder).
