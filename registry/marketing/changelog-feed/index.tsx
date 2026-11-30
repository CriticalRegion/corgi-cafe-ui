// Changelog feed — original (Hack Design), in the style of public product changelogs (Linear, Vercel,
// Resend). A date rail that sticks beside each release on wide screens, typed change labels
// (New / Improved / Fixed), optional media, and a "new since your last visit" marker.
import * as React from "react";
import { cn } from "@/lib/utils";

type ChangeKind = "new" | "improved" | "fixed";

type ChangelogEntry = {
  id: string;
  /** ISO date, e.g. "2026-03-18". */
  date: string;
  version?: string;
  title: string;
  summary?: React.ReactNode;
  /** A screenshot, video or JSX mock for the headline change. */
  media?: React.ReactNode;
  changes?: { kind: ChangeKind; text: React.ReactNode }[];
  href?: string;
};

type ChangelogFeedProps = Omit<React.ComponentProps<"section">, "title"> & {
  title?: React.ReactNode;
  description?: React.ReactNode;
  entries: ChangelogEntry[];
  /** ISO date of the visitor's last visit: newer entries get a "New" marker. */
  lastSeen?: string;
  locale?: string;
};

const kindStyle: Record<ChangeKind, { label: string; cls: string }> = {
  new: { label: "New", cls: "bg-info-soft text-info" },
  improved: { label: "Improved", cls: "bg-success-soft text-success" },
  fixed: { label: "Fixed", cls: "bg-secondary text-secondary-foreground" },
};

function ChangelogFeed({ title, description, entries, lastSeen, locale = "en-GB", className, ...props }: ChangelogFeedProps) {
  const fmt = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric" });
  return (
    <section data-slot="changelog-feed" className={cn("py-16 md:py-20", className)} {...props}>
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        {(title || description) && (
          <header className="mb-12">
            {title && <h2 className="font-display text-3xl font-semibold tracking-tight md:text-4xl">{title}</h2>}
            {description && <p className="mt-3 text-lg text-muted-foreground">{description}</p>}
          </header>
        )}
        {entries.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border p-8 text-center text-muted-foreground">
            No releases yet. The first one will show up here.
          </p>
        ) : (
          <ol className="space-y-14">
            {entries.map((e) => {
              const fresh = lastSeen !== undefined && e.date > lastSeen;
              return (
                <li key={e.id} className="grid gap-3 md:grid-cols-[9rem_minmax(0,1fr)] md:gap-10">
                  <div className="md:sticky md:top-24 md:self-start">
                    <time dateTime={e.date} className="text-sm text-muted-foreground">
                      {fmt.format(new Date(e.date))}
                    </time>
                    <div className="mt-1 flex items-center gap-2">
                      {e.version && <span className="font-mono text-xs text-muted-foreground">{e.version}</span>}
                      {fresh && (
                        <span className="rounded-full bg-primary px-1.5 py-px text-[0.6875rem] font-medium text-primary-foreground">
                          New
                        </span>
                      )}
                    </div>
                  </div>
                  <article className="min-w-0 border-l border-border pl-6 md:border-l-0 md:pl-0" aria-labelledby={`cl-${e.id}`}>
                    <h3 id={`cl-${e.id}`} className="font-display text-xl font-semibold tracking-tight text-balance">
                      {e.href ? (
                        <a href={e.href} className="hover:underline hover:underline-offset-4">
                          {e.title}
                        </a>
                      ) : (
                        e.title
                      )}
                    </h3>
                    {e.summary && <p className="mt-2 text-pretty text-muted-foreground">{e.summary}</p>}
                    {e.media && <div className="mt-5 overflow-hidden rounded-xl border border-border bg-muted">{e.media}</div>}
                    {e.changes && e.changes.length > 0 && (
                      <ul className="mt-5 space-y-2 text-sm">
                        {e.changes.map((c, i) => (
                          <li key={i} className="flex items-baseline gap-3">
                            <span className={cn("w-[4.75rem] shrink-0 rounded-full px-2 py-0.5 text-center text-xs font-medium", kindStyle[c.kind].cls)}>
                              {kindStyle[c.kind].label}
                            </span>
                            <span className="text-pretty">{c.text}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </article>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </section>
  );
}

export { ChangelogFeed, type ChangelogFeedProps, type ChangelogEntry, type ChangeKind };
