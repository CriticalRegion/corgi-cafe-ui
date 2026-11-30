// Checkout steps and order summary — original (Hack Design). Patterns follow common storefront
// checkouts (Shopify, Next.js Commerce's totals block, MIT, https://github.com/vercel/commerce):
// a compact step indicator with aria-current="step", and an order summary with line items, a
// discount-code field (applying / invalid / applied with remove), and subtotal, discount,
// shipping, tax and total rows. A mobile "Show order summary" disclosure wraps it below lg.
import * as React from "react";
import { CheckIcon, ChevronDownIcon, LoaderCircleIcon, TagIcon, XIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ steps */

type CheckoutStepsProps = React.ComponentProps<"nav"> & {
  steps: string[];
  /** Zero-based index of the current step. Earlier steps are complete. */
  current: number;
  /** Make completed steps clickable to go back. */
  onStepClick?: (index: number) => void;
};

function CheckoutSteps({ steps, current, onStepClick, className, ...props }: CheckoutStepsProps) {
  return (
    <nav aria-label="Checkout progress" className={cn("text-sm", className)} {...props}>
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {steps.map((s, i) => {
          const done = i < current;
          const active = i === current;
          const label = (
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className={cn(
                  "flex size-5 items-center justify-center rounded-full text-[0.6875rem] font-medium tabular-nums",
                  done && "bg-foreground text-background",
                  active && "bg-primary text-primary-foreground",
                  !done && !active && "border border-input text-muted-foreground",
                )}
              >
                {done ? <CheckIcon className="size-3" /> : i + 1}
              </span>
              <span className={cn(active ? "font-medium text-foreground" : "text-muted-foreground")}>{s}</span>
              {done && <span className="sr-only">(completed)</span>}
            </span>
          );
          return (
            <li key={s} className="flex items-center gap-2" aria-current={active ? "step" : undefined}>
              {done && onStepClick ? (
                <button type="button" onClick={() => onStepClick(i)} className="cursor-pointer rounded-sm hover:underline hover:underline-offset-4">
                  {label}
                </button>
              ) : (
                label
              )}
              {i < steps.length - 1 && <span aria-hidden="true" className="h-px w-6 bg-border sm:w-10" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/* ---------------------------------------------------------------- summary */

type SummaryLine = { id: string; title: string; variant?: string; image: string; price: number; quantity: number };

type AppliedDiscount = { code: string; amount: number; label?: string };

type OrderSummaryProps = Omit<React.ComponentProps<"section">, "onChange"> & {
  lines: SummaryLine[];
  currency?: string;
  locale?: string;
  /** Number, 0 for free, or null for "Calculated at next step". */
  shipping: number | null;
  shippingLabel?: string;
  /** Tax amount, or null when not yet known. */
  tax?: number | null;
  /** Shown beside the tax row, e.g. "VAT included" for tax-inclusive prices. */
  taxLabel?: string;
  /** Whether tax is already included in prices (UK/EU) or added on top (US). */
  taxIncluded?: boolean;
  discount?: AppliedDiscount | null;
  /** Validate a code. Resolve with the discount or throw an Error with the reason. Omit to hide the field. */
  onApplyDiscount?: (code: string) => Promise<AppliedDiscount>;
  onRemoveDiscount?: () => void;
  /** Collapse behind a "Show order summary" toggle below lg (mobile checkout pattern). */
  collapsible?: boolean;
};

function OrderSummary({
  lines,
  currency = "GBP",
  locale = "en-GB",
  shipping,
  shippingLabel = "Delivery",
  tax = null,
  taxLabel,
  taxIncluded = true,
  discount = null,
  onApplyDiscount,
  onRemoveDiscount,
  collapsible = false,
  className,
  ...props
}: OrderSummaryProps) {
  const id = React.useId();
  const money = (n: number) => new Intl.NumberFormat(locale, { style: "currency", currency }).format(n);
  const [code, setCode] = React.useState("");
  const [applying, setApplying] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [open, setOpen] = React.useState(false);

  const subtotal = lines.reduce((n, l) => n + l.price * l.quantity, 0);
  const total = subtotal - (discount?.amount ?? 0) + (shipping ?? 0) + (!taxIncluded && tax ? tax : 0);

  const apply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onApplyDiscount || !code.trim()) return;
    setApplying(true);
    setError(null);
    try {
      await onApplyDiscount(code.trim().toUpperCase());
      setCode("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "That code didn't work.");
    } finally {
      setApplying(false);
    }
  };

  const body = (
    <div className="space-y-6">
      <ul className="space-y-4" aria-label="Items">
        {lines.map((l) => (
          <li key={l.id} className="flex items-center gap-4">
            <span className="relative shrink-0">
              <img src={l.image} alt="" className="size-16 rounded-md border border-border bg-muted object-cover" />
              <span className="absolute -top-2 -right-2 flex size-5 items-center justify-center rounded-full bg-foreground text-[0.6875rem] font-medium text-background tabular-nums">
                <span className="sr-only">Quantity </span>
                {l.quantity}
              </span>
            </span>
            <div className="min-w-0 flex-1 text-sm">
              <p className="truncate font-medium">{l.title}</p>
              {l.variant && <p className="text-muted-foreground">{l.variant}</p>}
            </div>
            <p className="text-sm tabular-nums">{money(l.price * l.quantity)}</p>
          </li>
        ))}
      </ul>

      {onApplyDiscount && (
        <div>
          {discount ? (
            <p className="flex items-center justify-between gap-3 rounded-md bg-success-soft px-3 py-2 text-sm text-success">
              <span className="flex items-center gap-2">
                <TagIcon className="size-4" aria-hidden="true" />
                <span>
                  <span className="font-mono font-medium">{discount.code}</span>
                  {discount.label && <span> · {discount.label}</span>}
                </span>
              </span>
              {onRemoveDiscount && (
                <button type="button" onClick={onRemoveDiscount} aria-label={`Remove code ${discount.code}`} className="cursor-pointer rounded-sm p-0.5 hover:bg-success/10">
                  <XIcon className="size-4" aria-hidden="true" />
                </button>
              )}
            </p>
          ) : (
            <form onSubmit={apply} className="flex gap-2" noValidate>
              <label htmlFor={`${id}-code`} className="sr-only">
                Discount code or gift card
              </label>
              <input
                id={`${id}-code`}
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  setError(null);
                }}
                placeholder="Discount code or gift card"
                autoComplete="off"
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? `${id}-err` : undefined}
                className={cn(
                  "h-10 min-w-0 flex-1 rounded-md border border-input bg-card px-3 font-mono text-sm uppercase outline-none placeholder:font-sans placeholder:normal-case placeholder:text-muted-foreground",
                  "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  error && "border-destructive",
                )}
              />
              <button
                type="submit"
                disabled={applying || !code.trim()}
                aria-busy={applying || undefined}
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-md border border-input bg-secondary px-4 text-sm font-medium text-secondary-foreground hover:bg-secondary/75 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {applying && <LoaderCircleIcon className="size-4 animate-spin" aria-hidden="true" />}
                Apply
              </button>
            </form>
          )}
          {error && (
            <p id={`${id}-err`} className="mt-2 text-sm text-destructive" role="alert">
              {error}
            </p>
          )}
        </div>
      )}

      <dl className="space-y-2 border-t border-border pt-5 text-sm">
        <div className="flex justify-between">
          <dt className="text-muted-foreground">Subtotal</dt>
          <dd className="tabular-nums">{money(subtotal)}</dd>
        </div>
        {discount && (
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Discount</dt>
            <dd className="text-success tabular-nums">−{money(discount.amount)}</dd>
          </div>
        )}
        <div className="flex justify-between">
          <dt className="text-muted-foreground">{shippingLabel}</dt>
          <dd className="tabular-nums">{shipping === null ? <span className="text-muted-foreground">Calculated at next step</span> : shipping === 0 ? "Free" : money(shipping)}</dd>
        </div>
        {(tax !== null || !taxIncluded) && (
          <div className="flex justify-between">
            <dt className="text-muted-foreground">{taxLabel ?? (taxIncluded ? "Includes tax" : "Estimated tax")}</dt>
            <dd className="tabular-nums">{tax === null ? <span className="text-muted-foreground">Calculated at next step</span> : money(tax)}</dd>
          </div>
        )}
        <div className="flex items-baseline justify-between border-t border-border pt-3">
          <dt className="text-base font-medium">Total</dt>
          <dd className="text-xl font-semibold tabular-nums">
            <span className="mr-1.5 align-middle text-xs font-normal text-muted-foreground">{currency}</span>
            {money(total)}
          </dd>
        </div>
      </dl>
    </div>
  );

  return (
    <section data-slot="order-summary" aria-labelledby={`${id}-title`} className={cn("rounded-xl border border-border bg-card p-5 text-card-foreground sm:p-6", className)} {...props}>
      {collapsible ? (
        <>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls={`${id}-body`}
            className="flex w-full cursor-pointer items-center justify-between gap-3 lg:pointer-events-none lg:cursor-default"
          >
            <h2 id={`${id}-title`} className="flex items-center gap-1.5 font-display text-lg font-semibold">
              <span className="lg:hidden">{open ? "Hide order summary" : "Show order summary"}</span>
              <span className="max-lg:hidden">Order summary</span>
              <ChevronDownIcon className={cn("size-4 transition-transform duration-150 lg:hidden", open && "rotate-180")} aria-hidden="true" />
            </h2>
            <span className="font-medium tabular-nums lg:hidden">{money(total)}</span>
          </button>
          <div id={`${id}-body`} className={cn("mt-5 lg:block", !open && "hidden")}>
            {body}
          </div>
        </>
      ) : (
        <>
          <h2 id={`${id}-title`} className="mb-5 font-display text-lg font-semibold">
            Order summary
          </h2>
          {body}
        </>
      )}
    </section>
  );
}

export { CheckoutSteps, OrderSummary, type CheckoutStepsProps, type OrderSummaryProps, type SummaryLine, type AppliedDiscount };
