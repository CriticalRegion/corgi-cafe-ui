import { useEffect, useState } from "react";
import { ContextMeter, type ContextSegment } from "@/registry/ai/context-meter";
import type { Demo } from "@/registry/types";

const BASE: ContextSegment[] = [
  { id: "system", label: "System prompt", tokens: 3_100 },
  { id: "tools", label: "Tool definitions", tokens: 14_200 },
  { id: "files", label: "Attached files", tokens: 38_600 },
];

function GrowingDemo() {
  const [messages, setMessages] = useState(21_000);
  useEffect(() => {
    const id = setInterval(() => setMessages((m) => (m > 120_000 ? 21_000 : m + 6_500)), 1200);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-2 py-1">
      <span className="px-1 text-sm text-muted-foreground">Atlas 4</span>
      <ContextMeter segments={[...BASE, { id: "messages", label: "Conversation", tokens: messages }]} limit={200_000} model="atlas-4" />
    </div>
  );
}

export const demos: Demo[] = [
  {
    name: "Open breakdown",
    description: "Segments by what fills the window, a marker where it compacts, usage and spend.",
    render: () => (
      <div className="pt-80">
        <ContextMeter
          defaultOpen
          segments={[...BASE, { id: "messages", label: "Conversation", tokens: 61_000 }]}
          limit={200_000}
          model="atlas-4-pro"
          cost={0.4183}
          usage={{ input: 112_400, output: 4_300, reasoning: 2_900, cached: 52_000 }}
          onCompact={() => {}}
        />
      </div>
    ),
  },
  {
    name: "Filling up",
    description: "Grows a turn at a time: neutral, then warning at 70%, then critical at the compact line.",
    render: () => <GrowingDemo />,
  },
  {
    name: "Near the limit",
    render: () => (
      <div className="pt-80">
        <ContextMeter
          defaultOpen
          segments={[...BASE, { id: "messages", label: "Conversation", tokens: 118_000 }]}
          limit={200_000}
          model="atlas-4"
          onCompact={() => {}}
        />
      </div>
    ),
  },
];
