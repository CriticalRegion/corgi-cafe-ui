// The registry contract. Every entry lives in registry/<category>/<slug>/ with:
//   index.tsx   the copy target (may sit beside extra .tsx/.ts/.css files)
//   demo.tsx    `export const demos: Demo[]`
//   meta.json   an ElementMeta (validated by `node scripts/check.ts`)
// Nothing is registered by hand: the gallery and scripts discover entries by glob.
import type { ReactNode } from "react";

export const CATEGORIES = [
  "actions",
  "forms",
  "navigation",
  "layout",
  "overlays",
  "data",
  "charts",
  "feedback",
  "ai",
  "marketing",
  "commerce",
  "motion",
  "backgrounds",
  "text",
] as const;
export type Category = (typeof CATEGORIES)[number];

export const KINDS = ["component", "block", "animation"] as const;
export type Kind = (typeof KINDS)[number];

export const TONES = ["quiet", "expressive"] as const;
/** quiet = product UI anywhere; expressive = landing pages and heroes only. */
export type Tone = (typeof TONES)[number];

export const SOURCE_KINDS = ["original", "copied", "adapted", "inspired"] as const;
export type SourceKind = (typeof SOURCE_KINDS)[number];

export const STATUSES = ["stable", "draft"] as const;
export type Status = (typeof STATUSES)[number];

/** Licences we may vendor (with attribution). Anything else: source.kind "inspired" + original code. */
export const LICENSE_ALLOW_LIST = [
  "MIT",
  "Apache-2.0",
  "ISC",
  "BSD-2-Clause",
  "BSD-3-Clause",
  "0BSD",
  "Unlicense",
  "CC0-1.0",
  "MIT+Commons-Clause",
  "CC-BY-4.0",
  "CC-BY-NC-4.0",
  "GSAP-Standard",
] as const;
export type License = (typeof LICENSE_ALLOW_LIST)[number];

export interface ElementSource {
  /** original = written here; copied = vendored as-is (tokens swapped); adapted = vendored and changed;
   *  inspired = idea only, code written from scratch (required for paid/Pro or unlicensed sources). */
  kind: SourceKind;
  /** Library or author name, e.g. "shadcn/ui". Use "Hack Design" for original work. */
  name: string;
  /** Repo or page URL. Required for copied/adapted/inspired. */
  url?: string;
  /** SPDX id from LICENSE_ALLOW_LIST. Required for copied/adapted. */
  license?: string;
  /** Copyright holder as written in the upstream LICENSE. Required for copied/adapted. */
  author?: string;
  /** Upstream file paths the code came from. */
  files?: string[];
}

export interface ElementMeta {
  /** Folder slug. Unique across the whole registry. kebab-case. */
  id: string;
  name: string;
  category: Category;
  kind: Kind;
  /** One sentence. */
  summary: string;
  tags: string[];
  useWhen: string[];
  avoidWhen: string[];
  /** UI states the component handles, e.g. "hover", "disabled", "loading", "empty", "error". */
  states: string[];
  /** Accessibility behaviour, e.g. "aria-busy while loading", "Escape closes". */
  a11y: string[];
  /** Taste notes: what keeps it from looking generic, and where it gets loud. */
  notes: string[];
  tone: Tone;
  /** Recommended theme ids from themes/. */
  themes?: string[];
  /** npm packages the entry imports (checked against the code and package.json). */
  dependencies: string[];
  /** Other registry ids this entry imports. */
  requires: string[];
  source: ElementSource;
  status: Status;
}

export interface Demo {
  name: string;
  description?: string;
  /** center (default): centred in a padded canvas; padded: top-left with padding; full: edge to edge. */
  layout?: "center" | "padded" | "full";
  render: () => ReactNode;
}
