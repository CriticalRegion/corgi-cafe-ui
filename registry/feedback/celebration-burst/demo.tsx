import { useRef, useState } from "react";
import { Button } from "@/registry/actions/button";
import { useCelebrationBurst } from "@/registry/feedback/celebration-burst";
import type { Demo } from "@/registry/types";

function FirstOrder() {
  const fire = useCelebrationBurst();
  const ref = useRef<HTMLButtonElement>(null);
  const [done, setDone] = useState(false);
  return (
    <div className="w-96 rounded-xl border border-border bg-card p-6">
      <h3 className="font-display text-lg font-semibold">{done ? "Your first order is in" : "Ready to place your first order?"}</h3>
      <p className="mt-1 text-sm text-muted-foreground" role="status">
        {done ? "Order PF-1001 for 3 sourdough loaves. Collect from Bakehouse 41 tomorrow after 07:30." : "3 sourdough loaves, £13.50, collected tomorrow from Bakehouse 41."}
      </p>
      <Button ref={ref} className="mt-4" disabled={done} onClick={() => { setDone(true); fire(ref.current); }}>Place order, £13.50</Button>
      {done && <Button variant="ghost" className="ml-2 mt-4" onClick={() => setDone(false)}>Reset</Button>}
    </div>
  );
}

export const demos: Demo[] = [{ name: "First order", description: "Bursts once from the button that caused it, in the theme's chart colours. Off under reduced motion.", render: () => <FirstOrder /> }];
