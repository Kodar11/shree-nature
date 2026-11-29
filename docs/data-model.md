# Data model

Schema: `prisma/schema.prisma` (Prisma 7, `prisma-client` generator → `src/generated/prisma`). Migrations: `prisma/migrations/` (`20261129000000_init`, `20261129000100_enable_rls`). Editorial content (Nakshatras, products, journal) is **not** in the database — it lives in Git.

## Tables

| Model | Purpose | Key constraints / indexes |
|---|---|---|
| `user`, `session`, `account`, `verification` | Better Auth (admins only) | `user.email` unique; `session.token` unique |
| `Order` | One checkout | `orderNumber` unique (SN-YY-XXXXXX), `publicToken` unique (customer status page, unguessable 32-byte), `mode` TEST/LIVE; indexes on (status, createdAt), (mode, createdAt), email |
| `OrderItem` | **Snapshot** of each kit: product id/SKU/name, Nakshatra slug/number/names, tree names, botanical name, optional recipient name, qty, unit & line price (paise) | index orderId |
| `Payment` | Razorpay attempt per order | `gatewayOrderId` unique, `gatewayPaymentId` unique |
| `WebhookEvent` | Every webhook delivery | `eventId` unique (idempotency) |
| `OrderActivity` | Audit trail: notes, status changes, payments, emails, tracking, refunds (+ actor email) | (orderId, createdAt) |
| `ContactInquiry`, `InquiryNote` | Contact inbox | (status, createdAt) |
| `EmailLog` | Every email attempt with the provider's real result (SENT / FAILED / SKIPPED + error) | (status, createdAt) |
| `RateLimit` | Fixed-window limits; key = scope + SHA-256 of client IP (raw IP never stored) | PK key |

Money is **integer paise** everywhere. `Order.status` (fulfilment) and `Order.paymentStatus` / `Payment.status` are separate enums.

## Not stored — by design

Date, time or place of birth; card/UPI details; raw IP addresses. Order items hold only the chosen Nakshatra/tree and an optional display name.

## Order state machine (`src/lib/orders/status.ts`)

```
NEW → AWAITING_PAYMENT → PAID → PROCESSING → DISPATCHED → DELIVERED
  ↘ CANCELLED ↙ (from NEW/AWAITING/PAID/PROCESSING)   any paid state → REFUNDED / PARTIALLY_REFUNDED
```
`NEW→AWAITING_PAYMENT` and `AWAITING_PAYMENT→PAID` are **system-only**. Admin updates use optimistic concurrency (conditional update on the previous status).

## Supabase specifics

- Region **ap-south-1 (Mumbai)**.
- Runtime `DATABASE_URL` = transaction pooler (port 6543) via `@prisma/adapter-pg`; migrations use `DIRECT_URL` (direct / session pooler, port 5432) through `prisma.config.ts`.
- `enable_rls` migration turns on Row Level Security with **no policies** for every table, so Supabase's auto-generated Data API (anon/authenticated keys) cannot read or write anything. Prisma connects as `postgres`, which bypasses RLS. Do not expose Supabase API keys in the frontend; none are used.
