// Pricing table — adapted from Tremor Blocks "pricing-section-05" (MIT,
// https://github.com/tremorlabs/tremor-blocks, src/content/components/pricing-sections/pricing-section-05.tsx).
// Changes: the monthly/annual switch is a Radix ToggleGroup above all plans (not inside one card),
// annual shows the per-month equivalent plus the yearly total and saving, custom-price plans,
// a "current plan" state, price changes cross-fade (no travel under reduced motion), tokens only.
import * as React from "react";
import { AnimatePresence, motion, useReducedMotionConfig } from "motion/react";
import { CheckIcon } from "lucide-react";
import { ToggleGroup } from "radix-ui";
import { duration, ease } from "@/lib/motion";
import { cn } from "@/lib/utils";

type Billing = "monthly" | "annual";

type PricingPlan = {
  id: string;
  name: string;
  description: string;
  /** Monthly price as a number, or a string such as "Custom" for sales-led plans. */
  price: { monthly: number; annual: number } | string;
  /** Unit after the price, e.g. "per seat / month". */
  unit?: string;
  features: React.ReactNode[];
  /** Lead-in above the feature list, e.g. "Everything in Starter, plus". */
  featuresLead?: string;
  cta: React.ReactNode;
  featured?: boolean;
  /** Badge text on the featured plan. */
  badge?: string;
  current?: boolean;
};

type PricingTableProps = Omit<React.ComponentProps<"section">, "title"> & {
  title?: React.ReactNode;
  description?: React.ReactNode;
  plans: PricingPlan[];
  billing?: Billing;
  defaultBilling?: Billing;
  onBillingChange?: (billing: Billing) => void;
  /** Shown next to the Annual option, e.g. "2 months free". */
  annualNote?: string;
  currency?: string;
  /** Small print under the grid: taxes, trials, discounts. */
  footnote?: React.ReactNode;
};

function Price({ amount, currency }: { amount: number; currency: string }) {
  const reduce = useReducedMotionConfig();
  const text = new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 0 }).format(amount);
  return (
    <span className="relative inline-flex overflow-hidden">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={text}
          initial={{ opacity: 0, y: reduce ? 0 : "40%" }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: reduce ? 0 : "-40%" }}
          transition={{ duration: duration.base, ease: ease.emphasized }}
          className="inline-block tabular-nums"
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function PricingTable({
  title,
  description,
  plans,
  billing: billingProp,
  defaultBilling = "monthly",
  onBillingChange,
  annualNote,
  currency = "USD",
  footnote,
  className,
  ...props
}: PricingTableProps) {
  const [inner, setInner] = React.useState<Billing>(defaultBilling);
  const billing = billingProp ?? inner;
  const setBilling = (b: Billing) => {
    if (billingProp === undefined) setInner(b);
    onBillingChange?.(b);
  };
  const fmt = (n: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 0 }).format(n);

  return (
    <section data-slot="pricing-table" className={cn("py-16 md:py-24", className)} {...props}>
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {(title || description) && (
          <header className="mx-auto mb-10 max-w-2xl text-center">
            {title && <h2 className="font-display text-3xl font-semibold tracking-tight text-balance md:text-4xl">{title}</h2>}
            {description && <p className="mt-4 text-lg text-pretty text-muted-foreground">{description}</p>}
          </header>
        )}

        <div className="mb-10 flex justify-center">
          <ToggleGroup.Root
            type="single"
            value={billing}
            onValueChange={(v) => v && setBilling(v as Billing)}
            aria-label="Billing period"
            className="inline-flex rounded-full border border-border bg-muted p-1 text-sm"
          >
            {(["monthly", "annual"] as const).map((b) => (
              <ToggleGroup.Item
                key={b}
                value={b}
                className="inline-flex h-8 cursor-pointer items-center gap-2 rounded-full px-4 font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground data-[state=on]:bg-card data-[state=on]:text-foreground data-[state=on]:shadow-raised"
              >
                {b === "monthly" ? "Monthly" : "Annual"}
                {b === "annual" && annualNote && (
                  <span className="rounded-full bg-success-soft px-1.5 py-px text-xs text-success">{annualNote}</span>
                )}
              </ToggleGroup.Item>
            ))}
          </ToggleGroup.Root>
        </div>

        <div className={cn("grid gap-4 md:grid-cols-2", plans.length >= 3 && "lg:grid-cols-3", plans.length >= 4 && "xl:grid-cols-4")}>
          {plans.map((plan) => {
            const custom = typeof plan.price === "string";
            const perMonth = custom ? 0 : billing === "annual" ? (plan.price as { annual: number }).annual / 12 : (plan.price as { monthly: number }).monthly;
            const yearly = custom ? 0 : (plan.price as { annual: number }).annual;
            const saving = custom ? 0 : (plan.price as { monthly: number }).monthly * 12 - yearly;
            return (
              <article
                key={plan.id}
                aria-labelledby={`plan-${plan.id}`}
                className={cn(
                  "relative flex flex-col rounded-xl border bg-card p-6 text-card-foreground",
                  plan.featured ? "border-primary shadow-overlay ring-1 ring-primary" : "border-border shadow-raised",
                )}
              >
                <div className="flex items-center justify-between gap-3">
                  <h3 id={`plan-${plan.id}`} className="font-display text-lg font-semibold">
                    {plan.name}
                  </h3>
                  {plan.current ? (
                    <span className="rounded-full border border-border px-2 py-0.5 text-xs text-muted-foreground">Current plan</span>
                  ) : (
                    plan.badge && (
                      <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">{plan.badge}</span>
                    )
                  )}
                </div>
                <p className="mt-1.5 text-sm text-muted-foreground">{plan.description}</p>

                <div className="mt-6 min-h-[4.5rem]">
                  {custom ? (
                    <p className="font-display text-4xl font-semibold tracking-tight">{plan.price as string}</p>
                  ) : (
                    <p className="flex items-baseline gap-1.5">
                      <span className="font-display text-4xl font-semibold tracking-tight">
                        <Price amount={perMonth} currency={currency} />
                      </span>
                      <span className="text-sm text-muted-foreground">{plan.unit ?? "/ month"}</span>
                    </p>
                  )}
                  <p className="mt-1 text-xs text-muted-foreground" aria-live="polite">
                    {custom
                      ? "Annual contract, invoiced"
                      : perMonth === 0
                        ? "Free forever"
                        : billing === "annual"
                          ? `${fmt(yearly)} billed yearly${saving > 0 ? `, save ${fmt(saving)}` : ""}`
                          : "Billed monthly, cancel any time"}
                  </p>
                </div>

                <div className="mt-6">{plan.cta}</div>

                <div className="mt-6 border-t border-border pt-6">
                  {plan.featuresLead && <p className="mb-3 text-sm font-medium">{plan.featuresLead}</p>}
                  <ul className="space-y-2.5 text-sm">
                    {plan.features.map((f, i) => (
                      <li key={i} className="flex gap-2.5">
                        <CheckIcon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>
        {footnote && <p className="mt-8 text-center text-sm text-muted-foreground">{footnote}</p>}
      </div>
    </section>
  );
}

export { PricingTable, type PricingTableProps, type PricingPlan, type Billing };
