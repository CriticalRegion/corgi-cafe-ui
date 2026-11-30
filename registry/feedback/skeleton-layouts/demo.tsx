import { useEffect, useState } from "react";
import { Button } from "@/registry/actions/button";
import type { Demo } from "@/registry/types";
import { Skeleton, SkeletonGroup, SkeletonList, SkeletonStat, SkeletonTable, SkeletonText } from "./index";

/** Toggle between loading and loaded so the matching layout can be compared. */
function useToggle(initial: boolean) {
  const [loading, setLoading] = useState(initial);
  return { loading, flip: () => setLoading((v) => !v) };
}

function ToggleBar({ loading, flip }: { loading: boolean; flip: () => void }) {
  return (
    <Button size="sm" variant="outline" onClick={flip} aria-pressed={loading}>
      {loading ? "Show loaded layout" : "Show loading layout"}
    </Button>
  );
}

const invoices = [
  ["INV-2041", "Northwind Logistics", "Overdue", "$12,640.00"],
  ["INV-2040", "Oakridge Dental Group", "Paid", "$912.50"],
  ["INV-2039", "Harbourline Freight", "Sent", "$4,180.00"],
  ["INV-2038", "Kestrel Analytics", "Draft", "$1,275.00"],
  ["INV-2037", "Birchwood Studio", "Paid", "$3,060.00"],
];

function TableDemo() {
  const t = useToggle(true);
  return (
    <div className="w-full max-w-2xl space-y-3">
      <ToggleBar {...t} />
      <div className="overflow-hidden rounded-lg border bg-card text-sm">
        <div className="flex h-10 items-center gap-4 border-b bg-muted/60 px-4 text-xs font-medium text-muted-foreground">
          <span style={{ width: "28%" }}>Invoice</span>
          <span style={{ width: "34%" }}>Customer</span>
          <span style={{ width: "16%" }}>Status</span>
          <span style={{ width: "12%" }} className="text-right">
            Amount
          </span>
        </div>
        {t.loading ? (
          <SkeletonGroup label="Loading invoices">
            <SkeletonTable rows={5} />
          </SkeletonGroup>
        ) : (
          <div className="divide-y divide-border">
            {invoices.map(([id, who, status, amount]) => (
              <div key={id} className="flex h-11 items-center gap-4 px-4">
                <span style={{ width: "28%" }} className="font-mono text-xs">
                  {id}
                </span>
                <span style={{ width: "34%" }} className="truncate">
                  {who}
                </span>
                <span style={{ width: "16%" }} className="text-muted-foreground">
                  {status}
                </span>
                <span style={{ width: "12%" }} className="text-right tabular-nums">
                  {amount}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function CardsDemo() {
  const t = useToggle(true);
  return (
    <div className="w-full max-w-3xl space-y-3">
      <ToggleBar {...t} />
      {t.loading ? (
        <SkeletonGroup label="Loading dashboard metrics" className="grid gap-3 sm:grid-cols-3">
          <SkeletonStat />
          <SkeletonStat />
          <SkeletonStat />
        </SkeletonGroup>
      ) : (
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            ["Monthly revenue", "$84,210", "+6.2% vs Feb"],
            ["Active customers", "1,284", "+31 this week"],
            ["Churn", "1.8%", "-0.3 pts"],
          ].map(([k, v, d]) => (
            <div key={k} className="flex flex-col gap-3 rounded-lg border bg-card p-4">
              <p className="text-xs leading-3 text-muted-foreground">{k}</p>
              <p className="text-[1.75rem] leading-7 font-medium tracking-tight tabular-nums">{v}</p>
              <p className="text-xs leading-3 text-muted-foreground">{d}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ListDemo() {
  const t = useToggle(true);
  const rows = [
    ["PR", "Priya Raman", "Approved 3 invoices", "09:42"],
    ["TI", "Tomás Ibarra", "Commented on INV-2041", "09:15"],
    ["WC", "Wei Chen", "Exported March statements", "Yesterday"],
  ];
  return (
    <div className="w-full max-w-md space-y-3">
      <ToggleBar {...t} />
      <div className="overflow-hidden rounded-lg border bg-card text-sm">
        {t.loading ? (
          <SkeletonGroup label="Loading activity">
            <SkeletonList rows={3} />
          </SkeletonGroup>
        ) : (
          <div className="divide-y divide-border">
            {rows.map(([ini, who, what, when]) => (
              <div key={who} className="flex h-14 items-center gap-3 px-4">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-medium">{ini}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate leading-5 font-medium">{who}</p>
                  <p className="truncate text-xs leading-4 text-muted-foreground">{what}</p>
                </div>
                <span className="text-xs text-muted-foreground">{when}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ArticleDemo() {
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const t = window.setTimeout(() => setLoading(false), 2400);
    return () => window.clearTimeout(t);
  }, []);
  return (
    <article className="w-full max-w-md rounded-lg border bg-card p-5">
      {loading ? (
        <SkeletonGroup label="Loading article" className="space-y-4">
          <Skeleton className="h-6 w-4/5" />
          <Skeleton className="h-3 w-1/3" />
          <SkeletonText lines={4} />
        </SkeletonGroup>
      ) : (
        <div className="space-y-4">
          <h3 className="font-display text-xl leading-6 font-medium tracking-tight">Closing the books in four days</h3>
          <p className="text-xs leading-3 text-muted-foreground">Amara Okafor, 6 min read</p>
          <p className="text-sm leading-[1.4rem] text-muted-foreground">
            Month-end used to take nine working days. Moving bank reconciliation to a daily job and locking prior periods early cut it to four, with fewer late adjustments.
          </p>
        </div>
      )}
    </article>
  );
}

export const demos: Demo[] = [
  { name: "Table rows", description: "Column widths follow the real columns, row height is identical to the loaded row.", layout: "padded", render: () => <TableDemo /> },
  { name: "Metric cards", layout: "padded", render: () => <CardsDemo /> },
  { name: "Activity list", layout: "padded", render: () => <ListDemo /> },
  { name: "Article, auto-loads", description: "Resolves itself after 2.4 seconds.", render: () => <ArticleDemo /> },
];
