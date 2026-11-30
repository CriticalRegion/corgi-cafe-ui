import { ArrowRightIcon, CheckIcon, CircleDashedIcon, LoaderIcon, StarIcon } from "lucide-react";
import { Button } from "@/registry/actions/button";
import { HeroProductShot, ScreenshotFrame } from "@/registry/marketing/hero-product-shot";
import type { Demo } from "@/registry/types";

const accounts = [
  { code: "1010", name: "Operating · Barclays", diff: "£0.00", status: "matched" },
  { code: "1020", name: "Payroll · Barclays", diff: "£0.00", status: "matched" },
  { code: "1200", name: "Stripe clearing", diff: "£412.80", status: "review" },
  { code: "2100", name: "Accrued expenses", diff: "£0.00", status: "matched" },
  { code: "2400", name: "VAT control", diff: "—", status: "running" },
  { code: "4000", name: "Revenue · Subscriptions", diff: "—", status: "todo" },
] as const;

function CloseMock() {
  return (
    <div className="grid grid-cols-[9rem_1fr] text-xs">
      <aside className="hidden border-r border-border bg-muted/40 p-3 sm:block" aria-hidden="true">
        <p className="mb-3 font-display text-sm font-semibold">Tally</p>
        {["Close", "Reconcile", "Journals", "Flux", "Reports"].map((item, i) => (
          <p
            key={item}
            className={
              i === 0
                ? "rounded-md bg-background px-2 py-1.5 font-medium shadow-raised"
                : "px-2 py-1.5 text-muted-foreground"
            }
          >
            {item}
          </p>
        ))}
      </aside>
      <div className="col-span-2 p-4 sm:col-span-1">
        <div className="flex items-baseline justify-between gap-3">
          <div>
            <p className="text-sm font-semibold">March 2026 close</p>
            <p className="text-muted-foreground">Day 2 of 3 · Lock date 3 Apr</p>
          </div>
          <p className="font-mono text-muted-foreground tabular-nums">31 / 38 tasks</p>
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
          <div className="h-full w-[82%] rounded-full bg-primary" />
        </div>
        <table className="mt-4 w-full text-left">
          <thead className="text-muted-foreground">
            <tr className="border-b border-border">
              <th className="py-1.5 font-normal">Account</th>
              <th className="py-1.5 text-right font-normal">Difference</th>
              <th className="py-1.5 pl-3 font-normal">Status</th>
            </tr>
          </thead>
          <tbody>
            {accounts.map((a) => (
              <tr key={a.code} className="border-b border-border/70 last:border-0">
                <td className="py-2">
                  <span className="mr-2 font-mono text-muted-foreground">{a.code}</span>
                  {a.name}
                </td>
                <td className="py-2 text-right font-mono tabular-nums">{a.diff}</td>
                <td className="py-2 pl-3">
                  {a.status === "matched" && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-2 py-0.5 text-success">
                      <CheckIcon className="size-3" aria-hidden="true" /> Matched
                    </span>
                  )}
                  {a.status === "review" && (
                    <span className="inline-flex rounded-full bg-warning-soft px-2 py-0.5 text-warning">Needs review</span>
                  )}
                  {a.status === "running" && (
                    <span className="inline-flex items-center gap-1 text-muted-foreground">
                      <LoaderIcon className="size-3" aria-hidden="true" /> Matching 1,204 lines
                    </span>
                  )}
                  {a.status === "todo" && (
                    <span className="inline-flex items-center gap-1 text-muted-foreground">
                      <CircleDashedIcon className="size-3" aria-hidden="true" /> Not started
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const Stars = () => (
  <span className="inline-flex text-foreground" aria-hidden="true">
    {Array.from({ length: 5 }, (_, i) => (
      <StarIcon key={i} className="size-3.5 fill-current" />
    ))}
  </span>
);

export const demos: Demo[] = [
  {
    name: "Finance SaaS",
    description: "Live JSX product mock in the frame; the frame bleeds off the right edge on wide screens.",
    layout: "full",
    render: () => (
      <HeroProductShot
        announcement={{ label: "Bank feeds for 14 EU banks", href: "#/" }}
        title="Close the books in three days, not ten."
        description="Tally matches bank lines, flags the £412 that does not reconcile and drafts the journals, so your team reviews exceptions instead of spreadsheets."
        actions={
          <>
            <Button size="lg">
              Start a 14-day trial
              <ArrowRightIcon />
            </Button>
            <Button size="lg" variant="ghost">
              Book a 20-minute demo
            </Button>
          </>
        }
        proof={
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <Stars />
            <span>
              <strong className="font-medium text-foreground">4.8 on G2</strong> from 310 controllers and finance leads
            </span>
          </p>
        }
        visual={
          <ScreenshotFrame url="app.tally.finance/close/2026-03" label="Tally close dashboard showing 31 of 38 tasks done">
            <CloseMock />
          </ScreenshotFrame>
        }
      />
    ),
  },
  {
    name: "Real screenshot",
    description: "Pass an <img> with alt text; no URL bar gives an app-window frame.",
    layout: "full",
    render: () => (
      <HeroProductShot
        title="Plan the whole studio week on one wall."
        description="Bookings, room holds and freelancer hours in one calendar that the front desk, producers and finance all trust."
        actions={
          <>
            <Button size="lg">Try it free</Button>
            <Button size="lg" variant="outline">
              See pricing
            </Button>
          </>
        }
        proof="Used by 1,900 studios in 40 countries"
        visual={
          <ScreenshotFrame>
            <img
              src="https://images.unsplash.com/photo-1600880292203-757bb62b4baf?auto=format&fit=crop&w=1400&q=70"
              alt="Producers reviewing the week's schedule on a laptop"
              className="aspect-[16/10] w-full object-cover"
            />
          </ScreenshotFrame>
        }
      />
    ),
  },
];
