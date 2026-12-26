#!/usr/bin/env node
/**
 * Registers a Monovie Web Factory client project in Business OS (03 Projects + 12 Audit Log).
 *
 * Usage:
 *   node scripts/sync-project-to-os.mjs \
 *     --client-id MH-2026-002 \
 *     --package "Launch Page" \
 *     --repo "github.com/monoviejohn/client-site" \
 *     --vercel "client-site" \
 *     --start-date 2026-12-22 \
 *     --target-launch 2027-01-05
 */
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const get = (flag) => {
  const i = args.indexOf(flag);
  return i >= 0 ? args[i + 1] : undefined;
};
const dryRun = args.includes("--dry-run");

const dir = get("--dir") ? path.resolve(get("--dir")) : null;
let pkgName = get("--package") || "";
if (!pkgName && dir && fs.existsSync(path.join(dir, "package.json"))) {
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8"));
    pkgName = pkg.name || "";
  } catch {
    // ignore
  }
}

const payload = {
  event: "register_project",
  token: process.env.WEBHOOK_SECRET || "",
  client_id: get("--client-id") || "",
  package_name: pkgName || "Landing Page",
  stage: get("--stage") || "Kickoff",
  start_date: get("--start-date") || new Date().toISOString().slice(0, 10),
  target_launch: get("--target-launch") || "",
  github_repo: get("--repo") || "",
  vercel_project: get("--vercel") || "",
  payment_state: get("--payment-state") || "Deposit paid",
  risk_state: get("--risk-state") || "Low",
};

if (!payload.client_id || !payload.github_repo) {
  console.error(
    "Usage: node scripts/sync-project-to-os.mjs --client-id <MH-YYYY-NNN> --repo <github.com/...> [--vercel <name>] [--package <type>] [--start-date YYYY-MM-DD] [--target-launch YYYY-MM-DD] [--dry-run]"
  );
  process.exit(1);
}

if (dryRun) {
  const preview = { ...payload, token: payload.token ? "***" : "" };
  console.log("Dry run payload:", JSON.stringify(preview, null, 2));
  process.exit(0);
}

const webhookUrl = process.env.WEBHOOK_URL;
if (!webhookUrl || !payload.token) {
  console.error("Set WEBHOOK_URL and WEBHOOK_SECRET in the environment first.");
  process.exit(1);
}

const res = await fetch(webhookUrl, {
  method: "POST",
  headers: { "Content-Type": "text/plain;charset=utf-8" },
  body: JSON.stringify(payload),
});
const result = await res.json();
if (!result.ok) {
  console.error("Business OS sync failed:", result);
  process.exit(1);
}
console.log("Registered in Business OS (03 Projects):", result);
