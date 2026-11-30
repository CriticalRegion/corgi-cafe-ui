import { CheckIcon, TriangleAlertIcon } from "lucide-react";
import { StatusBadge, statusTone } from "@/registry/data/status-badge";
import type { Demo } from "@/registry/types";

const invoices = [
  { no: "INV-2041", client: "Northwind Freight", status: "Paid", amount: "$12,480.00" },
  { no: "INV-2042", client: "Harbourline Studio", status: "Pending", amount: "$3,215.50" },
  { no: "INV-2043", client: "Tomás Ibarra Design", status: "Overdue", amount: "$890.00" },
  { no: "INV-2044", client: "Kestrel Analytics", status: "Draft", amount: "$5,600.00" },
  { no: "INV-2045", client: "Priya Raman Consulting", status: "Scheduled", amount: "$1,750.00" },
];

export const demos: Demo[] = [
  {
    name: "Tones",
    description: "Six tones on soft backgrounds. Text always carries the meaning; the dot only reinforces it.",
    render: () => (
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge tone="success">Paid</StatusBadge>
        <StatusBadge tone="warning">Pending</StatusBadge>
        <StatusBadge tone="danger">Overdue</StatusBadge>
        <StatusBadge tone="info">Scheduled</StatusBadge>
        <StatusBadge tone="primary">New</StatusBadge>
        <StatusBadge tone="neutral">Draft</StatusBadge>
      </div>
    ),
  },
  {
    name: "Icons, live, outline and sizes",
    render: () => (
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge tone="success" icon={<CheckIcon />}>Verified</StatusBadge>
        <StatusBadge tone="danger" icon={<TriangleAlertIcon />}>2 checks failing</StatusBadge>
        <StatusBadge tone="info" live>Syncing</StatusBadge>
        <StatusBadge tone="success" live>Live</StatusBadge>
        <StatusBadge tone="warning" outline>In review</StatusBadge>
        <StatusBadge tone="neutral" size="sm">Beta</StatusBadge>
        <StatusBadge tone="primary" size="sm" dot={false}>v2.4</StatusBadge>
      </div>
    ),
  },
  {
    name: "In a list",
    description: "statusTone maps workflow words to tones so Paid is always green and Overdue always red.",
    layout: "padded",
    render: () => (
      <ul className="w-full max-w-md divide-y divide-border rounded-xl border border-border bg-card shadow-raised">
        {invoices.map((i) => (
          <li key={i.no} className="flex items-center gap-3 px-4 py-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-foreground">{i.client}</p>
              <p className="text-xs text-muted-foreground">{i.no}</p>
            </div>
            <span className="text-sm tabular-nums text-foreground">{i.amount}</span>
            <StatusBadge tone={statusTone[i.status.toLowerCase()]} className="w-24 justify-center">{i.status}</StatusBadge>
          </li>
        ))}
      </ul>
    ),
  },
];
