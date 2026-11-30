import { useEffect, useMemo, useRef, useState } from "react";
import { SearchIcon, XIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { CATEGORIES, KINDS, TONES } from "@/registry/types";
import { href, licenceOf, plural, useStored } from "../lib";
import { entries, type Entry } from "../registry";
import { Label, Tag } from "../ui";

interface Filters {
  category: string | null;
  kind: string | null;
  tone: string | null;
  licence: string | null;
}
const EMPTY: Filters = { category: null, kind: null, tone: null, licence: null };

const haystack = (e: Entry) =>
  [e.meta.id, e.meta.name, e.meta.summary, e.meta.category, ...(e.meta.tags ?? []), ...(e.meta.useWhen ?? []), e.meta.source?.name]
    .join(" ")
    .toLowerCase();
const index = new Map(entries.map((e) => [e, haystack(e)]));

function matches(e: Entry, q: string, f: Filters, skip?: keyof Filters) {
  if (q && !q.split(/\s+/).every((word) => index.get(e)!.includes(word))) return false;
  if (skip !== "category" && f.category && e.meta.category !== f.category) return false;
  if (skip !== "kind" && f.kind && e.meta.kind !== f.kind) return false;
  if (skip !== "tone" && f.tone && e.meta.tone !== f.tone) return false;
  if (skip !== "licence" && f.licence && licenceOf(e.meta) !== f.licence) return false;
  return true;
}

export function Home() {
  const [query, setQuery] = useStored("hd-query", "");
  const [filters, setFilters] = useStored<Filters>("hd-filters", EMPTY);
  const input = useRef<HTMLInputElement>(null);
  const [showFilters, setShowFilters] = useState(false);
  const q = query.trim().toLowerCase();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.key === "/" && !/input|textarea|select/i.test(t.tagName) && !t.isContentEditable) {
        e.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const results = useMemo(() => entries.filter((e) => matches(e, q, filters)), [q, filters]);
  const licences = useMemo(() => [...new Set(entries.map((e) => licenceOf(e.meta)))].sort(), []);

  // Facet counts respect every other active filter, so the numbers say what a click will give you.
  const count = (key: keyof Filters, value: string) =>
    entries.filter((e) => matches(e, q, filters, key) && (key === "licence" ? licenceOf(e.meta) : e.meta[key]) === value).length;

  const facets: Array<{ key: keyof Filters; label: string; values: readonly string[] }> = [
    { key: "category", label: "Category", values: CATEGORIES },
    { key: "kind", label: "Kind", values: KINDS },
    { key: "tone", label: "Tone", values: TONES },
    { key: "licence", label: "Licence", values: licences },
  ];
  const active = Object.values(filters).some(Boolean) || q.length > 0;

  return (
    <div className="grid gap-x-8 pt-6 lg:grid-cols-[13rem_minmax(0,1fr)]">
      <div className="lg:col-span-2">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Catalog</h1>
            <p className="mt-1 max-w-[62ch] text-sm text-muted-foreground">
              Components, blocks and animations harvested from the best open-source libraries, re-set on shared tokens. Copy a
              folder, keep the attribution.
            </p>
          </div>
          <p className="font-mono text-xs text-muted-foreground" aria-live="polite">
            {results.length === entries.length ? plural(entries.length, "entry", "entries") : `${results.length} of ${entries.length}`}
          </p>
        </div>
        <div className="relative mt-4">
          <label htmlFor="search" className="sr-only">
            Search the registry
          </label>
          <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <input
            ref={input}
            id="search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search names, tags and summaries"
            autoComplete="off"
            spellCheck={false}
            className="h-9 w-full rounded-sm border border-input bg-card pr-10 pl-8 text-sm placeholder:text-muted-foreground"
          />
          <kbd className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 rounded-xs border border-border px-1.5 font-mono text-[0.6875rem] text-muted-foreground">
            /
          </kbd>
        </div>
      </div>

      <aside aria-label="Filters" className="mt-6 lg:mt-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">
            <button
              type="button"
              aria-expanded={showFilters}
              aria-controls="facets"
              onClick={() => setShowFilters(!showFilters)}
              className="inline-flex items-center gap-1.5 rounded-xs lg:pointer-events-none"
            >
              Filters
              <span className="font-mono text-[0.6875rem] font-normal text-muted-foreground lg:hidden">
                {Object.values(filters).filter(Boolean).length || ""} {showFilters ? "hide" : "show"}
              </span>
            </button>
          </h2>
          {active && (
            <button
              type="button"
              onClick={() => {
                setFilters(EMPTY);
                setQuery("");
              }}
              className="inline-flex items-center gap-1 rounded-xs text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              <XIcon className="size-3" aria-hidden /> Clear
            </button>
          )}
        </div>
        <div id="facets" className={cn("mt-3 grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4 lg:grid lg:grid-cols-1", showFilters ? "grid" : "hidden")}>
          {facets.map((facet) => (
            <fieldset key={facet.key} className="min-w-0">
              <legend>
                <Label>{facet.label}</Label>
              </legend>
              <ul className="mt-1.5 flex flex-col">
                {facet.values.map((v) => {
                  const n = count(facet.key, v);
                  const on = filters[facet.key] === v;
                  return (
                    <li key={v}>
                      <button
                        type="button"
                        aria-pressed={on}
                        onClick={() => setFilters({ ...filters, [facet.key]: on ? null : v })}
                        className={cn(
                          "flex h-6 w-full items-center justify-between gap-2 rounded-xs px-1.5 text-left text-[0.8125rem]",
                          on ? "bg-primary text-primary-foreground" : "hover:bg-accent",
                          !on && n === 0 && "text-muted-foreground",
                        )}
                      >
                        <span className="truncate">{v}</span>
                        <span className={cn("font-mono text-[0.6875rem]", on ? "text-primary-foreground" : "text-muted-foreground")}>{n}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </fieldset>
          ))}
        </div>
      </aside>

      <section aria-label="Results" className="mt-6 min-w-0 lg:mt-5">
        {results.length === 0 ? (
          <EmptyState hasEntries={entries.length > 0} onClear={() => (setFilters(EMPTY), setQuery(""))} />
        ) : (
          <ResultsTable results={results} />
        )}
      </section>
    </div>
  );
}

function ResultsTable({ results }: { results: Entry[] }) {
  return (
    <div className="border-t border-foreground">
      <div
        aria-hidden
        className="hidden grid-cols-[minmax(10rem,14rem)_minmax(0,1fr)_7rem_6rem_9rem] gap-4 border-b border-border py-1.5 md:grid"
      >
        {["Element", "Summary", "Category", "Kind · tone", "Source"].map((h) => (
          <Label key={h}>{h}</Label>
        ))}
      </div>
      <ol>
        {results.map((e) => (
          <li key={e.meta.id} className="border-b border-border">
            <a
              href={href.element(e.meta.id)}
              className="group grid gap-x-4 gap-y-1 rounded-xs py-2.5 hover:bg-accent md:grid-cols-[minmax(10rem,14rem)_minmax(0,1fr)_7rem_6rem_9rem] md:px-0"
            >
              <span className="flex min-w-0 flex-col">
                <span className="text-sm font-medium group-hover:underline group-hover:underline-offset-4">{e.meta.name}</span>
                <span className="truncate font-mono text-[0.6875rem] text-muted-foreground">{e.meta.id}</span>
              </span>
              <span className="text-[0.8125rem] text-muted-foreground md:text-foreground">{e.meta.summary}</span>
              <span className="hidden text-[0.8125rem] text-muted-foreground md:block">{e.meta.category}</span>
              <span className="flex flex-wrap items-start gap-1">
                <span className="mr-1 font-mono text-[0.6875rem] text-muted-foreground md:hidden">
                  {e.meta.category} · {e.meta.source.kind === "original" ? "original" : `${e.meta.source.name} (${licenceOf(e.meta)})`}
                </span>
                <Tag>{e.meta.kind}</Tag>
                {e.meta.tone === "expressive" && <Tag tone="warn">loud</Tag>}
                {e.meta.status === "draft" && <Tag tone="info">draft</Tag>}
              </span>
              <span className="hidden min-w-0 flex-col text-[0.8125rem] md:flex">
                <span className="truncate">{e.meta.source.kind === "original" ? "original" : e.meta.source.name}</span>
                <span className="font-mono text-[0.6875rem] text-muted-foreground">
                  {e.meta.source.kind === "original" ? "" : `${e.meta.source.kind} · ${licenceOf(e.meta)}`}
                </span>
              </span>
            </a>
          </li>
        ))}
      </ol>
    </div>
  );
}

function EmptyState({ hasEntries, onClear }: { hasEntries: boolean; onClear: () => void }) {
  return (
    <div className="border-t border-foreground py-12">
      <p className="text-sm font-medium">{hasEntries ? "Nothing matches." : "The registry is empty."}</p>
      <p className="mt-1 max-w-[56ch] text-sm text-muted-foreground">
        {hasEntries
          ? "Try a broader word, or clear the filters. Search covers ids, names, tags, summaries and use-when notes."
          : "Add a folder under registry/<category>/<slug>/ with index.tsx, demo.tsx and meta.json (see docs/HARVESTING.md)."}
      </p>
      {hasEntries && (
        <button type="button" onClick={onClear} className="mt-3 text-sm underline underline-offset-4">
          Clear search and filters
        </button>
      )}
    </div>
  );
}

