import { useState } from "react";
import { BarChart3Icon, ListIcon, SettingsIcon } from "lucide-react";
import type { Demo } from "@/registry/types";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/navigation/tabs";

const Count = ({ children }: { children: React.ReactNode }) => (
  <span className="rounded-sm bg-secondary px-1.5 text-xs tabular-nums text-secondary-foreground">{children}</span>
);

function UnderlineDemo() {
  return (
    <Tabs defaultValue="all" className="w-full max-w-xl">
      <TabsList aria-label="Invoice status">
        <TabsTrigger value="all">
          All <Count>184</Count>
        </TabsTrigger>
        <TabsTrigger value="unpaid">
          Unpaid <Count>37</Count>
        </TabsTrigger>
        <TabsTrigger value="overdue">
          Overdue <Count>2</Count>
        </TabsTrigger>
        <TabsTrigger value="drafts">Drafts</TabsTrigger>
        <TabsTrigger value="archived" disabled>
          Archived
        </TabsTrigger>
      </TabsList>
      <TabsContent value="all" className="text-sm text-muted-foreground">
        184 invoices totalling $412,880.50 across 61 customers.
      </TabsContent>
      <TabsContent value="unpaid" className="text-sm text-muted-foreground">
        37 invoices awaiting payment, $96,402.10 outstanding.
      </TabsContent>
      <TabsContent value="overdue" className="text-sm text-muted-foreground">
        INV-2041 (Northwind Logistics) and INV-2033 (Lindqvist Studio) are past due.
      </TabsContent>
      <TabsContent value="drafts" className="text-sm text-muted-foreground">
        Five drafts, the oldest from 11 November.
      </TabsContent>
    </Tabs>
  );
}

function SegmentedDemo() {
  const [range, setRange] = useState("30d");
  return (
    <div className="flex flex-col items-start gap-4">
      <Tabs value={range} onValueChange={setRange} variant="segmented">
        <TabsList aria-label="Date range">
          <TabsTrigger value="7d">7 days</TabsTrigger>
          <TabsTrigger value="30d">30 days</TabsTrigger>
          <TabsTrigger value="90d">90 days</TabsTrigger>
          <TabsTrigger value="12m">12 months</TabsTrigger>
        </TabsList>
      </Tabs>
      <p className="text-sm text-muted-foreground" role="status">
        Revenue for the last {range === "7d" ? "7 days" : range === "30d" ? "30 days" : range === "90d" ? "90 days" : "12 months"}:{" "}
        <span className="font-medium text-foreground tabular-nums">
          {{ "7d": "$18,420", "30d": "$81,935", "90d": "$246,110", "12m": "$1.02M" }[range]}
        </span>
      </p>
    </div>
  );
}

function IconDemo() {
  return (
    <Tabs defaultValue="activity" variant="segmented" className="w-full max-w-md">
      <TabsList aria-label="Workspace sections" className="w-full">
        <TabsTrigger value="activity" className="flex-1">
          <ListIcon />
          Activity
        </TabsTrigger>
        <TabsTrigger value="reports" className="flex-1">
          <BarChart3Icon />
          Reports
        </TabsTrigger>
        <TabsTrigger value="settings" className="flex-1">
          <SettingsIcon />
          Settings
        </TabsTrigger>
      </TabsList>
      <TabsContent value="activity" className="rounded-lg border p-4 text-sm">
        Priya Raman approved INV-2041 at 09:42.
      </TabsContent>
      <TabsContent value="reports" className="rounded-lg border p-4 text-sm">
        Q3 cash flow report, generated 1 October.
      </TabsContent>
      <TabsContent value="settings" className="rounded-lg border p-4 text-sm">
        Billing contact, tax rates and payout schedule.
      </TabsContent>
    </Tabs>
  );
}

export const demos: Demo[] = [
  {
    name: "Underline",
    description: "The indicator glides between triggers. Arrow keys move focus and select; Home and End jump; the disabled tab is skipped.",
    layout: "padded",
    render: () => <UnderlineDemo />,
  },
  {
    name: "Segmented, controlled",
    description: "Controlled value drives the readout. Reduced motion makes the indicator jump instead of glide.",
    render: () => <SegmentedDemo />,
  },
  {
    name: "Icons, full width",
    render: () => <IconDemo />,
  },
];
