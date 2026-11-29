# Implementation plan & status

| Milestone | Scope | Status |
|---|---|---|
| 1 | Repo + Notion inspection, dependency check, architecture | ✅ Done (Notion read-only export of all 27 pages + sources) |
| 2 | Design system, navigation, homepage, i18n (en/mr) | ✅ Done |
| 3 | Nakshatra schema, 27 pages, calculator + tests | ✅ Done — calculator validated on 3 boundary times vs Drik Panchang |
| 4 | Product page, family builder, cart, checkout | ✅ Done |
| 5 | Prisma schema + migrations, Better Auth, admin, inquiries | ✅ Code done — ⏳ migrations not yet applied (no database credentials) |
| 6 | Razorpay test mode, webhooks, verification, Resend emails | ✅ Code done, unit-tested with fakes — ⏳ not run against Razorpay/Resend (no keys) |
| 7 | Journal, policies, SEO, accessibility, performance | ✅ Done (3 articles; policies are drafts with owner TODOs) |
| 8 | E2E verification, docs, readiness report | ✅ Public journeys pass on desktop + mobile; ⏳ backend E2E (D–G) need credentials |

## Next steps (in order)

1. Provision Supabase + Razorpay test + Resend (checklist §A) and run `E2E_BACKEND=1` Playwright.
2. Owner inputs (checklist §B), especially tree photos and price.
3. Expand calculator validation set (10+ dates).
4. Remaining journal topics (with sources).
5. Hindi locale (add `hi` to `src/i18n/routing.ts`, `src/messages/hi.json`, `hi` fields in content).
