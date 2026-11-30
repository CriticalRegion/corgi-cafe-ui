import { useState } from "react";
import { cn } from "@/lib/utils";
import { RouteTransition, useViewTransition, viewTransitionRegion } from "@/registry/motion/route-transition";
import type { Demo } from "@/registry/types";

const pages = {
  "/invoices": { title: "Invoices", lines: ["INV-2041 · Northwind · $4,180.00 · Paid", "INV-2042 · Tidewater · $12,400.00 · Due 20 Dec", "INV-2043 · Lumen Credit · $860.00 · Draft"] },
  "/customers": { title: "Customers", lines: ["Northwind Traders · 38 invoices", "Tidewater Logistics · 12 invoices", "Lumen Credit Union · 4 invoices"] },
  "/settings": { title: "Settings", lines: ["Billing currency: USD", "Payment terms: Net 30", "Reminder emails: 3, 7 and 14 days after due"] },
} as const;
type Path = keyof typeof pages;

function Shell({ path, onNavigate, children }: { path: Path; onNavigate: (p: Path) => void; children: React.ReactNode }) {
  return (
    <div className="flex h-72 w-full max-w-2xl overflow-hidden rounded-lg border border-border bg-card">
      <nav aria-label="Main" className="w-40 shrink-0 space-y-1 border-r border-border bg-muted/40 p-2">
        {(Object.keys(pages) as Path[]).map((p) => (
          <a
            key={p}
            href={`#${p}`}
            aria-current={p === path ? "page" : undefined}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(p);
            }}
            className={cn(
              "block rounded-md px-3 py-1.5 text-sm outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-ring",
              p === path ? "bg-background font-medium shadow-raised" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {pages[p].title}
          </a>
        ))}
      </nav>
      <main className="min-w-0 flex-1 overflow-hidden p-5">{children}</main>
    </div>
  );
}

function Page({ path }: { path: Path }) {
  return (
    <>
      <h2 className="font-display text-lg font-semibold outline-none">{pages[path].title}</h2>
      <ul className="mt-3 divide-y divide-border text-sm">
        {pages[path].lines.map((l) => (
          <li key={l} className="py-2">
            {l}
          </li>
        ))}
      </ul>
    </>
  );
}

function MotionDemo() {
  const [path, setPath] = useState<Path>("/invoices");
  return (
    <Shell path={path} onNavigate={setPath}>
      <RouteTransition routeKey={path}>
        <Page path={path} />
      </RouteTransition>
    </Shell>
  );
}

function ViewTransitionDemo() {
  const [path, setPath] = useState<Path>("/invoices");
  const { transition, supported } = useViewTransition();
  return (
    <div className="w-full max-w-2xl space-y-2">
      <p className="text-xs text-muted-foreground">
        View Transitions API {supported ? "is supported here" : "is not supported here; updates apply instantly"}.
      </p>
      <Shell path={path} onNavigate={(p) => transition(() => setPath(p))}>
        <div {...viewTransitionRegion}>
          <Page path={path} />
        </div>
      </Shell>
    </div>
  );
}

export const demos: Demo[] = [
  { name: "AnimatePresence route swap", description: "Click the nav. The old page lifts out fast, the new one rises in; the shell never moves. Focus lands on the new heading.", render: () => <MotionDemo /> },
  { name: "View Transitions API", description: "Same shell, native snapshot transition with token timings. Falls back to an instant swap.", render: () => <ViewTransitionDemo /> },
];
