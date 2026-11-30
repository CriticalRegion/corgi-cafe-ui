// Ratings and reviews — original (Hack Design), following the structure of large storefront review
// sections (average + distribution, filter by stars, verified buyer, fit feedback, helpful votes).
// Exports Stars (fractional, accessible), RatingSummary (distribution bars that filter), and
// ProductReviews (summary + filterable list + empty state).
import * as React from "react";
import { BadgeCheckIcon, StarIcon, ThumbsUpIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ stars */

type StarsProps = React.ComponentProps<"span"> & { value: number; size?: "sm" | "md" | "lg" };

/** Five stars filled to `value` (fractions supported). Announces "4.6 out of 5 stars". */
function Stars({ value, size = "sm", className, ...props }: StarsProps) {
  const s = { sm: "size-3.5", md: "size-4", lg: "size-5" }[size];
  const pct = Math.max(0, Math.min(5, value)) * 20;
  return (
    <span role="img" aria-label={`${value.toFixed(1)} out of 5 stars`} className={cn("relative inline-flex", className)} {...props}>
      <span className="flex text-foreground/15" aria-hidden="true">
        {Array.from({ length: 5 }, (_, i) => (
          <StarIcon key={i} className={cn(s, "fill-current stroke-none")} />
        ))}
      </span>
      <span className="absolute inset-0 flex overflow-hidden text-foreground" style={{ width: `${pct}%` }} aria-hidden="true">
        {Array.from({ length: 5 }, (_, i) => (
          <StarIcon key={i} className={cn(s, "shrink-0 fill-current stroke-none")} />
        ))}
      </span>
    </span>
  );
}

/* ---------------------------------------------------------------- summary */

type RatingSummaryProps = Omit<React.ComponentProps<"div">, "onChange"> & {
  /** Count of reviews per star, index 0 = 1 star … index 4 = 5 stars. */
  distribution: [number, number, number, number, number];
  /** Currently filtered star value, or null for all. */
  filter?: number | null;
  onFilterChange?: (stars: number | null) => void;
  /** e.g. a "Write a review" button. */
  action?: React.ReactNode;
};

function RatingSummary({ distribution, filter = null, onFilterChange, action, className, ...props }: RatingSummaryProps) {
  const total = distribution.reduce((a, b) => a + b, 0);
  const avg = total ? distribution.reduce((a, n, i) => a + n * (i + 1), 0) / total : 0;
  return (
    <div data-slot="rating-summary" className={cn("space-y-5", className)} {...props}>
      <div className="flex items-end gap-3">
        <p className="font-display text-5xl leading-none font-semibold tracking-tight tabular-nums">{total ? avg.toFixed(1) : "–"}</p>
        <div className="pb-0.5">
          <Stars value={avg} size="md" />
          <p className="mt-1 text-sm text-muted-foreground">
            {total.toLocaleString("en-US")} {total === 1 ? "review" : "reviews"}
          </p>
        </div>
      </div>
      <ul className="space-y-1">
        {[5, 4, 3, 2, 1].map((star) => {
          const n = distribution[star - 1];
          const pct = total ? Math.round((n / total) * 100) : 0;
          const active = filter === star;
          const row = (
            <>
              <span className="w-10 shrink-0 tabular-nums">{star} star</span>
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                <span className={cn("block h-full rounded-full", active || filter === null ? "bg-foreground" : "bg-foreground/30")} style={{ width: `${pct}%` }} />
              </span>
              <span className="w-10 shrink-0 text-right text-muted-foreground tabular-nums">{pct}%</span>
            </>
          );
          return (
            <li key={star}>
              {onFilterChange ? (
                <button
                  type="button"
                  disabled={n === 0}
                  aria-pressed={active}
                  aria-label={`${star} star reviews: ${n} (${pct}%)${active ? ", filtered" : ""}`}
                  onClick={() => onFilterChange(active ? null : star)}
                  className={cn(
                    "flex w-full cursor-pointer items-center gap-3 rounded-md px-1.5 py-1 text-sm transition-colors duration-150 hover:bg-accent disabled:cursor-default disabled:opacity-50 disabled:hover:bg-transparent",
                    active && "bg-accent",
                  )}
                >
                  {row}
                </button>
              ) : (
                <div className="flex items-center gap-3 px-1.5 py-1 text-sm">{row}</div>
              )}
            </li>
          );
        })}
      </ul>
      {action}
    </div>
  );
}

/* ----------------------------------------------------------------- list */

type Review = {
  id: string;
  rating: number;
  title: string;
  body: React.ReactNode;
  author: string;
  /** ISO date. */
  date: string;
  verified?: boolean;
  /** Purchased variant, e.g. "Oat glaze". */
  variant?: string;
  /** Short attribute feedback, e.g. { Fit: "True to size" }. */
  attributes?: Record<string, string>;
  helpful?: number;
  photos?: { src: string; alt: string }[];
  /** A reply from the shop. */
  reply?: { author: string; body: React.ReactNode };
};

type ProductReviewsProps = Omit<React.ComponentProps<"section">, "title"> & {
  title?: React.ReactNode;
  reviews: Review[];
  /** Distribution for the summary. Derived from `reviews` when omitted. */
  distribution?: [number, number, number, number, number];
  locale?: string;
  /** Called when a visitor marks a review helpful. */
  onHelpful?: (id: string) => void;
  action?: React.ReactNode;
};

function ProductReviews({ title = "Reviews", reviews, distribution, locale = "en-GB", onHelpful, action, className, ...props }: ProductReviewsProps) {
  const [filter, setFilter] = React.useState<number | null>(null);
  const [voted, setVoted] = React.useState<string[]>([]);
  const dist =
    distribution ??
    (reviews.reduce((d, r) => {
      d[Math.round(r.rating) - 1]++;
      return d;
    }, [0, 0, 0, 0, 0]) as [number, number, number, number, number]);
  const shown = filter ? reviews.filter((r) => Math.round(r.rating) === filter) : reviews;
  const fmt = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric" });

  return (
    <section data-slot="product-reviews" className={cn("grid gap-10 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-16", className)} {...props}>
      <div className="lg:sticky lg:top-6 lg:self-start">
        <h2 className="mb-5 font-display text-2xl font-semibold tracking-tight">{title}</h2>
        <RatingSummary distribution={dist} filter={filter} onFilterChange={setFilter} action={action} />
      </div>

      <div>
        <p className="mb-2 text-sm text-muted-foreground" aria-live="polite">
          {filter ? (
            <>
              Showing {shown.length} of {reviews.length} reviews with {filter} stars ·{" "}
              <button type="button" onClick={() => setFilter(null)} className="cursor-pointer font-medium text-foreground underline underline-offset-4">
                Show all
              </button>
            </>
          ) : reviews.length ? (
            `Showing ${reviews.length} reviews, most recent first`
          ) : null}
        </p>
        {shown.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-10 text-center">
            <p className="font-medium">{filter ? `No ${filter}-star reviews loaded` : "No reviews yet"}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {filter ? "Try another rating, or show all reviews." : "Bought this? Tell other people how it holds up."}
            </p>
            {!filter && action && <div className="mt-4 flex justify-center">{action}</div>}
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {shown.map((r) => {
              const hasVoted = voted.includes(r.id);
              return (
                <li key={r.id} className="py-6">
                  <article aria-labelledby={`rv-${r.id}`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Stars value={r.rating} />
                      <time dateTime={r.date} className="text-sm text-muted-foreground">
                        {fmt.format(new Date(r.date))}
                      </time>
                    </div>
                    <h3 id={`rv-${r.id}`} className="mt-3 font-medium">
                      {r.title}
                    </h3>
                    <div className="mt-1.5 text-sm text-pretty text-muted-foreground">{r.body}</div>
                    {r.photos && r.photos.length > 0 && (
                      <ul className="mt-3 flex gap-2">
                        {r.photos.map((p) => (
                          <li key={p.src}>
                            <img src={p.src} alt={p.alt} className="size-20 rounded-md bg-muted object-cover" />
                          </li>
                        ))}
                      </ul>
                    )}
                    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                      <span className="font-medium">{r.author}</span>
                      {r.verified && (
                        <span className="inline-flex items-center gap-1 text-success">
                          <BadgeCheckIcon className="size-4" aria-hidden="true" /> Verified buyer
                        </span>
                      )}
                      {r.variant && <span className="text-muted-foreground">Bought: {r.variant}</span>}
                      {r.attributes &&
                        Object.entries(r.attributes).map(([k, v]) => (
                          <span key={k} className="text-muted-foreground">
                            {k}: <span className="text-foreground">{v}</span>
                          </span>
                        ))}
                    </div>
                    {r.reply && (
                      <div className="mt-4 rounded-lg bg-muted px-4 py-3 text-sm">
                        <p className="font-medium">Reply from {r.reply.author}</p>
                        <div className="mt-1 text-muted-foreground">{r.reply.body}</div>
                      </div>
                    )}
                    {r.helpful !== undefined && (
                      <button
                        type="button"
                        aria-pressed={hasVoted}
                        disabled={hasVoted}
                        onClick={() => {
                          setVoted((v) => [...v, r.id]);
                          onHelpful?.(r.id);
                        }}
                        className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border px-3 py-1 text-xs text-muted-foreground transition-colors duration-150 hover:text-foreground disabled:cursor-default disabled:border-transparent disabled:bg-accent disabled:text-foreground"
                      >
                        <ThumbsUpIcon className="size-3.5" aria-hidden="true" />
                        Helpful ({r.helpful + (hasVoted ? 1 : 0)})
                      </button>
                    )}
                  </article>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}

export { ProductReviews, RatingSummary, Stars, type ProductReviewsProps, type RatingSummaryProps, type Review };
