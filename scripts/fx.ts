// Search the interaction bank (docs/interaction-sources.json) for niche, fun features.
//   npm run fx -- cursor            ranked features with when to use them and where to get them
//   npm run fx -- --category egg    filter: cursor, hover, click, scroll, page, text, sound, egg, pets, ambient, toys, theme, presence
// Plain `node`, no dependencies.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

interface Src { name: string; url: string; repo?: string; stars?: number; license: string; mayCopy: string }
interface Feature { id: string; category: string; name: string; what: string; useWhen: string; avoidWhen: string; reducedMotion: string; registry?: string; sources: Src[] }
const root = fileURLToPath(new URL("..", import.meta.url));
const bank = JSON.parse(readFileSync(root + "docs/interaction-sources.json", "utf8")) as { categories: Record<string, { title: string }>; features: Feature[] };
const args = process.argv.slice(2);
const flag = (k: string) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : undefined; };
const category = flag("category");
const words = args.filter((a, i) => !a.startsWith("--") && !args[i - 1]?.startsWith("--")).join(" ").toLowerCase().split(/\s+/).filter(Boolean);
const hits = bank.features
  .filter((f) => !category || f.category === category)
  .map((f) => {
    if (!words.length) return { f, s: 1 };
    let s = 0;
    for (const w of words) {
      const hit = f.id.includes(w) || f.name.toLowerCase().includes(w) ? 4 : (bank.categories[f.category]?.title.toLowerCase().includes(w) || f.category === w) ? 3 : f.what.toLowerCase().includes(w) ? 2 : f.useWhen.toLowerCase().includes(w) ? 1 : 0;
      if (!hit) return { f, s: 0 };
      s += hit;
    }
    return { f, s: s + (f.registry ? 0.5 : 0) };
  })
  .filter((x) => x.s > 0)
  .sort((a, b) => b.s - a.s)
  .slice(0, Number(flag("limit") ?? 8));
if (!hits.length) { console.log("Nothing matched. Try: cursor, trail, cat, confetti, sound, haptics, secret, 404, theme, physics, glitch, cards."); process.exit(1); }
for (const { f } of hits) {
  console.log(`${f.name}  [${f.category}]${f.registry ? `  registry: ${f.registry}` : ""}`);
  console.log(`  ${f.what}`);
  console.log(`  use when: ${f.useWhen}`);
  console.log(`  avoid:    ${f.avoidWhen}  ·  reduced motion: ${f.reducedMotion}`);
  for (const s of f.sources.slice(0, 3)) console.log(`  - ${s.repo ?? s.name}${s.stars ? ` (${s.stars}★, ${s.license}, may copy: ${s.mayCopy})` : ` (${s.mayCopy})`} ${s.url}`);
  console.log("");
}
const reg = hits.filter((h) => h.f.registry).map((h) => h.f.registry);
if (reg.length) console.log(`Ready-made in the registry: npm run use -- <project> ${[...new Set(reg)].join(" ")}`);
