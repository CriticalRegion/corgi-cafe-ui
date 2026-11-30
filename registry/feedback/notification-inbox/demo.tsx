import { useState } from "react";
import { Button } from "@/registry/actions/button";
import type { Demo } from "@/registry/types";
import { NotificationInbox, type InboxItem } from "./index";

const seed: InboxItem[] = [
  { id: "n1", kind: "danger", title: "Payment of $12,640.00 to Northwind Logistics failed", body: "The receiving account was closed.", time: "4 min ago", read: false },
  { id: "n2", kind: "success", title: "Priya Raman approved 3 invoices", body: "INV-2038, INV-2039 and INV-2040.", time: "38 min ago", read: false },
  { id: "n3", kind: "warning", title: "Card ending 4417 expires on 30 Nov", time: "2 h ago", read: false },
  { id: "n4", kind: "info", title: "Tomás Ibarra mentioned you in INV-2041", body: "\"Can you confirm the PO number before we resend?\"", time: "Yesterday", read: true },
  { id: "n5", kind: "info", title: "March statements are ready to download", time: "Yesterday", read: true },
];

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="w-full max-w-2xl overflow-hidden rounded-lg border bg-background">
      <div className="flex items-center justify-between gap-3 border-b bg-card px-4 py-2.5">
        <span className="font-display text-sm font-semibold tracking-tight">Tidewater Ledger</span>
        {children}
      </div>
      <div className="min-h-[26rem] p-5 text-sm text-muted-foreground">Open the bell to see what changed since you were last here.</div>
    </div>
  );
}

function Interactive() {
  const [items, setItems] = useState(seed);
  const [n, setN] = useState(0);
  const arrive = () => {
    const next: InboxItem[] = [
      { id: "n6", kind: "success", title: "Harbourline Freight paid INV-2038", body: "$4,180.00 received via ACH.", time: "just now", read: false },
      { id: "n7", kind: "warning", title: "Bank feed is 25 minutes behind", time: "just now", read: false },
    ];
    if (n < next.length) {
      setItems((l) => [next[n], ...l]);
      setN(n + 1);
    }
  };
  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <Shell>
        <NotificationInbox
          items={items}
          onRead={(id) => setItems((l) => l.map((i) => (i.id === id ? { ...i, read: true } : i)))}
          onReadAll={() => setItems((l) => l.map((i) => ({ ...i, read: true })))}
          footer={<a href="#/" className="font-medium text-primary underline-offset-4 hover:underline">View all activity</a>}
        />
      </Shell>
      <div className="flex gap-2">
        <Button size="sm" variant="outline" onClick={arrive} disabled={n >= 2}>
          Simulate new notification
        </Button>
        <Button size="sm" variant="ghost" onClick={() => { setItems(seed); setN(0); }}>
          Reset
        </Button>
      </div>
    </div>
  );
}

function Empty() {
  const [items, setItems] = useState<InboxItem[]>([]);
  return (
    <Shell>
      <NotificationInbox items={items} onRead={() => undefined} onReadAll={() => setItems([])} />
    </Shell>
  );
}

function AllRead() {
  const [items, setItems] = useState(seed.map((i) => ({ ...i, read: true })));
  return (
    <Shell>
      <NotificationInbox items={items} onRead={() => undefined} onReadAll={() => setItems((l) => l)} />
    </Shell>
  );
}

export const demos: Demo[] = [
  { name: "Inbox with unread", description: "Opens only when clicked or activated with Enter or Space. Simulated arrivals update the badge, not the focus.", layout: "padded", render: () => <Interactive /> },
  { name: "Empty", layout: "padded", render: () => <Empty /> },
  { name: "All read", description: "Badge disappears and Mark all read is disabled.", layout: "padded", render: () => <AllRead /> },
];
