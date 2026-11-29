# Deployment checklist

## A. Demo deployment (test mode) — do first

1. **Supabase** — create a project in **ap-south-1 (Mumbai)**. Copy the *transaction pooler* URI (port 6543) → `DATABASE_URL` and the *direct* or *session pooler* URI (port 5432) → `DIRECT_URL`.
2. **Migrate** — locally with `.env` filled: `npm run db:migrate` (applies the init + RLS migrations).
3. **Admin** — set `BETTER_AUTH_SECRET` (`openssl rand -base64 32`), `BETTER_AUTH_URL`, `ADMIN_EMAILS`; then `npm run admin:create -- you@example.com "Your Name"`.
4. **Razorpay (TEST)** — test key id/secret; webhook to `https://<deployment>/api/razorpay/webhook` with events `payment.authorized`, `payment.captured`, `payment.failed`, `order.paid`; copy the webhook secret. See `docs/payment-flow.md`.
5. **Resend** — API key; verify a sending domain; set `EMAIL_FROM` on that domain; optional `EMAIL_ADMIN_NOTIFY`. Without these, emails are logged as SKIPPED (never faked).
6. **Vercel** — import the repo; set every variable from `.env.example` for Preview/Production. Keep `NEXT_PUBLIC_DEMO_MODE=true`, `NEXT_PUBLIC_ALLOW_INDEXING=false`, `PAYMENT_MODE=test`. Set `NEXT_PUBLIC_SITE_URL` and `BETTER_AUTH_URL` to the deployment URL. Build command `npm run build` (postinstall runs `prisma generate`).
7. **Smoke test** — run the backend E2E (`E2E_BACKEND=1 … npm run test:e2e`) against the deployment, and one real Razorpay **test-card** payment in the browser; confirm the order turns PAID via webhook and the admin sees it.
8. Optionally protect the demo with Vercel Deployment Protection.

## B. Before going live — owner inputs required

- [ ] Confirmed **price** per kit → `src/data/products.ts` `placeholderPricePaise`; set `isDemo: false`, `availability: "in_stock"`. Then (only then) consider adding `offers` to Product JSON-LD.
- [ ] **Delivery charge** → `DELIVERY_CHARGE_PAISE`; serviceable PIN codes / areas; dispatch and delivery times.
- [ ] Final **kit composition** and real product/packaging photos (replace sample images).
- [ ] **27 tree photographs** with licences/credits (see content inventory).
- [x] Support contact supplied by the owner (Tanmay Chavan): shreenatureofficial@gmail.com · +91 70457 57623 · Instagram @shreenatureofficial — set as defaults in `src/lib/config.ts` (env vars override). The owner is listed as grievance contact until a separate officer is named.
- [ ] Business identity still needed: registered/legal business name, address, GSTIN (if registered) → `NEXT_PUBLIC_*` vars.
- [ ] Policy values marked `[TODO owner: …]` (tax statement, jurisdiction, retention periods, cancellation/damage windows, refund timeline, delivery charges) — edit `src/content/policies.ts` and have the policies **legally reviewed**.
- [ ] Founder / brand story for About.
- [x] Instagram linked in footer, About and Contact. Add other social links if any.
- [ ] Review English translations of the 27 pages and native-speaker review of Marathi UI strings.
- [ ] Editorial decision on the 3 conflicting Nakshatras.
- [ ] Journal articles reviewed (set `reviewer`, `status: "reviewed"`).

## C. Go-live switch (explicit owner approval)

1. Complete Razorpay KYC/activation and **website review** (needs live policy pages + contact details).
2. Generate **live** keys and a live webhook (same URL/events).
3. Set in Vercel Production: `PAYMENT_MODE=live`, `LIVE_PAYMENTS_APPROVED=true`, `NEXT_PUBLIC_DEMO_MODE=false`, live `NEXT_PUBLIC_RAZORPAY_KEY_ID` (`rzp_live_…`), `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`. Any mismatch keeps the store in test mode or returns 503 — live is never enabled by accident.
4. `NEXT_PUBLIC_ALLOW_INDEXING=true` and the final domain in `NEXT_PUBLIC_SITE_URL` / `BETTER_AUTH_URL`.
5. Make one small live payment and refund it.

## D. SEO & analytics

- Google Search Console: verify the domain, submit `/sitemap.xml`, check hreflang coverage (en/mr).
- Analytics (if added): must not receive birth details or PII. The calculator never sends data anywhere; keep it that way.
- Monitor Core Web Vitals in Vercel.

## E. Ongoing

- Content edits = Git commits (JSON/MDX/TS) → redeploy. Notion stays the research source; re-export when Notion changes.
- Check `EmailLog` FAILED rows in the admin order view and resend.
- Rotate `BETTER_AUTH_SECRET` / Razorpay secrets if exposed; `npm run admin:create` resets an admin password and revokes sessions.
