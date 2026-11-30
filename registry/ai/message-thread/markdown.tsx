// A small, dependency-free markdown renderer for chat replies. Original (Hack Design).
// Handles what models actually emit: paragraphs, headings, ordered and unordered lists,
// blockquotes, rules, fenced code (an unclosed fence while streaming renders as code so far),
// inline code, bold, italic and links. It never uses dangerouslySetInnerHTML.
// Need tables, math or GFM extras? Swap in `streamdown` (Vercel, Apache-2.0) behind the same prop.
import * as React from "react";
import { cn } from "@/lib/utils";

type Block =
  | { type: "p"; text: string }
  | { type: "h"; level: 1 | 2 | 3; text: string }
  | { type: "ul" | "ol"; items: string[]; start: number }
  | { type: "quote"; text: string }
  | { type: "hr" }
  | { type: "code"; lang: string; code: string; closed: boolean };

function parseBlocks(source: string): Block[] {
  const lines = source.replace(/\r\n?/g, "\n").split("\n");
  const blocks: Block[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const fence = line.match(/^\s*```\s*([\w+#.-]*)/);
    if (fence) {
      const body: string[] = [];
      i++;
      while (i < lines.length && !/^\s*```\s*$/.test(lines[i])) body.push(lines[i++]);
      const closed = i < lines.length;
      i++;
      blocks.push({ type: "code", lang: fence[1] || "text", code: body.join("\n"), closed });
      continue;
    }
    if (!line.trim()) {
      i++;
      continue;
    }
    const heading = line.match(/^(#{1,3})\s+(.*)$/);
    if (heading) {
      blocks.push({ type: "h", level: heading[1].length as 1 | 2 | 3, text: heading[2] });
      i++;
      continue;
    }
    if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) {
      blocks.push({ type: "hr" });
      i++;
      continue;
    }
    const list = line.match(/^\s*(?:([-*+])|(\d+)[.)])\s+/);
    if (list) {
      const ordered = Boolean(list[2]);
      const items: string[] = [];
      const itemRe = ordered ? /^\s*\d+[.)]\s+(.*)$/ : /^\s*[-*+]\s+(.*)$/;
      while (i < lines.length) {
        const m = lines[i].match(itemRe);
        if (m) items.push(m[1]);
        else if (lines[i].trim() && /^\s{2,}/.test(lines[i]) && items.length) items[items.length - 1] += ` ${lines[i].trim()}`;
        else break;
        i++;
      }
      blocks.push({ type: ordered ? "ol" : "ul", items, start: ordered ? Number(list[2]) : 1 });
      continue;
    }
    if (/^\s*>/.test(line)) {
      const body: string[] = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) body.push(lines[i++].replace(/^\s*>\s?/, ""));
      blocks.push({ type: "quote", text: body.join(" ") });
      continue;
    }
    const body: string[] = [];
    while (i < lines.length && lines[i].trim() && !/^\s*(```|#{1,3}\s|>|[-*+]\s|\d+[.)]\s)/.test(lines[i])) {
      body.push(lines[i++]);
    }
    blocks.push({ type: "p", text: body.join("\n") });
  }
  return blocks;
}

const INLINE_RE = /(`[^`\n]+`)|(\*\*[^*\n]+\*\*)|(\*[^*\n]+\*|_[^_\n]+_)|(\[[^\]\n]+\]\([^)\s]+\))/g;

function renderInline(text: string, key = "i"): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  let last = 0;
  let n = 0;
  for (const m of text.matchAll(INLINE_RE)) {
    const at = m.index ?? 0;
    if (at > last) out.push(text.slice(last, at));
    const token = m[0];
    const k = `${key}-${n++}`;
    if (m[1]) {
      out.push(
        <code key={k} className="rounded-sm bg-muted px-1 py-px font-mono text-[0.84em] text-foreground">
          {token.slice(1, -1)}
        </code>,
      );
    } else if (m[2]) {
      out.push(
        <strong key={k} className="font-semibold">
          {renderInline(token.slice(2, -2), k)}
        </strong>,
      );
    } else if (m[3]) {
      out.push(<em key={k}>{renderInline(token.slice(1, -1), k)}</em>);
    } else if (m[4]) {
      const [, label, href] = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/) ?? [];
      const safe = /^(https?:|mailto:|#|\/)/.test(href ?? "") ? href : undefined;
      out.push(
        <a
          key={k}
          href={safe}
          target={safe?.startsWith("http") ? "_blank" : undefined}
          rel="noreferrer"
          className="text-primary underline decoration-primary/30 underline-offset-[3px] hover:decoration-primary"
        >
          {label}
        </a>,
      );
    }
    last = at + token.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

type MarkdownProps = Omit<React.ComponentProps<"div">, "children"> & {
  children: string;
  /** Render fenced code your way (e.g. with chat-code-block). `closed` is false mid-stream. */
  renderCode?: (code: string, lang: string, closed: boolean) => React.ReactNode;
};

function Markdown({ children, renderCode, className, ...props }: MarkdownProps) {
  const blocks = React.useMemo(() => parseBlocks(children), [children]);
  return (
    <div data-slot="markdown" className={cn("space-y-3 [&>*:first-child]:mt-0", className)} {...props}>
      {blocks.map((block, b) => {
        const key = `b${b}`;
        switch (block.type) {
          case "p":
            return (
              <p key={key} className="whitespace-pre-line text-pretty">
                {renderInline(block.text, key)}
              </p>
            );
          case "h": {
            const Tag = (["h3", "h4", "h5"] as const)[block.level - 1];
            return (
              <Tag
                key={key}
                className={cn(
                  "pt-2 font-display font-semibold tracking-tight text-foreground",
                  block.level === 1 ? "text-xl" : block.level === 2 ? "text-lg" : "text-base",
                )}
              >
                {renderInline(block.text, key)}
              </Tag>
            );
          }
          case "ul":
          case "ol": {
            const Tag = block.type;
            return (
              <Tag
                key={key}
                start={block.type === "ol" && block.start !== 1 ? block.start : undefined}
                className={cn(
                  "space-y-1.5 pl-6 marker:text-muted-foreground",
                  block.type === "ul" ? "list-disc" : "list-decimal marker:font-sans marker:text-sm marker:tabular-nums",
                )}
              >
                {block.items.map((item, j) => (
                  <li key={j} className="pl-1">
                    {renderInline(item, `${key}-${j}`)}
                  </li>
                ))}
              </Tag>
            );
          }
          case "quote":
            return (
              <blockquote key={key} className="border-l-2 border-border pl-4 text-muted-foreground italic">
                {renderInline(block.text, key)}
              </blockquote>
            );
          case "hr":
            return <hr key={key} className="border-border" />;
          case "code":
            return (
              <React.Fragment key={key}>
                {renderCode ? (
                  renderCode(block.code, block.lang, block.closed)
                ) : (
                  <pre className="overflow-x-auto rounded-lg border border-border bg-muted/50 px-4 py-3 font-sans">
                    <code className="font-mono text-[0.8125rem] leading-relaxed">{block.code}</code>
                  </pre>
                )}
              </React.Fragment>
            );
        }
      })}
    </div>
  );
}

export { Markdown, parseBlocks, type MarkdownProps };
