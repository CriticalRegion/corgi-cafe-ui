import { useState } from "react";
import { Checkbox, CheckboxField, CheckboxGroupField, RadioGroupField } from "@/registry/forms/checkbox-radio";
import { Button } from "@/registry/actions/button";
import type { Demo } from "@/registry/types";

function NotificationPrefs() {
  const [value, setValue] = useState<string[]>(["invoice-paid", "payout"]);
  return (
    <CheckboxGroupField
      legend="Email me when"
      hint="Sent to priya.raman@northwind.co"
      value={value}
      onValueChange={setValue}
      options={[
        { value: "invoice-paid", label: "An invoice is paid", description: "One email per payment, grouped hourly." },
        { value: "payout", label: "A payout lands", description: "Includes the bank reference." },
        { value: "dispute", label: "A customer opens a dispute", description: "Responses are due within 7 days." },
        { value: "digest", label: "Weekly summary", disabled: true, description: "Unavailable on the Starter plan." },
      ]}
    />
  );
}

function Terms() {
  const [accepted, setAccepted] = useState(false);
  const [tried, setTried] = useState(false);
  return (
    <div className="flex w-80 max-w-full flex-col items-start gap-4">
      <CheckboxField
        label="I accept the data processing agreement"
        description="Required before connecting a bank feed."
        checked={accepted}
        onCheckedChange={setAccepted}
        error={tried && !accepted ? "Accept the agreement to continue." : undefined}
      />
      <Button onClick={() => setTried(true)}>Connect bank feed</Button>
    </div>
  );
}

function SelectAll() {
  const [items, setItems] = useState([true, false, true]);
  const names = ["Q3 statement.pdf", "Payout report.csv", "VAT return.xlsx"];
  const all = items.every(Boolean);
  const some = items.some(Boolean);
  return (
    <div className="flex w-72 flex-col gap-3 rounded-lg border border-border bg-card p-4">
      <label className="flex cursor-pointer items-center gap-3 text-sm font-medium">
        <Checkbox
          checked={all}
          indeterminate={some && !all}
          onCheckedChange={(next) => setItems(items.map(() => next))}
          aria-label="Select all files"
        />
        {items.filter(Boolean).length} of {items.length} selected
      </label>
      <div className="flex flex-col gap-2 border-t border-border pt-3">
        {names.map((name, index) => (
          <label key={name} className="flex cursor-pointer items-center gap-3 text-sm">
            <Checkbox checked={items[index]} onCheckedChange={(next) => setItems(items.map((v, i) => (i === index ? next : v)))} />
            {name}
          </label>
        ))}
      </div>
    </div>
  );
}

export const demos: Demo[] = [
  {
    name: "Radio group with descriptions",
    description: "Arrow keys move and select; Tab leaves the group. The legend names the group for screen readers.",
    render: () => (
      <div className="w-96 max-w-full">
        <RadioGroupField
          legend="Billing cycle"
          defaultValue="annual"
          options={[
            { value: "monthly", label: "Monthly", description: "$29 per seat, cancel any time." },
            { value: "annual", label: "Annual", description: "$24 per seat, billed once a year. Save 17%." },
            { value: "invoice", label: "Annual by invoice", description: "Net 30 terms for teams of 25 or more.", disabled: true },
          ]}
        />
      </div>
    ),
  },
  {
    name: "Checkbox group",
    render: () => (
      <div className="w-96 max-w-full">
        <NotificationPrefs />
      </div>
    ),
  },
  {
    name: "Single checkbox with error",
    description: "Press the button without ticking to see the error and aria-invalid.",
    render: () => <Terms />,
  },
  {
    name: "Indeterminate select-all",
    render: () => <SelectAll />,
  },
  {
    name: "Inline radios, required error",
    render: () => (
      <div className="w-96 max-w-full">
        <RadioGroupField
          inline
          required
          legend="Invoice currency"
          hint="Cannot be changed after the first invoice is sent."
          options={[
            { value: "gbp", label: "GBP" },
            { value: "eur", label: "EUR" },
            { value: "usd", label: "USD" },
          ]}
          error="Choose the currency your customers will pay in."
        />
      </div>
    ),
  },
];
