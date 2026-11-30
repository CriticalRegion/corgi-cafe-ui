import { useState, type ReactNode } from "react";
import { RotateCcwIcon } from "lucide-react";
import { Button } from "@/registry/actions/button";
import { TextEffect } from "@/registry/text/text-effect";
import type { Demo } from "@/registry/types";

function Replay({ children }: { children: (key: number) => ReactNode }) {
  const [key, setKey] = useState(0);
  return (
    <div className="flex w-full max-w-2xl flex-col items-start gap-6">
      {children(key)}
      <Button variant="outline" size="sm" onClick={() => setKey((k) => k + 1)}>
        <RotateCcwIcon />
        Replay
      </Button>
    </div>
  );
}

function ToggleDemo() {
  const [shown, setShown] = useState(true);
  return (
    <div className="flex w-full max-w-md flex-col items-start gap-4">
      <div className="min-h-12">
        <TextEffect preset="fade-in-blur" per="word" trigger={shown} className="text-sm text-muted-foreground">
          Payout of $12,480.00 to Northwind Supply is scheduled for Friday, 14 March.
        </TextEffect>
      </div>
      <Button variant="secondary" size="sm" onClick={() => setShown((s) => !s)}>
        {shown ? "Hide summary" : "Show summary"}
      </Button>
    </div>
  );
}

export const demos: Demo[] = [
  {
    name: "Headline, line by line",
    description: "The rise preset slides each line up from behind a clipping mask. Use \\n to break lines.",
    render: () => (
      <Replay>
        {(key) => (
          <TextEffect
            key={key}
            as="h1"
            per="line"
            preset="rise"
            className="font-display text-4xl font-semibold tracking-tight text-balance sm:text-5xl"
          >
            {"Close the books\nin two days,\nnot two weeks."}
          </TextEffect>
        )}
      </Replay>
    ),
  },
  {
    name: "Sentence, word by word",
    render: () => (
      <Replay>
        {(key) => (
          <TextEffect key={key} per="word" preset="fade-in-blur" className="max-w-xl text-lg text-muted-foreground">
            Ledgerline reconciles 40,000 bank transactions a minute and flags only the 12 that need a human.
          </TextEffect>
        )}
      </Replay>
    ),
  },
  {
    name: "In view, once",
    description: "inView waits until the text is 40% visible, then plays once. Good for section headings below the fold.",
    layout: "padded",
    render: () => (
      <section className="max-w-xl space-y-2">
        <TextEffect inView as="h2" per="word" preset="slide" className="font-display text-2xl font-semibold">
          Every approval leaves an audit trail
        </TextEffect>
        <TextEffect inView per="line" preset="fade" delay={0.3} className="text-sm text-muted-foreground">
          {"Who approved it, when, from which device,\nand the policy version that applied."}
        </TextEffect>
      </section>
    ),
  },
  {
    name: "Characters",
    description: "Per-character works for one to three words only.",
    render: () => (
      <Replay>
        {(key) => (
          <TextEffect key={key} per="char" preset="blur" as="span" className="font-mono text-2xl tracking-tight">
            Deploy complete
          </TextEffect>
        )}
      </Replay>
    ),
  },
  {
    name: "Controlled show and hide",
    description: "trigger={false} plays the exit in reverse stagger.",
    render: () => <ToggleDemo />,
  },
];
