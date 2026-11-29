# Payment flow (Razorpay Standard Checkout)

Code: `src/lib/services/checkout.ts`, `src/lib/payments/*`, routes under `src/app/api/{checkout,payments,razorpay}`.

```
Browser                       Next.js server                         Razorpay
───────                       ──────────────                         ────────
POST /api/checkout ─────────► origin check, rate limit (10/10min)
 {customer,address,cart}      zod validate; priceCart() from
                              src/data/products.ts (integer paise;
                              client prices ignored)
                              Order NEW + OrderItems (snapshots) ───►
                              orders.create(amount, receipt) ───────► order_xxx
                              Payment CREATED; Order AWAITING_PAYMENT
                              email "order_received" (logged)
◄──── {razorpayOrderId, keyId, amount, publicToken}
Checkout.js opens ─────────────────────────────────────────────────► customer pays
handler(resp) ──────────────► POST /api/payments/verify
                              HMAC(order_id|payment_id, key_secret)
                              == signature  (timing-safe)
                              payments.fetch(id) — server truth ───►
                              (authorized → payments.capture)
                              applyGatewayPayment():
                                amount/currency must match
                                payment status never downgraded
                                Order → PAID via conditional update
                                (exactly once) → "payment_confirmed"
◄──── {paymentStatus, publicToken} → /order/<publicToken>
                                                       webhook ◄────── payment.captured
                              POST /api/razorpay/webhook
                              HMAC(raw body, webhook_secret)
                              WebhookEvent(eventId UNIQUE) → dup = 200
                              applyGatewayPayment() (idempotent)
```

## Guarantees

- **Never trust the browser:** the checkout callback only triggers verification; the order becomes PAID only after the signature is valid *and* Razorpay's API reports `captured` with the expected amount — or a signed webhook says so.
- **Idempotent:** `WebhookEvent.eventId` is unique (from `X-Razorpay-Event-Id`); duplicates return 200 `duplicate`. The PAID transition is `updateMany where status IN (NEW, AWAITING_PAYMENT)`, so concurrent verify + webhook mark paid and email once. Transient processing errors delete the event row and return 500 so Razorpay's retry is processed.
- **Failures:** `payment.failed` (webhook) or the Checkout failure callback record FAILED (status fetched from Razorpay), never PAID; a late failure cannot overwrite a capture.
- **Payment vs fulfilment state** are separate (`Order.status` vs `Order.paymentStatus` / `Payment.status`). Admins cannot set PAID manually.
- **Recorded:** gateway order id, payment id, amount, currency, method, signature-verified flag, status, error code/description, capturedAt, webhook event ids, timestamps; activity log per order.
- **Secrets:** `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` are server-only (`src/lib/env.server.ts`, `import "server-only"`).

## Test vs live

`paymentEnv()` returns **live** only if `PAYMENT_MODE=live` AND `LIVE_PAYMENTS_APPROVED=true` AND `NEXT_PUBLIC_DEMO_MODE=false`; otherwise **test**. The key id must start with `rzp_test_` / `rzp_live_` to match, or the API returns 503. Orders and payments carry `mode` (TEST/LIVE) and the admin dashboard separates them.

## Razorpay dashboard setup (test mode)

1. Settings → API Keys → generate **test** key → `NEXT_PUBLIC_RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`.
2. Settings → Webhooks → URL `https://<deployment>/api/razorpay/webhook`, secret → `RAZORPAY_WEBHOOK_SECRET`, events: `payment.authorized`, `payment.captured`, `payment.failed`, `order.paid`.
3. Payment capture: automatic capture recommended (manual also works — verify captures authorized payments).
4. Test with Razorpay's published test cards / test UPI IDs.

Refunds are processed manually in the Razorpay dashboard and then **recorded** in the admin panel (amount + reference), which sets REFUNDED / PARTIALLY_REFUNDED and emails the customer.
