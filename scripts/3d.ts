// Search the 3D bank (docs/3d-sources.json): recipes, the anti-slop checklist and sources.
//   npm run 3d -- product          matching recipes and checklist lines first, then sources
//   npm run 3d -- --checklist      print the whole anti-slop checklist
// Plain `node`, no dependencies.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

interface Ref { name: string; url: string; repo?: string }
interface Source { name: string; section: string; url: string; repo?: string; stars?: number; license: string; mayCopy: string; bestFor: string }
const root = fileURLToPath(new URL("..", import.meta.url));
const bank = JSON.parse(readFileSync(root + "docs/3d-sources.json", "utf8")) as { guide: { id: string; title: string; points: string[] }[]; classes: { id: string; name: string; use: string; do: string[]; dont: string[]; approach: string; registry?: string; sources: Ref[] }[]; rules: { id: string; problem: string; fix: string; tools: Ref[] }[]; recipes: { id: string; name: string; what: string; approach: string; registry?: string; sources: Ref[] }[]; sources: Source[] };
const args = process.argv.slice(2);
const printClass = (c: (typeof bank.classes)[number]) => console.log(`CLASS ${c.name} (${c.id})${c.registry ? `  registry: ${c.registry}` : ""}\n  ${c.use} ${c.approach}\n  Do:    ${c.do.join("; ")}\n  Don't: ${c.dont.join("; ")}\n  Get it: ${c.sources.map((s) => s.repo ?? s.name).join(", ")}\n`);
if (args.includes("--guide")) {
  for (const g of bank.guide) { console.log(g.title.toUpperCase()); g.points.forEach((p) => console.log(`  - ${p}`)); console.log(""); }
  process.exit(0);
}
if (args.includes("--class")) {
  const c = bank.classes.find((x) => x.id === args[args.indexOf("--class") + 1]);
  if (!c) { console.log(`Classes: ${bank.classes.map((x) => x.id).join(", ")}`); process.exit(1); }
  printClass(c);
  process.exit(0);
}
if (args.includes("--checklist")) {
  bank.rules.forEach((r, i) => console.log(`${i + 1}. ${r.problem}\n   Fix: ${r.fix}\n`));
  process.exit(0);
}
const words = args.filter((a) => !a.startsWith("--")).join(" ").toLowerCase().split(/\s+/).filter(Boolean);
if (!words.length) { console.log("usage: npm run 3d -- <need>   (product, hero, globe, city, game, molecule, xr, splat, shader, lighting, hdri, models, optimise)\n       npm run 3d -- --class <id> | --guide | --checklist"); process.exit(1); }
const score = (fields: [string, number][]) => { let s = 0; for (const w of words) { let hit = 0; for (const [t, wt] of fields) if (t.toLowerCase().includes(w)) hit = Math.max(hit, wt); if (!hit) return 0; s += hit; } return s; };
const classes = bank.classes.map((c) => ({ c, s: score([[c.id + " " + c.name, 5], [c.use, 3], [c.approach + " " + c.do.join(" "), 1]]) })).filter((x) => x.s).sort((a, b) => b.s - a.s).slice(0, 2);
const recipes = bank.recipes.map((r) => ({ r, s: score([[r.id + " " + r.name, 5], [r.what, 3], [r.approach, 1]]) })).filter((x) => x.s).sort((a, b) => b.s - a.s).slice(0, 3);
const rules = bank.rules.map((r) => ({ r, s: score([[r.id, 5], [r.problem, 3], [r.fix, 2]]) })).filter((x) => x.s).sort((a, b) => b.s - a.s).slice(0, 3);
const srcs = bank.sources.map((s) => ({ s, sc: score([[s.name, 5], [s.section, 3], [s.bestFor, 2]]) })).filter((x) => x.sc).sort((a, b) => b.sc - a.sc || (b.s.stars ?? 0) - (a.s.stars ?? 0)).slice(0, 8);
if (!classes.length && !recipes.length && !rules.length && !srcs.length) { console.log("Nothing matched. Try: product, hero, globe, city, scroll, shader, splat, lighting, hdri, models, optimise."); process.exit(1); }
for (const { c } of classes) printClass(c);
for (const { r } of recipes) console.log(`RECIPE ${r.name}${r.registry ? `  (registry: ${r.registry})` : ""}\n  ${r.what} ${r.approach}\n  Get it: ${r.sources.map((s) => s.repo ?? s.name).join(", ")}\n`);
for (const { r } of rules) console.log(`CHECK ${r.problem}\n  Fix: ${r.fix}\n`);
for (const { s } of srcs) console.log(`${s.name}  [${s.section}]${s.stars ? `  ${s.stars}★ ${s.license}, may copy: ${s.mayCopy}` : `  (${s.mayCopy})`}\n  ${s.bestFor}\n  ${s.url}\n`);
console.log("Before shipping any 3D: npm run 3d -- --checklist");
