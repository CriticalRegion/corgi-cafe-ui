import { useState } from "react";
import { Button } from "@/registry/actions/button";
import { CheckoutSteps, OrderSummary, type AppliedDiscount, type SummaryLine } from "@/registry/commerce/checkout-summary";
import type { Demo } from "@/registry/types";

// Demo photos from Unsplash (Unsplash licence).
const img = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=160&h=160&q=70`;

const lines: SummaryLine[] = [
  { id: "1", title: "Oda stoneware mug", variant: "Oat glaze", image: img("1514228742587-6b1558fcca3d"), price: 28, quantity: 2 },
  { id: "2", title: "Hollis bud vase, pair", variant: "Slate · 18 cm", image: img("1565193566173-7a0ee3dbe261"), price: 36, quantity: 1 },
  { id: "3", title: "Tamsin side plates, set of 4", variant: "Speckled", image: img("1578749556568-bc2c40e68b61"), price: 54, quantity: 1 },
];

const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms));
const steps = ["Bag", "Delivery", "Payment", "Review"];

function Checkout({ startStep = 1, startDiscount = null }: { startStep?: number; startDiscount?: AppliedDiscount | null }) {
  const [step, setStep] = useState(startStep);
  const [discount, setDiscount] = useState<AppliedDiscount | null>(startDiscount);
  return (
    <div className="grid w-full max-w-5xl gap-8 lg:grid-cols-[minmax(0,1fr)_24rem]">
      <div>
        <CheckoutSteps steps={steps} current={step} onStepClick={setStep} />
        <div className="mt-8 rounded-xl border border-dashed border-border p-6 text-sm text-muted-foreground">
          <p className="font-medium text-foreground">{steps[step]}</p>
          <p className="mt-1">Your {steps[step].toLowerCase()} form goes here.</p>
          <div className="mt-6 flex gap-2">
            {step > 0 && (
              <Button variant="ghost" onClick={() => setStep(step - 1)}>
                Back
              </Button>
            )}
            {step < steps.length - 1 && <Button onClick={() => setStep(step + 1)}>Continue to {steps[step + 1].toLowerCase()}</Button>}
          </div>
        </div>
      </div>
      <OrderSummary
        className="lg:sticky lg:top-6 lg:self-start"
        lines={lines}
        shipping={step >= 2 ? 0 : null}
        shippingLabel={step >= 2 ? "Royal Mail Tracked 48" : "Delivery"}
        tax={discount ? 21.9 : 24.33}
        taxLabel="Includes VAT (20%)"
        discount={discount}
        collapsible
        onApplyDiscount={async (code) => {
          await wait(800);
          if (code !== "STUDIO10") throw new Error(`${code} isn't a valid code, or it has expired.`);
          const d = { code, amount: 14.6, label: "10% off" };
          setDiscount(d);
          return d;
        }}
        onRemoveDiscount={() => setDiscount(null)}
      />
    </div>
  );
}

export const demos: Demo[] = [
  {
    name: "Delivery step",
    description: "Try STUDIO10, or any other code for the error. Completed steps are clickable.",
    layout: "padded",
    render: () => <Checkout />,
  },
  {
    name: "Payment, code applied",
    layout: "padded",
    render: () => <Checkout startStep={2} startDiscount={{ code: "STUDIO10", amount: 14.6, label: "10% off" }} />,
  },
  {
    name: "US tax on top",
    description: "taxIncluded=false adds tax to the total and labels it as estimated.",
    render: () => (
      <OrderSummary className="w-full max-w-sm" lines={lines.slice(0, 2)} currency="USD" locale="en-US" shipping={8} tax={7.21} taxIncluded={false} />
    ),
  },
];
