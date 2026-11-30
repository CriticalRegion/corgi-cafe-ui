// Pagination — adapted from shadcn/ui (MIT, https://github.com/shadcn-ui/ui,
// apps/v4/registry/new-york-v4/ui/pagination.tsx). Changes: the primitives keep shadcn's
// link-based API (for server routes and ?page= links); added `getPageRange` (first, last, current
// plus siblings, with ellipses and a stable length so the control never jumps) and
// `PaginationControls`, a ready button-based control for client state with a compact "Page 3 of 18"
// readout on small screens. Theme tokens throughout; current page is aria-current=page.
import * as React from "react";
import { ChevronLeftIcon, ChevronRightIcon, EllipsisIcon } from "lucide-react";
import { Button, buttonVariants } from "@/registry/actions/button";
import { cn } from "@/lib/utils";

function Pagination({ className, ...props }: React.ComponentProps<"nav">) {
  return (
    <nav
      aria-label="Pagination"
      data-slot="pagination"
      className={cn("mx-auto flex w-full justify-center", className)}
      {...props}
    />
  );
}

function PaginationContent({ className, ...props }: React.ComponentProps<"ul">) {
  return <ul data-slot="pagination-content" className={cn("flex flex-row items-center gap-1", className)} {...props} />;
}

function PaginationItem(props: React.ComponentProps<"li">) {
  return <li data-slot="pagination-item" {...props} />;
}

type PaginationLinkProps = {
  isActive?: boolean;
} & Pick<React.ComponentProps<typeof Button>, "size"> &
  React.ComponentProps<"a">;

function PaginationLink({ className, isActive, size = "icon", ...props }: PaginationLinkProps) {
  return (
    <a
      aria-current={isActive ? "page" : undefined}
      data-slot="pagination-link"
      data-active={isActive}
      className={cn(
        buttonVariants({ variant: isActive ? "outline" : "ghost", size }),
        isActive && "border-primary bg-accent font-semibold",
        className,
      )}
      {...props}
    />
  );
}

function PaginationPrevious({ className, ...props }: React.ComponentProps<typeof PaginationLink>) {
  return (
    <PaginationLink aria-label="Go to previous page" size="default" className={cn("gap-1 px-2.5", className)} {...props}>
      <ChevronLeftIcon />
      <span className="hidden sm:block">Previous</span>
    </PaginationLink>
  );
}

function PaginationNext({ className, ...props }: React.ComponentProps<typeof PaginationLink>) {
  return (
    <PaginationLink aria-label="Go to next page" size="default" className={cn("gap-1 px-2.5", className)} {...props}>
      <span className="hidden sm:block">Next</span>
      <ChevronRightIcon />
    </PaginationLink>
  );
}

function PaginationEllipsis({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      aria-hidden="true"
      data-slot="pagination-ellipsis"
      className={cn("flex size-9 items-center justify-center text-muted-foreground", className)}
      {...props}
    >
      <EllipsisIcon className="size-4" />
    </span>
  );
}

/**
 * Page numbers to show, with "ellipsis" gaps. Always returns the same number of slots once
 * pageCount is large enough (2 * siblings + 5), so the control does not change width as you page.
 * getPageRange(9, 20) -> [1, "ellipsis", 8, 9, 10, "ellipsis", 20]
 */
function getPageRange(page: number, pageCount: number, siblings = 1): Array<number | "ellipsis"> {
  const slots = siblings * 2 + 5;
  if (pageCount <= slots) return Array.from({ length: pageCount }, (_, i) => i + 1);
  const left = Math.max(page - siblings, 1);
  const right = Math.min(page + siblings, pageCount);
  const showLeft = left > 3;
  const showRight = right < pageCount - 2;
  const edge = siblings * 2 + 3;
  if (!showLeft && showRight) return [...Array.from({ length: edge }, (_, i) => i + 1), "ellipsis", pageCount];
  if (showLeft && !showRight) return [1, "ellipsis", ...Array.from({ length: edge }, (_, i) => pageCount - edge + 1 + i)];
  return [1, "ellipsis", ...Array.from({ length: right - left + 1 }, (_, i) => left + i), "ellipsis", pageCount];
}

type PaginationControlsProps = Omit<React.ComponentProps<"nav">, "onChange"> & {
  /** Current page, 1-based. */
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  siblings?: number;
  /** Disable all controls, e.g. while the next page loads. */
  disabled?: boolean;
};

/** Button-based pagination for client state. Use the link primitives above for URL-driven paging. */
function PaginationControls({ page, pageCount, onPageChange, siblings = 1, disabled, className, ...props }: PaginationControlsProps) {
  const range = getPageRange(page, pageCount, siblings);
  const go = (p: number) => !disabled && p >= 1 && p <= pageCount && p !== page && onPageChange(p);
  return (
    <Pagination className={className} {...props}>
      <PaginationContent>
        <PaginationItem>
          <Button variant="ghost" aria-label="Go to previous page" disabled={disabled || page <= 1} onClick={() => go(page - 1)} className="gap-1 px-2.5">
            <ChevronLeftIcon />
            <span className="hidden sm:block">Previous</span>
          </Button>
        </PaginationItem>
        {/* Compact readout on phones, numbered buttons from sm up. */}
        <PaginationItem className="px-3 text-sm text-muted-foreground tabular-nums sm:hidden">
          Page {page} of {pageCount}
        </PaginationItem>
        {range.map((p, i) =>
          p === "ellipsis" ? (
            <PaginationItem key={`e${i}`} className="hidden sm:block">
              <PaginationEllipsis />
            </PaginationItem>
          ) : (
            <PaginationItem key={p} className="hidden sm:block">
              <Button
                variant={p === page ? "outline" : "ghost"}
                size="icon"
                aria-label={`Page ${p}`}
                aria-current={p === page ? "page" : undefined}
                disabled={disabled}
                onClick={() => go(p)}
                className={cn("tabular-nums", p === page && "border-primary bg-accent font-semibold")}
              >
                {p}
              </Button>
            </PaginationItem>
          ),
        )}
        <PaginationItem>
          <Button variant="ghost" aria-label="Go to next page" disabled={disabled || page >= pageCount} onClick={() => go(page + 1)} className="gap-1 px-2.5">
            <span className="hidden sm:block">Next</span>
            <ChevronRightIcon />
          </Button>
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}

export {
  Pagination,
  PaginationContent,
  PaginationControls,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  getPageRange,
};
