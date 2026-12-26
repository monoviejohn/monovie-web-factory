import { test, expect } from "@playwright/test";

// Critical-path browser tests for generated Monovie sites.
//
// 1. The home page loads with exactly one <h1> and a visible <main> landmark.
// 2. Navigation reaches a real destination: an internal route (for example
//    /booking, /cart, /privacy or a product page) or an in-page anchor
//    (for example #work, #about or #contact).
//
// Templates that are single-page and expose no navigation target skip the
// navigation test with a visible reason instead of failing the release.
//
// Run: npx playwright test tests/e2e.spec.ts
// First time: npx playwright install chromium
// Against an already-running server:
//   A11Y_BASE_URL=http://localhost:3000 npx playwright test tests/e2e.spec.ts

test("home page loads", async ({ page }) => {
  const response = await page.goto("/");
  expect(response?.ok(), `home page responded ${response?.status()}`).toBeTruthy();
  await expect(page.locator("main")).toBeVisible();
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator("h1")).toBeVisible();
});

test("navigation works", async ({ page }) => {
  await page.goto("/");

  // Prefer an internal link that leaves the home page. Iterate manually so the
  // spec works with the Playwright version shipped in the templates.
  const links = page.locator("a[href]");
  const count = await links.count();
  let target = null;

  for (let index = 0; index < count; index += 1) {
    const link = links.nth(index);
    const href = await link.getAttribute("href");
    if (!href) continue;
    if (href === "/" || href === "" || href === "#") continue;
    if (href.startsWith("#") || href.startsWith("?")) continue;
    if (href.startsWith("mailto:") || href.startsWith("tel:")) continue;
    if (/^(https?:)?\/\//.test(href)) continue;
    if (href.startsWith("javascript:")) continue;
    target = link;
    break;
  }

  if (target) {
    await target.click();
    await page.waitForURL((url) => url.pathname !== "/" && !url.pathname.endsWith("/index.html"));
    await expect(page.locator("h1")).toBeVisible();
    return;
  }

  // Single-page site: verify in-page anchor navigation.
  const anchors = page.locator("a[href^='#']");
  const anchorCount = await anchors.count();
  for (let index = 0; index < anchorCount; index += 1) {
    const href = await anchors.nth(index).getAttribute("href");
    const id = href?.slice(1);
    if (!id) continue;
    await anchors.nth(index).click();
    await expect(page.locator(`[id="${id}"]`)).toBeAttached();
    return;
  }

  test.skip(true, "No internal route or in-page anchor target found; this template is a single-page site with no navigation targets.");
});