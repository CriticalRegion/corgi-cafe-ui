// Generate a theme from one brand colour, so a project gets its own look instead of one of the six
// presets. Starts from a base theme's structure (surfaces, fonts, radius, motion), puts the brand colour
// in primary, ring, chart-1 and the sidebar accent for light and dark, and moves its lightness only as
// far as needed for every WCAG AA pair the registry checks to pass.
//   npm run theme -- <name> --primary <hex> [--from neutral] [--radius 0.5rem] [--out <file or dir>]
// Writes to the project's src/styles/themes/ when it exists (where `npm run use` puts themes), else to
// the current folder. Exit code 1 if any contrast pair still fails.
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { checkTheme, contrast, hexToRgb, parseTheme } from "./lib/themes.ts";

const root = fileURLToPath(new URL("..", import.meta.url));
const args = process.argv.slice(2);
const flag = (k: string) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : undefined; };
const name = args.find((a, i) => !a.startsWith("--") && !args[i - 1]?.startsWith("--"));
const brand = flag("primary"), from = flag("from") ?? "neutral";
if (!name || !/^[a-z][a-z0-9-]*$/.test(name) || !brand || !hexToRgb(brand)) {
  console.log("usage: npm run theme -- <name> --primary <#hex> [--from neutral|ledger|signal|civic|atelier|studio] [--radius 0.5rem] [--heading <font>] [--body <font>] [--mono <font>] [--out <path>]");
  process.exit(1);
}
const basePath = join(root, "themes", `${from}.css`);
if (!existsSync(basePath)) { console.error(`No base theme "${from}" in themes/.`); process.exit(1); }
let css = readFileSync(basePath, "utf8").replace(/\r\n/g, "\n");

// colour helpers: hex <-> HSL, then walk lightness until the constraints hold
const toHsl = (hex: string): [number, number, number] => {
  const [r, g, b] = hexToRgb(hex)!.map((v) => v / 255), max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min, s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
};
const toHex = ([h, s, l]: [number, number, number]) => {
  const f = (n: number) => { const k = (n + h / 30) % 12, a = s * Math.min(l, 1 - l); return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); };
  return `#${[f(0), f(8), f(4)].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
};
const block = (dark: boolean) => css.match(new RegExp(`\\[data-theme="${from}"\\]${dark ? "\\.dark" : ""}\\s*\\{([\\s\\S]*?)\\n\\}`))?.[1] ?? "";
const token = (body: string, t: string) => body.match(new RegExp(`--${t}:\\s*([^;]+);`))?.[1].trim();

function fit(dark: boolean) {
  const body = block(dark), bg = token(body, "background")!, card = token(body, "card") ?? bg;
  const inks = [token(body, "primary-foreground"), dark ? token(body, "background") : "#ffffff", dark ? "#0b0b0f" : token(body, "foreground")].filter((x): x is string => !!x && !!hexToRgb(x));
  const [h, s, l0] = toHsl(brand!);
  for (let step = 0; step <= 100; step++) {
    for (const dir of step ? [dark ? 1 : -1, dark ? -1 : 1] : [0]) {
      const l = Math.min(0.97, Math.max(0.03, l0 + dir * step * 0.01)), primary = toHex([h, s, l]);
      const ink = inks.reduce((a, b) => (contrast(b, primary)! > contrast(a, primary)! ? b : a));
      if (contrast(primary, bg)! >= 4.5 && contrast(primary, card)! >= 4.5 && contrast(ink, primary)! >= 4.5) return { primary, ink, moved: Math.round((l - l0) * 100) };
    }
  }
  return null;
}
const light = fit(false), dark = fit(true);
if (!light || !dark) { console.error(`✗ ${brand} can't be made AA on the ${from} surfaces in ${light ? "dark" : "light"} mode. Try another --from.`); process.exit(1); }

const set = (body: string, t: string, v: string) => (new RegExp(`--${t}:`).test(body) ? body.replace(new RegExp(`(--${t}:\\s*)[^;]+;`), `$1${v};`) : body);
for (const [isDark, fitResult] of [[false, light], [true, dark]] as const) {
  let body = block(isDark);
  for (const t of ["primary", "ring", "chart-1", "sidebar-primary"]) body = set(body, t, fitResult.primary);
  for (const t of ["primary-foreground", "sidebar-primary-foreground"]) body = set(body, t, fitResult.ink);
  const radius = flag("radius");
  if (radius && !isDark) body = set(body, "radius", radius);
  css = css.replace(block(isDark), body);
}
// --heading / --body / --mono: fonts from the font bank (docs/font-sources.json), installed via Fontsource
const fontBank = JSON.parse(readFileSync(join(root, "docs/font-sources.json"), "utf8")) as { sources: { name: string; fontsource?: string | null; url: string }[] };
const fontPkgs: string[] = [];
for (const [opt, tok, fallback] of [["heading", "font-heading", "ui-serif, Georgia, serif"], ["body", "font-body", "ui-sans-serif, system-ui, sans-serif"], ["mono", "font-code", "ui-monospace, monospace"]] as const) {
  const q = flag(opt);
  if (!q) continue;
  const f = fontBank.sources.find((s) => s.fontsource && s.name.toLowerCase() === q.toLowerCase()) ?? fontBank.sources.find((s) => s.fontsource && s.name.toLowerCase().startsWith(q.toLowerCase()));
  if (!f?.fontsource) { console.error(`✗ --${opt} "${q}": not in the font bank with a Fontsource package. Search with: npm run fonts -- ${q}`); process.exit(1); }
  const id = f.fontsource.split("/")[1];
  let fam = id;
  try { fam = ((await (await fetch(`https://api.fontsource.org/v1/fonts/${id}`)).json()) as { family: string }).family; } catch {}
  if (f.fontsource.includes("-variable")) fam += " Variable";
  css = css.replace(new RegExp(`(--${tok}:\\s*)[^;]+;`), `$1"${fam}", ${fallback};`);
  fontPkgs.push(f.fontsource);
}
if (fontPkgs.length) css = css.replace(/Fonts:[^\n]*(\n\s+next\/font[^\n]*)?/, `Fonts: npm i ${fontPkgs.join(" ")}`);
const fonts = css.match(/Fonts:[^\n]*(\n\s+next\/font[^\n]*)?/)?.[0] ?? "";
css = css.replace(/^\/\*[\s\S]*?\*\//, `/* ${name[0].toUpperCase() + name.slice(1)}: generated by \`npm run theme\` from ${brand} on the ${from} theme. Edit freely.\n   ${fonts}\n   Light primary ${light.primary}, dark primary ${dark.primary}; both pass WCAG AA on this theme's surfaces. */`)
  .replaceAll(`[data-theme="${from}"]`, `[data-theme="${name}"]`);

// check every pair the registry checks, on a scratch copy laid out like this repo
const tmp = mkdtempSync(join(tmpdir(), "hd-theme-"));
mkdirSync(join(tmp, "themes")); mkdirSync(join(tmp, "styles"));
copyFileSync(join(root, "styles/globals.css"), join(tmp, "styles/globals.css"));
writeFileSync(join(tmp, "themes", `${name}.css`), css);
const results = checkTheme(parseTheme(tmp, `${name}.css`)), failed = results.filter((r) => !r.pass);

const base = process.env.INIT_CWD ?? process.cwd(), outFlag = flag("out");
const themesDir = join(base, "src/styles/themes");
let out = outFlag ? resolve(base, outFlag) : existsSync(themesDir) ? join(themesDir, `${name}.css`) : join(base, `${name}.css`);
if (existsSync(out) && statSync(out).isDirectory()) out = join(out, `${name}.css`);
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, css);
console.log(`Wrote ${out}`);
console.log(`  light primary ${light.primary}${light.moved ? ` (lightness ${light.moved > 0 ? "+" : ""}${light.moved}% from ${brand} for contrast)` : ""}, text on it ${light.ink}`);
console.log(`  dark primary  ${dark.primary}${dark.moved ? ` (lightness ${dark.moved > 0 ? "+" : ""}${dark.moved}%)` : ""}, text on it ${dark.ink}`);
console.log(`  contrast: ${results.length - failed.length}/${results.length} pairs pass AA`);
for (const f of failed) console.log(`  ✗ ${f.mode} ${f.fg} on ${f.bg}: ${f.ratio?.toFixed(2)} (needs ${f.min}) ${f.why}`);
if (fontPkgs.length) console.log(`  fonts: install with npm run fonts -- --add <project> ${fontPkgs.map((p) => p.split("/")[1]).join(" ")}, or npm i ${fontPkgs.join(" ")}`);
console.log(`Use it: import the file after globals.css and set <html data-theme="${name}"> (add class="dark" for dark mode).`);
process.exitCode = failed.length ? 1 : 0;
