import { BuildingIcon, CalendarIcon } from "lucide-react";
import type { Demo } from "@/registry/types";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/registry/overlays/hover-card";

function Avatar({ initials }: { initials: string }) {
  return (
    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-secondary text-sm font-semibold text-secondary-foreground">
      {initials}
    </span>
  );
}

const linkClass = "rounded-sm font-medium text-primary underline decoration-primary/30 underline-offset-4 hover:decoration-primary";

const REFS = [
  { id: "INV-2041", who: "Northwind Logistics", amount: "$12,480.00", due: "Due 12 Dec 2026", status: "Overdue" },
  { id: "INV-2040", who: "Kestrel Marine", amount: "$3,215.50", due: "Due 20 Dec 2026", status: "Sent" },
];

export const demos: Demo[] = [
  {
    name: "Person preview",
    description: "Hover or focus the name. The link works without the card: it is a preview, never the only way to reach the info.",
    layout: "padded",
    render: () => (
      <div className="flex min-h-64 items-start justify-center pt-4">
        <p className="max-w-sm text-sm leading-relaxed">
          Reconciliation for October was signed off by{" "}
          <HoverCard defaultOpen>
            <HoverCardTrigger asChild>
              <a href="#/" className={linkClass}>
                Priya Raman
              </a>
            </HoverCardTrigger>
            <HoverCardContent className="w-80">
              <div className="flex gap-3">
                <Avatar initials="PR" />
                <div className="space-y-1">
                  <p className="font-display text-sm font-semibold">Priya Raman</p>
                  <p className="text-sm text-muted-foreground">Finance controller. Approves payouts over $10,000 and owns month-end close.</p>
                  <p className="flex items-center gap-1.5 pt-1 text-xs text-muted-foreground">
                    <BuildingIcon className="size-3.5" /> Acme Freight · Lisbon
                  </p>
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <CalendarIcon className="size-3.5" /> Joined March 2023
                  </p>
                </div>
              </div>
            </HoverCardContent>
          </HoverCard>{" "}
          on 3 November.
        </p>
      </div>
    ),
  },
  {
    name: "Reference preview",
    description: "Document links with a one-glance summary.",
    render: () => (
      <div className="flex flex-col gap-3 text-sm">
        {REFS.map((r) => (
          <HoverCard key={r.id}>
            <HoverCardTrigger asChild>
              <a href="#/" className={linkClass + " w-fit font-mono text-xs"}>
                {r.id}
              </a>
            </HoverCardTrigger>
            <HoverCardContent align="start" className="w-64">
              <p className="font-display text-sm font-semibold">{r.who}</p>
              <p className="mt-0.5 text-2xl font-semibold tabular-nums">{r.amount}</p>
              <p className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                <span>{r.due}</span>
                <span
                  className={
                    r.status === "Overdue"
                      ? "rounded-sm bg-destructive-soft px-1.5 py-0.5 font-medium text-destructive"
                      : "rounded-sm bg-info-soft px-1.5 py-0.5 font-medium text-info"
                  }
                >
                  {r.status}
                </span>
              </p>
            </HoverCardContent>
          </HoverCard>
        ))}
      </div>
    ),
  },
];
