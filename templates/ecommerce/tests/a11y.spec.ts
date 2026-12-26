import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// WCAG 2.1 AA scan. Visits every route in /sitemap.xml (plus any extra public
// routes listed below that are intentionally not in the sitemap) and fails on
// serious or critical axe-core violations. Automated checks cover only part of
// WCAG; keyboard and screen-reader checks from the responsive-accessibility
// skill are still required.
//
// Run: npm run test:a11y   (first time: npx playwright install chromium)
const extraRoutes: string[] = ["/cart"];

test("no serious or critical WCAG 2.1 AA violations on any route", async ({ page, request }) => {
  const response = await request.get("/sitemap.xml");
  expect(response.ok(), "/sitemap.xml must be reachable").toBeTruthy();
  const xml = await response.text();

  const fromSitemap = [...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map((m) =>
    new URL(m[1].replace(/&amp;/g, "&")).pathname
  );
  const routes = [...new Set([...fromSitemap, ...extraRoutes])];
  expect(routes.length, "sitemap lists no routes").toBeGreaterThan(0);

  const failures: string[] = [];
  for (const route of routes) {
    await page.goto(route);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    for (const violation of results.violations) {
      if (violation.impact === "serious" || violation.impact === "critical") {
        failures.push(`${route}: [${violation.impact}] ${violation.id} - ${violation.help} (${violation.nodes.length} node(s))`);
      }
    }
  }
  expect(failures, failures.join("\n")).toEqual([]);
});
