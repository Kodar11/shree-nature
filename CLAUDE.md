@AGENTS.md

# Shree Nature — project memory

## Business
Shree Nature connects people with nature through the 27 Nakshatras and their traditionally associated trees (आराध्यवृक्ष). Visitors discover their birth Nakshatra, learn about its tree, and order a **Complete Nakshatra Tree Kit** — for themselves or every family member. Positioning: *"Discover the tree connected to your Nakshatra."* Operations start in Maharashtra.

**Never** claim a tree brings health, wealth, luck or destiny. Keep tradition (labelled) and botany (sourced) separate. Traditional uses are "not medical advice". Never invent company history, credentials, prices, delivery times, addresses, GSTIN or phone numbers — use visible `[TODO owner: …]` placeholders (`src/components/owner-text.tsx`).

## Brand
Forest `#173D2D` (primary) · Cream `#F5F2E8` (background) · Sage `#A6B79A` · Gold `#B9A16B` (small highlights) · Charcoal `#29352D` (text). Tokens in `src/app/globals.css`. Fonts: Fraunces + Noto Serif Devanagari (headings), Mukta (body, Latin + Devanagari). Light, calm, uncluttered. Use the supplied logo `public/brand/shree-nature-logo.png` (resized copies `logo-192/512.png`) — never redraw it.

## Design & motion
Story-driven and premium but calm (owner feedback). Shared pieces: `PageHero` (night/dawn hero that slides under the floating glass header), `Reveal` (IntersectionObserver + CSS, `src/components/motion/reveal.tsx`), brand illustrations in `src/components/art/illustrations.tsx` (StarField, ConstellationArc, GrowingTree, Hills), animation utilities `anim-*` in `globals.css`. All motion is disabled under prefers-reduced-motion and content stays visible without JS. Home page = guided flow (hero → **finder directly below** → proof → "What are Nakshatra trees?" 4-chapter story → compact 27 marquee → promise → kit → family → FAQ); never dump all 27 cards there. The finder (`src/components/calculator/nakshatra-finder.tsx`, also used on `/discover`) reveals the result as a 4-part story from the JSON `summary` fields, then links to the Nakshatra page. Nakshatra pages follow 5 chapters (Meet the Nakshatra → Traditional story → Tree connection → Discover the tree → Deeper connection with nature) + sources + continue exploring.

Approved messaging (owner-final, don't rewrite): tagline "Discovering the Stories Our Trees Have Carried for Generations." · home H1 "Explore India's Rich Tradition of Nakshatra Trees." · footer description in `brand.description`. Marathi versions are draft translations pending owner review. Owner contact details live in `src/lib/config.ts`.

## Locked decisions (change only with owner approval)
- One product: Complete Nakshatra Tree Kit (`src/data/products.ts`), same kit for all 27 trees. Price is a **placeholder** (`isDemo: true`).
- Demo/test mode by default. Live payments require `PAYMENT_MODE=live` + `LIVE_PAYMENTS_APPROVED=true` + `NEXT_PUBLIC_DEMO_MODE=false` + `rzp_live_` keys (`src/lib/env.server.ts`).
- English default at `/`, Marathi at `/mr`. Hindi later.
- Birth details are **never** stored, logged, sent to a server, put in URLs or analytics. Calculator runs client-side.
- Products/Nakshatras/journal live in Git, not the DB. No CMS, no product CRUD, no customer accounts, no WhatsApp/SMS.
- Admin: no public sign-up; `ADMIN_EMAILS` allowlist; provisioning via `npm run admin:create`.

## Stack
Next.js 16.4 (App Router, Turbopack, **Cache Components** — read `node_modules/next/dist/docs` before changing patterns), React 19, TS strict, Tailwind 4, shadcn-style components, next-intl 4 with `next/root-params`, Prisma **7.10.1 pinned** (+ adapter-pg; `prisma` npm "latest" tag is an 8.x RC — don't upgrade blindly), Supabase Postgres (Mumbai), Better Auth 1.7, Razorpay, Resend + React Email, astronomy-engine, Vitest, Playwright.

## Conventions
- Root layout is `src/app/[locale]/layout.tsx`; public pages in `[locale]/(site)`, admin in `[locale]/admin` (English only).
- Server Components by default. Under Cache Components: no `new Date()`/`Math.random()` in prerendered server code (use `"use cache"` or client effects); wrap request-time reads (`headers`, cookies, DB, `usePathname` on dynamic routes) in `<Suspense>`; in route handlers call `unstable_rethrow` before handling errors (`src/lib/http.ts` does).
- Route handlers stay thin: `assertSameOrigin` → `rateLimit` → zod → service in `src/lib/services`.
- Server-only modules start with `import "server-only"`. Secrets only via `src/lib/env.server.ts`.
- Money = integer paise. Prices only from `src/data/products.ts`, computed by `priceCart()`.
- Order fulfilment status and payment status are separate; transitions only via `src/lib/orders/status.ts`. Admins can never set PAID.
- UI strings in `src/messages/{en,mr}.json`; long-form copy in `src/content/*` with `{en, mr}`.

## Content workflow (Notion → Git)
Notion "२७ नक्षत्र वृक्ष | Nakshatra Tree Knowledge Base" is the research source (read-only from code tasks). Each Nakshatra is `src/data/nakshatras/NN-slug.json`, validated by `schema.ts` at import (build fails on bad data). Preserve Notion fact tags (`verified/traditional/researching/conflict/unavailable`) and source attribution; never silently "fix" Marathi or resolve conflicts by guessing. English is draft translation (`translation.en`). Status and gaps: `docs/content-inventory.md`. Tree photos go in `public/images/trees/` + the JSON `image` field.

## Database
`prisma/schema.prisma`; migrations in `prisma/migrations` (incl. RLS-enable migration for Supabase). Runtime `DATABASE_URL` = pooler :6543; migrations `DIRECT_URL` :5432 (`prisma.config.ts`). Generated client in `src/generated/prisma` (git-ignored, `postinstall` generates).

## Payments
See `docs/payment-flow.md`. Verify checkout signature + fetch payment from Razorpay; webhook HMAC on **raw body**; `WebhookEvent.eventId` unique; PAID via conditional update (exactly-once email).

## Env vars
All listed in `.env.example`. Never commit `.env*` (only `.env.example`).

## Commands
```
npm run dev            # http://localhost:3000
npm run build && npm start
npm run typecheck && npm run lint
npm test               # Vitest unit tests
npm run test:e2e       # Playwright (starts dev server); backend journeys need E2E_BACKEND=1 + creds
npm run db:migrate     # prisma migrate deploy (uses DIRECT_URL)
npm run admin:create -- email@x "Name"
```
Deploy: Vercel (see `docs/deployment-checklist.md`). Do not push to production or enable live payments without explicit owner approval.
