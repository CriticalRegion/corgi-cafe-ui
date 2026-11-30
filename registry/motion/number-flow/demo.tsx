import { useEffect, useState } from "react";
import { MinusIcon, PlusIcon, RefreshCwIcon } from "lucide-react";
import { Button } from "@/registry/actions/button";
import { AnimatedNumber, AnimatedNumberGroup } from "@/registry/motion/number-flow";
import type { Demo } from "@/registry/types";

const snapshots = [
  { revenue: 48210.4, change: 0.124, orders: 1284 },
  { revenue: 51982.75, change: 0.078, orders: 1391 },
  { revenue: 46530.1, change: -0.105, orders: 1206 },
  { revenue: 60412.0, change: 0.298, orders: 1622 },
];

function KpiDemo() {
  const [i, setI] = useState(0);
  const s = snapshots[i];
  return (
    <div className="w-full max-w-lg space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Net revenue, last 30 days</p>
          <AnimatedNumberGroup>
            <div className="mt-1 flex items-baseline gap-2">
              <AnimatedNumber
                value={s.revenue}
                format={{ style: "currency", currency: "USD" }}
                className="font-display text-3xl font-semibold"
              />
              <AnimatedNumber
                value={s.change}
                signTone
                format={{ style: "percent", maximumFractionDigits: 1, signDisplay: "always" }}
                className="text-sm font-medium"
              />
            </div>
          </AnimatedNumberGroup>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Orders</p>
          <AnimatedNumber value={s.orders} className="mt-1 font-display text-3xl font-semibold" />
        </div>
      </div>
      <Button variant="outline" size="sm" onClick={() => setI((n) => (n + 1) % snapshots.length)}>
        <RefreshCwIcon />
        Refresh metrics
      </Button>
    </div>
  );
}

function PricingDemo() {
  const [yearly, setYearly] = useState(false);
  return (
    <div className="w-72 rounded-lg border border-border bg-card p-5">
      <div className="flex items-center justify-between">
        <p className="font-medium">Team plan</p>
        <div role="radiogroup" aria-label="Billing period" className="flex rounded-md bg-muted p-0.5 text-xs">
          {[false, true].map((y) => (
            <button
              key={String(y)}
              role="radio"
              aria-checked={yearly === y}
              onClick={() => setYearly(y)}
              className="cursor-pointer rounded-sm px-2 py-1 outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-ring aria-checked:bg-background aria-checked:shadow-raised"
            >
              {y ? "Yearly" : "Monthly"}
            </button>
          ))}
        </div>
      </div>
      <p className="mt-4 flex items-baseline gap-1">
        <AnimatedNumber
          value={yearly ? 19 : 24}
          format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
          className="font-display text-4xl font-semibold"
        />
        <span className="text-sm text-muted-foreground">per seat / month</span>
      </p>
      <p className="mt-1 text-xs text-muted-foreground">{yearly ? "Billed $228 per seat yearly. Save 21%." : "Billed monthly. Cancel anytime."}</p>
    </div>
  );
}

function CountdownDemo() {
  const [left, setLeft] = useState(2 * 3600 + 14 * 60 + 9);
  useEffect(() => {
    const t = window.setInterval(() => setLeft((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => window.clearInterval(t);
  }, []);
  const h = Math.floor(left / 3600);
  const m = Math.floor((left % 3600) / 60);
  const sec = left % 60;
  return (
    <div className="text-center">
      <p className="text-sm text-muted-foreground">Early-bird pricing ends in</p>
      <AnimatedNumberGroup>
        <div className="mt-1 flex items-baseline justify-center font-mono text-4xl font-medium" role="timer" aria-label={`${h} hours ${m} minutes ${sec} seconds left`}>
          <AnimatedNumber value={h} trend={-1} format={{ minimumIntegerDigits: 2 }} />
          <span className="text-muted-foreground">:</span>
          <AnimatedNumber value={m} trend={-1} digits={{ 1: { max: 5 } }} format={{ minimumIntegerDigits: 2 }} />
          <span className="text-muted-foreground">:</span>
          <AnimatedNumber value={sec} trend={-1} digits={{ 1: { max: 5 } }} format={{ minimumIntegerDigits: 2 }} />
        </div>
      </AnimatedNumberGroup>
    </div>
  );
}

function StepperDemo() {
  const [qty, setQty] = useState(2);
  const unit = 38.5;
  return (
    <div className="flex w-80 items-center justify-between rounded-lg border border-border bg-card p-4">
      <div>
        <p className="text-sm font-medium">Merino crew socks</p>
        <AnimatedNumber value={qty * unit} format={{ style: "currency", currency: "EUR" }} locales="de-DE" className="text-sm text-muted-foreground" />
      </div>
      <div className="flex items-center gap-2">
        <Button variant="outline" size="icon-sm" aria-label="Remove one" disabled={qty <= 0} onClick={() => setQty((q) => q - 1)}>
          <MinusIcon />
        </Button>
        <AnimatedNumber value={qty} className="w-6 text-center font-medium" />
        <Button variant="outline" size="icon-sm" aria-label="Add one" disabled={qty >= 9} onClick={() => setQty((q) => q + 1)}>
          <PlusIcon />
        </Button>
      </div>
    </div>
  );
}

export const demos: Demo[] = [
  { name: "KPI refresh", description: "A grouped currency + percent pair: neighbours shift together as widths change.", render: () => <KpiDemo /> },
  { name: "Pricing toggle", description: "The price rolls instead of hard-cutting, so the saving is noticed.", render: () => <PricingDemo /> },
  { name: "Countdown", description: "trend -1 and digit limits make 00 roll over to 59 cleanly.", render: () => <CountdownDemo /> },
  { name: "Quantity stepper", description: "Locale formatting (de-DE euros) with a direct, per-click change.", render: () => <StepperDemo /> },
];
