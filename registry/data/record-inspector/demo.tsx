import { useState } from "react";
import { PencilIcon } from "lucide-react";
import { Button } from "@/registry/actions/button";
import { RecordInspector } from "@/registry/data/record-inspector";
import { StatusBadge } from "@/registry/data/status-badge";
import { ActivityTimeline } from "@/registry/data/activity-timeline";
import type { Demo } from "@/registry/types";

function Panel({ loading = false, onClose }: { loading?: boolean; onClose?: () => void }) {
  return (
    <RecordInspector
      className="max-w-md"
      title="INV-2043"
      subtitle="Kestrel Analytics · issued 12 Oct 2026"
      status={<StatusBadge tone="danger">Overdue</StatusBadge>}
      loading={loading}
      onClose={onClose}
      sections={[
        {
          title: "Amounts",
          items: [
            { term: "Total", value: "$890.00" },
            { term: "Amount due", value: "$890.00" },
            { term: "Tax (19% VAT)", value: "$142.10" },
          ],
        },
        {
          title: "Details",
          items: [
            { term: "Invoice ID", value: "in_1QxT4v2eZvKYlo2C", mono: true, copy: "in_1QxT4v2eZvKYlo2C" },
            { term: "Owner", value: "Priya Raman" },
            { term: "Payment terms", value: "Net 15" },
            { term: "Purchase order", value: null },
          ],
        },
        {
          title: "Recent activity",
          children: (
            <ActivityTimeline
              label="Recent activity on INV-2043"
              groupByDay={false}
              events={[
                { id: "a", at: "2026-11-29T11:05:00Z", title: <>Reminder sent to <strong>Kestrel Analytics</strong></>, tone: "info" },
                { id: "b", at: "2026-11-28T09:12:00Z", title: <>Payment of <strong>$890.00</strong> failed: card declined</>, tone: "danger" },
              ]}
            />
          ),
        },
      ]}
      footer={
        <>
          <Button variant="outline" size="sm">
            <PencilIcon />
            Edit
          </Button>
          <Button size="sm">Send reminder</Button>
        </>
      }
    />
  );
}

function Closable() {
  const [open, setOpen] = useState(true);
  return open ? (
    <div className="h-[38rem] w-full max-w-md">
      <Panel onClose={() => setOpen(false)} />
    </div>
  ) : (
    <Button variant="outline" onClick={() => setOpen(true)}>
      Reopen INV-2043
    </Button>
  );
}

export const demos: Demo[] = [
  {
    name: "Invoice inspector",
    description: "Header, scrolling sections and a pinned footer. Sections can hold key-value rows or any content.",
    layout: "padded",
    render: () => <Closable />,
  },
  {
    name: "Loading",
    layout: "padded",
    render: () => (
      <div className="h-[30rem] w-full max-w-md">
        <Panel loading />
      </div>
    ),
  },
];
