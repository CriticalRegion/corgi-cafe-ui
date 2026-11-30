// Search the registry for the job at hand. Prints the best matches with what they are for, when to avoid
// them, and what copying them pulls in, so an agent can pick entries without opening the gallery.
//   npm run find -- "scroll story"              free text, ranked over id, name, tags, summary, useWhen
//   npm run find -- --kind animation --tone quiet   filters: --category, --kind, --tone, --theme
//   npm run find -- toast --json                machine-readable
// Plain `node`, no dependencies. Reads catalog.json (run `npm run catalog` after adding entries).
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

interface Entry { id: string; name: string; category: string; kind: string; tone: string; summary: string; tags: string[]; useWhen: string[]; avoidWhen: string[]; themes: string[]; dependencies: string[]; requires: string[]; path: string }

const root = fileURLToPath(new URL("..", import.meta.url));
const catalog = JSON.parse(readFileSync(root + "catalog.json", "utf8")) as { elements: Entry[] };
const args = process.argv.slice(2);
const flag = (k: string) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : undefined; };
const filters = { category: flag("category"), kind: flag("kind"), tone: flag("tone"), theme: flag("theme") };
const limit = Number(flag("limit") ?? 12);
const words = args.filter((a, i) => !a.startsWith("--") && !args[i - 1]?.startsWith("--")).join(" ").toLowerCase().split(/\s+/).filter(Boolean);

const score = (e: Entry) => {
  if (!words.length) return 1;
  const fields: [string, number][] = [[e.id, 6], [e.name, 5], [e.tags.join(" "), 4], [e.category, 3], [e.summary, 2], [e.useWhen.join(" "), 1]];
  let s = 0;
  for (const w of words) {
    let hit = 0;
    for (const [text, weight] of fields) if (text.toLowerCase().includes(w)) hit = Math.max(hit, weight);
    if (!hit) return 0;   // every word must match somewhere
    s += hit;
  }
  return s;
};
const hits = catalog.elements
  .filter((e) => (!filters.category || e.category === filters.category) && (!filters.kind || e.kind === filters.kind) && (!filters.tone || e.tone === filters.tone) && (!filters.theme || e.themes.includes(filters.theme)))
  .map((e) => ({ e, s: score(e) }))
  .filter((x) => x.s > 0)
  .sort((a, b) => b.s - a.s || a.e.id.localeCompare(b.e.id))
  .slice(0, limit)
  .map((x) => x.e);

if (args.includes("--json")) {
  console.log(JSON.stringify(hits, null, 2));
} else if (!hits.length) {
  console.log(`No entry matches ${words.length ? `"${words.join(" ")}"` : "those filters"}. Try fewer words, or look in docs/ANIMATION_SOURCES.md for a source to harvest.`);
  process.exitCode = 1;
} else {
  for (const e of hits) {
    console.log(`${e.category}/${e.id}  (${e.kind}, ${e.tone})`);
    console.log(`  ${e.summary}`);
    if (e.useWhen[0]) console.log(`  use when:   ${e.useWhen.slice(0, 2).join("; ")}`);
    if (e.avoidWhen[0]) console.log(`  avoid when: ${e.avoidWhen[0]}`);
    const pulls = [...e.requires.map((r) => `entry ${r}`), ...e.dependencies];
    if (pulls.length) console.log(`  pulls in:   ${pulls.join(", ")}`);
    console.log("");
  }
  console.log(`Copy with: npm run use -- <project> ${hits.slice(0, 3).map((e) => e.id).join(" ")}`);
}
