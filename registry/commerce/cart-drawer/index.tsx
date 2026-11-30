// Cart drawer — adapted from Next.js Commerce "components/cart/modal.tsx" and
// "edit-item-quantity-button.tsx" (MIT, https://github.com/vercel/commerce). Changes: Radix Dialog
// (unified radix-ui) instead of Headless UI, Motion slide-in that becomes a fade under reduced
// motion, a free-shipping progress line, quantity steppers with min/max and per-line pending
// state, remove, subtotal/shipping/total rows, a checkout button with loading, a friendly empty
// state, and an inline CartPanel export for pages that show the cart without a drawer.
import * as React from "react";
import { AnimatePresence, motion, useReducedMotionConfig } from "motion/react";
import { Dialog } from "radix-ui";
import { LoaderCircleIcon, MinusIcon, PlusIcon, ShoppingBagIcon, XIcon } from "lucide-react";
import { duration, ease } from "@/lib/motion";
import { cn } from "@/lib/utils";

type CartLine = {
  id: string;
  title: string;
  /** Variant summary, e.g. "Oat / M". */
  variant?: string;
  image: string;
  href?: string;
  /** Unit price. */
  price: number;
  quantity: number;
  /** Max purchasable (stock). */
  max?: number;
};

type CartPanelProps = {
  lines: CartLine[];
  onQuantityChange: (id: string, quantity: number) => void;
  onRemove: (id: string) => void;
  onCheckout: () => void;
  /** Line ids with an update in flight: their stepper is disabled and shows a spinner. */
  pending?: string[];
  checkingOut?: boolean;
  currency?: string;
  locale?: string;
  /** Free-shipping threshold in the same currency. Omit to hide the progress line. */
  freeShippingAt?: number;
  /** Shipping text or amount when below the threshold. */
  shipping?: number | string;
  onContinueShopping?: () => void;
  /** Line under "Your bag is empty": a reason to keep shopping. */
  emptyText?: React.ReactNode;
  /** Small print under the totals (taxes, duties). */
  totalsNote?: React.ReactNode;
  /** Rendered in the header. Pass Dialog.Title inside the drawer so the dialog is labelled. */
  heading?: React.ReactNode;
  closeButton?: React.ReactNode;
  className?: string;
};

function useMoney(currency: string, locale: string) {
  return React.useMemo(() => {
    const f = new Intl.NumberFormat(locale, { style: "currency", currency });
    return (n: number) => f.format(n);
  }, [currency, locale]);
}

function CartPanel({
  lines,
  onQuantityChange,
  onRemove,
  onCheckout,
  pending = [],
  checkingOut = false,
  currency = "GBP",
  locale = "en-GB",
  freeShippingAt,
  shipping = "Calculated at checkout",
  onContinueShopping,
  emptyText = "Anything you add will wait here while you browse.",
  totalsNote = "Taxes included where applicable.",
  heading,
  closeButton,
  className,
}: CartPanelProps) {
  const money = useMoney(currency, locale);
  const count = lines.reduce((n, l) => n + l.quantity, 0);
  const subtotal = lines.reduce((n, l) => n + l.price * l.quantity, 0);
  const free = freeShippingAt !== undefined && subtotal >= freeShippingAt;
  const shippingCost = free ? 0 : typeof shipping === "number" ? shipping : null;
  const total = subtotal + (shippingCost ?? 0);

  return (
    <div data-slot="cart-panel" className={cn("flex h-full flex-col bg-card text-card-foreground", className)}>
      <header className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
        <div className="flex items-baseline gap-2">
          {heading ?? <h2 className="font-display text-lg font-semibold">Your bag</h2>}
          {count > 0 && <span className="text-sm text-muted-foreground">{count} {count === 1 ? "item" : "items"}</span>}
        </div>
        {closeButton}
      </header>

      {lines.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 px-8 py-16 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <ShoppingBagIcon className="size-5" aria-hidden="true" />
          </span>
          <p className="font-medium">Your bag is empty</p>
          <p className="text-sm text-muted-foreground">{emptyText}</p>
          {onContinueShopping && (
            <button type="button" onClick={onContinueShopping} className="mt-2 cursor-pointer text-sm font-medium text-primary underline-offset-4 hover:underline">
              Continue shopping
            </button>
          )}
        </div>
      ) : (
        <>
          {freeShippingAt !== undefined && (
            <div className="border-b border-border px-5 py-3 text-sm" aria-live="polite">
              <p>
                {free ? (
                  <span className="text-success">You've unlocked free delivery.</span>
                ) : (
                  <>
                    <span className="font-medium">{money(freeShippingAt - subtotal)}</span> away from free delivery
                  </>
                )}
              </p>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                <div
                  className={cn("h-full rounded-full transition-[width] duration-300 ease-standard", free ? "bg-success" : "bg-primary")}
                  style={{ width: `${Math.min(100, (subtotal / freeShippingAt) * 100)}%` }}
                />
              </div>
            </div>
          )}

          <ul className="flex-1 divide-y divide-border overflow-y-auto px-5" aria-label="Items in your bag">
            {lines.map((l) => {
              const busy = pending.includes(l.id);
              return (
                <li key={l.id} className="flex gap-4 py-4">
                  <img src={l.image} alt="" className="size-20 shrink-0 rounded-md bg-muted object-cover" />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {l.href ? (
                            <a href={l.href} className="hover:underline hover:underline-offset-4">
                              {l.title}
                            </a>
                          ) : (
                            l.title
                          )}
                        </p>
                        {l.variant && <p className="text-sm text-muted-foreground">{l.variant}</p>}
                      </div>
                      <p className="shrink-0 text-sm tabular-nums">{money(l.price * l.quantity)}</p>
                    </div>
                    <div className="mt-auto flex items-center gap-3 pt-2">
                      <div
                        role="group"
                        aria-label={`Quantity of ${l.title}`}
                        aria-busy={busy || undefined}
                        className="flex h-8 items-center rounded-full border border-input"
                      >
                        <button
                          type="button"
                          onClick={() => onQuantityChange(l.id, l.quantity - 1)}
                          disabled={busy || l.quantity <= 1}
                          aria-label={`Decrease quantity of ${l.title}`}
                          className="flex size-8 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <MinusIcon className="size-3.5" aria-hidden="true" />
                        </button>
                        <span className="w-6 text-center text-sm tabular-nums" aria-live="polite">
                          {busy ? <LoaderCircleIcon className="mx-auto size-3.5 animate-spin" aria-label="Updating" /> : l.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onQuantityChange(l.id, l.quantity + 1)}
                          disabled={busy || (l.max !== undefined && l.quantity >= l.max)}
                          aria-label={`Increase quantity of ${l.title}`}
                          className="flex size-8 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <PlusIcon className="size-3.5" aria-hidden="true" />
                        </button>
                      </div>
                      {l.max !== undefined && l.quantity >= l.max ? (
                        <span className="text-xs text-muted-foreground">Max {l.max}</span>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => onRemove(l.id)}
                        disabled={busy}
                        className="ml-auto cursor-pointer text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground disabled:opacity-40"
                      >
                        Remove<span className="sr-only"> {l.title}</span>
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          <footer className="border-t border-border px-5 py-4">
            <dl className="space-y-1.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Subtotal</dt>
                <dd className="tabular-nums">{money(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Delivery</dt>
                <dd className="tabular-nums">{free ? "Free" : shippingCost !== null ? money(shippingCost) : shipping}</dd>
              </div>
              <div className="flex justify-between border-t border-border pt-2 text-base font-medium">
                <dt>Total</dt>
                <dd className="tabular-nums">{money(total)}</dd>
              </div>
            </dl>
            {totalsNote && <p className="mt-1 text-xs text-muted-foreground">{totalsNote}</p>}
            <button
              type="button"
              onClick={onCheckout}
              disabled={checkingOut || pending.length > 0}
              aria-busy={checkingOut || undefined}
              className="mt-4 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-primary text-sm font-medium text-primary-foreground shadow-raised transition-colors duration-150 hover:bg-primary/90 disabled:cursor-progress disabled:opacity-80"
            >
              {checkingOut && <LoaderCircleIcon className="size-4 animate-spin" aria-hidden="true" />}
              {checkingOut ? "Opening secure checkout…" : "Checkout"}
            </button>
          </footer>
        </>
      )}
    </div>
  );
}

type CartDrawerProps = CartPanelProps & {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The element that opens the drawer, e.g. a bag button with a count. */
  trigger?: React.ReactNode;
};

function CartDrawer({ open, onOpenChange, trigger, ...panel }: CartDrawerProps) {
  const reduce = useReducedMotionConfig();
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      {trigger && <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>}
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <motion.div
                className="fixed inset-0 z-50 bg-foreground/35 dark:bg-background/75"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: duration.base }}
              />
            </Dialog.Overlay>
            <Dialog.Content asChild forceMount aria-describedby={undefined}>
              <motion.div
                className="fixed inset-y-0 right-0 z-50 w-full max-w-md shadow-overlay outline-none sm:border-l sm:border-border"
                initial={reduce ? { opacity: 0 } : { x: "100%" }}
                animate={reduce ? { opacity: 1 } : { x: 0 }}
                exit={reduce ? { opacity: 0 } : { x: "100%" }}
                transition={{ duration: reduce ? duration.fast : duration.slow, ease: ease.emphasized }}
              >
                <CartPanel
                  {...panel}
                  heading={<Dialog.Title className="font-display text-lg font-semibold">Your bag</Dialog.Title>}
                  closeButton={
                    <Dialog.Close
                      aria-label="Close bag"
                      className="flex size-9 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
                    >
                      <XIcon className="size-4" aria-hidden="true" />
                    </Dialog.Close>
                  }
                  onContinueShopping={panel.onContinueShopping ?? (() => onOpenChange(false))}
                />
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}

export { CartDrawer, CartPanel, type CartDrawerProps, type CartPanelProps, type CartLine };
