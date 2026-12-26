#!/usr/bin/env node
// Monovie AI-searchability gate.
//
// Checks a running site (local production build or live URL).
//
// REQUIRED (a failure exits 1): robots.txt allows search crawlers, sitemap,
// indexability, JSON-LD valid and matching the visible content, a visible FAQ
// (waivable with --waive faq), and the Search Console evidence line.
//
// RECOMMENDED (WARN only, never FAIL): /llms.txt and per-route markdown mirrors.
// Google's AI guide says neither is needed for Google generative search, so they
// are optional agent-readiness extras. Also WARN-only: favicon, og:image,
// canonical, forms without a privacy link/consent checkbox.
//
// Usage:
//   node scripts/check-ai-search.mjs <base-url> [--docs docs/SEO.md] [--waive faq] [--json]
//
// Examples:
//   node scripts/check-ai-search.mjs http://localhost:3000            (after `npm run build && npm start`)
//   node scripts/check-ai-search.mjs https://client.com --docs docs/SEO.md   (after deploy)
//
// Exit code 1 only if a REQUIRED check FAILs. WARN and MANUAL never fail the run.
// This verifies eligibility and machine-readability. It cannot prove that any
// engine will cite or rank the site, and says so in its output.
import fs from "node:fs";

const RETRIEVAL_BOTS = [
  "Googlebot", "Bingbot",
  "OAI-SearchBot", "ChatGPT-User",
  "Claude-SearchBot", "Claude-User",
  "PerplexityBot", "Perplexity-User"
];
const TRAINING_BOTS = ["GPTBot", "ClaudeBot", "Google-Extended", "Applebot-Extended", "CCBot"];
const ORG_TYPES = ["Organization", "LocalBusiness", "ProfessionalService", "Person", "Corporation"];
const MAX_ROUTES = 50;
const TIMEOUT_MS = 15000;

// ---------------------------------------------------------------- args
const argv = process.argv.slice(2);
const flag = (name) => argv.includes(name);
const option = (name) => {
  const i = argv.indexOf(name);
  return i >= 0 ? argv[i + 1] : undefined;
};
const positional = argv.filter((a, i) => !a.startsWith("--") && !(argv[i - 1] || "").startsWith("--"));
const baseArg = positional[0];
if (!baseArg) {
  console.error("Usage: node check-ai-search.mjs <base-url> [--docs docs/SEO.md] [--waive faq] [--json]");
  process.exit(2);
}
const base = new URL(baseArg);
const origin = base.origin;
const docsPath = option("--docs");
const waived = new Set((option("--waive") || "").split(",").map((s) => s.trim()).filter(Boolean));
const asJson = flag("--json");

// ---------------------------------------------------------------- results
const results = [];
function add(level, check, detail = "") { results.push({ level, check, detail }); }
const pass = (c, d) => add("PASS", c, d);
const fail = (c, d) => add("FAIL", c, d);
const warn = (c, d) => add("WARN", c, d);
const manual = (c, d) => add("MANUAL", c, d);

// ---------------------------------------------------------------- http
async function get(pathOrUrl) {
  const url = pathOrUrl.startsWith("http") ? pathOrUrl : origin + pathOrUrl;
  try {
    const res = await fetch(url, {
      redirect: "follow",
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: { "user-agent": "Monovie-AI-Search-Check/1.0" }
    });
    const text = await res.text();
    return { ok: res.ok, status: res.status, headers: res.headers, text, url: res.url };
  } catch (error) {
    return { ok: false, status: 0, headers: new Headers(), text: "", url, error: String(error.message || error) };
  }
}

// ---------------------------------------------------------------- robots
function parseRobots(text) {
  const groups = [];
  const sitemaps = [];
  let current = null;
  let lastWasAgent = false;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/#.*$/, "").trim();
    if (!line) continue;
    const m = line.match(/^([A-Za-z-]+)\s*:\s*(.*)$/);
    if (!m) continue;
    const key = m[1].toLowerCase();
    const value = m[2].trim();
    if (key === "sitemap") { sitemaps.push(value); continue; }
    if (key === "user-agent") {
      if (!current || !lastWasAgent) { current = { agents: [], rules: [] }; groups.push(current); }
      current.agents.push(value.toLowerCase());
      lastWasAgent = true;
      continue;
    }
    lastWasAgent = false;
    if (current && (key === "allow" || key === "disallow")) current.rules.push({ type: key, path: value });
  }
  return { groups, sitemaps };
}

function patternToRegex(pattern) {
  const escaped = pattern.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*");
  return new RegExp("^" + escaped.replace(/\\\$$/, "$"));
}

function isBlocked(robots, agent, pathname) {
  const name = agent.toLowerCase();
  let group = robots.groups.find((g) => g.agents.includes(name));
  if (!group) group = robots.groups.find((g) => g.agents.includes("*"));
  if (!group) return false;
  let best = null;
  for (const rule of group.rules) {
    if (rule.path === "") continue; // empty Disallow = allow all
    if (!patternToRegex(rule.path).test(pathname)) continue;
    const len = rule.path.length;
    if (!best || len > best.len || (len === best.len && rule.type === "allow")) best = { len, type: rule.type };
  }
  return best ? best.type === "disallow" : false;
}

// ---------------------------------------------------------------- html helpers
function decodeEntities(s) {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
}
const normalize = (s) => decodeEntities(s).replace(/\s+/g, " ").trim().toLowerCase();
function visibleText(html) {
  return normalize(
    html.replace(/<(script|style|noscript|template)[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ")
  );
}
function jsonLdBlocks(html) {
  const blocks = [];
  const rx = /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = rx.exec(html)) !== null) {
    try { blocks.push({ ok: true, data: JSON.parse(m[1]) }); }
    catch (error) { blocks.push({ ok: false, error: error.message }); }
  }
  return blocks;
}
function flattenNodes(data) {
  const out = [];
  const visit = (n) => {
    if (Array.isArray(n)) return n.forEach(visit);
    if (n && typeof n === "object") {
      out.push(n);
      if (n["@graph"]) visit(n["@graph"]);
    }
  };
  visit(data);
  return out;
}
const typesOf = (node) => [].concat(node["@type"] || []);
const hasPlaceholder = (s) => /\[PLACEHOLDER|\[Client\]|lorem ipsum/i.test(s);

function mirrorPathFor(route) {
  const clean = route.replace(/\/+$/, "");
  return (clean || "") + "/index.md";
}

// ---------------------------------------------------------------- checks
async function checkRobots() {
  const res = await get("/robots.txt");
  if (!res.ok) { fail("robots.txt", `GET /robots.txt -> ${res.status || res.error}`); return { sitemaps: [] }; }
  pass("robots.txt", "reachable");
  const robots = parseRobots(res.text);
  const probe = ["/", "/llms.txt", "/index.md"];

  const blockedRetrieval = RETRIEVAL_BOTS.filter((bot) => probe.some((p) => isBlocked(robots, bot, p)));
  if (blockedRetrieval.length) fail("crawlers: search/retrieval", `blocked by robots.txt: ${blockedRetrieval.join(", ")}`);
  else pass("crawlers: search/retrieval", `${RETRIEVAL_BOTS.length} search and AI-assistant crawlers are allowed`);

  const blockedTraining = TRAINING_BOTS.filter((bot) => isBlocked(robots, bot, "/"));
  if (blockedTraining.length) {
    warn("crawlers: training", `blocked: ${blockedTraining.join(", ")}. Allowed by default; blocking is a client content-licensing decision and must be recorded in docs/SEO.md.`);
  } else pass("crawlers: training", "training crawlers are not blocked");

  if (!robots.sitemaps.length) warn("robots.txt sitemap", "no Sitemap: line in robots.txt");
  else pass("robots.txt sitemap", robots.sitemaps[0]);
  return { sitemaps: robots.sitemaps };
}

async function checkSitemap(declared) {
  const candidates = [...declared.map((u) => { try { return new URL(u).pathname; } catch { return u; } }), "/sitemap.xml"];
  let res = null;
  for (const c of [...new Set(candidates)]) {
    res = await get(c);
    if (res.ok && /<(urlset|sitemapindex)/i.test(res.text)) break;
    res = null;
  }
  if (!res) { fail("sitemap.xml", "no valid sitemap found (checked robots.txt Sitemap: lines and /sitemap.xml)"); return []; }
  let xml = res.text;
  if (/<sitemapindex/i.test(xml)) {
    const children = [...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/gi)].map((m) => m[1]);
    xml = "";
    for (const child of children.slice(0, 10)) {
      const r = await get(new URL(child).pathname);
      if (r.ok) xml += r.text;
    }
  }
  const locs = [...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/gi)].map((m) => decodeEntities(m[1]));
  if (!locs.length) { fail("sitemap.xml", "contains no <loc> entries"); return []; }
  const routes = [...new Set(locs.map((l) => { try { return new URL(l).pathname || "/"; } catch { return null; } }).filter(Boolean))];
  const foreign = locs.filter((l) => { try { return new URL(l).origin !== origin; } catch { return true; } });
  if (foreign.length) warn("sitemap origin", `${foreign.length} URL(s) point away from ${origin} (e.g. ${foreign[0]}). Check NEXT_PUBLIC_SITE_URL for this environment.`);
  pass("sitemap.xml", `${routes.length} route(s): ${routes.slice(0, 5).join(", ")}${routes.length > 5 ? ", ..." : ""}`);
  if (routes.length > MAX_ROUTES) warn("sitemap size", `checking only the first ${MAX_ROUTES} routes`);
  return routes.slice(0, MAX_ROUTES);
}

async function checkPage(route) {
  const label = `page ${route}`;
  const res = await get(route);
  if (!res.ok) { fail(label, `GET -> ${res.status || res.error}`); return; }
  const html = res.text;
  if (!/text\/html/i.test(res.headers.get("content-type") || "")) warn(label, "content-type is not text/html");

  const xRobots = res.headers.get("x-robots-tag") || "";
  const metaRobots = (html.match(/<meta[^>]+name=["']robots["'][^>]*>/i) || [""])[0];
  if (/noindex/i.test(xRobots) || /noindex/i.test(metaRobots)) fail(`${label}: indexable`, "noindex is set (meta robots or X-Robots-Tag)");
  else pass(`${label}: indexable`, "no noindex");

  const title = (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1];
  const description = /<meta[^>]+name=["']description["'][^>]+content=["'][^"']+["']/i.test(html) ||
    /<meta[^>]+content=["'][^"']+["'][^>]+name=["']description["']/i.test(html);
  if (!title || !title.trim()) fail(`${label}: title`, "missing <title>");
  if (!description) fail(`${label}: meta description`, "missing");
  if (title && description) pass(`${label}: title + description`, "present");
  if (!/<link[^>]+rel=["']canonical["']/i.test(html)) warn(`${label}: canonical`, "no canonical link");
  const h1s = (html.match(/<h1[\s>]/gi) || []).length;
  if (h1s !== 1) warn(`${label}: h1`, `expected exactly one <h1>, found ${h1s}`);

  if (hasPlaceholder(html)) fail(`${label}: placeholder content`, "[PLACEHOLDER], [Client] or lorem ipsum found in the rendered HTML (including JSON-LD)");
  else pass(`${label}: placeholder content`, "none");

  if (!/<link[^>]+rel=["']alternate["'][^>]+type=["']text\/markdown["']/i.test(html) &&
      !/<link[^>]+type=["']text\/markdown["'][^>]+rel=["']alternate["']/i.test(html)) {
    warn(`${label}: markdown alternate`, 'no <link rel="alternate" type="text/markdown"> pointing to the mirror');
  }

  // Forms: each should link to the privacy policy and carry a consent checkbox.
  const forms = [...html.matchAll(/<form[\s\S]*?<\/form>/gi)].map((m) => m[0]);
  forms.forEach((form, i) => {
    const hasPrivacy = /href=["'][^"']*privacy/i.test(form);
    const hasConsent = /<input[^>]*type=["']checkbox["']/i.test(form);
    if (!hasPrivacy || !hasConsent) {
      const missing = [!hasPrivacy && "a privacy-policy link", !hasConsent && "a consent checkbox"].filter(Boolean).join(" and ");
      warn(`${label}: form ${i + 1} privacy`, `form lacks ${missing}`);
    }
  });

  // Home page: favicon and og:image (WARN only).
  if (route === "/") {
    const hasIconLink = /<link[^>]+rel=["'](?:shortcut )?icon["']|<link[^>]+rel=["']apple-touch-icon["']/i.test(html);
    if (!hasIconLink) {
      const ico = await get("/favicon.ico");
      if (!ico.ok) warn("home: favicon", 'no <link rel="icon"> and /favicon.ico is not served');
      else pass("home: favicon", "/favicon.ico served");
    } else pass("home: favicon", "icon link present");
    if (!/<meta[^>]+property=["']og:image["']/i.test(html)) warn("home: og:image", "no og:image meta tag (link previews will have no image)");
    else pass("home: og:image", "present");
  }

  // JSON-LD
  const blocks = jsonLdBlocks(html);
  const broken = blocks.filter((b) => !b.ok);
  if (!blocks.length) { fail(`${label}: JSON-LD`, "no application/ld+json block"); return; }
  if (broken.length) { fail(`${label}: JSON-LD`, `invalid JSON in ${broken.length} block(s): ${broken[0].error}`); return; }
  const nodes = blocks.flatMap((b) => flattenNodes(b.data));
  const noContext = blocks.filter((b) => !JSON.stringify(b.data).includes("schema.org"));
  if (noContext.length) warn(`${label}: JSON-LD`, "a block has no schema.org @context");
  pass(`${label}: JSON-LD`, `${blocks.length} valid block(s): ${[...new Set(nodes.flatMap(typesOf))].join(", ")}`);

  if (route === "/") {
    const types = new Set(nodes.flatMap(typesOf));
    if (!ORG_TYPES.some((t) => types.has(t))) fail("home: entity schema", `needs one of ${ORG_TYPES.join(", ")}`);
    else pass("home: entity schema", "organisation/person entity declared");
    if (!types.has("WebSite")) fail("home: WebSite schema", "WebSite JSON-LD missing");
    else pass("home: WebSite schema", "present");
  }

  // FAQ: schema must match visible text
  const faqNodes = nodes.filter((n) => typesOf(n).includes("FAQPage"));
  const questions = faqNodes.flatMap((n) => [].concat(n.mainEntity || []));
  if (route === "/" && !questions.length) {
    if (waived.has("faq")) warn("home: FAQ", "waived (record the reason in docs/SEO.md)");
    else fail("home: FAQ", "no FAQPage JSON-LD with questions. A real, visible FAQ section is required (use --waive faq only with a recorded client reason).");
  } else if (route === "/" && questions.length < 3 && !waived.has("faq")) {
    fail("home: FAQ", `only ${questions.length} question(s); at least 3 required`);
  }
  if (questions.length) {
    const text = visibleText(html);
    const missing = [];
    for (const q of questions) {
      const name = normalize(q.name || "");
      const answer = normalize((q.acceptedAnswer && q.acceptedAnswer.text) || "").replace(/<[^>]+>/g, "").trim();
      if (!name || !text.includes(name)) missing.push(`question "${(q.name || "").slice(0, 50)}"`);
      else if (!answer || !text.includes(answer)) missing.push(`answer to "${(q.name || "").slice(0, 50)}"`);
    }
    if (missing.length) fail(`${label}: FAQ matches visible content`, `schema text not visible on the page: ${missing.slice(0, 3).join("; ")}`);
    else pass(`${label}: FAQ matches visible content`, `${questions.length} Q&A pair(s) match the visible page`);
  }
}

async function checkLlmsTxt(routes) {
  const res = await get("/llms.txt");
  if (!res.ok) { warn("llms.txt", `not served (GET /llms.txt -> ${res.status || res.error}). Recommended agent-readiness extra, not required.`); return; }
  const body = res.text.trim();
  const type = res.headers.get("content-type") || "";
  if (!/text\/(plain|markdown)/i.test(type)) warn("llms.txt content-type", `served as "${type}"; expected text/plain or text/markdown`);
  if (/<html/i.test(body)) { warn("llms.txt", "returned HTML, not plain text/markdown"); return; }
  if (!/^# \S/.test(body)) warn("llms.txt format", "must start with an H1 (# Site name)");
  else pass("llms.txt format", "starts with H1");
  if (!/^>\s*\S/m.test(body)) warn("llms.txt summary", "missing the blockquote summary line (> ...)");
  else pass("llms.txt summary", "present");
  if (hasPlaceholder(body)) warn("llms.txt placeholder content", "[PLACEHOLDER] or [Client] present");
  else pass("llms.txt placeholder content", "none");

  const links = [...body.matchAll(/\[[^\]]*\]\(([^)\s]+)\)/g)].map((m) => m[1]);
  if (!links.length) { warn("llms.txt links", "no links to site pages"); return; }
  const internal = links.filter((l) => { try { return new URL(l, origin).origin === origin || new URL(l).hostname === base.hostname; } catch { return l.startsWith("/"); } });
  const broken = [];
  for (const l of [...new Set(internal)].slice(0, 30)) {
    let p; try { p = new URL(l, origin).pathname; } catch { p = l; }
    const r = await get(p);
    if (!r.ok) broken.push(`${p} (${r.status || "error"})`);
  }
  if (broken.length) warn("llms.txt links", `unreachable: ${broken.slice(0, 4).join(", ")}`);
  else pass("llms.txt links", `${internal.length} internal link(s) resolve`);

  const linkedPaths = new Set(links.map((l) => { try { return new URL(l, origin).pathname.replace(/\/index\.md$/, "").replace(/\/+$/, "") || "/"; } catch { return l; } }));
  const unlisted = routes.filter((r) => !linkedPaths.has(r.replace(/\/+$/, "") || "/"));
  if (unlisted.length) warn("llms.txt coverage", `sitemap routes not listed in llms.txt: ${unlisted.slice(0, 5).join(", ")}`);
  else pass("llms.txt coverage", "every sitemap route is listed");
}

async function checkMirrors(routes) {
  const bad = [];
  const noCanonical = [];
  for (const route of routes) {
    const mp = mirrorPathFor(route);
    const res = await get(mp);
    const type = res.headers.get("content-type") || "";
    const body = res.text;
    if (!res.ok) bad.push(`${mp}: ${res.status || res.error}`);
    else if (/text\/html/i.test(type) || /<(html|body|script)[\s>]/i.test(body)) bad.push(`${mp}: HTML returned, not markdown/plain text`);
    else if (body.trim().length < 50) bad.push(`${mp}: nearly empty`);
    else if (!/^#{1,6}\s+\S/m.test(body)) bad.push(`${mp}: no markdown heading`);
    else if (hasPlaceholder(body)) bad.push(`${mp}: contains [PLACEHOLDER]/[Client]`);
    else if (!/rel=["']?canonical/i.test(res.headers.get("link") || "")) noCanonical.push(mp);
  }
  if (bad.length) warn("markdown mirrors", `${bad.length}/${routes.length} route(s) have no clean mirror: ${bad.slice(0, 4).join("; ")}. Recommended extra, not required.`);
  else pass("markdown mirrors", `${routes.length} route(s) have a clean <route>/index.md mirror`);
  if (noCanonical.length) warn("markdown mirrors canonical", `no Link: <url>; rel="canonical" header on ${noCanonical.slice(0, 3).join(", ")}${noCanonical.length > 3 ? ", ..." : ""}`);
}

function checkSearchConsole() {
  manual("Search Console: property + sitemap", "Verify the property and submit /sitemap.xml; run URL Inspection on the home page.");
  if (!docsPath) {
    manual("Search Console: Search generative AI", "Open Settings > Search generative AI (options: Include / Exclude / Inherit from parent; the default is Inherit). Record the result in docs/SEO.md and re-run with --docs docs/SEO.md. It covers only Google AI Overviews, AI Mode and Discover AI features, not ChatGPT or Perplexity, and is an eligibility setting, not a guarantee.");
    return;
  }
  if (!fs.existsSync(docsPath)) { fail("Search Console evidence", `${docsPath} not found`); return; }
  const doc = fs.readFileSync(docsPath, "utf8");
  const line = doc.match(/^\s*[-*]?\s*Search generative AI control:\s*(.+)$/im);
  if (!line) { fail("Search Console evidence", `${docsPath} has no "Search generative AI control:" line`); return; }
  const value = line[1].trim();

  const excluded = (text) => {
    if (/client approv|approved by/i.test(text)) warn("Search Console evidence", `set to Exclude with recorded client approval: ${text}`);
    else fail("Search Console evidence", "control is Exclude: the site is opted out of Google AI features. Record client approval (for example 'Exclude - client approved <name>, <date>') or change it to Include.");
  };

  if (/^include\b/i.test(value)) {
    pass("Search Console evidence", "control recorded as Include");
  } else if (/^inherit\b/i.test(value)) {
    const effective = value.replace(/^inherit\s*[-\u2014:(]*\s*/i, "").replace(/\)\s*$/, "").trim();
    if (/^include/i.test(effective)) pass("Search Console evidence", "control is Inherit, effective value Include");
    else if (/^exclude/i.test(effective)) excluded(`Inherit - ${effective}`);
    else fail("Search Console evidence", `"${value}": Inherit must record the effective value, for example "Inherit - Include"`);
  } else if (/^not available\b/i.test(value)) {
    const rest = value.replace(/^not available/i, "");
    const date = rest.match(/\b\d{4}-\d{2}-\d{2}\b/);
    const reason = rest.replace(/\b\d{4}-\d{2}-\d{2}\b/g, "").replace(/[^A-Za-z]+/g, " ").trim();
    if (date && reason.length >= 4) warn("Search Console evidence", `recorded as not available on ${date[0]}: ${rest.trim()}. Re-check the setting later.`);
    else fail("Search Console evidence", `"Not available" needs a reason AND a date, for example "Not available - setting not shown for this property (2026-10-23)"`);
  } else if (/^exclude/i.test(value)) {
    excluded(value);
  } else {
    fail("Search Console evidence", `value "${value}" is not "Include", "Inherit - <effective value>", or a dated "Not available - <reason>"`);
  }
}

// ---------------------------------------------------------------- run
const { sitemaps } = await checkRobots();
const routes = await checkSitemap(sitemaps);
const pagesToCheck = routes.length ? routes : ["/"];
for (const route of pagesToCheck) await checkPage(route);
await checkLlmsTxt(pagesToCheck);
await checkMirrors(pagesToCheck);
checkSearchConsole();

const failures = results.filter((r) => r.level === "FAIL").length;
if (asJson) {
  console.log(JSON.stringify({ origin, failures, results }, null, 2));
} else {
  console.log(`AI-search check: ${origin}\n`);
  for (const r of results) console.log(`${r.level.padEnd(6)} ${r.check}${r.detail ? " - " + r.detail : ""}`);
  const count = (l) => results.filter((r) => r.level === l).length;
  console.log(`\n${count("PASS")} pass, ${failures} fail, ${count("WARN")} warn, ${count("MANUAL")} manual`);
  console.log("Note: this verifies eligibility and machine-readability only. No check can guarantee that Google or an AI assistant will cite, rank or send traffic to the site.");
  console.log(`AI-search gate: ${failures ? "FAIL" : "PASS"}`);
}
process.exit(failures ? 1 : 0);
