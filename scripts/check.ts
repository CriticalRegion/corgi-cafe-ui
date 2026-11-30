// Validates the registry: meta.json schema, required files, licence gate, imports vs dependencies,
// and a slop/token lint. Plain `node` (Node 22.18+ strips TS types), no dependencies.
//
//   node scripts/check.ts                     check everything
//   node scripts/check.ts registry/motion     check only entries under a path (a category or one entry)
//
// Exit 1 on errors. Warnings are printed separately and never fail the run.
// Silence one lint hit with a comment on the line above it (a reason is required):
//   // unslop-allow: color-literal brand logo must stay this exact red
//   {/* unslop-allow: emoji the product name contains it */}
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import {
  CATEGORIES,
  KINDS,
  LICENSE_ALLOW_LIST,
  SOURCE_KINDS,
  STATUSES,
  TONES,
  type ElementMeta,
} from "../registry/types.ts";

const root = fileURLToPath(new URL("..", import.meta.url));
const registryDir = join(root, "registry");
const toPosix = (p: string) => p.split(sep).join("/");

interface Problem {
  file: string;
  line?: number;
  rule: string;
  message: string;
}
const errors: Problem[] = [];
const warnings: Problem[] = [];
const err = (file: string, rule: string, message: string, line?: number) =>
  errors.push({ file, rule, message, line });
const warn = (file: string, rule: string, message: string, line?: number) =>
  warnings.push({ file, rule, message, line });

// ---- discovery --------------------------------------------------------------

export interface EntryDir {
  category: string;
  slug: string;
  dir: string; // absolute
  rel: string; // registry/<cat>/<slug>
}

export function listEntries(): EntryDir[] {
  const out: EntryDir[] = [];
  if (!existsSync(registryDir)) return out;
  for (const category of readdirSync(registryDir).sort()) {
    const catDir = join(registryDir, category);
    if (!statSync(catDir).isDirectory()) continue;
    for (const slug of readdirSync(catDir).sort()) {
      const dir = join(catDir, slug);
      if (!statSync(dir).isDirectory()) continue;
      out.push({ category, slug, dir, rel: `registry/${category}/${slug}` });
    }
  }
  return out;
}

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out.sort();
}

const filterArg = process.argv.slice(2).find((a) => !a.startsWith("-"));
const filterAbs = filterArg ? resolve(process.cwd(), filterArg) : null;
const inScope = (dir: string) =>
  !filterAbs || dir === filterAbs || dir.startsWith(filterAbs + sep) || filterAbs.startsWith(dir + sep);

// ---- package.json -----------------------------------------------------------

const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const installed = new Set<string>([...Object.keys(pkg.dependencies ?? {}), ...Object.keys(pkg.devDependencies ?? {})]);
/** Always available, never listed in meta.dependencies. */
const IMPLICIT = new Set(["react", "react-dom"]);

// ---- schema -----------------------------------------------------------------

const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const STRING_ARRAYS = ["tags", "useWhen", "avoidWhen", "states", "a11y", "notes", "dependencies", "requires"] as const;
const KNOWN_KEYS = new Set([
  "$schema", "id", "name", "category", "kind", "summary", "tags", "useWhen", "avoidWhen", "states",
  "a11y", "notes", "tone", "themes", "dependencies", "requires", "source", "status",
]);
const themeIds = new Set(
  readdirSync(join(root, "themes")).filter((f) => f.endsWith(".css")).map((f) => f.replace(/\.css$/, "")),
);

function validateMeta(m: Record<string, unknown>, entry: EntryDir, file: string) {
  const isStr = (v: unknown) => typeof v === "string" && v.trim().length > 0;
  const oneOf = (key: string, allowed: readonly string[]) => {
    if (!allowed.includes(m[key] as string)) err(file, "schema", `${key} must be one of ${allowed.join(" | ")} (got ${JSON.stringify(m[key])})`);
  };
  for (const key of Object.keys(m)) if (!KNOWN_KEYS.has(key)) warn(file, "schema", `unknown key "${key}"`);

  if (!isStr(m.id)) err(file, "schema", "id is required");
  else {
    if (!ID.test(m.id as string)) err(file, "schema", `id "${m.id}" must be kebab-case`);
    if (m.id !== entry.slug) err(file, "schema", `id "${m.id}" must equal the folder name "${entry.slug}"`);
  }
  if (!isStr(m.name)) err(file, "schema", "name is required");
  oneOf("category", CATEGORIES);
  if (m.category !== entry.category) err(file, "schema", `category "${m.category}" must equal the parent folder "${entry.category}"`);
  oneOf("kind", KINDS);
  oneOf("tone", TONES);
  oneOf("status", STATUSES);

  if (!isStr(m.summary)) err(file, "schema", "summary is required");
  else {
    const s = m.summary as string;
    if (!/[.!?]$/.test(s.trim())) warn(file, "schema", "summary should be one full sentence ending in a full stop");
    if (s.length > 220) warn(file, "schema", `summary is ${s.length} chars; keep it to one sentence (< 220)`);
  }

  for (const key of STRING_ARRAYS) {
    const v = m[key];
    if (!Array.isArray(v) || v.some((x) => typeof x !== "string" || !x.trim())) {
      err(file, "schema", `${key} must be an array of non-empty strings`);
    }
  }
  for (const key of ["tags", "useWhen", "avoidWhen", "a11y", "notes"] as const) {
    if (Array.isArray(m[key]) && (m[key] as unknown[]).length === 0) warn(file, "schema", `${key} is empty`);
  }
  if (m.themes !== undefined) {
    if (!Array.isArray(m.themes)) err(file, "schema", "themes must be an array of theme ids");
    else for (const t of m.themes) if (!themeIds.has(t)) err(file, "schema", `unknown theme "${t}" (have: ${[...themeIds].join(", ")})`);
  }
  if (m.tone === "expressive" && !["marketing", "motion", "backgrounds", "text", "commerce"].includes(m.category as string)) {
    warn(file, "schema", "expressive entries are for landing/hero use; double-check the category");
  }

  // ---- licence gate ----
  const src = m.source as Record<string, unknown> | undefined;
  if (!src || typeof src !== "object") {
    err(file, "license", "source is required");
    return;
  }
  if (!SOURCE_KINDS.includes(src.kind as never)) err(file, "license", `source.kind must be one of ${SOURCE_KINDS.join(" | ")}`);
  if (!isStr(src.name)) err(file, "license", "source.name is required");
  if (src.files !== undefined && (!Array.isArray(src.files) || src.files.some((f) => typeof f !== "string"))) {
    err(file, "license", "source.files must be an array of upstream paths");
  }
  const vendored = src.kind === "copied" || src.kind === "adapted";
  if (vendored) {
    for (const k of ["url", "license", "author"]) if (!isStr(src[k])) err(file, "license", `source.${k} is required when source.kind is "${src.kind}"`);
  }
  if (src.kind === "inspired" && !isStr(src.url)) err(file, "license", "source.url is required for inspired entries (link the original)");
  if (isStr(src.url) && !/^https?:\/\//.test(src.url as string)) err(file, "license", "source.url must be an http(s) URL");
  if (src.license !== undefined && !LICENSE_ALLOW_LIST.includes(src.license as never)) {
    if (vendored) {
      err(file, "license", `licence "${src.license}" is not on the allow-list (${LICENSE_ALLOW_LIST.join(", ")}). Rebuild as source.kind "inspired" with original code.`);
    } else {
      warn(file, "license", `licence "${src.license}" is not on the allow-list; fine only because the code is not copied`);
    }
  }
  if (src.license === "CC-BY-NC-4.0" || src.license === "MIT+Commons-Clause") {
    warn(file, "license", `${src.license}: personal/non-commercial use only; keep the attribution`);
  }
}

// ---- lint -------------------------------------------------------------------

const PALETTE =
  "slate|gray|grey|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";
const UTIL =
  "bg|text|from|via|to|border(?:-[trblxyse])?|ring|ring-offset|fill|stroke|outline|shadow|divide|decoration|placeholder|caret|accent";
const PALETTE_RE = new RegExp(`(?<![\\w-])(?:[\\w-]+:)*(?:${UTIL})-(?:(?:${PALETTE})-(?:50|[1-9]00|950)|white|black)(?:\\/\\d+)?(?![\\w-])`, "g");
const HEX_RE = /(?<![\w&/#])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\w-])/g;
const FN_COLOR_RE = /\b(?:rgba?|hsla?|oklch|oklab|lab|lch|hwb)\(\s*[\d.]/g;
const EMOJI_RE = /\p{Extended_Pictographic}/u;
const LOREM_RE = /lorem ipsum|dolor sit amet|consectetur adipiscing/i;
const NAME_RE = /\b(?:John|Jane) Doe\b|\bJohn Smith\b|example@example\.com/i;
const REDUCED_RE = /useReducedMotion|MotionConfig|prefers-reduced-motion|matchMedia|motion-reduce:|motion-safe:/;

function allowed(lines: string[], i: number, rule: string): boolean {
  for (const j of [i - 1, i]) {
    const m = lines[j]?.match(/unslop-allow:\s*([\w-]+)\s+(\S.*)?/);
    if (m && (m[1] === rule || m[1] === "all") && m[2]?.replace(/\*\/\s*\}?\s*$/, "").trim()) return true;
  }
  return false;
}

/** Strip // and /* *\/ comments so lint rules look at code and UI strings only. */
function codeOnly(line: string, state: { inBlock: boolean }): string {
  let out = "";
  let i = 0;
  let quote: string | null = null;
  while (i < line.length) {
    const c = line[i];
    const two = line.slice(i, i + 2);
    if (state.inBlock) {
      if (two === "*/") {
        state.inBlock = false;
        i += 2;
      } else i++;
      continue;
    }
    if (quote) {
      out += c;
      if (c === "\\") {
        out += line[i + 1] ?? "";
        i += 2;
        continue;
      }
      if (c === quote) quote = null;
      i++;
      continue;
    }
    if (two === "//" && line[i - 1] !== ":") break; // keep URLs like https://
    if (two === "/*") {
      state.inBlock = true;
      i += 2;
      continue;
    }
    if (c === '"' || c === "'" || c === "`") quote = c;
    out += c;
    i++;
  }
  return out;
}

function lintFile(abs: string, isCss: boolean) {
  const file = toPosix(relative(root, abs));
  const lines = readFileSync(abs, "utf8").split(/\r?\n/);
  const state = { inBlock: false };
  lines.forEach((raw, i) => {
    const code = codeOnly(raw, state);
    if (!code.trim()) return;
    const n = i + 1;
    const hit = (rule: string, message: string) => {
      if (!allowed(lines, i, rule)) err(file, rule, message, n);
    };
    for (const m of code.matchAll(PALETTE_RE)) {
      hit("palette-color", `raw Tailwind colour "${m[0]}": use a token (bg-primary, text-muted-foreground, bg-success-soft, border-input, chart-1…)`);
    }
    const linkish = /\bhref=|\bto=|location\.hash|\bid=|getElementById|querySelector|#\/|scrollTo/.test(code);
    if (!linkish) {
      for (const m of code.matchAll(HEX_RE)) hit("color-literal", `colour literal "${m[0]}": use var(--token) or a token class`);
    }
    for (const m of code.matchAll(FN_COLOR_RE)) {
      // rgb(var(--x)) and color-mix with vars are fine; literal numbers are not.
      hit("color-literal", `colour literal "${m[0]}…": use var(--token), or color-mix(in oklab, var(--primary) 20%, transparent)`);
    }
    if (!isCss && EMOJI_RE.test(code)) hit("emoji", "emoji in UI copy: use a lucide icon or plain words");
    if (LOREM_RE.test(code)) hit("lorem", "lorem ipsum: write realistic copy for the use case");
    if (NAME_RE.test(code)) hit("placeholder-name", "placeholder person: use a believable, specific name and email");
    // Tailwind v4: outline-none sets --tw-outline-style:none, so a later outline-2 draws nothing.
    for (const v of ["focus-visible", "aria-invalid", "focus-within", "focus"]) {
      const width = new RegExp(`(?<![\\w-])${v}:outline-[0-9]`);
      const style = new RegExp(`(?<![\\w-])${v}:outline-(solid|dashed|dotted|double)`);
      if (/(?<![\w:-])outline-none/.test(code) && width.test(code) && !style.test(code)) {
        hit("focus-ring", `${v}:outline-N after outline-none draws no ring in Tailwind v4: add ${v}:outline-solid`);
      }
    }
  });
}

// ---- imports ----------------------------------------------------------------

const IMPORT_RE = /(?:^|[\s;])(?:import|export)\s+(?:type\s+)?(?:[\w*{}\s,]+\s+from\s+)?["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)/g;

function importsOf(abs: string): Array<{ spec: string; line: number; typeOnly: boolean }> {
  const src = readFileSync(abs, "utf8");
  const out: Array<{ spec: string; line: number; typeOnly: boolean }> = [];
  for (const m of src.matchAll(IMPORT_RE)) {
    const spec = m[1] ?? m[2];
    const lead = m[0].length - m[0].trimStart().length;
    const line = src.slice(0, (m.index ?? 0) + lead).split("\n").length;
    out.push({ spec, line, typeOnly: /^\s*;?\s*(?:import|export)\s+type\s/.test(m[0]) });
  }
  return out;
}

const packageName = (spec: string) => (spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0]);

// ---- run --------------------------------------------------------------------

const entries = listEntries();
const seen = new Map<string, string>();
const metas = new Map<string, ElementMeta>();

for (const entry of entries) {
  const metaPath = join(entry.dir, "meta.json");
  if (!existsSync(metaPath)) continue;
  try {
    const m = JSON.parse(readFileSync(metaPath, "utf8")) as ElementMeta;
    metas.set(entry.rel, m);
    if (m.id) {
      if (seen.has(m.id)) err(`${entry.rel}/meta.json`, "schema", `duplicate id "${m.id}" (also in ${seen.get(m.id)})`);
      else seen.set(m.id, entry.rel);
    }
  } catch (e) {
    if (inScope(entry.dir)) err(`${entry.rel}/meta.json`, "schema", `invalid JSON: ${(e as Error).message}`);
  }
}
const allIds = new Set(seen.keys());

// Stray files directly in a category folder (outside an entry) are usually a mistake.
for (const category of existsSync(registryDir) ? readdirSync(registryDir) : []) {
  const p = join(registryDir, category);
  if (statSync(p).isDirectory() && !CATEGORIES.includes(category as never)) {
    if (inScope(p)) err(`registry/${category}`, "layout", `"${category}" is not a category (${CATEGORIES.join(", ")})`);
  }
}

let checked = 0;
for (const entry of entries) {
  if (!inScope(entry.dir)) continue;
  checked++;
  for (const f of ["index.tsx", "demo.tsx", "meta.json"]) {
    if (!existsSync(join(entry.dir, f))) err(entry.rel, "layout", `missing ${f}`);
  }
  const meta = metas.get(entry.rel);
  if (meta) validateMeta(meta as unknown as Record<string, unknown>, entry, `${entry.rel}/meta.json`);

  const files = walk(entry.dir);
  const sourceFiles = files.filter((f) => /\.(tsx?|css)$/.test(f));
  const isDemo = (f: string) => /(^|[\\/])demo\.tsx$/.test(f) || /[\\/]demo[\\/]/.test(f) || /\.demo\.tsx$/.test(f);
  for (const f of sourceFiles) lintFile(f, f.endsWith(".css"));
  for (const f of files) {
    if (!/\.(tsx?|css|json|md|svg|png|jpe?g|webp|avif|woff2?|glsl|txt)$/.test(f)) {
      warn(toPosix(relative(root, f)), "layout", "unexpected file type in an entry");
    }
  }

  // Imports: boundaries and dependency declarations.
  const usedPkgs = new Set<string>();
  const usedRegistry = new Set<string>();
  for (const f of sourceFiles.filter((x) => /\.tsx?$/.test(x))) {
    const rel = toPosix(relative(root, f));
    const demo = isDemo(f);
    for (const { spec, line, typeOnly } of importsOf(f)) {
      if (spec.startsWith(".")) {
        const target = resolve(join(f, ".."), spec);
        if (!target.startsWith(entry.dir + sep) && target !== entry.dir) {
          err(rel, "import-boundary", `relative import "${spec}" leaves the entry folder; import other entries as @/registry/<cat>/<slug>`, line);
        }
        continue;
      }
      if (spec.startsWith("@/")) {
        if (spec === "@/lib/utils" || spec === "@/lib/motion") continue;
        if (spec === "@/registry/types") {
          if (!demo && !typeOnly) err(rel, "import-boundary", "only demos (or type-only imports) may use @/registry/types", line);
          continue;
        }
        const m = spec.match(/^@\/registry\/([^/]+)\/([^/]+)(?:\/.*)?$/);
        if (!m) {
          err(rel, "import-boundary", `"${spec}" is outside the contract; components may import @/lib/utils, @/lib/motion, @/registry/<cat>/<slug> and npm packages`, line);
          continue;
        }
        const [, cat, slug] = m;
        if (!existsSync(join(registryDir, cat, slug))) err(rel, "import-boundary", `"${spec}" does not exist`, line);
        if (slug !== entry.slug || cat !== entry.category) usedRegistry.add(slug);
        continue;
      }
      if (spec.startsWith("node:") || /^[a-z]+:/.test(spec) && !spec.startsWith("@")) {
        if (!demo) err(rel, "import-boundary", `"${spec}" is not a browser import`, line);
        continue;
      }
      const name = packageName(spec);
      if (name.startsWith("@types/")) continue;
      if (!installed.has(name)) {
        err(rel, "dependency", `"${name}" is not in package.json; install it with: node scripts/add-dep.ts ${name}`, line);
      }
      if (!demo && !IMPLICIT.has(name) && !typeOnly) usedPkgs.add(name);
    }
  }
  if (meta && Array.isArray(meta.dependencies)) {
    const declared = new Set(meta.dependencies);
    for (const p of usedPkgs) if (!declared.has(p)) err(`${entry.rel}/meta.json`, "dependency", `"${p}" is imported but missing from dependencies`);
    for (const p of declared) {
      if (!usedPkgs.has(p)) warn(`${entry.rel}/meta.json`, "dependency", `"${p}" is listed but never imported by the component files`);
      if (!installed.has(p) && !IMPLICIT.has(p)) err(`${entry.rel}/meta.json`, "dependency", `"${p}" is not in package.json`);
    }
  }
  if (meta && Array.isArray(meta.requires)) {
    for (const r of meta.requires) if (!allIds.has(r)) err(`${entry.rel}/meta.json`, "requires", `requires "${r}" but no entry has that id`);
    for (const r of usedRegistry) if (!meta.requires.includes(r)) err(`${entry.rel}/meta.json`, "requires", `imports registry entry "${r}" but it is missing from requires`);
  }

  // Animations must respect reduced motion somewhere in their component files.
  if (meta?.kind === "animation") {
    const component = sourceFiles.filter((f) => !isDemo(f));
    const handles = component.some((f) => REDUCED_RE.test(readFileSync(f, "utf8")));
    const optedOut = component.some((f) => /unslop-allow:\s*reduced-motion\s+\S/.test(readFileSync(f, "utf8")));
    if (!handles && !optedOut) {
      err(entry.rel, "reduced-motion", "animation never handles reduced motion (useReducedMotion, MotionConfig, prefers-reduced-motion, matchMedia or motion-reduce:)");
    }
  }
}

// ---- report -----------------------------------------------------------------

const fmt = (p: Problem) => `  ${p.file}${p.line ? `:${p.line}` : ""}  [${p.rule}] ${p.message}`;
if (warnings.length) {
  console.log(`Warnings (${warnings.length}):`);
  for (const w of warnings) console.log(fmt(w));
  console.log("");
}
if (errors.length) {
  console.log(`Errors (${errors.length}):`);
  for (const e of errors) console.log(fmt(e));
  console.log(`\n✗ ${checked} entr${checked === 1 ? "y" : "ies"} checked, ${errors.length} error(s), ${warnings.length} warning(s).`);
  process.exit(1);
}
if (filterArg && checked === 0) {
  console.log(`✗ no entries found under ${filterArg}`);
  process.exit(1);
}
console.log(`✓ ${checked} entr${checked === 1 ? "y" : "ies"} checked, 0 errors, ${warnings.length} warning(s).`);
