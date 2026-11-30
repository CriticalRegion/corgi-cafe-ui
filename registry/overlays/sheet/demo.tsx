import { useState, type ReactNode } from "react";
import { FilterIcon, MenuIcon } from "lucide-react";
import { Button } from "@/registry/actions/button";
import type { Demo } from "@/registry/types";
import {
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/registry/overlays/sheet";

function Stage({ children, height = 460 }: { children: (container: HTMLElement | null) => ReactNode; height?: number }) {
  const [el, setEl] = useState<HTMLDivElement | null>(null);
  return (
    <div ref={setEl} className="relative w-full max-w-3xl overflow-hidden rounded-lg border bg-background" style={{ height }}>
      {children(el)}
    </div>
  );
}

const LINE_ITEMS: Array<[string, string, string]> = [
  ["Pallet freight, Rotterdam to Lyon", "4 pallets", "$2,840.00"],
  ["Customs brokerage", "1 declaration", "$310.00"],
  ["Cold-chain surcharge", "72 hours", "$486.50"],
  ["Insurance, 2% of declared value", "$38,000", "$760.00"],
];

function InvoiceSheetDemo() {
  const [open, setOpen] = useState(true);
  return (
    <Stage>
      {(container) => (
        <Sheet open={open} onOpenChange={setOpen}>
          <div className="p-6">
            <div className="flex items-center justify-between gap-3">
              <p className="font-display text-base font-semibold">Open invoices</p>
              <SheetTrigger asChild>
                <Button size="sm" variant="outline">
                  View INV-2041
                </Button>
              </SheetTrigger>
            </div>
            <div className="mt-4 divide-y rounded-md border text-sm">
              {["INV-2041  Northwind Logistics", "INV-2040  Kestrel Marine", "INV-2039  Halden & Reyes LLP"].map((r) => (
                <div key={r} className="px-4 py-3 font-mono text-xs text-muted-foreground">
                  {r}
                </div>
              ))}
            </div>
          </div>
          <SheetContent portalContainer={container} overlayClassName="absolute" className="absolute">
            <SheetHeader>
              <SheetTitle>Invoice INV-2041</SheetTitle>
              <SheetDescription>Northwind Logistics · due 12 December 2026</SheetDescription>
            </SheetHeader>
            <SheetBody>
              <dl className="divide-y text-sm">
                {LINE_ITEMS.map(([name, qty, amount]) => (
                  <div key={name} className="flex items-start justify-between gap-4 py-3">
                    <div>
                      <dt className="font-medium">{name}</dt>
                      <dd className="text-muted-foreground">{qty}</dd>
                    </div>
                    <dd className="tabular-nums">{amount}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 flex justify-between border-t pt-4 text-sm font-medium">
                <span>Total due</span>
                <span className="tabular-nums">$4,396.50</span>
              </p>
            </SheetBody>
            <SheetFooter>
              <SheetClose asChild>
                <Button variant="outline">Close</Button>
              </SheetClose>
              <Button>Send reminder</Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      )}
    </Stage>
  );
}

const STATUSES = ["Draft", "Sent", "Viewed", "Overdue", "Partially paid", "Paid", "Void"];
const REGIONS = ["EMEA", "North America", "APAC", "LATAM", "Nordics", "DACH", "Iberia", "Benelux"];

function FilterSheetDemo() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline">
          <FilterIcon />
          Filters
          <span className="rounded-sm bg-secondary px-1.5 text-xs tabular-nums">2</span>
        </Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Filter invoices</SheetTitle>
          <SheetDescription>Applies to the table and the CSV export.</SheetDescription>
        </SheetHeader>
        <SheetBody className="space-y-6">
          {[
            ["Status", STATUSES],
            ["Region", REGIONS],
          ].map(([label, options]) => (
            <fieldset key={label as string} className="space-y-2">
              <legend className="mb-1 text-sm font-medium">{label as string}</legend>
              {(options as string[]).map((o) => (
                <label key={o} className="flex items-center gap-2.5 text-sm">
                  <input type="checkbox" defaultChecked={o === "Overdue" || o === "EMEA"} className="size-4 accent-primary" />
                  {o}
                </label>
              ))}
            </fieldset>
          ))}
        </SheetBody>
        <SheetFooter>
          <Button variant="ghost">Reset</Button>
          <SheetClose asChild>
            <Button>Show 38 results</Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

function SidesDemo() {
  const sides = ["left", "right", "top", "bottom"] as const;
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {sides.map((side) => (
        <Sheet key={side}>
          <SheetTrigger asChild>
            <Button variant="outline" className="capitalize">
              {side === "left" && <MenuIcon />}
              {side}
            </Button>
          </SheetTrigger>
          <SheetContent side={side}>
            <SheetHeader>
              <SheetTitle>Workspace switcher</SheetTitle>
              <SheetDescription>Slides in from the {side} edge.</SheetDescription>
            </SheetHeader>
            <SheetBody className="space-y-1 text-sm">
              {["Lisbon Ops", "Harbor Ledger", "Kestrel Marine"].map((w) => (
                <button key={w} className="flex w-full items-center rounded-md px-3 py-2 text-left hover:bg-accent">
                  {w}
                </button>
              ))}
            </SheetBody>
          </SheetContent>
        </Sheet>
      ))}
    </div>
  );
}

export const demos: Demo[] = [
  {
    name: "Detail panel",
    description: "A right-side record view with a sticky header and footer, shown open in a preview frame.",
    layout: "padded",
    render: () => <InvoiceSheetDemo />,
  },
  {
    name: "Filters with scrolling body",
    description: "Header and footer stay put while the checkbox groups scroll.",
    render: () => <FilterSheetDemo />,
  },
  {
    name: "All four sides",
    description: "Left suits navigation, right suits detail, bottom suits touch actions (see drawer for a draggable one).",
    render: () => <SidesDemo />,
  },
];
