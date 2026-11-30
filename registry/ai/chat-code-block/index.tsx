// Adapted from Vercel AI Elements `code-block.tsx` (Apache-2.0, Copyright 2023 Vercel, Inc.).
// Changes: shiki loads lazily with the JS regex engine and the css-variables theme, so token
// colours come from this theme's chart tokens instead of a fixed light/dark palette; tokens are
// rendered as React spans (no innerHTML); filename header with a language label, copy with
// confirmation, optional line numbers and highlighted lines, a max height, and a plain
// (unhighlighted) first paint so streaming code never waits for the highlighter.
import * as React from "react";
import { CheckIcon, CopyIcon, FileCodeIcon, WrapTextIcon } from "lucide-react";
import type { HighlighterCore, ThemedToken } from "shiki/core";
import { cn } from "@/lib/utils";
import { Button } from "@/registry/actions/button";

const LANGS = {
  tsx: () => import("shiki/langs/tsx.mjs"),
  typescript: () => import("shiki/langs/typescript.mjs"),
  javascript: () => import("shiki/langs/javascript.mjs"),
  json: () => import("shiki/langs/json.mjs"),
  bash: () => import("shiki/langs/bash.mjs"),
  python: () => import("shiki/langs/python.mjs"),
  sql: () => import("shiki/langs/sql.mjs"),
  css: () => import("shiki/langs/css.mjs"),
  diff: () => import("shiki/langs/diff.mjs"),
  yaml: () => import("shiki/langs/yaml.mjs"),
} as const;
type Lang = keyof typeof LANGS;

const ALIASES: Record<string, Lang> = {
  ts: "typescript",
  js: "javascript",
  jsx: "tsx",
  sh: "bash",
  shell: "bash",
  zsh: "bash",
  py: "python",
  yml: "yaml",
  postgres: "sql",
  psql: "sql",
};

const resolveLang = (lang: string): Lang | null => {
  const key = lang.toLowerCase();
  if (key in LANGS) return key as Lang;
  return ALIASES[key] ?? null;
};

let highlighter: Promise<HighlighterCore> | null = null;
const loaded = new Set<Lang>();

async function getHighlighter(lang: Lang) {
  highlighter ??= (async () => {
    const [{ createHighlighterCore, createCssVariablesTheme }, { createJavaScriptRegexEngine }] = await Promise.all([
      import("shiki/core"),
      import("shiki/engine/javascript"),
    ]);
    return createHighlighterCore({
      themes: [createCssVariablesTheme({ name: "tokens", variablePrefix: "--code-", variableDefaults: {}, fontStyle: true })],
      langs: [],
      engine: createJavaScriptRegexEngine(),
    });
  })();
  const h = await highlighter;
  if (!loaded.has(lang)) {
    await h.loadLanguage((await LANGS[lang]()).default);
    loaded.add(lang);
  }
  return h;
}

/** Token colours mapped onto theme tokens. Override any of these on a parent to retune. */
const TOKEN_VARS = {
  "--code-foreground": "var(--foreground)",
  "--code-background": "transparent",
  "--code-token-keyword": "var(--chart-1)",
  "--code-token-constant": "var(--chart-2)",
  "--code-token-string": "var(--chart-3)",
  "--code-token-string-expression": "var(--chart-3)",
  "--code-token-function": "var(--chart-5)",
  "--code-token-parameter": "var(--foreground)",
  "--code-token-comment": "var(--muted-foreground)",
  "--code-token-punctuation": "var(--muted-foreground)",
  "--code-token-link": "var(--primary)",
  "--code-token-inserted": "var(--success)",
  "--code-token-deleted": "var(--destructive)",
  "--code-token-changed": "var(--warning)",
} as React.CSSProperties;

function useTokens(code: string, lang: string, enabled: boolean) {
  const [tokens, setTokens] = React.useState<ThemedToken[][] | null>(null);
  React.useEffect(() => {
    const resolved = resolveLang(lang);
    if (!enabled || !resolved) {
      setTokens(null);
      return;
    }
    let cancelled = false;
    getHighlighter(resolved)
      .then((h) => {
        if (!cancelled) setTokens(h.codeToTokens(code, { lang: resolved, theme: "tokens" }).tokens);
      })
      .catch(() => {
        if (!cancelled) setTokens(null);
      });
    return () => {
      cancelled = true;
    };
  }, [code, lang, enabled]);
  return tokens;
}

const FONT_STYLE = (flags = 0): React.CSSProperties => ({
  fontStyle: flags & 1 ? "italic" : undefined,
  fontWeight: flags & 2 ? 600 : undefined,
  textDecoration: flags & 4 ? "underline" : undefined,
});

type ChatCodeBlockProps = Omit<React.ComponentProps<"figure">, "children"> & {
  code: string;
  /** Language id or alias (tsx, ts, bash, sql, json, python, css, diff, yaml…). Unknown ones render plain. */
  language?: string;
  /** Shown in the header, e.g. "db/migrations/0042_add_billing.sql". */
  filename?: string;
  showLineNumbers?: boolean;
  /** 1-based line numbers to tint, e.g. the lines the model changed. */
  highlightLines?: number[];
  /** Turn off syntax highlighting (e.g. while the fence is still streaming). Default true. */
  highlight?: boolean;
  /** Max height before the body scrolls, in px or any CSS length. Default 24rem. */
  maxHeight?: number | string;
  /** Extra header actions (Run, Insert, Apply). */
  actions?: React.ReactNode;
};

function ChatCodeBlock({
  code,
  language = "text",
  filename,
  showLineNumbers = false,
  highlightLines,
  highlight = true,
  maxHeight = "24rem",
  actions,
  className,
  style,
  ...props
}: ChatCodeBlockProps) {
  const tokens = useTokens(code, language, highlight);
  const [wrap, setWrap] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const marked = React.useMemo(() => new Set(highlightLines), [highlightLines]);
  const lines = React.useMemo(() => code.replace(/\n$/, "").split("\n"), [code]);
  const labelId = React.useId();

  React.useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(id);
  }, [copied]);

  return (
    <figure
      data-slot="chat-code-block"
      aria-labelledby={labelId}
      className={cn("overflow-hidden rounded-lg border border-border bg-card font-sans text-card-foreground not-italic", className)}
      style={{ ...TOKEN_VARS, ...style }}
      {...props}
    >
      <figcaption className="flex h-9 items-center gap-2 border-b border-border bg-muted/50 pr-1.5 pl-3 text-xs">
        <FileCodeIcon aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
        <span id={labelId} className="min-w-0 truncate font-mono text-foreground">
          {filename ?? language}
        </span>
        {filename && language !== "text" && (
          <span className="shrink-0 rounded-sm border border-border px-1.5 py-px font-mono text-[0.6875rem] text-muted-foreground uppercase">
            {language}
          </span>
        )}
        <div className="ml-auto flex shrink-0 items-center gap-0.5">
          {actions}
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            aria-label={wrap ? "Turn off line wrap" : "Wrap long lines"}
            aria-pressed={wrap}
            onClick={() => setWrap((w) => !w)}
            className="text-muted-foreground aria-pressed:bg-accent aria-pressed:text-foreground"
          >
            <WrapTextIcon />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => {
              void navigator.clipboard?.writeText(code).catch(() => {});
              setCopied(true);
            }}
            className="text-muted-foreground hover:text-foreground"
          >
            {copied ? <CheckIcon className="text-success" /> : <CopyIcon />}
            {copied ? "Copied" : "Copy"}
          </Button>
          <span role="status" className="sr-only">
            {copied ? "Code copied to clipboard" : ""}
          </span>
        </div>
      </figcaption>
      <div className="overflow-auto" style={{ maxHeight }} tabIndex={0} aria-label={`${filename ?? language} source`}>
        <pre className={cn("py-3 font-mono text-[0.8125rem] leading-6", wrap ? "whitespace-pre-wrap break-words" : "w-max min-w-full")}>
          <code>
            {lines.map((line, i) => {
              const n = i + 1;
              const row = tokens?.[i];
              return (
                <span
                  key={i}
                  className={cn(
                    "flex pr-4 pl-3",
                    marked.has(n) && "bg-highlight/35 shadow-[inset_2px_0_0_var(--primary)]",
                  )}
                >
                  {showLineNumbers && (
                    <span aria-hidden="true" className="mr-4 w-6 shrink-0 text-right text-muted-foreground/70 tabular-nums select-none">
                      {n}
                    </span>
                  )}
                  <span className="min-w-0" style={{ color: "var(--code-foreground)" }}>
                    {row
                      ? row.map((t, j) => (
                          <span key={j} style={{ color: t.color, ...FONT_STYLE(t.fontStyle) }}>
                            {t.content}
                          </span>
                        ))
                      : line || " "}
                    {row && row.length === 0 && " "}
                  </span>
                </span>
              );
            })}
          </code>
        </pre>
      </div>
    </figure>
  );
}

export { ChatCodeBlock, type ChatCodeBlockProps };
