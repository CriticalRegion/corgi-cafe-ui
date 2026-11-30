// Parses theme CSS files into resolved light/dark token maps and checks WCAG contrast.
// No dependencies: runs with `node` (Node 22.18+ strips TypeScript types natively).
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

export type Mode = "light" | "dark";
export type TokenMap = Record<string, string>;

export interface ParsedTheme {
  id: string;
  file: string;
  header: string;
  tokens: Record<Mode, TokenMap>;
}

const BLOCK = /([^{}]+)\{([^{}]*)\}/g;
const DECL = /(--[\w-]+)\s*:\s*([^;]+);/g;

function declarations(body: string): TokenMap {
  const out: TokenMap = {};
  for (const m of body.matchAll(DECL)) out[m[1]] = m[2].trim();
  return out;
}

/** Shared defaults that styles/globals.css applies to every theme. */
export function readGlobalDefaults(root: string): TokenMap {
  const css = readFileSync(join(root, "styles", "globals.css"), "utf8").replace(/\r\n/g, "\n");
  const out: TokenMap = {};
  for (const m of css.matchAll(BLOCK)) {
    if (m[1].includes(":where([data-theme])")) Object.assign(out, declarations(m[2]));
  }
  return out;
}

export function parseTheme(root: string, file: string): ParsedTheme {
  const css = readFileSync(join(root, "themes", file), "utf8").replace(/\r\n/g, "\n");
  const id = file.replace(/\.css$/, "");
  const header = (css.match(/^\/\*([\s\S]*?)\*\//)?.[1] ?? "").trim();
  const light: TokenMap = {};
  const dark: TokenMap = {};
  for (const m of css.matchAll(BLOCK)) {
    const selector = m[1].replace(/\/\*[\s\S]*?\*\//g, "").trim();
    if (!selector.includes(`[data-theme="${id}"]`)) continue;
    Object.assign(selector.includes(".dark") ? dark : light, declarations(m[2]));
  }
  const defaults = readGlobalDefaults(root);
  return {
    id,
    file: `themes/${file}`,
    header,
    tokens: {
      light: resolveAll({ ...defaults, ...light }),
      dark: resolveAll({ ...defaults, ...light, ...dark }),
    },
  };
}

export function listThemes(root: string): ParsedTheme[] {
  return readdirSync(join(root, "themes"))
    .filter((f) => f.endsWith(".css"))
    .sort()
    .map((f) => parseTheme(root, f));
}

function resolveAll(map: TokenMap): TokenMap {
  const out: TokenMap = {};
  const resolve = (name: string, seen: Set<string>): string => {
    const raw = map[name];
    if (raw === undefined) return "";
    return raw.replace(/var\((--[\w-]+)\s*(?:,\s*([^)]+))?\)/g, (_, ref: string, fallback?: string) => {
      if (seen.has(ref)) return fallback ?? "";
      return map[ref] !== undefined ? resolve(ref, new Set([...seen, ref])) : (fallback ?? "");
    });
  };
  for (const name of Object.keys(map)) out[name] = resolve(name, new Set([name]));
  return out;
}

import { CONTRAST_PAIRS, contrast } from "./wcag.ts";
export { CONTRAST_PAIRS, contrast, hexToRgb } from "./wcag.ts";

export const REQUIRED_TOKENS = [
  ...new Set(CONTRAST_PAIRS.flatMap(([a, b]) => [a, b])),
  "--border",
  "--radius",
  "--font-body",
  "--font-heading",
  "--font-code",
  "--elevation-1",
  "--elevation-2",
];

export interface ContrastResult {
  theme: string;
  mode: Mode;
  fg: string;
  bg: string;
  ratio: number | null;
  min: number;
  why: string;
  pass: boolean;
}

export function checkTheme(theme: ParsedTheme): ContrastResult[] {
  const results: ContrastResult[] = [];
  for (const mode of ["light", "dark"] as const) {
    const t = theme.tokens[mode];
    for (const [fg, bg, min, why] of CONTRAST_PAIRS) {
      const ratio = t[fg] && t[bg] ? contrast(t[fg], t[bg]) : null;
      results.push({ theme: theme.id, mode, fg, bg, ratio, min, why, pass: ratio !== null && ratio >= min });
    }
  }
  return results;
}
