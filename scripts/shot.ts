// Screenshots one demo from the running gallery (npm run dev) and prints the PNG path.
//
//   npm run shot -- button
//   node scripts/shot.ts button --theme=atelier --mode=dark --demo=2 --width=375 --out=.shots/x.png
//   node scripts/shot.ts button --all-demos     one PNG per demo
//   node scripts/shot.ts button --reduced       emulate prefers-reduced-motion (and MotionConfig "always")
//
// Uses playwright-core with the installed Microsoft Edge (channel "msedge"), headless.
import { existsSync, mkdirSync, readdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const root = fileURLToPath(new URL("..", import.meta.url));
const BASE = process.env.GALLERY_URL ?? "http://localhost:5173";

const args = process.argv.slice(2);
const id = args.find((a) => !a.startsWith("-"));
const opt = (name: string, fallback: string) =>
  args.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? fallback;
if (!id) {
  console.error("usage: node scripts/shot.ts <id> [--theme=neutral] [--mode=light|dark] [--demo=0] [--width=1200] [--out=path] [--all-demos] [--reduced] [--wait=600]");
  process.exit(2);
}
const theme = opt("theme", "neutral");
const mode = opt("mode", "light");
const width = Number(opt("width", "1200"));
const allDemos = args.includes("--all-demos");
const reduced = args.includes("--reduced");
const q = `theme=${theme}&mode=${mode}${reduced ? "&reduced=1" : ""}`;

// Validate id and theme early so typos fail fast with a helpful message.
const ids = readdirSync(join(root, "registry")).flatMap((c) => {
  const d = join(root, "registry", c);
  return statSync(d).isDirectory() ? readdirSync(d).filter((s) => statSync(join(d, s)).isDirectory()) : [];
});
if (!ids.includes(id)) {
  console.error(`no registry entry "${id}". Known: ${ids.join(", ")}`);
  process.exit(2);
}
if (!existsSync(join(root, "themes", `${theme}.css`))) {
  console.error(`unknown theme "${theme}"`);
  process.exit(2);
}

try {
  const res = await fetch(BASE, { signal: AbortSignal.timeout(3000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
} catch (e) {
  console.error(`✗ The gallery is not running at ${BASE} (${(e as Error).message}).\n  Start it first: npm run dev   (in the background, port 5173)`);
  process.exit(1);
}

let browser;
try {
  browser = await chromium.launch({ channel: "msedge", headless: true });
} catch (e) {
  console.error(`✗ Could not launch Microsoft Edge via playwright-core: ${(e as Error).message.split("\n")[0]}`);
  process.exit(1);
}

try {
  const page = await browser.newPage({ viewport: { width, height: 800 }, deviceScaleFactor: 1, colorScheme: mode === "dark" ? "dark" : "light", reducedMotion: reduced ? "reduce" : "no-preference" });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));

  const shoot = async (n: number, out: string) => {
    const url = `${BASE}/#/frame/${id}/${n}?${q}`;
    await page.goto("about:blank"); // hash-only navigations would keep the previous demo mounted
    await page.goto(url, { waitUntil: "networkidle" });
    const status = await page.waitForSelector("[data-frame-ready], [data-frame-error]", { timeout: 15000, state: "attached" });
    if ((await status.getAttribute("data-frame-error")) !== null) {
      throw new Error((await status.textContent()) ?? "frame error");
    }
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(Number(opt("wait", "600"))); // let entrance animations settle
    mkdirSync(dirname(out), { recursive: true });
    // Clip to the demo canvas so PNGs show the element, not a tall empty viewport.
    await page.locator("[data-frame-root]").screenshot({ path: out });
    console.log(out);
  };

  if (allDemos) {
    await page.goto(`${BASE}/#/frame/${id}/0?${q}`, { waitUntil: "networkidle" });
    const el = await page.waitForSelector("[data-frame-ready], [data-frame-error]", { timeout: 15000, state: "attached" });
    const count = Number((await el.getAttribute("data-demo-count")) ?? "1");
    for (let n = 0; n < count; n++) await shoot(n, resolve(root, ".shots", `${id}-${theme}-${mode}${reduced ? "-reduced" : ""}-${n}.png`));
  } else {
    const n = Number(opt("demo", "0"));
    await shoot(n, resolve(root, opt("out", join(".shots", `${id}-${theme}-${mode}${reduced ? "-reduced" : ""}-${n}.png`))));
  }
  if (errors.length) console.error(`page errors:\n  ${errors.join("\n  ")}`);
} catch (e) {
  console.error(`✗ ${(e as Error).message}`);
  process.exitCode = 1;
} finally {
  await browser.close();
}
