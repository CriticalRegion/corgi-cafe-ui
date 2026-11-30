// Product card — adapted from HyperUI "product-cards/1" (MIT, https://github.com/markmead/hyperui,
// public/examples/marketing/product-cards/1.html). Changes: React props, second image on hover,
// sale/compare-at price, stock badges (new, low stock, sold out), colour swatches, optional
// rating, a quick-add button that sits above the stretched link, a skeleton, tokens only.
import * as React from "react";
import { PlusIcon, StarIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type ProductCardProps = Omit<React.ComponentProps<"article">, "title"> & {
  title: string;
  href: string;
  image: { src: string; alt: string };
  /** Shown on hover/focus (e.g. the product in use). */
  hoverImage?: { src: string; alt: string };
  /** Price in minor-unit-free numbers, e.g. 38 or 38.5. */
  price: number;
  /** Original price when on sale. */
  compareAt?: number;
  currency?: string;
  locale?: string;
  /** A short secondary line: maker, material or variant count. */
  subtitle?: string;
  badge?: "new" | "low-stock" | "sold-out" | "sale";
  /** Colour names with a CSS colour value (use theme vars or product data). */
  swatches?: { name: string; color: string }[];
  rating?: { value: number; count: number };
  /** Called by the quick-add button. Omit to hide it. Disabled when sold out. */
  onQuickAdd?: () => void;
  quickAddLabel?: string;
};

const badgeStyle = {
  new: { text: "New", cls: "bg-card text-foreground" },
  "low-stock": { text: "Only a few left", cls: "bg-warning-soft text-warning" },
  "sold-out": { text: "Sold out", cls: "bg-card text-muted-foreground" },
  sale: { text: "Sale", cls: "bg-primary text-primary-foreground" },
} as const;

function ProductCard({
  title,
  href,
  image,
  hoverImage,
  price,
  compareAt,
  currency = "GBP",
  locale = "en-GB",
  subtitle,
  badge,
  swatches,
  rating,
  onQuickAdd,
  quickAddLabel = "Add to bag",
  className,
  ...props
}: ProductCardProps) {
  const fmt = (n: number) =>
    new Intl.NumberFormat(locale, { style: "currency", currency, minimumFractionDigits: n % 1 ? 2 : 0 }).format(n);
  const soldOut = badge === "sold-out";
  const onSale = compareAt !== undefined && compareAt > price;

  return (
    <article
      data-slot="product-card"
      className={cn(
        "group relative flex flex-col",
        "has-[a:focus-visible]:[&_[data-media]]:outline-2 has-[a:focus-visible]:[&_[data-media]]:outline-offset-2 has-[a:focus-visible]:[&_[data-media]]:outline-ring",
        className,
      )}
      {...props}
    >
      <div data-media className="relative aspect-[4/5] overflow-hidden rounded-lg bg-muted">
        <img
          src={image.src}
          alt={image.alt}
          loading="lazy"
          className={cn(
            "size-full object-cover transition-[opacity,transform] duration-500 ease-standard group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100",
            soldOut && "opacity-60",
          )}
        />
        {hoverImage && (
          <img
            src={hoverImage.src}
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-300 ease-standard group-hover:opacity-100 group-has-[a:focus-visible]:opacity-100"
          />
        )}
        {(badge || onSale) && (
          <span
            className={cn(
              "absolute top-3 left-3 rounded-full px-2.5 py-1 text-xs font-medium shadow-raised",
              badgeStyle[badge ?? "sale"].cls,
            )}
          >
            {badgeStyle[badge ?? "sale"].text}
          </span>
        )}
        {onQuickAdd && (
          <button
            type="button"
            onClick={onQuickAdd}
            disabled={soldOut}
            aria-label={`${quickAddLabel}: ${title}`}
            className={cn(
              "absolute right-3 bottom-3 z-10 inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-card px-3 text-sm font-medium text-foreground shadow-overlay",
              "transition-[opacity,transform] duration-200 ease-standard hover:bg-accent",
              "md:translate-y-1 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:focus-visible:translate-y-0 md:focus-visible:opacity-100 motion-reduce:translate-y-0",
              "disabled:cursor-not-allowed disabled:opacity-0",
            )}
          >
            <PlusIcon className="size-4" aria-hidden="true" />
            <span className="max-md:sr-only">{quickAddLabel}</span>
          </button>
        )}
      </div>

      <div className="mt-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-sm font-medium">
            <a href={href} className="outline-none after:absolute after:inset-0">
              {title}
            </a>
          </h3>
          {subtitle && <p className="mt-0.5 truncate text-sm text-muted-foreground">{subtitle}</p>}
        </div>
        <p className="shrink-0 text-right text-sm">
          {onSale ? (
            <>
              <span className="sr-only">Sale price </span>
              <span className="font-medium text-primary">{fmt(price)}</span>{" "}
              <span className="sr-only">, was </span>
              <s className="text-muted-foreground">{fmt(compareAt!)}</s>
            </>
          ) : (
            <span className="font-medium">{fmt(price)}</span>
          )}
        </p>
      </div>

      {(swatches || rating) && (
        <div className="mt-2 flex items-center justify-between gap-3 text-xs text-muted-foreground">
          {swatches && (
            <ul className="flex items-center gap-1.5" aria-label={`${swatches.length} colours`}>
              {swatches.slice(0, 5).map((s) => (
                <li key={s.name} title={s.name} className="size-3.5 rounded-full ring-1 ring-border ring-offset-1 ring-offset-background" style={{ background: s.color }}>
                  <span className="sr-only">{s.name}</span>
                </li>
              ))}
              {swatches.length > 5 && <li>+{swatches.length - 5}</li>}
            </ul>
          )}
          {rating && (
            <p className="flex items-center gap-1">
              <StarIcon className="size-3.5 fill-current text-foreground" aria-hidden="true" />
              <span className="text-foreground">{rating.value.toFixed(1)}</span>
              <span>({rating.count})</span>
              <span className="sr-only">out of 5 stars</span>
            </p>
          )}
        </div>
      )}
    </article>
  );
}

function ProductCardSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("flex flex-col", className)} aria-hidden="true">
      <div className="aspect-[4/5] animate-pulse-soft rounded-lg bg-muted" />
      <div className="mt-3 h-3.5 w-2/3 animate-pulse-soft rounded bg-muted" />
      <div className="mt-2 h-3.5 w-1/3 animate-pulse-soft rounded bg-muted" />
    </div>
  );
}

export { ProductCard, ProductCardSkeleton, type ProductCardProps };
