// Discovers every registry entry by glob. Nothing is registered by hand: a new folder with
// meta.json + demo.tsx + index.tsx shows up on the next reload.
import type { Demo, ElementMeta } from "@/registry/types";

const metaModules = import.meta.glob<ElementMeta>("../registry/*/*/meta.json", { eager: true, import: "default" });
const demoModules = import.meta.glob<{ demos: Demo[] }>("../registry/*/*/demo.tsx");
const sourceModules = import.meta.glob<string>(
  ["../registry/*/*/**/*.{tsx,ts,css}", "../registry/*/*/meta.json"],
  { query: "?raw", import: "default" },
);
const themeModules = import.meta.glob<string>("../themes/*.css", { eager: true, query: "?raw", import: "default" });

export interface Entry {
  meta: ElementMeta;
  /** registry/<category>/<slug> */
  path: string;
  /** Files in the folder, relative to the folder, copy targets first. */
  files: string[];
  loadDemos: () => Promise<Demo[]>;
  loadSource: (file: string) => Promise<string>;
}

const folderOf = (key: string) => key.replace(/^\.\.\//, "").split("/").slice(0, 3).join("/");

const order = (f: string) => (f === "index.tsx" ? 0 : f === "demo.tsx" ? 8 : f === "meta.json" ? 9 : 1);

export const entries: Entry[] = Object.entries(metaModules)
  .map(([key, meta]) => {
    const path = folderOf(key);
    const prefix = `../${path}/`;
    const files = Object.keys(sourceModules)
      .filter((k) => k.startsWith(prefix))
      .map((k) => k.slice(prefix.length))
      .sort((a, b) => order(a) - order(b) || a.localeCompare(b));
    const demoKey = `${prefix}demo.tsx`;
    return {
      meta,
      path,
      files,
      loadDemos: async () => (demoModules[demoKey] ? (await demoModules[demoKey]()).demos ?? [] : []),
      loadSource: (file: string) => sourceModules[prefix + file]?.() ?? Promise.resolve(""),
    };
  })
  .sort((a, b) => a.meta.category.localeCompare(b.meta.category) || a.meta.name.localeCompare(b.meta.name));

export const byId = new Map(entries.map((e) => [e.meta.id, e]));

export interface ThemeInfo {
  id: string;
  name: string;
  description: string;
  useFor: string;
  meta: string;
  fonts: string;
}

export const themes: ThemeInfo[] = Object.entries(themeModules)
  .map(([key, css]) => {
    const id = key.split("/").pop()!.replace(/\.css$/, "");
    const header = (css.match(/^\/\*([\s\S]*?)\*\//)?.[1] ?? "").replace(/\s*\n\s*/g, "\n").trim();
    const lines = header.split("\n");
    const cut = lines.findIndex((l) => /^(Use for|Fonts|Density|Use )/.test(l));
    const intro = (cut === -1 ? lines : lines.slice(0, cut)).join(" ");
    const [, name = id, description = intro] = intro.match(/^([^:]+):\s*(.*)$/) ?? [];
    return {
      id,
      name,
      description: description.charAt(0).toUpperCase() + description.slice(1),
      useFor: header.match(/Use for:\s*([^\n]+)/)?.[1] ?? "",
      meta: header.match(/(Density:[^\n]+)/)?.[1] ?? "",
      fonts: header.match(/Fonts:\s*([^\n]+)/)?.[1] ?? "",
    };
  })
  // neutral first (the default), then alphabetical
  .sort((a, b) => (a.id === "neutral" ? -1 : b.id === "neutral" ? 1 : a.id.localeCompare(b.id)));

export const themeIds = themes.map((t) => t.id);
