# Shree Nature

Website and order system for **Shree Nature**: discover the tree traditionally connected to your birth Nakshatra, learn about it, and order a Complete Nakshatra Tree Kit — for yourself or the whole family. English and Marathi.

> **Demo mode is on by default:** sample product images, a placeholder price and Razorpay **test** payments. No real order is fulfilled.

## Quick start

Requires Node.js 20.9+ (developed on 24).

```bash
npm install            # also generates the Prisma client
cp .env.example .env   # fill in what you have — see below
npm run dev            # http://localhost:3000  (Marathi: /mr)
```

The public site (home, calculator, 27 tree pages, product, family builder, cart, journal, policies) runs **without any credentials**. These need configuration:

| Feature | Needs |
|---|---|
| Placing orders, order status, contact form, admin | `DATABASE_URL`, `DIRECT_URL` (Supabase, Mumbai) + `npm run db:migrate` |
| Admin login | `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `ADMIN_EMAILS`, then `npm run admin:create -- you@example.com "Name"` |
| Payments | `NEXT_PUBLIC_RAZORPAY_KEY_ID` (`rzp_test_…`), `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` |
| Emails | `RESEND_API_KEY`, `EMAIL_FROM` (verified domain) — otherwise attempts are logged as SKIPPED |

Without them the affected API returns `503 service_not_configured` (never a fake success).

## Scripts

| Command | |
|---|---|
| `npm run dev` / `build` / `start` | Next.js |
| `npm run typecheck`, `npm run lint` | TypeScript, ESLint |
| `npm test` | Vitest unit tests (calculator, pricing, state machine, signatures, webhook idempotency) |
| `npm run test:e2e` | Playwright on desktop + mobile. Backend journeys: `E2E_BACKEND=1 E2E_ADMIN_EMAIL=… E2E_ADMIN_PASSWORD=… npm run test:e2e` |
| `npm run db:migrate` | Apply migrations (Supabase direct URL) |
| `npm run admin:create -- <email> "<name>"` | Create an admin or reset their password |

## Editing content

| What | Where |
|---|---|
| Kit name, price, images, contents | `src/data/products.ts` |
| A Nakshatra / tree | `src/data/nakshatras/NN-slug.json` (schema-validated; source: Notion) |
| Tree photo | `public/images/trees/<slug>.jpg` + `image` in its JSON |
| Journal article | `src/content/journal/index.ts` + `src/content/journal/{en,mr}/<slug>.mdx` |
| FAQ / policies | `src/content/faq.ts`, `src/content/policies.ts` |
| UI text | `src/messages/en.json`, `src/messages/mr.json` |

## Docs

- [`CLAUDE.md`](CLAUDE.md) — project memory & rules
- [`docs/architecture.md`](docs/architecture.md) · [`docs/website-sitemap.md`](docs/website-sitemap.md) · [`docs/data-model.md`](docs/data-model.md)
- [`docs/payment-flow.md`](docs/payment-flow.md) · [`docs/calculator.md`](docs/calculator.md)
- [`docs/content-inventory.md`](docs/content-inventory.md) — Notion export status & missing content
- [`docs/deployment-checklist.md`](docs/deployment-checklist.md) — demo deploy, owner inputs, go-live switch
- [`docs/implementation-plan.md`](docs/implementation-plan.md)
