import { useState } from "react";
import { TextField } from "@/registry/forms/text-field";
import type { Demo } from "@/registry/types";

function EmailValidation() {
  const [email, setEmail] = useState("priya.raman@northwind");
  const [touched, setTouched] = useState(true);
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
  const error = touched && !valid ? (email ? "Enter a full address, like priya@northwind.co" : "Billing email is required") : undefined;
  return (
    <TextField
      label="Billing email"
      type="email"
      required
      autoComplete="email"
      placeholder="finance@company.com"
      hint="Invoices and failed-payment notices go here."
      error={error}
      value={email}
      onChange={(event) => setEmail(event.target.value)}
      onBlur={() => setTouched(true)}
    />
  );
}

function BioWithCount() {
  const [bio, setBio] = useState("Staff engineer on the payments platform. Previously rebuilt the invoicing pipeline at Halden Freight.");
  return (
    <TextField
      multiline
      label="Short bio"
      optional
      hint="Shown on your public profile and in review requests."
      maxLength={160}
      showCount
      minRows={2}
      maxRows={6}
      value={bio}
      onChange={(event) => setBio(event.target.value)}
    />
  );
}

export const demos: Demo[] = [
  {
    name: "Label, hint and optional",
    description: "The label is bound to the input, the hint is its aria-description. Click the label to focus.",
    render: () => (
      <div className="flex w-80 max-w-full flex-col gap-5">
        <TextField label="Workspace name" placeholder="Northwind Logistics" defaultValue="Northwind Logistics" hint="Visible to everyone you invite." />
        <TextField label="Tax ID" optional placeholder="e.g. GB 214 8830 71" hint="Printed on invoices when set." />
      </div>
    ),
  },
  {
    name: "Validation error",
    description: "Edit the address. The error appears on blur, sets aria-invalid and replaces the hint.",
    render: () => (
      <div className="w-80 max-w-full">
        <EmailValidation />
      </div>
    ),
  },
  {
    name: "Autosizing textarea with count",
    description: "Grows from 2 to 6 rows then scrolls. The counter warns at 90% and a screen reader hears it only then.",
    render: () => (
      <div className="w-96 max-w-full">
        <BioWithCount />
      </div>
    ),
  },
  {
    name: "Disabled, read-only and error",
    render: () => (
      <div className="flex w-80 max-w-full flex-col gap-5">
        <TextField label="Account ID" readOnly defaultValue="acct_9F3kQ2xLm8" hint="Read-only. Quote this when contacting support." />
        <TextField label="Region" disabled defaultValue="eu-west-2 (London)" hint="Locked after the first deploy." />
        <TextField label="Subdomain" defaultValue="northwind--staging" error="Subdomains cannot contain consecutive hyphens." />
      </div>
    ),
  },
];
