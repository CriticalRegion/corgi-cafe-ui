import { useState } from "react";
import { SelectField, type SelectGroupDef, type SelectOption } from "@/registry/forms/select";
import type { Demo } from "@/registry/types";

const regions: SelectOption[] = [
  { value: "us-east-1", label: "US East (N. Virginia)" },
  { value: "eu-west-2", label: "EU West (London)" },
  { value: "eu-central-1", label: "EU Central (Frankfurt)" },
  { value: "ap-south-1", label: "Asia Pacific (Mumbai)" },
  { value: "ap-southeast-2", label: "Asia Pacific (Sydney)" },
  { value: "sa-east-1", label: "South America (Sao Paulo)", disabled: true },
];

const roles: SelectGroupDef[] = [
  {
    label: "Workspace",
    options: [
      { value: "owner", label: "Owner", description: "Billing, members and deletion" },
      { value: "admin", label: "Admin", description: "Manage projects and members" },
      { value: "member", label: "Member", description: "Create and edit projects" },
    ],
  },
  {
    label: "Limited",
    options: [
      { value: "viewer", label: "Viewer", description: "Read-only access" },
      { value: "billing", label: "Billing contact", description: "Invoices and payment methods only" },
    ],
  },
];

function RequiredError() {
  const [value, setValue] = useState<string | null>(null);
  return (
    <SelectField
      label="Payout currency"
      required
      placeholder="Choose a currency"
      options={[
        { value: "gbp", label: "GBP - British pound" },
        { value: "eur", label: "EUR - Euro" },
        { value: "usd", label: "USD - US dollar" },
      ]}
      value={value}
      onValueChange={setValue}
      hint="Payouts are converted at the daily rate."
      error={value ? undefined : "Pick a currency before connecting a bank account."}
    />
  );
}

export const demos: Demo[] = [
  {
    name: "Default with hint",
    description: "Arrow keys or typing opens it and jumps by first letter. One option is disabled.",
    render: () => (
      <div className="w-72 max-w-full">
        <SelectField label="Deployment region" options={regions} defaultValue="eu-west-2" hint="Data stays in this region." />
      </div>
    ),
  },
  {
    name: "Groups with descriptions",
    render: () => (
      <div className="w-80 max-w-full">
        <SelectField label="Role for Tomás Ibarra" options={roles} placeholder="Choose a role" defaultValue="member" />
      </div>
    ),
  },
  {
    name: "Required with error",
    description: "Invalid until a value is chosen; the message replaces the hint.",
    render: () => (
      <div className="w-72 max-w-full">
        <RequiredError />
      </div>
    ),
  },
  {
    name: "Disabled and optional",
    render: () => (
      <div className="flex w-72 max-w-full flex-col gap-5">
        <SelectField label="Time zone" optional options={[{ value: "utc", label: "UTC" }, { value: "ist", label: "India Standard Time" }]} placeholder="Match my device" />
        <SelectField label="Billing country" disabled options={[{ value: "gb", label: "United Kingdom" }]} defaultValue="gb" hint="Contact support to change." />
      </div>
    ),
  },
];
