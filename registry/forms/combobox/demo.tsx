import { useState } from "react";
import { ComboboxField, type ComboboxOption } from "@/registry/forms/combobox";
import type { Demo } from "@/registry/types";

const assignees: ComboboxOption[] = [
  { value: "priya", label: "Priya Raman", description: "Payments platform" },
  { value: "tomas", label: "Tomás Ibarra", description: "Billing infrastructure" },
  { value: "amara", label: "Amara Okafor", description: "Risk and fraud" },
  { value: "linh", label: "Linh Tran", description: "Design systems" },
  { value: "henrik", label: "Henrik Solberg", description: "Data engineering" },
  { value: "noor", label: "Noor Al-Farsi", description: "Customer success", disabled: true },
  { value: "mateo", label: "Mateo Quispe", description: "Mobile" },
];

const countries: ComboboxOption[] = [
  "Argentina", "Australia", "Austria", "Belgium", "Brazil", "Canada", "Chile", "Denmark", "Finland", "France",
  "Germany", "India", "Ireland", "Italy", "Japan", "Kenya", "Mexico", "Netherlands", "New Zealand", "Norway",
  "Poland", "Portugal", "Singapore", "South Africa", "Spain", "Sweden", "Switzerland", "United Kingdom", "United States",
].map((name) => ({ value: name.toLowerCase().replace(/\s+/g, "-"), label: name }));

function ReviewersDemo() {
  const [ids, setIds] = useState<string[]>(["priya", "linh"]);
  return (
    <div className="flex w-96 max-w-full flex-col gap-2">
      <ComboboxField
        multiple
        label="Reviewers"
        placeholder="Add a reviewer"
        options={assignees}
        value={ids}
        onValueChange={setIds}
        hint="Review request INV-2041 notifies everyone listed."
      />
      <p className="text-xs text-muted-foreground tabular-nums">{ids.length} selected</p>
    </div>
  );
}

function RequiredDemo() {
  const [country, setCountry] = useState<string | null>(null);
  return (
    <ComboboxField
      label="Country of incorporation"
      required
      placeholder="Search countries"
      options={countries}
      value={country}
      onValueChange={setCountry}
      error={country ? undefined : "Select the country on your certificate of incorporation."}
    />
  );
}

export const demos: Demo[] = [
  {
    name: "Searchable single select",
    description: "Type to filter, arrows to move, Enter to choose. The clear button appears once a value is set.",
    render: () => (
      <div className="w-72 max-w-full">
        <ComboboxField label="Country" placeholder="Search countries" options={countries} defaultValue="india" hint="Used for tax and invoice formatting." />
      </div>
    ),
  },
  {
    name: "With descriptions",
    render: () => (
      <div className="w-80 max-w-full">
        <ComboboxField label="Assignee" placeholder="Search teammates" options={assignees} emptyText="No teammate matches that name." />
      </div>
    ),
  },
  {
    name: "Multiple with chips",
    description: "Left Arrow from the start of the input moves into the chips; Backspace removes the focused chip.",
    render: () => <ReviewersDemo />,
  },
  {
    name: "Required with error",
    render: () => (
      <div className="w-72 max-w-full">
        <RequiredDemo />
      </div>
    ),
  },
  {
    name: "Disabled",
    render: () => (
      <div className="w-72 max-w-full">
        <ComboboxField label="Workspace owner" disabled options={assignees} defaultValue="tomas" hint="Transfer ownership from Settings." />
      </div>
    ),
  },
];
