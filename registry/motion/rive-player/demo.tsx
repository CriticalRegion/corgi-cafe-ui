import { useState } from "react";
import { Button } from "@/registry/actions/button";
import { RivePlayer } from "@/registry/motion/rive-player";
import type { Demo } from "@/registry/types";

// Rive's public example file from its documentation (loaded from Rive's CDN at runtime; not stored here).
const SRC = "https://cdn.rive.app/animations/vehicles.riv";

function Driven() {
  const [bump, setBump] = useState(0);
  return (
    <div className="w-80 rounded-xl border border-border bg-card p-4">
      <RivePlayer src={SRC} stateMachine="bumpy" inputs={{ bump: bump > 0 }} label="A cartoon truck driving over a bumpy road" className="aspect-[4/3] w-full" />
      <p className="mt-3 text-sm text-muted-foreground">The app fires the state machine's bump input; the animation follows app state.</p>
      <Button size="sm" className="mt-3" onClick={() => setBump((b) => b + 1)}>Hit a pothole</Button>
    </div>
  );
}

export const demos: Demo[] = [{ name: "State-machine input", description: "Needs network: loads Rive's public example file. Does not autoplay under reduced motion.", render: () => <Driven /> }];
