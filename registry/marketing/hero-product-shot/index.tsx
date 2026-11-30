// Hero with product shot — adapted from Tailark Mist "hero-section/five" (MIT,
// https://github.com/tailark/blocks, registry/bases/base/mist/blocks/hero-section/five.tsx).
// Changes: left-aligned copy beside (not above) the product, a reusable browser/app frame
// that holds a real screenshot or live JSX, an announcement pill, proof line slot, theme tokens
// only (no gradient logo, no stock photo backdrop) and a frame that bleeds off the right edge at lg.
import * as React from "react";
import { ArrowRightIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type ScreenshotFrameProps = React.ComponentProps<"figure"> & {
  /** Shown in the fake address bar. Omit for an app-window frame with no URL. */
  url?: string;
  /** Accessible description when children are live JSX rather than an <img> with alt. */
  label?: string;
};

/** A quiet window frame for a product screenshot (an <img>) or a live JSX mock of the product. */
function ScreenshotFrame({ url, label, className, children, ...props }: ScreenshotFrameProps) {
  return (
    <figure
      data-slot="screenshot-frame"
      aria-label={label}
      className={cn(
        "overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-overlay",
        className,
      )}
      {...props}
    >
      <div className="flex h-9 items-center gap-3 border-b border-border bg-muted/60 px-3" aria-hidden="true">
        <div className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-foreground/15" />
          <span className="size-2.5 rounded-full bg-foreground/15" />
          <span className="size-2.5 rounded-full bg-foreground/15" />
        </div>
        {url && (
          <div className="mx-auto w-full max-w-xs truncate rounded-md bg-background/70 px-3 py-0.5 text-center font-mono text-[0.6875rem] text-muted-foreground">
            {url}
          </div>
        )}
      </div>
      <div className="relative">{children}</div>
    </figure>
  );
}

type HeroProductShotProps = Omit<React.ComponentProps<"section">, "title"> & {
  /** Small linked pill above the headline, e.g. a release. */
  announcement?: { label: React.ReactNode; href: string };
  /** One specific claim. Keep it under ~10 words. */
  title: React.ReactNode;
  description: React.ReactNode;
  /** Buttons or links. Put the primary first. */
  actions?: React.ReactNode;
  /** A proof line under the actions: logos, a rating, a customer count. */
  proof?: React.ReactNode;
  /** The product visual, usually a <ScreenshotFrame>. */
  visual: React.ReactNode;
};

function HeroProductShot({
  announcement,
  title,
  description,
  actions,
  proof,
  visual,
  className,
  ...props
}: HeroProductShotProps) {
  return (
    <section data-slot="hero-product-shot" className={cn("overflow-hidden py-16 md:py-24", className)} {...props}>
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div className="max-w-xl">
          {announcement && (
            <a
              href={announcement.href}
              className="group mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card py-1 pr-3 pl-1 text-sm text-muted-foreground shadow-raised transition-colors duration-150 hover:text-foreground"
            >
              <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground">New</span>
              {announcement.label}
              <ArrowRightIcon
                aria-hidden="true"
                className="size-3.5 transition-transform duration-150 ease-standard group-hover:translate-x-0.5 motion-reduce:transition-none"
              />
            </a>
          )}
          <h1 className="font-display text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-[3.25rem] lg:leading-[1.05]">
            {title}
          </h1>
          <p className="mt-5 max-w-lg text-lg text-pretty text-muted-foreground">{description}</p>
          {actions && <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">{actions}</div>}
          {proof && <div className="mt-10 text-sm text-muted-foreground">{proof}</div>}
        </div>
        {/* The frame keeps its width and runs past the container edge on large screens. */}
        <div className="relative lg:-mr-40 xl:-mr-56">{visual}</div>
      </div>
    </section>
  );
}

export { HeroProductShot, ScreenshotFrame, type HeroProductShotProps, type ScreenshotFrameProps };
