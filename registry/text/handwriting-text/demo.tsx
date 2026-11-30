import { useState } from "react";
import { RotateCcwIcon } from "lucide-react";
import { Button } from "@/registry/actions/button";
import { HandwritingText } from "@/registry/text/handwriting-text";
import type { Demo } from "@/registry/types";

function Note() {
  const [run, setRun] = useState(0);
  return (
    <figure className="w-96 rounded-xl border border-border bg-card p-6">
      <blockquote className="text-sm text-muted-foreground">Thank you for staying with us at Casa Albarrán. Breakfast is on the terrace from 7:30, and the 08:12 to Sevilla leaves from platform 2.</blockquote>
      <figcaption className="mt-4">
        <HandwritingText replayKey={run} trigger="mount" text="Lucía" size={48} className="text-primary" />
      </figcaption>
      <Button variant="ghost" size="sm" className="mt-2" onClick={() => setRun((r) => r + 1)}><RotateCcwIcon />Replay</Button>
    </figure>
  );
}

export const demos: Demo[] = [
  { name: "Signed note", description: "Writes once, then fills. The real text is in an sr-only span for screen readers.", render: () => <Note /> },
  { name: "Hero word on scroll", layout: "padded", render: () => <p className="font-display text-2xl">Made by hand in <HandwritingText text="Oaxaca" size={64} /></p> },
];
