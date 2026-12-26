#!/usr/bin/env node
// Tests the AI-search checker against a local mock site (good + deliberately broken variants).
// Required checks must exit 1 when broken; recommended extras (llms.txt, markdown
// mirrors, favicon, og:image, form privacy, mirror canonical header) must only WARN.
// Usage: node scripts/test-ai-search.mjs
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFile } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const checker = path.join(root, ".agents/skills/ai-search/scripts/check-ai-search.mjs");

const FAQ = [
  ["What does Acme offer?", "Acme offers one conversion page per offer."],
  ["Where is Acme based?", "Acme is based in Lagos, Nigeria."],
  ["How do I start?", "Fill in the short qualification form."]
];

function baseSite() {
  return {
    robots: "User-agent: *\nAllow: /\n\nSitemap: {ORIGIN}/sitemap.xml\n",
    sitemap: true,
    llms: true,
    mirror: "markdown",
    noindex: false,
    icon: true,
    og: true,
    form: "good",
    mirrorCanonical: true,
    jsonld: true,
    faqSchema: FAQ,
    faqVisible: FAQ,
    placeholder: false
  };
}

function homeHtml(site, origin) {
  const ld = site.jsonld ? `<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", name: "Acme", url: origin },
      { "@type": "WebSite", name: "Acme", url: origin },
      ...(site.faqSchema ? [{ "@type": "FAQPage", mainEntity: site.faqSchema.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }] : [])
    ]
  })}</script>` : "";
  const faq = (site.faqVisible || []).map(([q, a]) => `<h3>${q}</h3><p>${a}</p>`).join("");
  const form = site.form === "none" ? "" : site.form === "bad"
    ? '<form><input name="email" type="email"><button>Go</button></form>'
    : '<form><input name="email" type="email"><input type="checkbox" name="consent" required><a href="/privacy">privacy policy</a><button>Go</button></form>';
  return `<!doctype html><html><head><title>Acme | Offer</title>
<meta name="description" content="Acme sells one offer.">
<link rel="canonical" href="${origin}/">
<link rel="alternate" type="text/markdown" href="/index.md">
${site.icon ? '<link rel="icon" href="/icon.svg">' : ""}${site.og ? '<meta property="og:image" content="/opengraph-image">' : ""}
${site.noindex ? '<meta name="robots" content="noindex">' : ""}${ld}</head>
<body><h1>Acme</h1><p>${site.placeholder ? "[PLACEHOLDER: headline]" : "We build one page per offer."}</p>${faq}${form}</body></html>`;
}

let site = baseSite();
const server = http.createServer((req, res) => {
  const origin = `http://127.0.0.1:${server.address().port}`;
  const send = (code, type, body) => { res.writeHead(code, { "content-type": type }); res.end(body); };
  switch (req.url) {
    case "/robots.txt": return send(200, "text/plain", site.robots.replaceAll("{ORIGIN}", origin));
    case "/sitemap.xml": return site.sitemap ? send(200, "application/xml", `<urlset><url><loc>${origin}/</loc></url></urlset>`) : send(404, "text/plain", "no");
    case "/": return send(200, "text/html", homeHtml(site, origin));
    case "/llms.txt": return site.llms ? send(200, "text/plain", `# Acme\n\n> Acme builds one conversion page per offer.\n\n## Pages\n- [Home](${origin}/index.md): the offer\n`) : send(404, "text/plain", "no");
    case "/index.md":
      if (site.mirror === "html") return send(200, "text/html", "<html><body>x</body></html>");
      if (site.mirror === "missing") return send(404, "text/plain", "no");
      res.writeHead(200, { "content-type": "text/markdown", ...(site.mirrorCanonical ? { link: `<${origin}/>; rel="canonical"` } : {}) });
      return res.end("# Acme\n\nWe build one page per offer, for experts with an existing audience.\n");
    case "/favicon.ico": return send(404, "text/plain", "no");
    default: return send(404, "text/plain", "not found");
  }
});

function run(extra = []) {
  const url = `http://127.0.0.1:${server.address().port}`;
  return new Promise((resolve) => {
    execFile("node", [checker, url, ...extra], (error, stdout) => resolve({ code: error ? error.code : 0, out: stdout }));
  });
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ai-search-"));
const docs = (line) => { const p = path.join(tmp, "SEO.md"); fs.writeFileSync(p, `# SEO\n\n${line}\n`); return p; };
const INCLUDE = "- Search generative AI control: Include";

const cases = [
  // name, mutate(site), extra args, expected exit code, expected output pattern
  ["good site passes with no warnings", () => {}, () => ["--docs", docs(INCLUDE)], 0, /^(?=[\s\S]*, 0 warn,)(?=[\s\S]*AI-search gate: PASS)/],
  // ---- REQUIRED checks: must FAIL ----
  ["retrieval crawler blocked fails", (s) => { s.robots += "\nUser-agent: OAI-SearchBot\nDisallow: /\n"; }, () => [], 1, /OAI-SearchBot/],
  ["blanket Disallow fails", (s) => { s.robots = "User-agent: *\nDisallow: /\n"; }, () => [], 1, /crawlers: search/],
  ["noindex fails", (s) => { s.noindex = true; }, () => [], 1, /indexable/],
  ["missing sitemap fails", (s) => { s.sitemap = false; }, () => [], 1, /sitemap\.xml/],
  ["no JSON-LD fails", (s) => { s.jsonld = false; }, () => [], 1, /JSON-LD/],
  ["FAQ schema not visible fails", (s) => { s.faqVisible = FAQ.slice(0, 1); }, () => [], 1, /FAQ matches visible/],
  ["missing FAQ fails", (s) => { s.faqSchema = null; s.faqVisible = []; }, () => [], 1, /home: FAQ/],
  ["missing FAQ with waiver passes", (s) => { s.faqSchema = null; s.faqVisible = []; }, () => ["--waive", "faq", "--docs", docs(INCLUDE)], 0, /waived/],
  ["placeholder content fails", (s) => { s.placeholder = true; }, () => [], 1, /placeholder content/],
  // ---- RECOMMENDED extras: must only WARN (exit 0) ----
  ["training crawlers blocked only warns", (s) => { s.robots += "\nUser-agent: GPTBot\nDisallow: /\nUser-agent: CCBot\nDisallow: /\n"; }, () => ["--docs", docs(INCLUDE)], 0, /WARN\s+crawlers: training/],
  ["missing llms.txt only warns", (s) => { s.llms = false; }, () => ["--docs", docs(INCLUDE)], 0, /WARN\s+llms\.txt/],
  ["missing mirrors only warn", (s) => { s.mirror = "missing"; }, () => ["--docs", docs(INCLUDE)], 0, /WARN\s+markdown mirrors/],
  ["html served as mirror only warns", (s) => { s.mirror = "html"; }, () => ["--docs", docs(INCLUDE)], 0, /WARN\s+markdown mirrors.*HTML returned/],
  ["mirror without canonical Link header warns", (s) => { s.mirrorCanonical = false; }, () => ["--docs", docs(INCLUDE)], 0, /WARN\s+markdown mirrors canonical/],
  ["missing favicon warns", (s) => { s.icon = false; }, () => ["--docs", docs(INCLUDE)], 0, /WARN\s+home: favicon/],
  ["missing og:image warns", (s) => { s.og = false; }, () => ["--docs", docs(INCLUDE)], 0, /WARN\s+home: og:image/],
  ["form without privacy link or consent warns", (s) => { s.form = "bad"; }, () => ["--docs", docs(INCLUDE)], 0, /WARN\s+page \/: form 1 privacy - form lacks a privacy-policy link and a consent checkbox/],
  ["page with no form does not warn about forms", (s) => { s.form = "none"; }, () => ["--docs", docs(INCLUDE)], 0, /^(?![\s\S]*form 1 privacy)/],
  // ---- Search Console evidence line ----
  ["evidence: Include passes", () => {}, () => ["--docs", docs(INCLUDE)], 0, /control recorded as Include/],
  ["evidence: Inherit - Include passes", () => {}, () => ["--docs", docs("- Search generative AI control: Inherit - Include")], 0, /Inherit, effective value Include/],
  ["evidence: Inherit (Include) passes", () => {}, () => ["--docs", docs("- Search generative AI control: Inherit (Include)")], 0, /effective value Include/],
  ["evidence: Inherit without effective value fails", () => {}, () => ["--docs", docs("- Search generative AI control: Inherit")], 1, /effective value/],
  ["evidence: Inherit - Exclude fails", () => {}, () => ["--docs", docs("- Search generative AI control: Inherit - Exclude")], 1, /control is Exclude/],
  ["evidence: Not available with reason and date warns", () => {}, () => ["--docs", docs("- Search generative AI control: Not available - setting not shown for this property (2026-10-23)")], 0, /recorded as not available on 2026-10-23/],
  ["evidence: Not available without date fails", () => {}, () => ["--docs", docs("- Search generative AI control: Not available - setting not shown for this property")], 1, /reason AND a date/],
  ["evidence: Not available without reason fails", () => {}, () => ["--docs", docs("- Search generative AI control: Not available (2026-10-23)")], 1, /reason AND a date/],
  ["evidence: bare Not available fails", () => {}, () => ["--docs", docs("- Search generative AI control: Not available")], 1, /reason AND a date/],
  ["evidence: Exclude without approval fails", () => {}, () => ["--docs", docs("- Search generative AI control: Exclude")], 1, /Record client approval/],
  ["evidence: Exclude with client approval warns", () => {}, () => ["--docs", docs("- Search generative AI control: Exclude - client approved by A. Obi, 2026-10-23")], 0, /Exclude with recorded client approval/],
  ["evidence: missing line fails", () => {}, () => ["--docs", docs("nothing here")], 1, /Search Console evidence/],
  ["evidence: missing file fails", () => {}, () => ["--docs", path.join(tmp, "nope.md")], 1, /not found/],
  ["evidence: unfilled template fails", () => {}, () => ["--docs", docs("- Search generative AI control: [Include | Inherit - <effective value> | Not available - reason (date)]")], 1, /is not "Include"/]
];

await new Promise((r) => server.listen(0, "127.0.0.1", r));
let failures = 0;
for (const [name, mutate, extra, expectCode, expectOut] of cases) {
  site = baseSite();
  mutate(site);
  const { code, out } = await run(extra());
  const ok = code === expectCode && expectOut.test(out);
  if (!ok) { failures++; console.log(out); }
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}  (exit ${code}, expected ${expectCode})`);
}
server.close();
console.log(`\n${cases.length - failures}/${cases.length} passed`);
process.exit(failures ? 1 : 0);
