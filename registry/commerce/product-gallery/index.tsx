// Product gallery — adapted from Next.js Commerce "components/product/gallery.tsx" (MIT,
// https://github.com/vercel/commerce). Changes: React state instead of URL search params (pass
// index/onIndexChange to sync with the URL yourself), Left/Right/Home/End keys on the stage,
// a cross-fade between images (instant under reduced motion), an image counter, thumbnails as a
// labelled button list with aria-current, vertical thumbnails from lg, and theme tokens only.
import * as React from "react";
import { AnimatePresence, motion, useReducedMotionConfig } from "motion/react";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { duration, ease } from "@/lib/motion";
import { cn } from "@/lib/utils";

type GalleryImage = { src: string; alt: string; thumb?: string };

type ProductGalleryProps = Omit<React.ComponentProps<"div">, "onChange"> & {
  images: GalleryImage[];
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  /** Thumbnails beside the image from lg up, or always underneath. */
  thumbs?: "side" | "below";
  /** Stage aspect ratio, as a CSS aspect-ratio value. */
  aspect?: string;
};

function ProductGallery({
  images,
  index: indexProp,
  defaultIndex = 0,
  onIndexChange,
  thumbs = "side",
  aspect = "4 / 5",
  className,
  ...props
}: ProductGalleryProps) {
  const [inner, setInner] = React.useState(defaultIndex);
  const index = Math.min(indexProp ?? inner, Math.max(images.length - 1, 0));
  const reduce = useReducedMotionConfig();
  const go = (i: number) => {
    const n = (i + images.length) % images.length;
    if (indexProp === undefined) setInner(n);
    onIndexChange?.(n);
  };
  const current = images[index];
  const many = images.length > 1;

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!many) return;
    const next = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: images.length - 1 }[e.key];
    if (next !== undefined) {
      e.preventDefault();
      go(next);
    }
  };

  const side = thumbs === "side";

  return (
    <div
      data-slot="product-gallery"
      className={cn("flex flex-col gap-3", side && "lg:flex-row-reverse lg:items-start", className)}
      {...props}
    >
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label="Product images"
        tabIndex={many ? 0 : undefined}
        onKeyDown={onKeyDown}
        className="group relative flex-1 overflow-hidden rounded-xl bg-muted outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        style={{ aspectRatio: aspect }}
      >
        {current ? (
          <AnimatePresence initial={false}>
            <motion.img
              key={current.src}
              src={current.src}
              alt={current.alt}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduce ? 0 : duration.base, ease: ease.standard }}
              className="absolute inset-0 size-full object-cover"
              draggable={false}
            />
          </AnimatePresence>
        ) : (
          <div className="flex size-full items-center justify-center text-sm text-muted-foreground">No photos yet</div>
        )}

        {many && (
          <>
            <p className="absolute top-3 right-3 rounded-full bg-card/90 px-2 py-0.5 font-mono text-xs tabular-nums shadow-raised" aria-live="polite">
              {index + 1} / {images.length}
            </p>
            <div className="absolute inset-x-0 bottom-4 flex justify-center">
              <div className="flex items-center rounded-full bg-card/90 shadow-overlay backdrop-blur-sm">
                <button
                  type="button"
                  onClick={() => go(index - 1)}
                  aria-label="Previous image"
                  className="flex size-10 cursor-pointer items-center justify-center rounded-l-full text-muted-foreground transition-colors duration-150 hover:text-foreground"
                >
                  <ChevronLeftIcon className="size-5" aria-hidden="true" />
                </button>
                <span className="h-5 w-px bg-border" aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => go(index + 1)}
                  aria-label="Next image"
                  className="flex size-10 cursor-pointer items-center justify-center rounded-r-full text-muted-foreground transition-colors duration-150 hover:text-foreground"
                >
                  <ChevronRightIcon className="size-5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {many && (
        <ul
          aria-label="Choose an image"
          className={cn("flex gap-2 overflow-x-auto p-0.5", side && "lg:w-20 lg:flex-col lg:overflow-x-visible")}
        >
          {images.map((img, i) => (
            <li key={img.src} className="shrink-0">
              <button
                type="button"
                onClick={() => go(i)}
                aria-label={`Image ${i + 1} of ${images.length}: ${img.alt}`}
                aria-current={i === index || undefined}
                className={cn(
                  "block size-16 cursor-pointer overflow-hidden rounded-md bg-muted ring-offset-2 ring-offset-background transition-[box-shadow,opacity] duration-150 lg:size-20",
                  i === index ? "ring-2 ring-foreground" : "opacity-70 hover:opacity-100",
                )}
              >
                <img src={img.thumb ?? img.src} alt="" className="size-full object-cover" draggable={false} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export { ProductGallery, type ProductGalleryProps, type GalleryImage };
