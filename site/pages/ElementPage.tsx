import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowUpRightIcon, ExternalLinkIcon, RotateCcwIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Demo, ElementMeta } from "@/registry/types";
import { href, licenceOf, useStored } from "../lib";
import { byId, themes, type Entry } from "../registry";
import { highlight } from "../highlight";
import { Command, CopyButton, Label, Segmented, Tag } from "../ui";

type Width = "375" | "768" | "full";
interface Preview {
  theme: string;
  mode: "light" | "dark";
  width: Width;
  reduced: boolean;
}

export function ElementPage({ id, tab }: { id: string; tab: "preview" | "code" }) {
  const entry = byId.get(id);
  if (!entry) {
    return (
      <div className="py-16">
        <h1 className="text-xl font-semibold">No entry called “{id}”</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          <a className="underline underline-offset-4" href={href.home()}>
            Back to the catalog
          </a>
        </p>
      </div>
    );
  }
  return <ElementView key={id} entry={entry} tab={tab} />;
}

function ElementView({ entry, tab }: { entry: Entry; tab: "preview" | "code" }) {
  const { meta } = entry;
  const [preview, setPreview] = useStored<Preview>("hd-preview", { theme: "neutral", mode: "light", width: "full", reduced: false });
  const set = (p: Partial<Preview>) => setPreview({ ...preview, ...p });
  const [demos, setDemos] = useState<Demo[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    entry.loadDemos().then(setDemos, (e: Error) => setLoadError(e.message));
  }, [entry]);

  return (
    <article className="pt-5">
      <nav aria-label="Breadcrumb" className="font-mono text-xs text-muted-foreground">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <a href={href.home()} className="hover:text-foreground hover:underline hover:underline-offset-4">
              catalog
            </a>
          </li>
          <li aria-hidden>/</li>
          <li>{meta.category}</li>
          <li aria-hidden>/</li>
          <li aria-current="page" className="text-foreground">
            {meta.id}
          </li>
        </ol>
      </nav>

      <header className="mt-3 flex flex-wrap items-end justify-between gap-4 border-b border-foreground pb-4">
        <div className="min-w-0">
          <h1 className="font-display text-[1.75rem] leading-tight font-semibold tracking-tight">{meta.name}</h1>
          <p className="mt-1.5 max-w-[70ch] text-[0.9375rem] text-muted-foreground">{meta.summary}</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Tag tone="strong">{meta.kind}</Tag>
          <Tag tone={meta.tone === "expressive" ? "warn" : "plain"}>{meta.tone}</Tag>
          <Tag tone={meta.status === "stable" ? "ok" : "info"}>{meta.status}</Tag>
          <Tag>{licenceOf(meta)}</Tag>
        </div>
      </header>

      <div className="grid gap-x-10 gap-y-8 pt-5 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0">
          <div role="tablist" aria-label="View" className="flex gap-4 border-b border-border">
            {(["preview", "code"] as const).map((t) => (
              <a
                key={t}
                role="tab"
                aria-selected={tab === t}
                href={href.element(meta.id, t === "code" ? "code" : undefined)}
                className={cn(
                  "-mb-px border-b-2 pb-2 text-sm capitalize",
                  tab === t ? "border-foreground font-medium text-foreground" : "border-transparent text-muted-foreground hover:text-foreground",
                )}
              >
                {t}
                {t === "preview" && demos && <span className="ml-1.5 font-mono text-[0.6875rem] text-muted-foreground">{demos.length}</span>}
                {t === "code" && <span className="ml-1.5 font-mono text-[0.6875rem] text-muted-foreground">{entry.files.length}</span>}
              </a>
            ))}
          </div>
          <div role="tabpanel" aria-label={tab} className="pt-4">
            {tab === "preview" ? (
              <PreviewPanel entry={entry} demos={demos} error={loadError} preview={preview} set={set} />
            ) : (
              <CodePanel entry={entry} />
            )}
          </div>
        </div>
        <Facts meta={meta} onTheme={(theme) => set({ theme })} />
      </div>
    </article>
  );
}

// ---- preview -----------------------------------------------------------------

function PreviewPanel({
  entry,
  demos,
  error,
  preview,
  set,
}: {
  entry: Entry;
  demos: Demo[] | null;
  error: string | null;
  preview: Preview;
  set: (p: Partial<Preview>) => void;
}) {
  const [replay, setReplay] = useState(0);
  return (
    <div>
      <div className="sticky top-11 z-20 -mx-1 flex flex-wrap items-end gap-x-4 gap-y-3 border-b border-border bg-background px-1 pt-1 pb-3">
        <Segmented
          label="Theme"
          value={preview.theme}
          onChange={(theme) => set({ theme })}
          options={themes.map((t) => ({ value: t.id, label: t.id, title: t.description }))}
        />
        <Segmented
          label="Mode"
          value={preview.mode}
          onChange={(mode) => set({ mode })}
          options={[
            { value: "light", label: "light" },
            { value: "dark", label: "dark" },
          ]}
        />
        <Segmented
          label="Width"
          value={preview.width}
          onChange={(width) => set({ width })}
          options={[
            { value: "375", label: "375" },
            { value: "768", label: "768" },
            { value: "full", label: "full" },
          ]}
        />
        <label className="flex h-7 cursor-pointer items-center gap-2 text-xs select-none">
          <input
            type="checkbox"
            checked={preview.reduced}
            onChange={(e) => set({ reduced: e.target.checked })}
            className="size-3.5 accent-primary"
          />
          Reduced motion
        </label>
        <button
          type="button"
          onClick={() => setReplay((n) => n + 1)}
          className="ml-auto inline-flex h-7 items-center gap-1.5 rounded-sm border border-input bg-card px-2.5 text-xs font-medium hover:bg-accent"
        >
          <RotateCcwIcon className="size-3.5" aria-hidden />
          Replay
        </button>
      </div>

      {error && <p className="mt-4 font-mono text-sm text-destructive">demo.tsx failed to load: {error}</p>}
      {!demos && !error && <p className="mt-4 font-mono text-xs text-muted-foreground">Loading demos…</p>}
      {demos?.length === 0 && <p className="mt-4 text-sm text-muted-foreground">This entry has no demos yet.</p>}

      <ol className="mt-2 flex flex-col">
        {demos?.map((d, i) => (
          <li key={i} className="border-b border-border py-5 last:border-b-0">
            <div className="mb-2.5 flex items-baseline gap-3">
              <span className="font-mono text-[0.6875rem] text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
              <h2 className="text-sm font-semibold">{d.name}</h2>
              {d.description && <p className="hidden min-w-0 truncate text-[0.8125rem] text-muted-foreground md:block">{d.description}</p>}
              <a
                href={href.frame(entry.meta.id, i, preview)}
                target="_blank"
                rel="noreferrer"
                className="ml-auto inline-flex shrink-0 items-center gap-1 rounded-xs font-mono text-[0.6875rem] text-muted-foreground hover:text-foreground"
              >
                frame <ArrowUpRightIcon className="size-3" aria-hidden />
                <span className="sr-only">(opens demo {d.name} alone in a new tab)</span>
              </a>
            </div>
            {d.description && <p className="mb-2.5 text-[0.8125rem] text-muted-foreground md:hidden">{d.description}</p>}
            <DemoFrame key={`${replay}`} id={entry.meta.id} index={i} name={d.name} preview={preview} />
          </li>
        ))}
      </ol>
    </div>
  );
}

function DemoFrame({ id, index, name, preview }: { id: string; index: number; name: string; preview: Preview }) {
  const ref = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(180);
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.source === ref.current?.contentWindow && e.data?.type === "hd-frame-size") {
        setHeight(Math.max(96, Math.min(4000, Number(e.data.height) || 0)));
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);
  const src = `${window.location.pathname}${window.location.search}${href.frame(id, index, preview)}`;
  return (
    <div className={cn("mx-auto overflow-hidden rounded-sm border border-border", preview.width === "full" ? "w-full" : "max-w-full")} style={preview.width === "full" ? undefined : { width: Number(preview.width) + 2 }}>
      <iframe ref={ref} src={src} title={`${name} demo, ${preview.theme} ${preview.mode}`} className="block w-full border-0" style={{ height }} />
    </div>
  );
}

// ---- code --------------------------------------------------------------------

function CodePanel({ entry }: { entry: Entry }) {
  const [file, setFile] = useState(entry.files[0] ?? "index.tsx");
  const [code, setCode] = useState<string>("");
  const [html, setHtml] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    setHtml(null);
    entry.loadSource(file).then(async (src) => {
      if (!live) return;
      setCode(src);
      const out = await highlight(src, file).catch(() => null);
      if (live) setHtml(out);
    });
    return () => {
      live = false;
    };
  }, [entry, file]);

  const copyTargets = entry.files.filter((f) => f !== "demo.tsx" && f !== "meta.json" && !f.endsWith(".demo.tsx"));
  const deps = entry.meta.dependencies ?? [];

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1">
          <Label>Copy into your project</Label>
          <ul className="font-mono text-xs">
            {copyTargets.map((f) => (
              <li key={f}>
                {entry.path}/{f}
              </li>
            ))}
            {(entry.meta.requires ?? []).map((r) => (
              <li key={r} className="text-muted-foreground">
                + entry <a className="underline underline-offset-2" href={href.element(r)}>{r}</a>
              </li>
            ))}
            <li className="text-muted-foreground">+ lib/utils.ts, lib/motion.ts (once)</li>
          </ul>
        </div>
        <div className="flex flex-col gap-1">
          <Label>Install</Label>
          {deps.length ? <Command>{`npm i ${deps.join(" ")}`}</Command> : <p className="text-xs text-muted-foreground">No packages beyond React.</p>}
        </div>
      </div>

      <div className="overflow-hidden rounded-sm border border-border bg-card">
        <div className="flex items-center gap-2 border-b border-border bg-muted px-2">
          <div role="tablist" aria-label="Files" className="flex min-w-0 flex-1 gap-0.5 overflow-x-auto py-1">
            {entry.files.map((f) => (
              <button
                key={f}
                type="button"
                role="tab"
                aria-selected={f === file}
                onClick={() => setFile(f)}
                className={cn(
                  "h-6 shrink-0 rounded-xs px-2 font-mono text-[0.6875rem]",
                  f === file ? "bg-card text-foreground shadow-raised" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {f}
              </button>
            ))}
          </div>
          <CopyButton text={code} label={`Copy ${file}`} />
        </div>
        <div role="tabpanel" aria-label={file} className="code-block max-h-[70vh] overflow-auto p-3 font-mono text-[0.75rem] leading-relaxed">
          {html ? (
            <div dangerouslySetInnerHTML={{ __html: html }} />
          ) : (
            <pre className="whitespace-pre text-muted-foreground">{code || "Loading…"}</pre>
          )}
        </div>
      </div>
    </div>
  );
}

// ---- facts sidebar -------------------------------------------------------------

function Facts({ meta, onTheme }: { meta: ElementMeta; onTheme: (id: string) => void }) {
  const s = meta.source;
  return (
    <aside aria-label="About this entry" className="flex flex-col gap-5 text-[0.8125rem] xl:border-l xl:border-border xl:pl-6">
      <FactList title="Use when" items={meta.useWhen} />
      <FactList title="Avoid when" items={meta.avoidWhen} />
      <FactList title="Taste notes" items={meta.notes} />
      {meta.states?.length > 0 && (
        <Fact title="States">
          <div className="flex flex-wrap gap-1">
            {meta.states.map((st) => (
              <Tag key={st}>{st}</Tag>
            ))}
          </div>
        </Fact>
      )}
      <FactList title="Accessibility" items={meta.a11y} />
      <Fact title="Source">
        {s.kind === "original" ? (
          <p>Original to this registry.</p>
        ) : (
          <div className="flex flex-col gap-0.5">
            <p>
              <span className="capitalize">{s.kind}</span> from{" "}
              {s.url ? (
                <a href={s.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-0.5 font-medium underline underline-offset-4">
                  {s.name}
                  <ExternalLinkIcon className="size-3" aria-hidden />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              ) : (
                s.name
              )}
            </p>
            <p className="font-mono text-xs text-muted-foreground">
              {s.license ?? "no licence"}
              {s.author ? ` · © ${s.author}` : ""}
            </p>
            {s.files?.map((f) => (
              <p key={f} className="truncate font-mono text-[0.6875rem] text-muted-foreground" title={f}>
                {f}
              </p>
            ))}
          </div>
        )}
      </Fact>
      <Fact title="Dependencies">
        {meta.dependencies.length ? (
          <div className="flex flex-col gap-1.5">
            <div className="flex flex-wrap gap-1">
              {meta.dependencies.map((d) => (
                <Tag key={d}>{d}</Tag>
              ))}
            </div>
            <Command>{`npm i ${meta.dependencies.join(" ")}`}</Command>
          </div>
        ) : (
          <p className="text-muted-foreground">None beyond React.</p>
        )}
      </Fact>
      {meta.requires.length > 0 && (
        <Fact title="Requires">
          <ul className="flex flex-wrap gap-2 font-mono text-xs">
            {meta.requires.map((r) => (
              <li key={r}>
                <a className="underline underline-offset-4" href={href.element(r)}>
                  {r}
                </a>
              </li>
            ))}
          </ul>
        </Fact>
      )}
      {meta.themes && meta.themes.length > 0 && (
        <Fact title="Looks best in">
          <div className="flex flex-wrap gap-1">
            {meta.themes.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => onTheme(t)}
                className="h-5 rounded-xs border border-input px-1.5 font-mono text-[0.6875rem] hover:bg-accent"
              >
                {t}
              </button>
            ))}
          </div>
        </Fact>
      )}
      <Fact title="Tags">
        <p className="text-muted-foreground">{meta.tags.join(", ")}</p>
      </Fact>
    </aside>
  );
}

function Fact({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-1.5">
      <h2>
        <Label>{title}</Label>
      </h2>
      {children}
    </section>
  );
}

function FactList({ title, items }: { title: string; items?: string[] }) {
  if (!items?.length) return null;
  return (
    <Fact title={title}>
      <ul className="flex flex-col gap-1">
        {items.map((it) => (
          <li key={it} className="relative pl-3 leading-snug before:absolute before:top-[0.55em] before:left-0 before:h-px before:w-1.5 before:bg-muted-foreground">
            {it}
          </li>
        ))}
      </ul>
    </Fact>
  );
}
