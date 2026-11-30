// Search the mobile bank (docs/mobile-sources.json): patterns with iOS, Android and mobile-web conventions,
// and the libraries that implement them.
//   npm run mobile -- bottom sheet          matching patterns first, then libraries
//   npm run mobile -- --platform flutter    libraries for one platform (react-native, flutter, ios, android, web)
// Plain `node`, no dependencies.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

interface Ref { name: string; url: string; repo?: string }
interface Pattern { id: string; group: string; name: string; what: string; ios: string; android: string; web: string; avoid: string; registry?: string; sources: Ref[] }
interface Source { name: string; section: string; url: string; repo?: string; stars?: number; license: string; mayCopy: string; platforms: string[]; bestFor: string }
const root = fileURLToPath(new URL("..", import.meta.url));
const bank = JSON.parse(readFileSync(root + "docs/mobile-sources.json", "utf8")) as { patterns: Pattern[]; sources: Source[] };
const args = process.argv.slice(2);
const flag = (k: string) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : undefined; };
const platform = flag("platform");
const words = args.filter((a, i) => !a.startsWith("--") && !args[i - 1]?.startsWith("--")).join(" ").toLowerCase().split(/\s+/).filter(Boolean);
const score = (fields: [string, number][]) => {
  if (!words.length) return 1;
  let s = 0;
  for (const w of words) { let hit = 0; for (const [t, wt] of fields) if (t.toLowerCase().includes(w)) hit = Math.max(hit, wt); if (!hit) return 0; s += hit; }
  return s;
};
const pats = platform ? [] : bank.patterns.map((p) => ({ p, s: score([[p.id, 5], [p.name, 5], [p.what, 2], [p.ios + p.android + p.web, 1]]) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, 4);
const libs = bank.sources
  .filter((s) => !platform || s.platforms.includes(platform) || s.platforms.includes("all"))
  .map((s) => ({ s, sc: score([[s.name, 5], [s.section, 3], [s.bestFor, 2], [s.platforms.join(" "), 2]]) + Math.log10((s.stars ?? 10) + 1) / 10 }))
  .filter((x) => x.sc > 0.5 || (!words.length && x.sc > 0))
  .sort((a, b) => b.sc - a.sc)
  .slice(0, Number(flag("limit") ?? 8));
if (!pats.length && !libs.length) { console.log("Nothing matched. Try: bottom sheet, tab bar, swipe, haptics, keyboard, skeleton, onboarding, liquid glass, flutter, swiftui."); process.exit(1); }
for (const { p } of pats) {
  console.log(`PATTERN ${p.name}${p.registry ? `  (registry: ${p.registry})` : ""}\n  ${p.what}\n  iOS:     ${p.ios}\n  Android: ${p.android}\n  Web:     ${p.web}\n  Avoid:   ${p.avoid}`);
  if (p.sources.length) console.log(`  Get it:  ${p.sources.map((s) => s.repo ?? s.name).join(", ")}`);
  console.log("");
}
for (const { s } of libs) console.log(`${s.name}  [${s.platforms.join(", ")}]${s.stars ? `  ${s.stars}★ ${s.license}, may copy: ${s.mayCopy}` : `  (${s.mayCopy})`}\n  ${s.bestFor}\n  ${s.url}\n`);
