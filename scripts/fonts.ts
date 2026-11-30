// Search the font bank (docs/font-sources.json) by mood, use or script, and install the chosen fonts.
//   npm run fonts -- editorial serif            ranked matches with licence, use and the npm package
//   npm run fonts -- --section mono             filter by section (sans, serif, mono, display, scripts, pixel, ...)
//   npm run fonts -- --add <project> Fraunces Inter   install their Fontsource packages (versions over a week old)
//                                                and print the CSS imports and token lines
// Plain `node`, no dependencies.
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

interface Source { name: string; section: string; url: string; license: string; use: string; fontsource?: string | null; bestFor: string; stars?: number; occasions?: string[]; extra?: boolean }
const root = fileURLToPath(new URL("..", import.meta.url));
const bank = JSON.parse(readFileSync(root + "docs/font-sources.json", "utf8")) as { sources: Source[]; occasions?: Record<string, string> };
const occasionText = (s: Source) => (s.occasions ?? []).map((o) => `${o} ${bank.occasions?.[o] ?? ""}`).join(" ").toLowerCase();
const args = process.argv.slice(2);
const flag = (k: string) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : undefined; };

/** Newest version of a package published more than 7 days ago (supply-chain hygiene). */
async function settledVersion(pkg: string) {
  const doc = (await (await fetch(`https://registry.npmjs.org/${pkg}`)).json()) as { time?: Record<string, string> };
  const cut = Date.now() - 7 * 864e5;
  return Object.entries(doc.time ?? {}).filter(([v, t]) => /^\d+\.\d+\.\d+$/.test(v) && Date.parse(t) < cut).sort((a, b) => Date.parse(b[1]) - Date.parse(a[1]))[0]?.[0];
}
/** CSS family name as Fontsource registers it (variable packages add " Variable"). */
async function family(pkg: string) {
  const id = pkg.split("/")[1];
  try { const f = (await (await fetch(`https://api.fontsource.org/v1/fonts/${id}`)).json()) as { family?: string }; if (f.family) return pkg.includes("-variable") ? `${f.family} Variable` : f.family; } catch {}
  return id.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
}
const findFont = (q: string) => bank.sources.find((s) => "fontsource" in s && (s.name.toLowerCase() === q.toLowerCase() || s.fontsource?.endsWith(`/${q.toLowerCase().replace(/\s+/g, "-")}`))) ?? bank.sources.find((s) => "fontsource" in s && s.name.toLowerCase().startsWith(q.toLowerCase()));

const addTo = flag("add");
if (addTo) {
  const project = resolve(process.env.INIT_CWD ?? process.cwd(), addTo);
  const names = args.filter((a, i) => !a.startsWith("--") && args[i - 1] !== "--add");
  const picks: { name: string; pkg: string; fam: string; version: string }[] = [];
  for (const n of names) {
    const s = findFont(n);
    if (!s) { console.error(`✗ "${n}" is not in the font bank. Search with: npm run fonts -- ${n}`); process.exit(1); }
    if (!s.fontsource) { console.error(`✗ ${s.name} has no Fontsource package: download it from ${s.url} (licence ${s.license}).`); process.exit(1); }
    if (s.use !== "self-host") console.warn(`! ${s.name}: use is ${s.use}. Read ${s.url} before shipping.`);
    const version = await settledVersion(s.fontsource);
    if (!version) { console.error(`✗ No version of ${s.fontsource} older than 7 days.`); process.exit(1); }
    picks.push({ name: s.name, pkg: s.fontsource, fam: await family(s.fontsource), version });
  }
  const cmd = `npm install ${picks.map((p) => `${p.pkg}@^${p.version}`).join(" ")} --no-audit --no-fund`;
  console.log(cmd);
  if (!args.includes("--dry")) execSync(cmd, { cwd: project, stdio: "inherit" });
  console.log(`\nAdd to your global CSS, after the theme:\n${picks.map((p) => `@import "${p.pkg}";`).join("\n")}`);
  const [heading, body, mono] = [picks[0], picks[1] ?? picks[0], picks.find((p) => /mono|code/i.test(p.pkg))];
  console.log(`\nThen point the theme's tokens at them (in your theme file or :root):\n  --font-heading: "${heading.fam}", ui-serif, Georgia, serif;\n  --font-body: "${body.fam}", ui-sans-serif, system-ui, sans-serif;${mono ? `\n  --font-code: "${mono.fam}", ui-monospace, monospace;` : ""}`);
  process.exit(0);
}

const section = flag("section");
const words = args.filter((a, i) => !a.startsWith("--") && !args[i - 1]?.startsWith("--")).join(" ").toLowerCase().split(/\s+/).filter(Boolean);
const hits = bank.sources
  .filter((s) => !section || s.section === section)
  .map((s) => {
    let score = words.length ? 0 : 1;
    for (const w of words) { const hit = s.name.toLowerCase().includes(w) ? 4 : occasionText(s).includes(w) ? 3.5 : s.section.includes(w) ? 3 : s.bestFor.toLowerCase().includes(w) ? 2 : 0; if (!hit) return { s, score: 0 }; score += hit; }
    return { s, score: score + (s.extra ? -0.5 : 0.5) + Math.log10((s.stars ?? 10) + 1) / 10 };
  })
  .filter((x) => x.score > 0)
  .sort((a, b) => b.score - a.score)
  .slice(0, Number(flag("limit") ?? 12));
if (!hits.length) { console.log("No match. Try a mood (editorial, friendly, technical), a use (code, headline, reading) or a script (arabic, chinese)."); process.exit(1); }
for (const { s } of hits) {
  console.log(`${s.name}  (${s.section}, ${s.license}, use: ${s.use}${s.stars ? `, ${s.stars} stars` : ""})`);
  if (s.bestFor) console.log(`  ${s.bestFor}`);
  if (s.occasions?.length) console.log(`  occasions: ${s.occasions.map((o) => bank.occasions?.[o] ?? o).join("; ")}`);
  console.log(`  ${s.fontsource ? `npm: ${s.fontsource}` : s.url}\n`);
}
const installable = hits.filter((h) => h.s.fontsource).slice(0, 2).map((h) => JSON.stringify(h.s.name));
if (installable.length) console.log(`Install with: npm run fonts -- --add <project> ${installable.join(" ")}`);
