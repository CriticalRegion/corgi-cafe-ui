// Bento features — adapted from Magic UI "bento-grid" (MIT, https://github.com/magicuidesign/magicui,
// apps/www/registry/magicui/bento-grid.tsx). Changes: a 6-column grid with explicit col/row spans
// instead of fixed 22rem rows, the visual gets the top of the card and copy sits underneath, no
// hover lift or hidden CTA (the link is always visible), shadows and borders from theme tokens.
import * as React from "react";
import { ArrowRightIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const colSpan = { 2: "md:col-span-2", 3: "md:col-span-3", 4: "md:col-span-4", 6: "md:col-span-6" } as const;

type BentoGridProps = React.ComponentProps<"div">;

/** Six columns from md up; one column below. Give cards spans that add up to 6 per row. */
function BentoGrid({ className, ...props }: BentoGridProps) {
  return (
    <div
      data-slot="bento-grid"
      className={cn("grid grid-cols-1 gap-4 md:auto-rows-[minmax(15rem,auto)] md:grid-cols-6", className)}
      {...props}
    />
  );
}

type BentoCardProps = Omit<React.ComponentProps<"article">, "title"> & {
  title: React.ReactNode;
  description: React.ReactNode;
  /** Product UI, a chart or a diagram. Fills the top of the card. */
  visual?: React.ReactNode;
  link?: { label: string; href: string };
  /** Columns out of 6 at md and up. */
  span?: keyof typeof colSpan;
  /** Spans two rows (for the one tall card in a grid). */
  tall?: boolean;
};

function BentoCard({ title, description, visual, link, span = 2, tall, className, ...props }: BentoCardProps) {
  return (
    <article
      data-slot="bento-card"
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-raised",
        colSpan[span],
        tall && "md:row-span-2",
        className,
      )}
      {...props}
    >
      {visual && (
        <div className="relative flex min-h-36 flex-1 items-center justify-center overflow-hidden border-b border-border bg-muted/50 p-5">
          {visual}
        </div>
      )}
      <div className="p-5">
        <h3 className="font-medium">{title}</h3>
        <p className="mt-1.5 text-sm text-pretty text-muted-foreground">{description}</p>
        {link && (
          <a
            href={link.href}
            className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-primary after:absolute after:inset-0 after:rounded-xl hover:underline hover:underline-offset-4"
          >
            {link.label}
            <ArrowRightIcon className="size-3.5" aria-hidden="true" />
          </a>
        )}
      </div>
    </article>
  );
}

type BentoFeaturesProps = Omit<React.ComponentProps<"section">, "title"> & {
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
};

/** Section wrapper: heading plus a BentoGrid of BentoCards as children. */
function BentoFeatures({ eyebrow, title, description, className, children, ...props }: BentoFeaturesProps) {
  return (
    <section data-slot="bento-features" className={cn("py-16 md:py-24", className)} {...props}>
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <header className="mb-10 max-w-2xl md:mb-14">
          {eyebrow && <p className="mb-3 text-sm font-medium text-primary">{eyebrow}</p>}
          <h2 className="font-display text-3xl font-semibold tracking-tight text-balance md:text-4xl">{title}</h2>
          {description && <p className="mt-4 text-lg text-pretty text-muted-foreground">{description}</p>}
        </header>
        <BentoGrid>{children}</BentoGrid>
      </div>
    </section>
  );
}

export { BentoFeatures, BentoGrid, BentoCard, type BentoFeaturesProps, type BentoCardProps, type BentoGridProps };
