// RivePlayer: adapted wrapper (Hack Design) over the Rive React runtime (MIT, Rive). Plays a .riv file's
// state machine and lets the app drive it through named inputs (booleans, numbers, triggers), so the
// animation follows real state. Reduced motion: the state machine does not autoplay.
import { useRive, useStateMachineInput } from "@rive-app/react-canvas";
import { useReducedMotionConfig } from "motion/react";
import * as React from "react";
import { cn } from "@/lib/utils";

type RivePlayerProps = {
  /** URL of the .riv file. */
  src: string;
  stateMachine: string;
  /** Input values to keep in sync, by input name: booleans and numbers are set, `true` on a trigger fires it. */
  inputs?: Record<string, boolean | number>;
  /** Accessible description. Pass "" when decorative. */
  label: string;
  className?: string;
};

function Input({ rive, stateMachine, name, value }: { rive: Parameters<typeof useStateMachineInput>[0]; stateMachine: string; name: string; value: boolean | number }) {
  const input = useStateMachineInput(rive, stateMachine, name);
  React.useEffect(() => {
    if (!input) return;
    if (typeof input.value === "undefined" && value === true) input.fire();
    else input.value = value;
  }, [input, value]);
  return null;
}

function RivePlayer({ src, stateMachine, inputs = {}, label, className }: RivePlayerProps) {
  const reduced = useReducedMotionConfig();
  const { rive, RiveComponent } = useRive({ src, stateMachines: stateMachine, autoplay: !reduced });
  return (
    <div role={label ? "img" : undefined} aria-label={label || undefined} aria-hidden={label ? undefined : true} className={cn("relative", className)}>
      <RiveComponent className="size-full" />
      {Object.entries(inputs).map(([name, value]) => <Input key={name} rive={rive} stateMachine={stateMachine} name={name} value={value} />)}
    </div>
  );
}

export { RivePlayer, type RivePlayerProps };
