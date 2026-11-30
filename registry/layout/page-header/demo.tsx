import { DownloadIcon, PlusIcon } from "lucide-react";
import { Button } from "@/registry/actions/button";
import type { Demo } from "@/registry/types";
import { PageHeader } from "@/registry/layout/page-header";

function Crumbs({ items }: { items: string[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-1.5 text-muted-foreground">
        {items.map((c, i) => (
          <li key={c} className="flex items-center gap-1.5">
            {i > 0 && <span aria-hidden="true">/</span>}
            {i === items.length - 1 ? (
              <span aria-current="page" className="font-medium text-foreground">
                {c}
              </span>
            ) : (
              <a href="#/" className="rounded-sm hover:text-foreground hover:underline">
                {c}
              </a>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

function TabLinks({ items, active }: { items: Array<[string, string?]>; active: number }) {
  return (
    <div role="tablist" aria-label="Invoice views" className="flex gap-5 overflow-x-auto">
      {items.map(([label, count], i) => (
        <button
          key={label}
          role="tab"
          aria-selected={i === active}
          className={
            "-mb-px flex shrink-0 items-center gap-1.5 border-b-2 py-2.5 text-sm font-medium transition-colors duration-150 " +
            (i === active ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground")
          }
        >
          {label}
          {count && <span className="rounded-sm bg-secondary px-1.5 text-xs tabular-nums text-secondary-foreground">{count}</span>}
        </button>
      ))}
    </div>
  );
}

const ROWS = [
  ["INV-2041", "Northwind Logistics", "$12,480.00", "Overdue"],
  ["INV-2040", "Kestrel Marine", "$3,215.50", "Sent"],
  ["INV-2039", "Halden & Reyes LLP", "$980.00", "Paid"],
  ["INV-2038", "Ostrava Cold Storage", "$7,640.25", "Viewed"],
  ["INV-2037", "Brightwater Dental", "$412.00", "Paid"],
  ["INV-2036", "Solano Vineyards", "$21,900.00", "Sent"],
  ["INV-2035", "Eastgate Couriers", "$1,155.80", "Draft"],
  ["INV-2034", "Mirador Hotels", "$5,870.00", "Paid"],
  ["INV-2033", "Lindqvist Studio", "$2,340.00", "Overdue"],
  ["INV-2032", "Cobalt Robotics", "$18,200.00", "Paid"],
];

function Rows() {
  return (
    <div className="divide-y px-4 text-sm sm:px-6">
      {ROWS.map(([id, who, amt, st]) => (
        <div key={id} className="flex items-center justify-between gap-4 py-3.5">
          <span className="w-20 font-mono text-xs text-muted-foreground">{id}</span>
          <span className="min-w-0 flex-1 truncate">{who}</span>
          <span className="tabular-nums">{amt}</span>
          <span className="hidden w-16 text-right text-muted-foreground sm:block">{st}</span>
        </div>
      ))}
    </div>
  );
}

export const demos: Demo[] = [
  {
    name: "Sticky with tabs",
    description: "Scroll the list. The breadcrumb and description fold away and the title tightens, leaving title, tabs and actions.",
    layout: "padded",
    render: () => (
      <div className="h-[28rem] w-full max-w-4xl overflow-y-auto rounded-lg border bg-background">
        <PageHeader
          sticky
          breadcrumb={<Crumbs items={["Billing", "Invoices"]} />}
          title="Invoices"
          description="Track what is owed, what is overdue and what has been paid across all customers."
          meta={<span className="rounded-sm bg-warning-soft px-2 py-0.5 text-xs font-medium text-warning">2 overdue</span>}
          actions={
            <>
              <Button variant="outline" size="sm">
                <DownloadIcon />
                Export CSV
              </Button>
              <Button size="sm">
                <PlusIcon />
                New invoice
              </Button>
            </>
          }
          tabs={<TabLinks items={[["All", "184"], ["Unpaid", "37"], ["Overdue", "2"], ["Drafts", "5"]]} active={0} />}
        />
        <Rows />
      </div>
    ),
  },
  {
    name: "Record header",
    description: "A detail page header with status in the meta slot and a single primary action.",
    layout: "padded",
    render: () => (
      <div className="w-full max-w-4xl overflow-hidden rounded-lg border bg-background">
        <PageHeader
          breadcrumb={<Crumbs items={["Billing", "Invoices", "INV-2041"]} />}
          title="INV-2041 · Northwind Logistics"
          description="Issued 24 October 2026, due 24 November. Last reminder sent 28 November."
          meta={<span className="rounded-sm bg-destructive-soft px-2 py-0.5 text-xs font-medium text-destructive">Overdue 5 days</span>}
          actions={
            <>
              <Button variant="ghost" size="sm">
                Void
              </Button>
              <Button variant="outline" size="sm">
                Download PDF
              </Button>
              <Button size="sm">Send reminder</Button>
            </>
          }
        />
        <div className="px-4 py-6 text-sm text-muted-foreground sm:px-6">Line items and payment history appear here.</div>
      </div>
    ),
  },
  {
    name: "Minimal",
    description: "Title and one action. Everything else is optional.",
    layout: "padded",
    render: () => (
      <div className="w-full max-w-4xl overflow-hidden rounded-lg border bg-background">
        <PageHeader title="Team" actions={<Button size="sm">Invite teammate</Button>} />
      </div>
    ),
  },
];
