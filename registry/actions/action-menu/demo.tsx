import { useState } from "react";
import { ArchiveIcon, CopyIcon, DownloadIcon, FileTextIcon, PencilIcon, SendIcon, Share2Icon, Trash2Icon } from "lucide-react";
import { ActionMenu, SplitButton, type ActionMenuItem } from "@/registry/actions/action-menu";
import { Button } from "@/registry/actions/button";
import type { Demo } from "@/registry/types";

function InvoiceSplit() {
  const [log, setLog] = useState("Nothing sent yet");
  const [sending, setSending] = useState(false);
  const send = () => {
    setSending(true);
    window.setTimeout(() => {
      setSending(false);
      setLog("Sent INV-2041 to priya.raman@northwind.co");
    }, 1200);
  };
  return (
    <div className="flex flex-col items-start gap-3">
      <SplitButton
        loading={sending}
        onClick={send}
        items={[
          { label: "Send and mark as paid", icon: <SendIcon />, onSelect: () => setLog("Sent and marked INV-2041 as paid") },
          { label: "Schedule for Monday, 09:00", icon: <FileTextIcon />, onSelect: () => setLog("Scheduled INV-2041 for Mon 09:00") },
          { type: "separator" },
          { label: "Save as draft", icon: <ArchiveIcon />, shortcut: "Ctrl S", onSelect: () => setLog("Saved draft") },
          { label: "Download PDF", icon: <DownloadIcon />, onSelect: () => setLog("Downloaded INV-2041.pdf") },
        ]}
      >
        <SendIcon />
        Send invoice
      </SplitButton>
      <p role="status" className="text-sm text-muted-foreground">
        {log}
      </p>
    </div>
  );
}

function RowMenu() {
  const [compact, setCompact] = useState(false);
  const items: ActionMenuItem[] = [
    { label: "Rename", icon: <PencilIcon />, shortcut: "F2" },
    { label: "Duplicate", icon: <CopyIcon />, shortcut: "Ctrl D" },
    { label: "Share link", icon: <Share2Icon />, disabled: true },
    { type: "separator" },
    { type: "label", label: "View" },
    { type: "checkbox", label: "Compact rows", checked: compact, onCheckedChange: setCompact },
    { type: "separator" },
    { label: "Delete workspace", icon: <Trash2Icon />, destructive: true },
  ];
  return (
    <div className="flex items-center gap-3 rounded-lg border border-border bg-card px-4 py-3">
      <div className="flex flex-col">
        <span className="text-sm font-medium">Northwind Logistics</span>
        <span className="text-xs text-muted-foreground">Last edited 4 minutes ago by Tomás Ibarra</span>
      </div>
      <ActionMenu label="Workspace actions" items={items} />
    </div>
  );
}

export const demos: Demo[] = [
  {
    name: "Split button",
    description: "Click the main action, or open the chevron. Arrow keys move, Enter activates, Escape returns focus to the chevron.",
    render: () => <InvoiceSplit />,
  },
  {
    name: "Row actions with destructive item",
    description: "Icon trigger, a disabled item, a checkbox item and a destructive action kept apart by a separator.",
    render: () => <RowMenu />,
  },
  {
    name: "Variants and custom trigger",
    render: () => (
      <div className="flex flex-wrap items-center gap-4">
        <SplitButton variant="outline" items={[{ label: "Export as CSV" }, { label: "Export as XLSX" }]}>
          Export
        </SplitButton>
        <SplitButton variant="secondary" size="sm" items={[{ label: "Archive thread" }, { label: "Mute for 8 hours" }]}>
          Reply
        </SplitButton>
        <SplitButton variant="destructive" items={[{ label: "Void and refund" }, { label: "Void only" }]}>
          Void payment
        </SplitButton>
        <ActionMenu
          trigger={<Button variant="ghost">Filters</Button>}
          align="start"
          items={[{ label: "Overdue" }, { label: "Paid" }, { label: "Draft" }]}
        />
        <SplitButton disabled items={[{ label: "Unavailable" }]}>
          Publish
        </SplitButton>
      </div>
    ),
  },
];
