import { readFileSync } from "node:fs";
if (process.argv.includes("--help")) {
  console.log("Usage: node pick-sources.mjs <landing|fullsite|app> [industry]\nPrints 2 inspiration sources, the component set, and an industry hint as JSON.");
  process.exit(0);
}
const reg = JSON.parse(readFileSync(new URL("../registry.json", import.meta.url), "utf8"));
const [type = "landing", industry = ""] = process.argv.slice(2);
const own = (o, k) => (Object.hasOwn(o, k) ? o[k] : undefined);
const pool = own(reg.inspiration, type) ?? reg.inspiration.fullsite;
console.log(JSON.stringify({
  inspiration: pool.slice(0, 2),
  components: own(reg.components, type) ?? reg.components.default,
  hint: own(reg.industryHints, industry) ?? null,
  typeColor: reg.typeColor,
}, null, 2));
