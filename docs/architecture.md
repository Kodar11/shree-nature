# Architecture

## Stack

| Layer | Choice |
|---|---|
| Framework | Next.js **16.4** App Router, Turbopack, **Cache Components** + Partial Prefetching (kept from the starter config) |
| UI | React 19.3, TypeScript strict, Tailwind CSS 4, shadcn/ui-style components (`src/components/ui`, hand-authored with cva — no Radix dependency needed), Lucide, Sonner |
| Forms | React Hook Form + Zod (client); Zod again at every API boundary (server) |
| i18n | next-intl 4.16 with **`next/root-params`** (`src/i18n/request.ts`); `localePrefix: "as-needed"` → English at `/`, Marathi at `/mr` |
| Content | JSON (27 Nakshatras, validated by Zod at import), TS (products, FAQ, policies), MDX via `@next/mdx` (journal) — all in Git |
| Data | Supabase PostgreSQL (Mumbai) via **Prisma 7.10.1** + `@prisma/adapter-pg` |
| Auth | Better Auth 1.7 (email+password, sign-up disabled, allowlist) with Prisma adapter |
| Payments | Razorpay Standard Checkout + Node SDK, test mode by default |
| Email | Resend + React Email |
| Astronomy | astronomy-engine (MIT) — client-side |
| Tests | Vitest (unit), Playwright (E2E, desktop + Pixel 7) |
| Hosting | Vercel |

## Request flow & rendering

- `src/proxy.ts` (Next 16's renamed middleware) runs next-intl locale routing; `/api`, `_next` and files are excluded.
- `src/app/[locale]/layout.tsx` is the **root layout** (html/body, fonts, intl provider, Organization/WebSite JSON-LD). `generateStaticParams` returns `en`, `mr`.
- `(site)/layout.tsx` adds the public chrome (demo banner, header, footer, cart provider). `admin/` has its own chrome.
- Content pages (home, 27 Nakshatra pages × 2 languages, product, journal, policies, FAQ, about, contact) are **prerendered static**. Request-time parts (order status page, admin, `usePathname` in the header on dynamic routes) are wrapped in `<Suspense>` as Cache Components requires.
- Server Components by default; Client Components only for interaction (calculator, family builder, cart, checkout, admin actions, language switcher, header menu).

## Layout of `src/`

```
app/
  [locale]/(site)/…        public pages
  [locale]/admin/…         login + (panel) guarded pages
  api/                     route handlers (auth, checkout, payments, razorpay webhook, contact, admin)
  sitemap.ts, robots.ts, icon.png, apple-icon.png
components/                ui, layout, nakshatra, calculator, family, cart, checkout, products, admin
content/                   faq.ts, policies.ts, journal/{index.ts,en/*.mdx,mr/*.mdx}
data/                      nakshatras/*.json + schema.ts + index.ts, products.ts, sources.ts
emails/                    React Email templates
i18n/                      routing, request config, navigation helpers
lib/                       config, env.server, db, auth, payments, services, orders, calculator, validation, seo, pricing, rate-limit
messages/                  en.json, mr.json (UI strings)
generated/prisma/          Prisma client (generated, git-ignored)
```

Business logic lives in `src/lib/services/*` and `src/lib/*`; route handlers are thin (origin check → rate limit → zod → service). No database access from client components.

## Security model

| Threat | Control |
|---|---|
| Price tampering | Server prices from `src/data/products.ts`; client amounts ignored; gateway amount re-checked |
| Forged payment | Checkout HMAC verify + server fetch of payment from Razorpay; webhook HMAC on raw body |
| Duplicate webhooks | Unique `eventId`, conditional PAID transition |
| Admin access | Better Auth session + `ADMIN_EMAILS` allowlist checked server-side on every admin page **and** API; no sign-up; 12+ char passwords; 8 h sessions; secure cookies in production; Better Auth rate limiting |
| IDOR | Order status page uses an unguessable 32-byte token, never the id; verify route checks order number ↔ gateway order |
| CSRF | Origin header must match host on every state-changing JSON route; Better Auth has its own CSRF/origin checks |
| XSS | React escaping; no `dangerouslySetInnerHTML` except JSON-LD (with `<` escaped); inquiry messages rendered as text; CSV export neutralises formula injection |
| SQL injection | Prisma query builder only — no raw SQL |
| Abuse | DB-backed rate limits: checkout 10/10 min, verify/failed 30/10 min, contact 5/h (+ honeypot) |
| Data exposure via Supabase API | RLS enabled with no policies on all tables |
| Secrets | `src/lib/env.server.ts` with `import "server-only"`; `.env*` git-ignored; `.env.example` has names only |
| Logs | Errors logged by message only; no request bodies, birth data or PII in logs |
| Indexing of demo | `X-Robots-Tag: noindex` + `robots.txt Disallow: /` + meta robots unless `NEXT_PUBLIC_ALLOW_INDEXING=true`; admin/API always noindex |

Not yet added (documented trade-offs): a strict Content-Security-Policy (needs nonce work with Razorpay Checkout + Next scripts), and distributed rate limiting (DB-backed is adequate at launch scale).
