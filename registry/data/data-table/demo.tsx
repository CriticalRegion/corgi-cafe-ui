import { useState } from "react";
import { DownloadIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { Button } from "@/registry/actions/button";
import { StatusBadge, statusTone } from "@/registry/data/status-badge";
import { DataTable, createColumnHelper, features } from "@/registry/data/data-table";
import type { Demo } from "@/registry/types";

interface Invoice {
  id: string;
  client: string;
  owner: string;
  status: "Paid" | "Pending" | "Overdue" | "Draft";
  issued: string;
  amount: number;
}

const invoices: Invoice[] = [
  { id: "INV-2041", client: "Northwind Freight", owner: "Priya Raman", status: "Paid", issued: "2026-11-03", amount: 12480 },
  { id: "INV-2042", client: "Harbourline Studio", owner: "Tomás Ibarra", status: "Pending", issued: "2026-11-05", amount: 3215.5 },
  { id: "INV-2043", client: "Kestrel Analytics", owner: "Priya Raman", status: "Overdue", issued: "2026-10-12", amount: 890 },
  { id: "INV-2044", client: "Bluefin Logistics", owner: "Amara Okafor", status: "Draft", issued: "2026-11-18", amount: 5600 },
  { id: "INV-2045", client: "Alder & Finch LLP", owner: "Tomás Ibarra", status: "Paid", issued: "2026-11-07", amount: 1750 },
  { id: "INV-2046", client: "Meridian Health Co-op", owner: "Amara Okafor", status: "Pending", issued: "2026-11-11", amount: 8920.75 },
  { id: "INV-2047", client: "Sable Coffee Roasters", owner: "Priya Raman", status: "Paid", issued: "2026-11-14", amount: 642.3 },
  { id: "INV-2048", client: "Orchard Lane Dental", owner: "Tomás Ibarra", status: "Overdue", issued: "2026-10-02", amount: 2100 },
  { id: "INV-2049", client: "Vantage Robotics", owner: "Amara Okafor", status: "Paid", issued: "2026-11-19", amount: 24300 },
  { id: "INV-2050", client: "Lumen Press", owner: "Priya Raman", status: "Pending", issued: "2026-11-21", amount: 1180 },
  { id: "INV-2051", client: "Tidewater Surveys", owner: "Tomás Ibarra", status: "Draft", issued: "2026-11-24", amount: 3875 },
  { id: "INV-2052", client: "Fernhill Nurseries", owner: "Amara Okafor", status: "Paid", issued: "2026-11-25", amount: 960 },
];

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const date = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

const col = createColumnHelper<typeof features, Invoice>();
const columns = col.columns([
  col.accessor("id", { header: "Invoice", meta: { label: "Invoice" }, cell: (c) => <span className="font-mono text-xs">{c.getValue()}</span> }),
  col.accessor("client", { header: "Client", meta: { label: "Client" }, cell: (c) => <span className="font-medium">{c.getValue()}</span> }),
  col.accessor("owner", { header: "Owner", meta: { label: "Owner" }, cell: (c) => <span className="text-muted-foreground">{c.getValue()}</span> }),
  col.accessor("status", {
    header: "Status",
    meta: { label: "Status" },
    cell: (c) => <StatusBadge tone={statusTone[c.getValue().toLowerCase()]} className="w-[4.5rem] justify-center">{c.getValue()}</StatusBadge>,
  }),
  col.accessor("issued", { header: "Issued", meta: { label: "Issued" }, sortFn: "datetime", cell: (c) => date.format(new Date(c.getValue())) }),
  col.accessor("amount", { header: "Amount", meta: { label: "Amount", align: "right" }, sortFn: "basic", cell: (c) => usd.format(c.getValue()) }),
]);

function Selectable() {
  return (
    <DataTable
      caption="Invoices"
      data={invoices}
      columns={columns}
      selectable
      getRowId={(r) => r.id}
      pageSize={6}
      pageSizeOptions={[6, 12]}
      bulkActions={(rows) => (
        <>
          <Button size="sm" variant="outline">
            <DownloadIcon />
            Export {rows.length}
          </Button>
          <Button size="sm" variant="destructive">
            <Trash2Icon />
            Void
          </Button>
        </>
      )}
    />
  );
}

function Loadable() {
  const [loading, setLoading] = useState(true);
  return (
    <div className="grid gap-3">
      <div>
        <Button size="sm" variant="secondary" onClick={() => setLoading((v) => !v)}>
          {loading ? "Show loaded rows" : "Show loading state"}
        </Button>
      </div>
      <DataTable caption="Invoices" data={invoices} columns={columns} loading={loading} pageSize={6} pageSizeOptions={[6, 12]} />
    </div>
  );
}

export const demos: Demo[] = [
  {
    name: "Sort, select, search, columns",
    description: "Click a header to sort, tick rows for bulk actions, search across columns, hide columns from the menu, switch density.",
    layout: "padded",
    render: () => <Selectable />,
  },
  {
    name: "Compact, no selection",
    layout: "padded",
    render: () => <DataTable caption="Invoices" data={invoices} columns={columns} defaultDensity="compact" pageSize={8} />,
  },
  {
    name: "Loading",
    layout: "padded",
    render: () => <Loadable />,
  },
  {
    name: "Empty",
    layout: "padded",
    render: () => (
      <DataTable
        caption="Invoices"
        data={[]}
        columns={columns}
        emptyState={
          <div className="grid justify-items-center gap-2">
            <p className="text-sm font-medium text-foreground">No invoices yet</p>
            <p className="max-w-xs text-sm text-muted-foreground">Invoices you create or import will show up here, newest first.</p>
            <Button size="sm">
              <PlusIcon />
              Create invoice
            </Button>
          </div>
        }
      />
    ),
  },
];
