import { useState } from "react";
import type { Demo } from "@/registry/types";
import {
  Pagination,
  PaginationContent,
  PaginationControls,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/registry/navigation/pagination";

const PAGE_SIZE = 8;
const CUSTOMERS = [
  "Northwind Logistics", "Kestrel Marine", "Halden & Reyes LLP", "Ostrava Cold Storage", "Brightwater Dental", "Solano Vineyards",
  "Eastgate Couriers", "Mirador Hotels", "Lindqvist Studio", "Cobalt Robotics", "Tern Bakery", "Aldous Printworks",
  "Quayside Chandlery", "Verity Labs", "Marlow & Finch", "Harrow Timber", "Oakfield Surgery", "Nimbus Freight",
];

function TableDemo() {
  const total = 184;
  const pageCount = Math.ceil(total / PAGE_SIZE);
  const [page, setPage] = useState(9);
  const [loading, setLoading] = useState(false);
  const change = (p: number) => {
    setLoading(true);
    setPage(p);
    window.setTimeout(() => setLoading(false), 450);
  };
  const first = (page - 1) * PAGE_SIZE;
  return (
    <div className="w-full max-w-xl space-y-3">
      <div className="overflow-hidden rounded-lg border">
        <ul aria-busy={loading} className={"divide-y text-sm transition-opacity duration-150 " + (loading ? "opacity-50" : "")}>
          {Array.from({ length: PAGE_SIZE }, (_, i) => {
            const n = total - first - i;
            return (
              <li key={n} className="flex items-center justify-between gap-4 px-4 py-2.5">
                <span className="font-mono text-xs text-muted-foreground">INV-{String(2000 + n).padStart(4, "0")}</span>
                <span className="min-w-0 flex-1 truncate">{CUSTOMERS[(n * 7) % CUSTOMERS.length]}</span>
                <span className="tabular-nums">${((n * 937) % 9000 + 250).toLocaleString()}.00</span>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
        <p role="status" className="text-sm text-muted-foreground tabular-nums">
          Showing {first + 1}-{Math.min(first + PAGE_SIZE, total)} of {total} invoices
        </p>
        <PaginationControls page={page} pageCount={pageCount} onPageChange={change} disabled={loading} className="mx-0 w-auto" />
      </div>
    </div>
  );
}

function RangeDemo() {
  const [page, setPage] = useState(1);
  return (
    <div className="space-y-4 text-center">
      <p className="text-sm text-muted-foreground">Slot count stays at 7 while paging through 20 pages, so the control never changes width.</p>
      <PaginationControls page={page} pageCount={20} onPageChange={setPage} />
      <div className="flex justify-center gap-2 text-xs">
        {[1, 4, 10, 17, 20].map((p) => (
          <button key={p} className="rounded-sm border px-2 py-1 hover:bg-accent" onClick={() => setPage(p)}>
            Jump to {p}
          </button>
        ))}
      </div>
    </div>
  );
}

function LinksDemo() {
  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious href="#/?page=1" aria-disabled="true" className="pointer-events-none opacity-50" />
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="#/?page=1" isActive>
            1
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="#/?page=2">2</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="#/?page=3">3</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationEllipsis />
        </PaginationItem>
        <PaginationItem>
          <PaginationNext href="#/?page=2" />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}

export const demos: Demo[] = [
  {
    name: "Table footer",
    description: "Range summary on the left, page controls on the right. The list dims while the next page loads and the controls lock.",
    render: () => <TableDemo />,
  },
  {
    name: "Stable width with many pages",
    render: () => <RangeDemo />,
  },
  {
    name: "Link primitives",
    description: "For server-rendered or URL-driven paging: real anchors with aria-current on the active one. First page: Previous is disabled.",
    render: () => <LinksDemo />,
  },
];
