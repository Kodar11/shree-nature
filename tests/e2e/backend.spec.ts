import { createHmac } from "node:crypto";
import { expect, test } from "@playwright/test";

/**
 * Scenarios D–G need a TEST database, Razorpay TEST keys, a webhook secret
 * and an admin account. They are skipped unless E2E_BACKEND=1 and the
 * required variables are present (see docs/deployment-checklist.md).
 *
 *   E2E_BACKEND=1 E2E_ADMIN_EMAIL=… E2E_ADMIN_PASSWORD=… npm run test:e2e
 */
const enabled =
  process.env.E2E_BACKEND === "1" &&
  !!process.env.DATABASE_URL &&
  !!process.env.RAZORPAY_KEY_SECRET &&
  !!process.env.RAZORPAY_WEBHOOK_SECRET &&
  !!process.env.E2E_ADMIN_EMAIL &&
  !!process.env.E2E_ADMIN_PASSWORD;

test.describe("backend journeys (test mode)", () => {
  test.skip(!enabled, "Set E2E_BACKEND=1 with DB, Razorpay test keys, webhook secret and admin credentials");

  const checkoutBody = (name: string) => ({
    customer: { fullName: name, email: "e2e-customer@example.com", phone: "9876543210" },
    address: { addressLine1: "1 Test Lane", addressLine2: "", locality: "Kothrud", city: "Pune", state: "Maharashtra", pinCode: "411038", country: "IN" },
    cart: [{ id: "e2e-1", productId: "complete-nakshatra-tree-kit", nakshatraSlug: "pushya", recipientName: "E2E", quantity: 2 }],
    acceptTerms: true,
    locale: "en",
  });

  async function createOrder(request: import("@playwright/test").APIRequestContext, baseURL: string, name: string) {
    const res = await request.post("/api/checkout", { data: checkoutBody(name), headers: { Origin: baseURL } });
    expect(res.status()).toBe(201);
    return res.json();
  }

  test("D: webhook confirms payment → order PAID, admin sees it", async ({ request, page, baseURL }) => {
    const order = await createOrder(request, baseURL!, "E2E Webhook Success");
    expect(order.mode).toBe("test");
    // Server priced the order: 2 × configured price, never the client's number.
    expect(order.amountPaise).toBeGreaterThan(0);

    const payload = {
      event: "payment.captured",
      payload: { payment: { entity: { id: `pay_e2e_${Date.now()}`, order_id: order.razorpayOrderId, amount: order.amountPaise, currency: "INR", status: "captured", method: "upi" } } },
    };
    const raw = JSON.stringify(payload);
    const sig = createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET!).update(raw).digest("hex");
    const eventId = `evt_e2e_${Date.now()}`;
    const send = () => request.post("/api/razorpay/webhook", { data: raw, headers: { "Content-Type": "application/json", "X-Razorpay-Signature": sig, "X-Razorpay-Event-Id": eventId } });
    expect((await (await send()).json()).outcome).toBe("processed");
    expect((await (await send()).json()).outcome).toBe("duplicate");

    await page.goto(`/order/${order.publicToken}`);
    await expect(page.getByText("Thank you!")).toBeVisible();

    await page.goto("/admin/login");
    await page.getByLabel("Email").fill(process.env.E2E_ADMIN_EMAIL!);
    await page.getByLabel("Password").fill(process.env.E2E_ADMIN_PASSWORD!);
    await page.getByRole("button", { name: "Sign in" }).click();
    await page.goto(`/admin/orders?q=${order.orderNumber}`);
    await expect(page.getByRole("link", { name: order.orderNumber })).toBeVisible();
    await expect(page.getByText("Paid").first()).toBeVisible();
  });

  test("E: forged webhook and failed payment never create a paid order", async ({ request, page, baseURL }) => {
    const order = await createOrder(request, baseURL!, "E2E Failure");
    const raw = JSON.stringify({ event: "payment.captured", payload: { payment: { entity: { id: "pay_forged", order_id: order.razorpayOrderId, amount: order.amountPaise, currency: "INR", status: "captured" } } } });
    const forged = await request.post("/api/razorpay/webhook", { data: raw, headers: { "Content-Type": "application/json", "X-Razorpay-Signature": "0".repeat(64), "X-Razorpay-Event-Id": `evt_forged_${Date.now()}` } });
    expect(forged.status()).toBe(400);

    const failedRaw = JSON.stringify({ event: "payment.failed", payload: { payment: { entity: { id: `pay_fail_${Date.now()}`, order_id: order.razorpayOrderId, amount: order.amountPaise, currency: "INR", status: "failed", error_code: "BAD_REQUEST_ERROR", error_description: "Payment failed" } } } });
    const sig = createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET!).update(failedRaw).digest("hex");
    await request.post("/api/razorpay/webhook", { data: failedRaw, headers: { "Content-Type": "application/json", "X-Razorpay-Signature": sig, "X-Razorpay-Event-Id": `evt_fail_${Date.now()}` } });

    await page.goto(`/order/${order.publicToken}`);
    await expect(page.getByText("didn't go through")).toBeVisible();
  });

  test("F: admin updates status and tracking", async ({ request, page, baseURL }) => {
    const order = await createOrder(request, baseURL!, "E2E Fulfilment");
    const raw = JSON.stringify({ event: "payment.captured", payload: { payment: { entity: { id: `pay_f_${Date.now()}`, order_id: order.razorpayOrderId, amount: order.amountPaise, currency: "INR", status: "captured" } } } });
    const sig = createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET!).update(raw).digest("hex");
    await request.post("/api/razorpay/webhook", { data: raw, headers: { "Content-Type": "application/json", "X-Razorpay-Signature": sig, "X-Razorpay-Event-Id": `evt_f_${Date.now()}` } });

    await page.goto("/admin/login");
    await page.getByLabel("Email").fill(process.env.E2E_ADMIN_EMAIL!);
    await page.getByLabel("Password").fill(process.env.E2E_ADMIN_PASSWORD!);
    await page.getByRole("button", { name: "Sign in" }).click();
    await page.goto(`/admin/orders?q=${order.orderNumber}`);
    await page.getByRole("link", { name: order.orderNumber }).click();

    await page.getByLabel("New status").selectOption("PROCESSING");
    await page.getByRole("button", { name: "Update" }).click();
    await expect(page.getByText("PAID → PROCESSING")).toBeVisible();

    await page.getByLabel("Courier").fill("India Post");
    await page.getByLabel("Tracking number").fill("EE123456789IN");
    await page.getByRole("button", { name: "Save tracking" }).click();
    await page.getByLabel("New status").selectOption("DISPATCHED");
    await page.getByRole("button", { name: "Update" }).click();
    await expect(page.getByText("PROCESSING → DISPATCHED")).toBeVisible();
    // An email attempt is logged with the provider's real result (SENT, FAILED or SKIPPED).
    await expect(page.getByText(/order_dispatched/).first()).toBeVisible();
  });

  test("G: contact inquiry reaches the admin inbox", async ({ page }) => {
    const subject = `E2E inquiry ${Date.now()}`;
    await page.goto("/contact");
    await page.getByLabel("Your name").fill("E2E Visitor");
    await page.getByLabel("Email").fill("e2e-visitor@example.com");
    await page.getByLabel("Subject (optional)").fill(subject);
    await page.getByLabel("Message").fill("Is Shami suitable for a terrace garden in Pune?");
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByText(/Reference: Q-/)).toBeVisible();

    await page.goto("/admin/login");
    await page.getByLabel("Email").fill(process.env.E2E_ADMIN_EMAIL!);
    await page.getByLabel("Password").fill(process.env.E2E_ADMIN_PASSWORD!);
    await page.getByRole("button", { name: "Sign in" }).click();
    await page.goto("/admin/inquiries");
    await page.getByText(subject).click();
    await page.getByLabel("Status").selectOption("RESOLVED");
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByText("Status → RESOLVED")).toBeVisible();
  });
});

test("admin APIs reject unauthenticated requests", async ({ request, baseURL }) => {
  const res = await request.post("/api/admin/orders/anything", { data: { action: "note", data: { message: "x" } }, headers: { Origin: baseURL! } });
  // 401 when auth is configured; 503 when the server isn't configured yet. Never 2xx.
  expect([401, 503]).toContain(res.status());
  const csv = await request.get("/api/admin/orders/export");
  expect([401, 503]).toContain(csv.status());
});

test("state-changing APIs reject cross-origin requests", async ({ request }) => {
  const res = await request.post("/api/contact", { data: {}, headers: { Origin: "https://evil.example" } });
  expect(res.status()).toBe(403);
});
