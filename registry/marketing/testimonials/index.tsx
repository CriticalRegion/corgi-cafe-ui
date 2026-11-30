// Testimonials — adapted from Tailark Mist "testimonials/two" (MIT, https://github.com/tailark/blocks,
// registry/bases/base/mist/blocks/testimonials/two.tsx). Changes: one featured quote with an outcome
// metric, a masonry wall of shorter quotes, full real-world attribution (name, role, company, where
// and when it was said, optional link), initials fallback for missing photos, tokens only.
import * as React from "react";
import { cn } from "@/lib/utils";

type Testimonial = {
  quote: React.ReactNode;
  name: string;
  /** Job title, e.g. "Financial Controller". */
  role: string;
  company: string;
  /** Photo URL. Initials are shown when missing. */
  avatar?: string;
  /** Where it was said, e.g. "G2 review · Mar 2026" or "on LinkedIn". */
  source?: string;
  href?: string;
  /** The measurable result, shown big on the featured quote: { value: "3 days", label: "to close, down from 9" }. */
  metric?: { value: string; label: string };
};

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

function Avatar({ name, src, size = "sm" }: { name: string; src?: string; size?: "sm" | "md" }) {
  const cls = size === "md" ? "size-11 text-sm" : "size-8 text-xs";
  return src ? (
    <img src={src} alt="" className={cn("shrink-0 rounded-full object-cover ring-1 ring-border", cls)} />
  ) : (
    <span aria-hidden="true" className={cn("flex shrink-0 items-center justify-center rounded-full bg-secondary font-medium text-secondary-foreground", cls)}>
      {initials(name)}
    </span>
  );
}

function Attribution({ t, size = "sm" }: { t: Testimonial; size?: "sm" | "md" }) {
  return (
    <figcaption className="flex items-center gap-3">
      <Avatar name={t.name} src={t.avatar} size={size} />
      <div className="min-w-0 text-sm">
        <p className="font-medium text-foreground">
          {t.name}
        </p>
        <p className="text-muted-foreground">
          {t.role}, {t.company}
          {t.source && (
            <>
              {" · "}
              {t.href ? (
                <a href={t.href} className="underline decoration-border underline-offset-2 hover:text-foreground hover:decoration-foreground">
                  {t.source}
                </a>
              ) : (
                t.source
              )}
            </>
          )}
        </p>
      </div>
    </figcaption>
  );
}

type TestimonialsProps = Omit<React.ComponentProps<"section">, "title"> & {
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** The strongest quote, with a metric. Shown large. */
  featured?: Testimonial;
  items?: Testimonial[];
};

function Testimonials({ title, description, featured, items = [], className, ...props }: TestimonialsProps) {
  return (
    <section data-slot="testimonials" className={cn("py-16 md:py-24", className)} {...props}>
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {(title || description) && (
          <header className="mb-12 max-w-2xl">
            {title && <h2 className="font-display text-3xl font-semibold tracking-tight text-balance md:text-4xl">{title}</h2>}
            {description && <p className="mt-4 text-lg text-pretty text-muted-foreground">{description}</p>}
          </header>
        )}

        {featured && (
          <figure className="grid gap-8 rounded-2xl border border-border bg-card p-6 shadow-raised sm:p-10 md:grid-cols-[1fr_auto] md:gap-14">
            <div>
              <blockquote className="font-display text-xl leading-snug text-balance sm:text-2xl md:text-[1.75rem]">
                <p>&ldquo;{featured.quote}&rdquo;</p>
              </blockquote>
              <div className="mt-8">
                <Attribution t={featured} size="md" />
              </div>
            </div>
            {featured.metric && (
              <div className="border-t border-border pt-6 md:w-48 md:border-t-0 md:border-l md:pt-0 md:pl-10">
                <p className="font-display text-5xl font-semibold tracking-tight text-primary">{featured.metric.value}</p>
                <p className="mt-2 text-sm text-muted-foreground">{featured.metric.label}</p>
              </div>
            )}
          </figure>
        )}

        {items.length > 0 && (
          <div className={cn("gap-4 sm:columns-2 lg:columns-3", featured && "mt-4")}>
            {items.map((t, i) => (
              <figure key={i} className="mb-4 break-inside-avoid rounded-xl border border-border bg-card p-5">
                <blockquote className="text-pretty">
                  <p>{t.quote}</p>
                </blockquote>
                <div className="mt-5">
                  <Attribution t={t} />
                </div>
              </figure>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export { Testimonials, type TestimonialsProps, type Testimonial };
