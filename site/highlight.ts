// Lazy shiki highlighter (JS regex engine, four languages, two quiet themes).
import type { HighlighterCore } from "shiki/core";

let highlighter: Promise<HighlighterCore> | null = null;

function load() {
  highlighter ??= (async () => {
    const [{ createHighlighterCore }, { createJavaScriptRegexEngine }] = await Promise.all([
      import("shiki/core"),
      import("shiki/engine/javascript"),
    ]);
    return createHighlighterCore({
      themes: [import("shiki/themes/vitesse-light.mjs"), import("shiki/themes/vitesse-dark.mjs")],
      langs: [import("shiki/langs/tsx.mjs"), import("shiki/langs/css.mjs"), import("shiki/langs/json.mjs"), import("shiki/langs/bash.mjs")],
      engine: createJavaScriptRegexEngine(),
    });
  })();
  return highlighter;
}

const langOf = (file: string) => (file.endsWith(".css") ? "css" : file.endsWith(".json") ? "json" : "tsx");

export async function highlight(code: string, file: string): Promise<string> {
  const h = await load();
  return h.codeToHtml(code, {
    lang: langOf(file),
    themes: { light: "vitesse-light", dark: "vitesse-dark" },
    defaultColor: false,
  });
}
