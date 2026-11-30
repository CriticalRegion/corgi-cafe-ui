import { useState } from "react";
import { CheckIcon, CopyIcon } from "lucide-react";
import { Button } from "@/registry/actions/button";
import { TextScramble } from "@/registry/text/text-scramble";
import type { Demo } from "@/registry/types";

function HoverLink() {
  const [hover, setHover] = useState(0);
  return (
    <nav className="flex gap-6 font-mono text-sm uppercase tracking-wide">
      {["Changelog", "Pricing", "Docs"].map((label) => (
        <a
          key={label}
          href="#/"
          className="text-muted-foreground hover:text-foreground focus-visible:text-foreground"
          onMouseEnter={() => setHover((h) => h + 1)}
          onFocus={() => setHover((h) => h + 1)}
        >
          <TextScramble as="span" trigger={hover} duration={0.4} speed={0.03}>
            {label}
          </TextScramble>
        </a>
      ))}
    </nav>
  );
}

function ApiKeyDemo() {
  const [revealed, setRevealed] = useState(false);
  const [copied, setCopied] = useState(false);
  const key = revealed ? "sk_live_51Hq8aT2nC94xLp0Q" : "sk_live_••••••••••••••••••";
  return (
    <div className="flex w-full max-w-md items-center gap-3 rounded-lg border bg-card p-3">
      <TextScramble
        as="code"
        className="flex-1 truncate font-mono text-sm"
        characterSet="abcdefghijklmnopqrstuvwxyz0123456789"
        duration={0.6}
      >
        {key}
      </TextScramble>
      <Button variant="outline" size="sm" onClick={() => setRevealed((r) => !r)}>
        {revealed ? "Hide" : "Reveal"}
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Copy key"
        disabled={!revealed}
        onClick={() => {
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1500);
        }}
      >
        {copied ? <CheckIcon /> : <CopyIcon />}
      </Button>
    </div>
  );
}

function StatusDemo() {
  const states = ["QUEUED", "BUILDING", "DEPLOYING", "LIVE"];
  const [i, setI] = useState(0);
  return (
    <div className="flex items-center gap-4">
      <span className="text-sm text-muted-foreground">api-gateway · eu-west-2</span>
      <TextScramble as="span" className="w-24 font-mono text-sm font-medium text-primary">
        {states[i]}
      </TextScramble>
      <Button size="sm" variant="secondary" onClick={() => setI((n) => (n + 1) % states.length)}>
        Next stage
      </Button>
    </div>
  );
}

export const demos: Demo[] = [
  {
    name: "Decode on mount",
    render: () => (
      <TextScramble as="h2" className="font-mono text-3xl font-semibold tracking-tight" duration={1.2}>
        ACCESS GRANTED
      </TextScramble>
    ),
  },
  {
    name: "Re-decode on value change",
    description: "Changing children decodes the new value. A fixed width stops the row from jumping.",
    render: () => <StatusDemo />,
  },
  {
    name: "Reveal a secret",
    description: "Decoding from a masked value to the real key.",
    render: () => <ApiKeyDemo />,
  },
  {
    name: "Nav hover",
    description: "Bump trigger on hover or focus to replay. Keep it to monospace labels.",
    render: () => <HoverLink />,
  },
];
