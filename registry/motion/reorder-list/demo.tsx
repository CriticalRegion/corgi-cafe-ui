import { useState } from "react";
import { ReorderList } from "@/registry/motion/reorder-list";
import type { Demo } from "@/registry/types";

type Stop = { id: string; name: string; address: string; window: string };
const initialStops: Stop[] = [
  { id: "s1", name: "Bluebell Bakery", address: "14 Elm Row, Edinburgh", window: "07:30-08:00" },
  { id: "s2", name: "Morningside Pharmacy", address: "220 Morningside Rd", window: "08:15-09:00" },
  { id: "s3", name: "Leith Community Hall", address: "4 Ferry Rd", window: "09:30-10:00" },
  { id: "s4", name: "Stockbridge Florist", address: "9 Raeburn Pl", window: "10:15-11:00" },
  { id: "s5", name: "Portobello Library", address: "14 Rosefield Ave", window: "11:30-12:00" },
];

function RouteDemo() {
  const [stops, setStops] = useState(initialStops);
  return (
    <div className="w-full max-w-md">
      <h3 className="mb-1 font-display text-sm font-semibold">Delivery route, van 3</h3>
      <p className="mb-3 text-xs text-muted-foreground">Drag the handle, or focus it and use the arrow keys.</p>
      <ReorderList
        label="Delivery stops"
        items={stops}
        onReorder={setStops}
        getKey={(s) => s.id}
        getLabel={(s) => s.name}
        renderItem={(s, i) => (
          <div className="flex items-center gap-3">
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-muted font-mono text-xs tabular-nums">{i + 1}</span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{s.name}</p>
              <p className="truncate text-xs text-muted-foreground">{s.address}</p>
            </div>
            <span className="font-mono text-xs text-muted-foreground tabular-nums">{s.window}</span>
          </div>
        )}
      />
    </div>
  );
}

const fields = ["Customer name", "Order number", "Shipping address", "Total (incl. VAT)", "Payment status"];
function ColumnsDemo() {
  const [cols, setCols] = useState(fields);
  return (
    <div className="w-72">
      <h3 className="mb-3 font-display text-sm font-semibold">Export columns</h3>
      <ReorderList
        label="Export column order"
        items={cols}
        onReorder={setCols}
        getKey={(c) => c}
        getLabel={(c) => c}
        itemClassName="py-1"
        renderItem={(c) => <span className="text-sm">{c}</span>}
      />
      <p className="mt-3 truncate font-mono text-xs text-muted-foreground">{cols.join(", ")}</p>
    </div>
  );
}

export const demos: Demo[] = [
  { name: "Delivery route", description: "Rows lift while dragged; the stop numbers update live.", render: () => <RouteDemo /> },
  { name: "Compact column order", description: "Plain strings as items. The output line shows the new order.", render: () => <ColumnsDemo /> },
];
