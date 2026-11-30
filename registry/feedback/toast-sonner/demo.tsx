import { useEffect } from "react";
import { Button } from "@/registry/actions/button";
import type { Demo } from "@/registry/types";
import { Toaster, toast } from "./index";

const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

function Stage({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-[26rem] w-full flex-col items-start justify-center gap-4 p-6">
      {children}
      <Toaster position="bottom-right" />
    </div>
  );
}

function Outcomes() {
  return (
    <Stage>
      <p className="text-sm text-muted-foreground">Four outcomes, one stack. Errors stay until dismissed.</p>
      <div className="flex flex-wrap gap-2">
        <Button
          variant="outline"
          onClick={() => toast.success("Invoice INV-2041 sent", { description: "Delivered to ap@northwind-logistics.com at 09:42." })}
        >
          Success
        </Button>
        <Button variant="outline" onClick={() => toast.info("Payout batch queued", { description: "14 payouts will settle by 17:00 UTC." })}>
          Info
        </Button>
        <Button
          variant="outline"
          onClick={() => toast.warning("Card expires this month", { description: "Visa ending 4417 needs updating before 30 Nov." })}
        >
          Warning
        </Button>
        <Button
          variant="outline"
          onClick={() =>
            toast.error("Could not reach the bank", {
              description: "Ledger sync paused. Nothing was lost.",
              duration: Infinity,
              closeButton: true,
              action: { label: "Retry", onClick: () => toast.success("Ledger sync resumed") },
            })
          }
        >
          Error
        </Button>
      </div>
    </Stage>
  );
}

function PromiseToast() {
  const run = (fail: boolean) => {
    const job = wait(2200).then(() => {
      if (fail) throw new Error("Statement provider returned 503");
      return { rows: 1284 };
    });
    toast.promise(job, {
      loading: "Exporting March statements…",
      success: (r) => ({
        message: "Export ready",
        description: `${r.rows.toLocaleString("en-US")} rows written to statements-2026-03.csv`,
      }),
      error: (e: Error) => ({ message: "Export failed", description: e.message }),
    });
  };
  return (
    <Stage>
      <p className="max-w-sm text-sm text-muted-foreground">One toast changes state instead of stacking three announcements.</p>
      <div className="flex gap-2">
        <Button onClick={() => run(false)}>Export statements</Button>
        <Button variant="outline" onClick={() => run(true)}>
          Export (simulate failure)
        </Button>
      </div>
    </Stage>
  );
}

function UndoToast() {
  const archive = (ref: string) => {
    toast(`${ref} archived`, {
      description: "It leaves the open list but keeps its audit trail.",
      duration: 8000,
      action: { label: "Undo", onClick: () => toast.success(`${ref} restored to Open`) },
    });
  };
  return (
    <Stage>
      <div className="w-full max-w-md divide-y divide-border rounded-lg border bg-card text-sm">
        {[
          ["INV-2038", "Harbourline Freight", "$4,180.00"],
          ["INV-2039", "Oakridge Dental Group", "$912.50"],
          ["INV-2041", "Northwind Logistics", "$12,640.00"],
        ].map(([ref, who, amount]) => (
          <div key={ref} className="flex items-center gap-3 px-4 py-2.5">
            <span className="font-mono text-xs text-muted-foreground">{ref}</span>
            <span className="min-w-0 flex-1 truncate">{who}</span>
            <span className="tabular-nums text-muted-foreground">{amount}</span>
            <Button size="xs" variant="outline" onClick={() => archive(ref)}>
              Archive
            </Button>
          </div>
        ))}
      </div>
    </Stage>
  );
}

function Stacking() {
  useEffect(() => {
    const timers = [
      window.setTimeout(() => toast.success("Deploy 4f9c2a1 is live", { description: "api.tidewater.dev, 38 s", duration: Infinity }), 150),
      window.setTimeout(() => toast.info("Migration 0042 applied", { description: "orders.shipping_window added", duration: Infinity }), 300),
      window.setTimeout(() => toast.warning("Cold start above 800 ms", { description: "eu-west-2, 3 requests", duration: Infinity }), 450),
      window.setTimeout(() => toast.error("Webhook to Stripe failed", { description: "HTTP 502 after 3 retries", duration: Infinity }), 600),
    ];
    return () => {
      timers.forEach(window.clearTimeout);
      toast.dismiss();
    };
  }, []);
  return (
    <div className="relative flex min-h-[28rem] w-full flex-col items-start justify-start gap-3 p-6">
      <p className="text-sm text-muted-foreground">Hover the stack to expand it. Alt+T moves keyboard focus in.</p>
      <Button variant="outline" size="sm" onClick={() => toast("Build queued", { description: "tidewater/web, main" })}>
        Add another
      </Button>
      <Toaster position="bottom-right" visibleToasts={3} />
    </div>
  );
}

export const demos: Demo[] = [
  { name: "Four outcomes", description: "Success, info, warning and a persistent error with a retry action.", layout: "full", render: () => <Outcomes /> },
  { name: "Promise", description: "A single toast moves from loading to success or error.", layout: "full", render: () => <PromiseToast /> },
  { name: "Undo action", description: "Reversible actions get a long duration and an Undo button.", layout: "full", render: () => <UndoToast /> },
  { name: "Stacking", description: "Four toasts pre-seeded, three visible, the rest collapsed behind.", layout: "full", render: () => <Stacking /> },
];
