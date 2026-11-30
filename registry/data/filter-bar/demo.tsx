import { useState } from "react";
import { FilterBar, applyFilters, type ActiveFilter, type FilterField } from "@/registry/data/filter-bar";
import type { Demo } from "@/registry/types";

const fields: FilterField[] = [
  {
    id: "status",
    label: "Status",
    options: [
      { value: "Paid", label: "Paid" },
      { value: "Pending", label: "Pending" },
      { value: "Overdue", label: "Overdue" },
    ],
  },
  {
    id: "owner",
    label: "Owner",
    options: [
      { value: "Priya Raman", label: "Priya Raman" },
      { value: "Tomás Ibarra", label: "Tomás Ibarra" },
      { value: "Amara Okafor", label: "Amara Okafor" },
    ],
  },
  {
    id: "region",
    label: "Region",
    options: [
      { value: "EMEA", label: "Europe, Middle East and Africa" },
      { value: "AMER", label: "Americas" },
      { value: "APAC", label: "Asia Pacific" },
    ],
  },
];

const rows = [
  { id: "INV-2041", client: "Northwind Freight", status: "Paid", owner: "Priya Raman", region: "EMEA" },
  { id: "INV-2042", client: "Harbourline Studio", status: "Pending", owner: "Tomás Ibarra", region: "AMER" },
  { id: "INV-2043", client: "Kestrel Analytics", status: "Overdue", owner: "Priya Raman", region: "EMEA" },
  { id: "INV-2046", client: "Meridian Health Co-op", status: "Pending", owner: "Amara Okafor", region: "AMER" },
  { id: "INV-2048", client: "Orchard Lane Dental", status: "Overdue", owner: "Tomás Ibarra", region: "APAC" },
  { id: "INV-2049", client: "Vantage Robotics", status: "Paid", owner: "Amara Okafor", region: "AMER" },
];

function Live() {
  const [filters, setFilters] = useState<ActiveFilter[]>([
    { field: "status", value: "Overdue" },
    { field: "owner", value: "Priya Raman" },
  ]);
  const shown = applyFilters(rows, filters);
  return (
    <div className="grid w-full max-w-2xl gap-4">
      <FilterBar fields={fields} filters={filters} onChange={setFilters} resultCount={shown.length} resultNoun="invoices" />
      <ul className="divide-y divide-border rounded-xl border border-border bg-card shadow-raised">
        {shown.length === 0 ? (
          <li className="px-4 py-8 text-center text-sm text-muted-foreground">No invoices match these filters.</li>
        ) : (
          shown.map((r) => (
            <li key={r.id} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
              <span className="min-w-0 truncate font-medium text-foreground">{r.client}</span>
              <span className="shrink-0 text-muted-foreground">{r.id} · {r.status}</span>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}

export const demos: Demo[] = [
  {
    name: "Filtering a list",
    description: "Add filter opens a menu with a sub-menu per field. Chips remove with the x; picking the same option again also clears it.",
    layout: "padded",
    render: () => <Live />,
  },
  {
    name: "Empty and disabled",
    layout: "padded",
    render: () => (
      <div className="grid gap-4">
        <FilterBar fields={fields} filters={[]} onChange={() => {}} />
        <FilterBar fields={fields} filters={[{ field: "region", value: "EMEA" }]} onChange={() => {}} disabled />
      </div>
    ),
  },
];
