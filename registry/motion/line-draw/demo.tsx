import { useState } from "react";
import { RotateCcwIcon } from "lucide-react";
import { Button } from "@/registry/actions/button";
import { LineDraw } from "@/registry/motion/line-draw";
import type { Demo } from "@/registry/types";

// A small harbour scene: lighthouse, waves and a gull, drawn in six strokes.
const harbour = [
  "M60 150 L72 60 L88 60 L100 150",
  "M68 92 L92 92 M66 118 L94 118",
  "M72 60 L80 46 L88 60 M80 46 L80 38",
  "M20 160 Q40 150 60 160 T100 160 T140 160 T180 160",
  "M10 176 Q35 166 60 176 T110 176 T160 176 T200 176",
  "M130 70 Q140 62 150 70 Q160 62 170 70",
];

function Empty() {
  const [run, setRun] = useState(0);
  return (
    <div className="flex w-80 flex-col items-center rounded-xl border border-border bg-card p-6 text-center">
      <LineDraw replayKey={run} trigger="mount" viewBox="0 0 210 190" paths={harbour} label="" className="h-40 w-auto" />
      <h3 className="mt-4 font-display text-lg font-semibold">No bookings at Porthleven yet</h3>
      <p className="mt-1 text-sm text-muted-foreground">Moorings open on 1 April. Add the first berth to start taking requests.</p>
      <Button variant="ghost" size="sm" className="mt-4" onClick={() => setRun((r) => r + 1)}><RotateCcwIcon />Replay</Button>
    </div>
  );
}

export const demos: Demo[] = [
  { name: "Empty state illustration", description: "Draws once on mount; the copy carries the meaning, so label is empty.", render: () => <Empty /> },
  {
    name: "Signature on scroll",
    layout: "padded",
    render: () => (
      <div className="max-w-md">
        <p className="text-sm text-muted-foreground">Signed for Tidewater Moorings Ltd</p>
        <LineDraw viewBox="0 0 240 70" strokeWidth={2.4} label="Signature of Morwenna Trelawny" className="mt-2 h-16 w-auto text-foreground" paths={["M10 50 C 20 10, 30 10, 34 48 C 38 20, 48 18, 52 48 C 56 30, 66 30, 64 46 C 62 58, 76 40, 82 30 C 88 20, 92 48, 100 44 C 112 38, 118 26, 128 42 C 136 54, 150 30, 160 34", "M150 52 C 175 46, 205 44, 232 40"]} />
      </div>
    ),
  },
];
