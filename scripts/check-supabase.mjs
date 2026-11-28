// Checks which portal tables and functions exist in the connected Supabase project.
// Uses only the PUBLIC publishable key (the same one the website ships), never a secret key.
// Usage: npm run check:supabase   (reads .env) or: node scripts/check-supabase.mjs --url=... --key=...
import { readFileSync, existsSync } from "node:fs";

const args = Object.fromEntries(
  process.argv
    .slice(2)
    .map((a) => a.replace(/^--/, "").split("="))
    .map(([k, ...v]) => [k, v.join("=")]),
);
const env = { ...process.env };
if (existsSync(".env")) {
  for (const line of readFileSync(".env", "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && m[2] && !env[m[1]]) env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}
const url = (
  args.url ||
  env.VITE_SUPABASE_URL ||
  env.NEXT_PUBLIC_SUPABASE_URL ||
  env.SUPABASE_URL ||
  ""
).replace(/\/$/, "");
const key = args.key || env.VITE_SUPABASE_PUBLISHABLE_KEY || env.SUPABASE_PUBLISHABLE_KEY || "";
if (!url || !key) {
  console.error("Missing URL or publishable key. Fill .env (see .env.example) or pass --url= and --key=.");
  process.exit(2);
}
if (/service_role|sb_secret_/.test(key)) {
  console.error("Refusing to run with a secret key. Use the publishable (anon) key only.");
  process.exit(2);
}

const headers = { apikey: key, Authorization: `Bearer ${key}` };
const tables = [
  ["profiles", "base"],
  ["user_roles", "base"],
  ["announcements", "base"],
  ["duties", "base"],
  ["attendance", "base"],
  ["messages", "base"],
  ["public_board", "base"],
  ["sessions", "v2"],
  ["duty_attachments", "v2"],
  ["duty_events", "v2"],
  ["bug_reports", "v2"],
  ["media_items", "v2"],
];
const rpcs = [
  ["set_duty_status", "base"],
  ["reply_to_message", "base"],
  ["admin_update_profile", "base"],
  ["hand_over_duty", "v2"],
  ["duty_handover_candidates", "v2"],
];

let missing = 0;
const rows = [];
for (const [name, set] of tables) {
  const r = await fetch(`${url}/rest/v1/${name}?select=*&limit=1`, { headers });
  const body = await r.json().catch(() => ({}));
  const gone = r.status === 404 && (body.code === "PGRST205" || body.code === "42P01");
  if (gone) missing++;
  rows.push([`table ${name}`, set, gone ? "MISSING" : r.ok ? "ok (readable)" : `ok (locked by RLS, ${r.status})`]);
}
for (const [name, set] of rpcs) {
  const r = await fetch(`${url}/rest/v1/rpc/${name}`, {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/json" },
    body: "{}",
  });
  const body = await r.json().catch(() => ({}));
  const gone = r.status === 404 && body.code === "PGRST202";
  if (gone) missing++;
  rows.push([`function ${name}`, set, gone ? "MISSING" : "ok"]);
}
const w = Math.max(...rows.map((r) => r[0].length));
console.log(`Project: ${url}\n`);
for (const [what, set, state] of rows) console.log(`${what.padEnd(w)}  ${set.padEnd(4)}  ${state}`);
if (missing) {
  console.log(`\n${missing} item(s) missing. Run supabase/setup-all.sql in the Supabase SQL editor (see SUPABASE_SETUP.md).`);
  console.log("If you just ran it, wait a minute or run:  notify pgrst, 'reload schema';");
  process.exit(1);
}
console.log("\nAll portal tables and functions are present. Next: create the first admin (supabase/first-admin.sql).");
