import { useState } from "react";
import { AnimatedIconButton } from "@/registry/actions/animated-icons";
import type { Demo } from "@/registry/types";

function Toolbar() {
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  return (
    <div className="flex flex-wrap gap-2">
      <AnimatedIconButton icon="bell">Remind me at 18:00</AnimatedIconButton>
      <AnimatedIconButton icon="refresh">Refresh rates</AnimatedIconButton>
      <AnimatedIconButton icon="heart" aria-pressed={saved} onClick={() => setSaved((s) => !s)} className={saved ? "text-primary" : undefined}>{saved ? "Saved to Trips" : "Save trip"}</AnimatedIconButton>
      <AnimatedIconButton icon="copy" done={copied} onClick={() => { setCopied(true); setTimeout(() => setCopied(false), 1800); }}>{copied ? "Copied" : "Copy link"}</AnimatedIconButton>
      <AnimatedIconButton icon="send" className="border-primary bg-primary text-primary-foreground hover:bg-primary">Send to Ama</AnimatedIconButton>
      <AnimatedIconButton icon="arrow-right" aria-label="Next week" />
    </div>
  );
}

export const demos: Demo[] = [{ name: "Toolbar", description: "Hover, tab to or press each button: the icon shows what the action does, once.", render: () => <Toolbar /> }];
