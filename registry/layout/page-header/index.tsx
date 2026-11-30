// PageHeader — original to Hack Design. A page title block with breadcrumb, meta, description,
// actions and a tabs slot that can stick to the top of its scroll container. When it sticks it gains
// a border and a soft translucent surface, the title tightens and the description folds away so it
// costs about 56px instead of 140px. Stuck state comes from an IntersectionObserver on a sentinel,
// so there is no scroll listener. Transitions are 150-220ms and switch off under reduced motion.
import * as React from "react";
import { cn } from "@/lib/utils";

type PageHeaderProps = Omit<React.ComponentProps<"header">, "title"> & {
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Rendered above the title, usually a Breadcrumb. */
  breadcrumb?: React.ReactNode;
  /** Small status chips beside the title (badges, counts). */
  meta?: React.ReactNode;
  /** Buttons on the right. The primary one goes last. */
  actions?: React.ReactNode;
  /** A tab list or filter bar that sits flush to the bottom edge. */
  tabs?: React.ReactNode;
  /** Stick to the top of the nearest scrolling ancestor. */
  sticky?: boolean;
  /** Distance from the top when sticky, e.g. the height of a global top bar. */
  stickyOffset?: number;
  /** Heading level for the title. Default h1. */
  as?: "h1" | "h2";
};

function PageHeader({
  title,
  description,
  breadcrumb,
  meta,
  actions,
  tabs,
  sticky = false,
  stickyOffset = 0,
  as: Heading = "h1",
  className,
  style,
  ...props
}: PageHeaderProps) {
  const sentinel = React.useRef<HTMLDivElement>(null);
  const [stuck, setStuck] = React.useState(false);

  React.useEffect(() => {
    const el = sentinel.current;
    if (!sticky || !el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setStuck(!entry.isIntersecting), {
      rootMargin: `-${stickyOffset}px 0px 0px 0px`,
      threshold: 0,
    });
    io.observe(el);
    return () => io.disconnect();
  }, [sticky, stickyOffset]);

  return (
    <>
      {sticky && <div ref={sentinel} aria-hidden="true" data-slot="page-header-sentinel" className="pointer-events-none -mb-px h-px" />}
      <header
        data-slot="page-header"
        data-stuck={stuck || undefined}
        style={{ top: sticky ? stickyOffset : undefined, ...style }}
        className={cn(
          "group/header z-20 border-b border-transparent bg-background px-4 transition-[background-color,border-color,box-shadow] duration-200 ease-standard motion-reduce:transition-none sm:px-6",
          sticky && "sticky",
          "data-[stuck]:border-border data-[stuck]:bg-background/95 data-[stuck]:shadow-raised data-[stuck]:backdrop-blur-md",
          className,
        )}
        {...props}
      >
        {breadcrumb && (
          <div className="pt-4 pb-1 text-sm group-data-[stuck]/header:hidden">{breadcrumb}</div>
        )}
        <div
          className={cn(
            "flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4 transition-[padding] duration-200 ease-standard motion-reduce:transition-none",
            breadcrumb && "pt-1",
            "group-data-[stuck]/header:py-2.5",
          )}
        >
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <Heading
                className={cn(
                  "font-display text-2xl leading-tight font-semibold tracking-tight text-balance transition-[font-size] duration-200 ease-standard motion-reduce:transition-none",
                  "group-data-[stuck]/header:text-base",
                )}
              >
                {title}
              </Heading>
              {meta && <div className="flex items-center gap-2">{meta}</div>}
            </div>
            {description && (
              <p className="mt-1 max-w-2xl text-sm text-muted-foreground group-data-[stuck]/header:hidden">{description}</p>
            )}
          </div>
          {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
        </div>
        {tabs && <div className="-mb-px">{tabs}</div>}
      </header>
    </>
  );
}

export { PageHeader, type PageHeaderProps };
