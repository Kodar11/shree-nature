import { expect, test, type Page } from "@playwright/test";

/**
 * Customer journeys A–C. These run without a database or payment keys: they
 * cover discovery, browsing, product, family builder, cart and the checkout
 * form up to (not including) payment submission.
 */

/** Navigate and wait until the page has hydrated (controlled inputs reset on hydration). */
async function goto(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState("networkidle");
}

async function fillBirth(page: Page, prefix: string, date: string, time?: string) {
  await page.locator(`#${prefix}-date`).fill(date);
  if (time) await page.locator(`#${prefix}-time`).fill(time);
  else await page.getByLabel(/I don't know my birth time/).check();
}

test("A: homepage → birth details → Nakshatra → tree page → product → cart → checkout", async ({ page }) => {
  await goto(page, "/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Explore India's Rich Tradition of Nakshatra Trees");
  await expect(page.getByTestId("demo-banner")).toBeVisible();

  // The calculator sits directly below the hero.
  await page.locator('main a[href="#find"]').click();
  await expect(page.locator("#home-date")).toBeVisible();

  // Validated against Drik Panchang: 15 Jan 2024, 18:00 IST → Purva Bhadrapada (Mango).
  await fillBirth(page, "home", "2024-01-15", "18:00");
  await page.locator("#find").getByRole("button", { name: "Find my Nakshatra" }).click();
  await expect(page.getByRole("heading", { name: "Purva Bhadrapada" })).toBeVisible();
  await expect(page.locator("#find").getByText("Mangifera indica")).toBeVisible();

  // Birth details must never appear in the URL.
  expect(page.url()).not.toContain("2024");

  // The result tells a short story before linking to the full page.
  await page.locator("#find").getByRole("button", { name: "Next" }).click();
  await expect(page.locator("#find").getByText("Meet its tree").first()).toBeVisible();
  await page.getByRole("link", { name: "Explore Your Nakshatra's Story" }).click();
  await expect(page).toHaveURL(/\/nakshatra\/purva-bhadrapada$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Purva Bhadrapada");
  await expect(page.getByRole("heading", { name: /Sources & references/ })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "The tree connection" })).toBeVisible();

  await page.getByRole("button", { name: "Order this kit" }).first().click();
  await goto(page, "/cart");
  await expect(page.getByText("Mango").first()).toBeVisible();
  await page.getByRole("link", { name: /Proceed to checkout/ }).click();
  await expect(page).toHaveURL(/\/checkout$/);
  await expect(page.getByLabel("Full name")).toBeVisible();
  await expect(page.getByTestId("pay-button")).toContainText("test mode");

  // Client validation blocks an incomplete form.
  await page.getByTestId("pay-button").click();
  await expect(page.getByText("This field is required").first()).toBeVisible();
});

test("A2: unknown birth time on a day the Nakshatra changes shows both options", async ({ page }) => {
  await goto(page, "/discover");
  await fillBirth(page, "calc", "2024-01-15");
  await page.getByRole("button", { name: "Find my Nakshatra" }).click();
  await expect(page.getByRole("heading", { name: "Your Nakshatra depends on your birth time" })).toBeVisible();
  await expect(page.getByRole("button", { name: /Shatabhisha — / })).toBeVisible();
  await expect(page.getByRole("button", { name: /Purva Bhadrapada — / })).toBeVisible();
});

test("B: explore all 27 → choose a tree → product → checkout", async ({ page }) => {
  await goto(page, "/nakshatra");
  await expect(page.locator("main article")).toHaveCount(27);
  await page.getByPlaceholder("Search Nakshatra or tree").fill("banyan");
  await expect(page.locator("main article")).toHaveCount(1);
  await page.getByRole("link", { name: "Magha" }).click();
  await expect(page).toHaveURL(/\/nakshatra\/magha$/);

  await goto(page, "/products/complete-nakshatra-tree-kit");
  await expect(page.getByText("Sample price").first()).toBeVisible();
  await page.getByRole("button", { name: "Add to cart" }).click();
  await expect(page.getByText("Please choose a Nakshatra first.")).toBeVisible();
  await page.locator("#kit-tree").selectOption("magha");
  await page.locator("#kit-recipient").fill("Aaji");
  await page.getByRole("button", { name: "Add to cart" }).click();
  await goto(page, "/cart");
  await expect(page.getByText("Banyan").first()).toBeVisible();
  await expect(page.getByText("For Aaji")).toBeVisible();
});

for (const size of [4, 6]) {
  test(`C: family order with ${size} members → review → cart`, async ({ page }) => {
    await goto(page, "/family-order");
    await page.getByRole("button", { name: "My family" }).click();
    // Two people are added by default.
    for (let i = 2; i < size; i++) await page.getByRole("button", { name: "Add another person" }).click();

    const cards = page.locator("main .space-y-5 > div").filter({ has: page.getByText("How should we find their tree?") });
    await expect(cards).toHaveCount(size);

    // Mix of methods: first by birth details, the rest by known Nakshatra.
    const knownSlugs = ["pushya", "revati", "magha", "rohini", "swati"];
    for (let i = 0; i < size; i++) {
      const card = cards.nth(0); // confirmed cards drop out of the filter
      await card.getByPlaceholder("e.g. Aai, Baba, Riya").fill(`Member ${i + 1}`);
      if (i === 0) {
        await card.locator('input[type="date"]').fill("2026-11-29");
        await card.locator('input[type="time"]').fill("09:00");
        await card.getByRole("button", { name: "Find my Nakshatra" }).click();
      } else {
        await card.getByText("I know the Nakshatra").click();
        await card.locator("select").selectOption(knownSlugs[i - 1]);
      }
      await card.getByRole("button", { name: "Confirm this tree" }).click();
    }

    await page.getByRole("button", { name: "Continue to review" }).click();
    await expect(page.getByRole("heading", { name: "Review" })).toBeVisible();
    await expect(page.getByText(`${size} kits`)).toBeVisible();
    await expect(page.getByText("Member 1")).toBeVisible();
    await page.getByRole("button", { name: "Add all to cart" }).click();
    await expect(page).toHaveURL(/\/cart$/);
    await expect(page.getByText(`(${size} kits)`)).toBeVisible();
  });
}

test("Marathi routes, language switch and metadata", async ({ page }) => {
  await goto(page, "/nakshatra/pushya");
  await page.getByRole("link", { name: "मराठी" }).first().click();
  await expect(page).toHaveURL(/\/mr\/nakshatra\/pushya$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "mr");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("पुष्य");
  const alternates = await page.locator('link[rel="alternate"][hreflang]').evaluateAll((els) => els.map((e) => e.getAttribute("hreflang")));
  expect(alternates).toEqual(expect.arrayContaining(["en", "mr", "x-default"]));
});

test("no horizontal overflow on key pages", async ({ page }) => {
  for (const path of ["/", "/discover", "/nakshatra", "/nakshatra/ardra", "/products/complete-nakshatra-tree-kit", "/family-order", "/cart", "/checkout", "/mr"]) {
    await goto(page, path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});

test("sitemap and robots", async ({ request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/nakshatra/revati");
  expect(sitemap).toContain("/mr/nakshatra/revati");
  expect(sitemap).not.toContain("/checkout");
  expect(sitemap).not.toContain("/admin");
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toMatch(/Disallow: \//);
});
