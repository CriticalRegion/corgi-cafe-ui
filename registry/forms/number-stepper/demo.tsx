import { useState } from "react";
import { NumberStepper } from "@/registry/forms/number-stepper";
import type { Demo } from "@/registry/types";

function SeatsDemo() {
  const [seats, setSeats] = useState<number | null>(12);
  const total = (seats ?? 0) * 24;
  return (
    <div className="flex w-72 max-w-full flex-col gap-3">
      <NumberStepper
        label="Seats"
        min={1}
        max={250}
        value={seats}
        onValueChange={setSeats}
        hint="Shift + arrow keys change it by 10."
        largeStep={10}
      />
      <p className="text-sm text-muted-foreground">
        Billed annually: <span className="font-medium tabular-nums text-foreground">${total.toLocaleString("en-US")}</span> / month
      </p>
    </div>
  );
}

function QuantityError() {
  const [qty, setQty] = useState<number | null>(240);
  const over = (qty ?? 0) > 200;
  return (
    <NumberStepper
      label="Units to ship"
      min={0}
      max={500}
      value={qty}
      onValueChange={setQty}
      error={over ? "The Rotterdam warehouse holds 200 units per pallet run." : undefined}
      suffix="units"
    />
  );
}

export const demos: Demo[] = [
  {
    name: "Seat count",
    description: "Hold the + button to repeat. ArrowUp/Down step by 1, Shift + arrows by 10, Home/End jump to the limits.",
    render: () => <SeatsDemo />,
  },
  {
    name: "Currency and decimals",
    render: () => (
      <div className="flex w-72 max-w-full flex-col gap-5">
        <NumberStepper
          label="Credit limit"
          defaultValue={5000}
          step={250}
          min={0}
          format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
          hint="Applies to the next billing cycle."
        />
        <NumberStepper
          label="Late fee"
          defaultValue={0.015}
          step={0.0025}
          min={0}
          max={0.1}
          format={{ style: "percent", minimumFractionDigits: 2 }}
          optional
        />
      </div>
    ),
  },
  {
    name: "Error and disabled",
    render: () => (
      <div className="flex w-72 max-w-full flex-col gap-5">
        <QuantityError />
        <NumberStepper label="Retention (days)" disabled defaultValue={90} hint="Managed by your administrator." />
      </div>
    ),
  },
  {
    name: "Empty",
    description: "No value until the user types or steps; required.",
    render: () => (
      <div className="w-72 max-w-full">
        <NumberStepper label="Guests" required min={1} max={12} hint="Between 1 and 12." />
      </div>
    ),
  },
];
