-- Supabase exposes the public schema through its Data API (PostgREST).
-- This app never uses that API, so enable RLS with NO policies on every
-- table: anon/authenticated roles get no access, while the server-side
-- Prisma connection (postgres role, which bypasses RLS) is unaffected.
ALTER TABLE "user" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "session" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "account" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "verification" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Order" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "OrderItem" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Payment" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "WebhookEvent" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "OrderActivity" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ContactInquiry" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "InquiryNote" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "EmailLog" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "RateLimit" ENABLE ROW LEVEL SECURITY;
