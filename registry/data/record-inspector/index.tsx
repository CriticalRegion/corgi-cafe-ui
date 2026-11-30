// RecordInspector — original (Hack Design). The detail panel that sits beside a table: header with
// title, id and status, scrollable sections of key-value details, and a pinned action footer.
// It is plain markup (no overlay), so put it in a column, a Sheet or a Drawer as the layout needs.
import * as React from "react";
import { XIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/registry/actions/button";
import { DescriptionList, type DescriptionItem } from "@/registry/data/description-list";

export interface InspectorSection {
  title: string;
  items?: DescriptionItem[];
  /** Custom content instead of (or after) the key-value rows, e.g. a timeline or a note. */
  children?: React.ReactNode;
}

export interface RecordInspectorProps extends Omit<React.ComponentProps<"aside">, "title"> {
  title: string;
  /** Under the title: record id, type, or owner. */
  subtitle?: React.ReactNode;
  /** Status badge or similar, shown beside the title. */
  status?: React.ReactNode;
  sections: InspectorSection[];
  /** Pinned bottom actions. */
  footer?: React.ReactNode;
  /** Shows a close button when set. */
  onClose?: () => void;
  loading?: boolean;
}

export function RecordInspector({ title, subtitle, status, sections, footer, onClose, loading = false, className, ...props }: RecordInspectorProps) {
  const headingId = React.useId();
  return (
    <aside
      aria-labelledby={headingId}
      aria-busy={loading || undefined}
      className={cn("flex h-full min-h-0 w-full flex-col overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-raised", className)}
      {...props}
    >
      <header className="flex items-start gap-3 border-b border-border px-5 py-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            {loading ? (
              <span className="h-5 w-40 animate-pulse-soft rounded-sm bg-muted motion-reduce:animate-none" />
            ) : (
              <h2 id={headingId} className="truncate font-display text-base font-semibold text-foreground">
                {title}
              </h2>
            )}
            {!loading && status}
          </div>
          {subtitle && !loading && <p className="mt-0.5 truncate text-sm text-muted-foreground">{subtitle}</p>}
        </div>
        {onClose && (
          <Button variant="ghost" size="icon-sm" aria-label={`Close ${title}`} onClick={onClose}>
            <XIcon />
          </Button>
        )}
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
        <div className="grid gap-6">
          {sections.map((s) => (
            <section key={s.title} aria-labelledby={`${headingId}-${s.title.replace(/\s+/g, "-")}`}>
              <h3
                id={`${headingId}-${s.title.replace(/\s+/g, "-")}`}
                className="mb-3 text-xs font-medium uppercase tracking-wide text-muted-foreground"
              >
                {s.title}
              </h3>
              {s.items && <DescriptionList layout="stacked" divided={false} loading={loading} aria-label={s.title} items={s.items} />}
              {s.children && <div className={cn(s.items && "mt-3")}>{s.children}</div>}
            </section>
          ))}
        </div>
      </div>

      {footer && <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-border bg-muted/40 px-5 py-3">{footer}</footer>}
    </aside>
  );
}
