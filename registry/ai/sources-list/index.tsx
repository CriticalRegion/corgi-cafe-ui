// Adapted from Vercel AI Elements `sources.tsx` (Apache-2.0, Copyright 2023 Vercel, Inc.).
// Kept: a "Used N sources" collapsible trigger revealing a list of source links. Changed:
// stacked site monograms in the trigger, numbered rows that match inline-citation markers, site,
// date and snippet per source, a compact horizontal "cards" variant, grid-rows height transition
// with the list inert while closed, and token colours throughout.
import * as React from "react";
import { ArrowUpRightIcon, ChevronRightIcon } from "lucide-react";
import { Collapsible } from "radix-ui";
import { cn } from "@/lib/utils";

interface SourceItem {
  title: string;
  url: string;
  site?: string;
  date?: string;
  snippet?: string;
}

const hostOf = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

function Monogram({ name, className }: { name: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-5 shrink-0 items-center justify-center rounded-full bg-secondary text-[0.625rem] font-semibold text-secondary-foreground uppercase ring-2 ring-card",
        className,
      )}
    >
      {name.charAt(0)}
    </span>
  );
}

type SourcesListProps = Omit<React.ComponentProps<typeof Collapsible.Root>, "children"> & {
  sources: SourceItem[];
  /** "list" (default): collapsible numbered rows. "cards": an always-visible horizontal strip. */
  variant?: "list" | "cards";
};

function SourcesList({ sources, variant = "list", defaultOpen = false, open: openProp, onOpenChange, className, ...props }: SourcesListProps) {
  const [innerOpen, setInnerOpen] = React.useState(defaultOpen);
  const open = openProp ?? innerOpen;
  const sites = Array.from(new Set(sources.map((s) => s.site ?? hostOf(s.url))));

  if (variant === "cards") {
    return (
      <ul aria-label={`${sources.length} sources`} className={cn("flex w-full snap-x gap-2 overflow-x-auto pb-1", className)}>
        {sources.map((s, i) => {
          const site = s.site ?? hostOf(s.url);
          return (
            <li key={s.url} className="w-52 shrink-0 snap-start">
              <a
                href={s.url}
                target="_blank"
                rel="noreferrer"
                className="flex h-full flex-col gap-2 rounded-lg border border-border bg-card p-3 transition-colors hover:border-input hover:bg-accent/40"
              >
                <span className="line-clamp-2 text-sm leading-snug font-medium text-foreground">{s.title}</span>
                <span className="mt-auto flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Monogram name={site} className="size-4 ring-0" />
                  <span className="truncate">{site}</span>
                  <span className="ml-auto tabular-nums">{i + 1}</span>
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <Collapsible.Root
      data-slot="sources-list"
      open={open}
      onOpenChange={(next) => {
        if (openProp === undefined) setInnerOpen(next);
        onOpenChange?.(next);
      }}
      className={cn("w-full", className)}
      {...props}
    >
      <Collapsible.Trigger className="-mx-1.5 inline-flex items-center gap-2 rounded-full py-1 pr-2.5 pl-1.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground">
        <span className="flex -space-x-1.5">
          {sites.slice(0, 3).map((site) => (
            <Monogram key={site} name={site} />
          ))}
        </span>
        <span>
          {sources.length} source{sources.length === 1 ? "" : "s"}
        </span>
        <ChevronRightIcon aria-hidden="true" className={cn("size-3.5 transition-transform duration-200 ease-standard", open && "rotate-90")} />
      </Collapsible.Trigger>
      <Collapsible.Content
        forceMount
        inert={!open}
        aria-hidden={!open || undefined}
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-300 ease-emphasized motion-reduce:transition-none",
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <ol className="mt-2 divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
            {sources.map((s, i) => {
              const site = s.site ?? hostOf(s.url);
              return (
                <li key={s.url}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                    className="group/src flex gap-3 px-3.5 py-3 transition-colors hover:bg-accent/50 focus-visible:bg-accent/50"
                  >
                    <span className="w-4 shrink-0 pt-px text-right text-xs text-muted-foreground tabular-nums">{i + 1}</span>
                    <span className="min-w-0 flex-1 space-y-0.5">
                      <span className="flex items-start gap-1 text-sm leading-snug font-medium text-foreground">
                        <span className="min-w-0 group-hover/src:underline">{s.title}</span>
                        <ArrowUpRightIcon aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        {site}
                        {s.date && ` · ${s.date}`}
                      </span>
                      {s.snippet && <span className="line-clamp-2 block pt-1 text-xs leading-relaxed text-muted-foreground">{s.snippet}</span>}
                    </span>
                  </a>
                </li>
              );
            })}
          </ol>
        </div>
      </Collapsible.Content>
    </Collapsible.Root>
  );
}

export { SourcesList, type SourcesListProps, type SourceItem };
