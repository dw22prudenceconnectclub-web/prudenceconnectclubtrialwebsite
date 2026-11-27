import fs from "node:fs";

const raw = fs.readFileSync("src/styles.css", "utf8");
const lines = raw.replaceAll("\r\n", "\n").split("\n");
const find = (prefix) => {
  const i = lines.findIndex((l) => l.startsWith(prefix));
  if (i < 0) throw new Error(`marker not found: ${prefix}`);
  return i;
};

const baseEnd = find(".site-container");
const portalStart = find(".portal-shell");
const portalEnd = find("@media (min-width:1500px)");

let base = lines.slice(0, baseEnd).join("\n");
base = base.replace('@import "tw-animate-css";', '@import "tw-animate-css";\n@import "./site.css";');
const portal = lines.slice(portalStart, portalEnd).join("\n");

fs.writeFileSync("src/styles.css", `${base}\n/* Member portal (prepared, not yet routed) */\n${portal}\n`);

// Mobile menu link class
let chrome = fs.readFileSync("src/components/site/chrome.tsx", "utf8");
chrome = chrome.replace(
  '<a href={`#${item.id}`} key={item.id} onClick={() => setMenuOpen(false)}>{item.label}</a>',
  '<a className="mobile-link" href={`#${item.id}`} key={item.id} onClick={() => setMenuOpen(false)}>{item.label}</a>',
);
fs.writeFileSync("src/components/site/chrome.tsx", chrome);

let css = fs.readFileSync("src/site.css", "utf8");
css = css.replace(".mobile-nav a:not([data-slot]) {", ".mobile-nav .mobile-link {");
fs.writeFileSync("src/site.css", css);

console.log({ baseEnd, portalStart, portalEnd, total: lines.length });
