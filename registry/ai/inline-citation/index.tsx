// Adapted from Vercel AI Elements `inline-citation.tsx` (Apache-2.0, Copyright 2023 Vercel, Inc.).
// Kept: a claim span, a small trigger after it, and a hover card listing one or more sources
// with title, URL, description and a quote, paged when there are several. Changed: Radix
// HoverCard from the unified package (opens on keyboard focus too), numbered markers instead of
// hostname badges, a simple pager instead of an Embla carousel, the cited claim and the quote
// marked with the highlight token, and a favicon-free domain monogram (no network requests).
import * as React from "react";
import { ArrowUpRightIcon, ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { HoverCard } from "radix-ui";
import { cn } from "@/lib/utils";

interface CitationSource {
  title: string;
  url: string;
  /** The passage the claim rests on. Shown as a marked quote. */
  excerpt?: string;
  /** Publisher or site name; defaults to the hostname. */
  site?: string;
  /** Display date, e.g. "12 Mar 2026". */
  date?: string;
}

const hostOf = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

function SiteMark({ name }: { name: string }) {
  return (
    <span aria-hidden="true" className="flex size-4 shrink-0 items-center justify-center rounded-[4px] bg-secondary text-[0.625rem] font-semibold text-secondary-foreground uppercase">
      {name.charAt(0)}
    </span>
  );
}

type InlineCitationProps = Omit<React.ComponentProps<"span">, "children"> & {
  /** The claim the sources support. */
  children: React.ReactNode;
  sources: CitationSource[];
  /** Marker label, usually the footnote number. Defaults to the first source's site. */
  index?: number;
  /** Start with the card open (screenshots, onboarding). */
  defaultOpen?: boolean;
};

/** A claim plus a marker; hovering or focusing the marker shows the evidence. */
function InlineCitation({ children, sources, index, defaultOpen = false, className, ...props }: InlineCitationProps) {
  const [page, setPage] = React.useState(0);
  const [open, setOpen] = React.useState(defaultOpen);
  const source = sources[page] ?? sources[0];
  if (!source) return <>{children}</>;
  const site = source.site ?? hostOf(source.url);
  const label = index !== undefined ? String(index) : (sources[0].site ?? hostOf(sources[0].url));

  return (
    <span data-slot="inline-citation" className={cn("group/cite", className)} {...props}>
      <span
        className={cn(
          "rounded-[2px] decoration-clone transition-colors duration-150",
          open ? "bg-highlight/60" : "group-hover/cite:bg-highlight/40",
        )}
      >
        {children}
      </span>
      <HoverCard.Root openDelay={120} closeDelay={150} open={open} onOpenChange={setOpen}>
        <HoverCard.Trigger asChild>
          <a
            href={sources[0].url}
            target="_blank"
            rel="noreferrer"
            aria-label={`Source: ${sources[0].title}${sources.length > 1 ? ` and ${sources.length - 1} more` : ""}`}
            className={cn(
              "relative -top-[0.15em] ml-0.5 inline-flex h-[1.15rem] min-w-[1.15rem] items-center justify-center gap-0.5 rounded-full border border-border bg-card px-1 align-middle font-sans text-[0.6875rem] leading-none font-medium text-muted-foreground no-underline tabular-nums transition-colors",
              "hover:border-primary/40 hover:text-foreground data-[state=open]:border-primary data-[state=open]:text-primary",
            )}
          >
            {label}
            {sources.length > 1 && <span className="text-muted-foreground">+{sources.length - 1}</span>}
          </a>
        </HoverCard.Trigger>
        <HoverCard.Portal>
          <HoverCard.Content
            side="top"
            align="center"
            sideOffset={6}
            collisionPadding={12}
            className="z-50 w-80 max-w-[calc(100vw-24px)] overflow-hidden rounded-lg border border-border bg-popover font-sans text-popover-foreground shadow-overlay"
          >
            <div className="space-y-2 p-3.5">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <SiteMark name={site} />
                <span className="truncate">{site}</span>
                {source.date && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="shrink-0">{source.date}</span>
                  </>
                )}
              </div>
              <a
                href={source.url}
                target="_blank"
                rel="noreferrer"
                className="group/link flex items-start gap-1 text-sm leading-snug font-medium text-foreground hover:underline"
              >
                <span className="line-clamp-2">{source.title}</span>
                <ArrowUpRightIcon aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-muted-foreground group-hover/link:text-foreground" />
              </a>
              {source.excerpt && (
                <blockquote className="border-l-2 border-highlight pl-3 font-display text-[0.875rem] leading-relaxed text-muted-foreground">
                  <span className="line-clamp-4">{source.excerpt}</span>
                </blockquote>
              )}
            </div>
            {sources.length > 1 && (
              <div className="flex items-center justify-between border-t border-border bg-muted/40 px-2 py-1">
                <button
                  type="button"
                  aria-label="Previous source"
                  disabled={page === 0}
                  onClick={() => setPage((p) => p - 1)}
                  className="flex size-6 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground disabled:opacity-40 disabled:hover:bg-transparent"
                >
                  <ChevronLeftIcon className="size-4" />
                </button>
                <span className="text-xs text-muted-foreground tabular-nums" aria-live="polite">
                  {page + 1} of {sources.length}
                </span>
                <button
                  type="button"
                  aria-label="Next source"
                  disabled={page === sources.length - 1}
                  onClick={() => setPage((p) => p + 1)}
                  className="flex size-6 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground disabled:opacity-40 disabled:hover:bg-transparent"
                >
                  <ChevronRightIcon className="size-4" />
                </button>
              </div>
            )}
          </HoverCard.Content>
        </HoverCard.Portal>
      </HoverCard.Root>
    </span>
  );
}

export { InlineCitation, type InlineCitationProps, type CitationSource };
