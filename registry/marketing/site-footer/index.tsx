// Site footer — adapted from Tailark Mist "footer/two" (MIT, https://github.com/tailark/blocks,
// registry/bases/base/mist/blocks/footer/two.tsx). Changes: link groups and brand are props, a short
// brand blurb, a live system-status pill, a bottom bar with copyright and legal links, responsive
// 2-column groups on mobile, nav landmark per group, theme tokens only.
import * as React from "react";
import { cn } from "@/lib/utils";

type FooterLinkGroup = { title: string; links: { label: string; href: string; badge?: string }[] };

type SiteFooterProps = React.ComponentProps<"footer"> & {
  /** Logo or wordmark, usually wrapped in a home link. */
  brand: React.ReactNode;
  blurb?: React.ReactNode;
  groups: FooterLinkGroup[];
  /** Live system status. Omit to hide the pill. */
  status?: { state: "operational" | "degraded" | "outage"; label: string; href?: string };
  copyright: React.ReactNode;
  legal?: { label: string; href: string }[];
  /** Extra slot beside the blurb: social links, a locale switcher, a newsletter field. */
  aside?: React.ReactNode;
};

const statusDot = {
  operational: "bg-success",
  degraded: "bg-warning",
  outage: "bg-destructive",
} as const;

function SiteFooter({ brand, blurb, groups, status, copyright, legal, aside, className, ...props }: SiteFooterProps) {
  const StatusTag = status?.href ? "a" : "span";
  return (
    <footer data-slot="site-footer" className={cn("border-t border-border bg-background pt-14 text-sm", className)} {...props}>
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <div className="max-w-xs space-y-4">
            <div>{brand}</div>
            {blurb && <p className="text-pretty text-muted-foreground">{blurb}</p>}
            {status && (
              <StatusTag
                href={status.href}
                className="inline-flex items-center gap-2 rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground transition-colors duration-150 hover:text-foreground"
              >
                <span className={cn("size-2 rounded-full", statusDot[status.state])} aria-hidden="true" />
                {status.label}
              </StatusTag>
            )}
            {aside}
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {groups.map((g) => (
              <nav key={g.title} aria-label={g.title}>
                <p className="mb-3 font-medium">{g.title}</p>
                <ul className="space-y-2.5">
                  {g.links.map((l) => (
                    <li key={l.label}>
                      <a href={l.href} className="inline-flex items-center gap-2 text-muted-foreground transition-colors duration-150 hover:text-foreground">
                        {l.label}
                        {l.badge && (
                          <span className="rounded-full bg-secondary px-1.5 py-px text-[0.6875rem] text-secondary-foreground">{l.badge}</span>
                        )}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>
        <div className="mt-14 flex flex-col gap-3 border-t border-border py-6 text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>{copyright}</p>
          {legal && legal.length > 0 && (
            <ul className="flex flex-wrap gap-x-5 gap-y-1">
              {legal.map((l) => (
                <li key={l.label}>
                  <a href={l.href} className="transition-colors duration-150 hover:text-foreground">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </footer>
  );
}

export { SiteFooter, type SiteFooterProps, type FooterLinkGroup };
