import { useState } from "react";
import { Trash2Icon } from "lucide-react";
import { Button } from "@/registry/actions/button";
import type { Demo } from "@/registry/types";
import { UndoNotice } from "./index";

type Row = { id: string; name: string; amount: string };
const initial: Row[] = [
  { id: "INV-2038", name: "Harbourline Freight", amount: "$4,180.00" },
  { id: "INV-2039", name: "Oakridge Dental Group", amount: "$912.50" },
  { id: "INV-2041", name: "Northwind Logistics", amount: "$12,640.00" },
];

/** Deleting swaps the row for an undo strip of the same height; expiring removes it for good. */
function RowUndo() {
  const [rows, setRows] = useState(initial);
  const [pending, setPending] = useState<string[]>([]);
  const remove = (id: string) => setPending((p) => [...p, id]);
  const undo = (id: string) => setPending((p) => p.filter((x) => x !== id));
  const commit = (id: string) => {
    setRows((r) => r.filter((x) => x.id !== id));
    setPending((p) => p.filter((x) => x !== id));
  };
  return (
    <div className="w-full max-w-lg space-y-3">
      <div className="divide-y divide-border overflow-hidden rounded-lg border bg-card text-sm">
        {rows.map((r) =>
          pending.includes(r.id) ? (
            <div key={r.id} className="flex h-12 items-center bg-muted/40 px-2">
              <UndoNotice className="w-full border-0 bg-transparent shadow-none" message={`${r.id} deleted`} onUndo={() => undo(r.id)} onExpire={() => commit(r.id)} />
            </div>
          ) : (
            <div key={r.id} className="flex h-12 items-center gap-3 px-4">
              <span className="font-mono text-xs text-muted-foreground">{r.id}</span>
              <span className="min-w-0 flex-1 truncate">{r.name}</span>
              <span className="tabular-nums text-muted-foreground">{r.amount}</span>
              <Button size="icon-xs" variant="ghost" aria-label={`Delete ${r.id}`} onClick={() => remove(r.id)}>
                <Trash2Icon />
              </Button>
            </div>
          ),
        )}
        {rows.length === 0 && <p className="p-6 text-center text-muted-foreground">All invoices deleted.</p>}
      </div>
      {rows.length < initial.length && pending.length === 0 && (
        <Button size="xs" variant="ghost" onClick={() => setRows(initial)}>
          Reset demo
        </Button>
      )}
    </div>
  );
}

function SendUndo() {
  const [state, setState] = useState<"draft" | "sending" | "sent">("draft");
  return (
    <div className="w-full max-w-md space-y-4 rounded-lg border bg-card p-5">
      <div>
        <p className="text-sm font-medium">Payment reminder to Northwind Logistics</p>
        <p className="mt-1 text-sm text-muted-foreground">INV-2041 is 12 days overdue. The reminder includes a pay link for $12,640.00.</p>
      </div>
      {state === "draft" && <Button onClick={() => setState("sending")}>Send reminder</Button>}
      {state === "sending" && <UndoNotice duration={8000} message="Sending reminder to ap@northwind-logistics.com" onUndo={() => setState("draft")} onExpire={() => setState("sent")} />}
      {state === "sent" && (
        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="text-success">Reminder sent at 09:42.</span>
          <Button size="xs" variant="ghost" onClick={() => setState("draft")}>
            Reset demo
          </Button>
        </div>
      )}
    </div>
  );
}

function Static() {
  return (
    <div className="flex w-[21rem] max-w-full flex-col gap-3">
      <UndoNotice duration={600000} message="3 payouts moved to Scheduled" onUndo={() => undefined} onExpire={() => undefined} />
      <UndoNotice duration={600000} message="Harbourline Freight removed from vendors with a long name that truncates" onUndo={() => undefined} onExpire={() => undefined} />
    </div>
  );
}

export const demos: Demo[] = [
  { name: "Delete a row", description: "No confirm dialog: the row becomes an undo strip for 6 seconds. Hover or focus pauses the timer.", layout: "padded", render: () => <RowUndo /> },
  { name: "Send with undo", description: "The send is held for 8 seconds, then committed.", render: () => <SendUndo /> },
  { name: "Narrow and long text", render: () => <Static /> },
];
