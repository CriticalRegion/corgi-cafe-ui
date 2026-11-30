import { useState } from "react";
import { Button } from "@/registry/actions/button";
import type { Demo } from "@/registry/types";
import { FieldInput, FormField, type FieldState } from "./index";

function States() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <FormField label="Work email" hint="We send invoices from this address." required>
        {(p) => <FieldInput {...p} type="email" defaultValue="priya.raman@northwind-logistics.com" />}
      </FormField>
      <FormField label="Invoice number" state="error" message="INV-2041 already exists. Use INV-2042 or the next free number." required>
        {(p) => <FieldInput {...p} defaultValue="INV-2041" />}
      </FormField>
      <FormField label="Payment terms (days)" state="warning" message="Net 90 is unusual for this customer. Their average is net 30." optional>
        {(p) => <FieldInput {...p} state="warning" inputMode="numeric" defaultValue="90" />}
      </FormField>
      <FormField label="Subdomain" state="success" message="tidewater is available.">
        {(p) => <FieldInput {...p} state="success" defaultValue="tidewater" />}
      </FormField>
    </div>
  );
}

function validate(email: string): { state: FieldState; message?: string } {
  if (!email) return { state: "default" };
  if (!email.includes("@")) return { state: "error", message: "Add an @ and a domain, like name@company.com." };
  if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(email)) return { state: "error", message: "That domain looks incomplete. Check for a missing .com." };
  if (/@(gmail|yahoo|outlook)\./i.test(email)) return { state: "warning", message: "Personal address. Invoices sent from it may land in spam." };
  return { state: "success", message: "Looks good." };
}

function Live() {
  const [value, setValue] = useState("priya@northwind");
  const [touched, setTouched] = useState(true);
  const v = touched ? validate(value) : { state: "default" as FieldState };
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <FormField label="Billing email" hint="Validates when you leave the field, then as you type." state={v.state} message={v.message} required>
        {(p) => (
          <FieldInput
            {...p}
            type="email"
            state={v.state}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onBlur={() => setTouched(true)}
            autoComplete="off"
          />
        )}
      </FormField>
      <p className="text-xs text-muted-foreground">Try: priya@northwind.com, a gmail.com address, or clear it.</p>
    </div>
  );
}

function Submit() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const next: Record<string, string> = {};
    if (!String(data.get("amount") ?? "").trim()) next.amount = "Enter the amount in USD, for example 1,250.00.";
    if (!String(data.get("payee") ?? "").trim()) next.payee = "Choose who should be paid.";
    setErrors(next);
    setDone(Object.keys(next).length === 0);
  };
  return (
    <form onSubmit={onSubmit} noValidate className="flex w-full max-w-sm flex-col gap-4 rounded-lg border bg-card p-5">
      <FormField label="Payee" state={errors.payee ? "error" : "default"} message={errors.payee} required>
        {(p) => <FieldInput {...p} name="payee" placeholder="Harbourline Freight" />}
      </FormField>
      <FormField label="Amount (USD)" state={errors.amount ? "error" : "default"} message={errors.amount} required>
        {(p) => <FieldInput {...p} name="amount" inputMode="decimal" placeholder="0.00" />}
      </FormField>
      <div className="flex items-center gap-3">
        <Button type="submit">Schedule payment</Button>
        {done && <span className="text-xs text-success">Scheduled for 2 Apr.</span>}
      </div>
    </form>
  );
}

export const demos: Demo[] = [
  { name: "Four states", description: "Hint, error, warning and success. Border, icon and words all change.", render: () => <States /> },
  { name: "Validate on blur, fix on type", render: () => <Live /> },
  { name: "Submit with missing fields", description: "Submit empty: messages appear without stealing focus from the button.", render: () => <Submit /> },
];
