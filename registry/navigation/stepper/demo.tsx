import { useState } from "react";
import { Button } from "@/registry/actions/button";
import type { Demo } from "@/registry/types";
import { Stepper, type StepperStep } from "@/registry/navigation/stepper";

const CHECKOUT: StepperStep[] = [
  { id: "cart", title: "Cart", description: "3 items" },
  { id: "shipping", title: "Shipping", description: "Lisbon, PT" },
  { id: "payment", title: "Payment", description: "Visa ••4417" },
  { id: "review", title: "Review" },
];

function CheckoutDemo() {
  const [step, setStep] = useState(1);
  const done = step >= CHECKOUT.length;
  return (
    <div className="w-full max-w-2xl space-y-6">
      <Stepper steps={CHECKOUT} current={step} onStepClick={setStep} />
      <div className="rounded-lg border bg-card p-5 text-sm" aria-live="polite">
        {done ? (
          <p className="font-medium">Order 88213 placed. A receipt for $482.30 is on its way to priya.raman@acmefreight.co.</p>
        ) : (
          <>
            <p className="font-display text-base font-semibold">{CHECKOUT[step].title}</p>
            <p className="mt-1 text-muted-foreground">Step {step + 1} of {CHECKOUT.length}. Completed steps above are buttons: click one to go back.</p>
          </>
        )}
      </div>
      <div className="flex justify-between">
        <Button variant="outline" disabled={step === 0} onClick={() => setStep((s) => Math.max(0, s - 1))}>
          Back
        </Button>
        {done ? (
          <Button variant="ghost" onClick={() => setStep(0)}>
            Start over
          </Button>
        ) : (
          <Button onClick={() => setStep((s) => s + 1)}>{step === CHECKOUT.length - 1 ? "Place order" : "Continue"}</Button>
        )}
      </div>
    </div>
  );
}

const ONBOARDING: StepperStep[] = [
  { id: "workspace", title: "Create workspace", description: "Lisbon Ops" },
  { id: "bank", title: "Connect bank account", description: "Plaid link expired. Reconnect to continue." },
  { id: "team", title: "Invite your team", description: "Add up to 10 seats", optional: true },
  { id: "import", title: "Import invoices", description: "CSV or QuickBooks" },
];

const BAR_STEPS: StepperStep[] = [
  { id: "details", title: "Company details" },
  { id: "tax", title: "Tax settings" },
  { id: "payouts", title: "Payout schedule" },
  { id: "confirm", title: "Confirm" },
];

function BarsDemo() {
  const [step, setStep] = useState(1);
  return (
    <div className="w-full max-w-sm space-y-5">
      <Stepper variant="bars" steps={BAR_STEPS} current={step} />
      <div className="flex justify-between">
        <Button variant="outline" size="sm" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>
          Back
        </Button>
        <Button size="sm" disabled={step === BAR_STEPS.length - 1} onClick={() => setStep((s) => s + 1)}>
          Next
        </Button>
      </div>
    </div>
  );
}

export const demos: Demo[] = [
  {
    name: "Checkout, horizontal",
    description: "Connectors fill as you advance. Completed steps are buttons for going back; below 640px only the current label shows.",
    layout: "padded",
    render: () => <CheckoutDemo />,
  },
  {
    name: "Vertical with error and optional step",
    description: "A step with a problem keeps its place and turns destructive, with the reason in its description.",
    render: () => (
      <div className="w-full max-w-sm">
        <Stepper steps={ONBOARDING} current={1} errorIndex={1} orientation="vertical" />
      </div>
    ),
  },
  {
    name: "Compact bars",
    description: "A segmented bar with a Step X of Y caption: the small-screen choice for long forms.",
    render: () => <BarsDemo />,
  },
];
