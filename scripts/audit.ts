// Audit a running page in a real browser and report the problems that make a demo look unfinished.
// It judges nothing about style: only things that are objectively broken.
//   npm run audit -- http://localhost:5173/          writes screenshots and report.json to ./.audit
//   flags: --out <dir>  --widths 390,1440  --json
// Checks: console errors and failed requests, horizontal scroll and the elements causing it, content
// spilling out of its section (overlaps the next one), axe-core accessibility (serious and critical),
// layout shift and long animation frames while scrolling, and animations still running under reduced
// motion. Exit code 1 when anything fails. Uses playwright-core with Microsoft Edge or Chrome.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { chromium, type Browser, type Page } from "playwright-core";

const args = process.argv.slice(2);
const flag = (k: string) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : undefined; };
const url = args.find((a) => /^https?:\/\//.test(a));
if (!url) { console.log("usage: npm run audit -- <url> [--out .audit] [--widths 390,1440] [--json]"); process.exit(1); }
const out = resolve(process.env.INIT_CWD ?? process.cwd(), flag("out") ?? ".audit");   // relative to where npm was run
const widths = (flag("widths") ?? "390,1440").split(",").map(Number);
mkdirSync(out, { recursive: true });
const axeSource = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");

type Finding = { check: string; width?: number; detail: string };
const fails: Finding[] = [], warns: Finding[] = [];
const shots: string[] = [];

async function launch(): Promise<Browser> {
  for (const channel of ["msedge", "chrome", undefined]) {
    try { return await chromium.launch({ channel, headless: true }); } catch {}
  }
  console.error("✗ No browser found: install Microsoft Edge or Chrome, or run `npx playwright install chromium`.");
  process.exit(1);
}

async function scrollThrough(page: Page) {
  await page.evaluate(async () => {
    const step = Math.round(innerHeight * 0.8);
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); }
    await new Promise((r) => setTimeout(r, 400));
    scrollTo(0, 0);
    await new Promise((r) => setTimeout(r, 200));
  });
}

async function auditWidth(browser: Browser, width: number) {
  const context = await browser.newContext({ viewport: { width, height: width < 600 ? 844 : 900 } });
  const page = await context.newPage();
  page.on("console", (m) => { if (m.type() === "error") fails.push({ check: "console error", width, detail: m.text().slice(0, 240) }); });
  page.on("pageerror", (e) => fails.push({ check: "page error", width, detail: e.message.slice(0, 240) }));
  page.on("response", (r) => { if (r.status() >= 400) fails.push({ check: "failed request", width, detail: `${r.status()} ${r.url()}` }); });
  await page.addInitScript(() => {
    (window as any).__cls = 0; (window as any).__loaf = [];
    try { new PerformanceObserver((l) => { for (const e of l.getEntries() as any[]) if (!e.hadRecentInput) (window as any).__cls += e.value; }).observe({ type: "layout-shift", buffered: true }); } catch {}
    try { new PerformanceObserver((l) => { for (const e of l.getEntries()) (window as any).__loaf.push(Math.round(e.duration)); }).observe({ type: "long-animation-frame", buffered: true }); } catch {}
  });
  await page.goto(url!, { waitUntil: "networkidle" });
  await page.waitForTimeout(800);
  await scrollThrough(page);

  const layout = await page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const label = (e: Element) => e.tagName.toLowerCase() + (e.id ? `#${e.id}` : "") + (typeof (e as HTMLElement).className === "string" && (e as HTMLElement).className ? `.${(e as HTMLElement).className.trim().split(/\s+/).slice(0, 3).join(".")}` : "") + (e.textContent?.trim() ? ` "${e.textContent.trim().slice(0, 40)}"` : "");
    const visible = (e: Element) => { const s = getComputedStyle(e); const r = e.getBoundingClientRect(); return s.visibility !== "hidden" && s.display !== "none" && Number(s.opacity) > 0 && r.width > 0 && r.height > 0; };
    const clipped = (e: Element) => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p); if (/(hidden|clip|auto|scroll)/.test(s.overflowX)) return true; } return false; };
    const wide = document.documentElement.scrollWidth > vw + 1
      ? [...document.querySelectorAll("body *")].filter((e) => visible(e) && e.getBoundingClientRect().right > vw + 1 && !clipped(e)).slice(0, 5).map(label)
      : [];
    const spills: string[] = [];
    const sections = [...document.querySelectorAll("main > *, body > header, body > footer, section")].filter((s) => getComputedStyle(s).overflowY === "visible" && visible(s));
    for (const s of sections) {
      const bottom = s.getBoundingClientRect().bottom + 4;
      const text = [...s.querySelectorAll("h1,h2,h3,h4,h5,p,li,button,a,img")].find((e) => {
        if (!visible(e) || e.getBoundingClientRect().top < bottom) return false;
        for (let p: Element | null = e; p && p !== s; p = p.parentElement) if (/(absolute|fixed)/.test(getComputedStyle(p).position)) return false;
        return true;
      });
      if (text) spills.push(`${label(text)} sits below the bottom of ${label(s).slice(0, 60)}`);
    }
    return { wide, scrollWidth: document.documentElement.scrollWidth, vw, spills: spills.slice(0, 5), cls: (window as any).__cls as number, loaf: (window as any).__loaf as number[] };
  });
  if (layout.wide.length) fails.push({ check: "horizontal scroll", width, detail: `page is ${layout.scrollWidth}px wide in a ${layout.vw}px viewport; widest: ${layout.wide.join(" | ")}` });
  for (const s of layout.spills) fails.push({ check: "content spills out of its section", width, detail: s });
  if (layout.cls > 0.1) fails.push({ check: "layout shift", width, detail: `CLS ${layout.cls.toFixed(3)} (keep under 0.1: reserve space for images, fonts and late content)` });
  else if (layout.cls > 0.05) warns.push({ check: "layout shift", width, detail: `CLS ${layout.cls.toFixed(3)}` });
  const slow = layout.loaf.filter((d) => d >= 100);
  if (slow.length) warns.push({ check: "janky frames while scrolling", width, detail: `${slow.length} animation frames over 100ms (worst ${Math.max(...slow)}ms): look for large blurs, filters, canvas or layout animation` });

  await page.addScriptTag({ content: axeSource });
  const axe = await page.evaluate(async () => (window as any).axe.run(document, { resultTypes: ["violations"] }));
  for (const v of axe.violations as any[]) {
    const f = { check: `a11y: ${v.id}`, width, detail: `${v.help} (${v.nodes.length}x) e.g. ${v.nodes[0]?.target?.join(" ")}` };
    (v.impact === "serious" || v.impact === "critical" ? fails : warns).push(f);
  }
  const file = join(out, `page-${width}.png`);
  await page.screenshot({ path: file, fullPage: true });
  shots.push(file);
  await context.close();
}

async function auditReducedMotion(browser: Browser) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto(url!, { waitUntil: "networkidle" });
  await scrollThrough(page);
  await page.waitForTimeout(1500);
  const running = await page.evaluate(() => document.getAnimations()
    .filter((a) => a.playState === "running" && (a.effect?.getTiming().iterations === Infinity || Number(a.effect?.getComputedTiming().duration) > 400))
    .slice(0, 6).map((a) => { const t = (a.effect as KeyframeEffect)?.target as Element | null; return `${t?.tagName.toLowerCase() ?? "?"}${t?.id ? "#" + t.id : ""} ${(a as CSSAnimation).animationName ?? "animation"}`; }));
  if (running.length) warns.push({ check: "motion under reduced motion", detail: `${running.length} long or looping animations still running: ${running.join(", ")}` });
  const file = join(out, "page-reduced-motion.png");
  await page.screenshot({ path: file, fullPage: true });
  shots.push(file);
  await context.close();
}

const browser = await launch();
try {
  for (const w of widths) await auditWidth(browser, w);
  await auditReducedMotion(browser);
} finally {
  await browser.close();
}
const report = { url, fails, warns, screenshots: shots };
writeFileSync(join(out, "report.json"), JSON.stringify(report, null, 2) + "\n");
if (args.includes("--json")) console.log(JSON.stringify(report, null, 2));
else {
  for (const f of fails) console.log(`✗ ${f.check}${f.width ? ` @${f.width}px` : ""}: ${f.detail}`);
  for (const w of warns) console.log(`! ${w.check}${w.width ? ` @${w.width}px` : ""}: ${w.detail}`);
  console.log(`\n${fails.length ? `✗ ${fails.length} problems` : "✓ No problems found"}${warns.length ? `, ${warns.length} warnings` : ""}. Look at the screenshots too:\n${shots.map((s) => `  ${s}`).join("\n")}`);
}
process.exitCode = fails.length ? 1 : 0;
