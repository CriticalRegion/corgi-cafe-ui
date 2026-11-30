import { Button } from "@/registry/actions/button";
import { ShaderGradient } from "@/registry/backgrounds/shader-gradient";
import type { Demo } from "@/registry/types";

export const demos: Demo[] = [
  {
    name: "Hero",
    description: "Colours come from the theme: switch theme or mode to see it recolour. Still under reduced motion.",
    layout: "full",
    render: () => (
      <ShaderGradient className="flex min-h-[420px] items-end p-10">
        <div className="max-w-lg rounded-xl bg-background/80 p-6 backdrop-blur">
          <h1 className="font-display text-3xl tracking-tight">Field recordings from 41 rainforests</h1>
          <p className="mt-2 text-muted-foreground">Ten-minute dawn choruses from Daintree to Danum Valley, recorded at 96 kHz and free to use.</p>
          <Button className="mt-4">Listen to Danum Valley, 05:42</Button>
        </div>
      </ShaderGradient>
    ),
  },
  { name: "Quiet band", layout: "full", render: () => <ShaderGradient className="h-40" tokens={["--muted", "--accent", "--background"]} speed={0.1} grain={0.25} /> },
];
