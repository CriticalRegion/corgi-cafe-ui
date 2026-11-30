import { useState } from "react";
import { CalendarClockIcon, FileSearchIcon, LineChartIcon, MailIcon, SparkleIcon } from "lucide-react";
import { PromptComposer } from "@/registry/ai/prompt-composer";
import { SuggestionCards, SuggestionChips, ThreadWelcome, type PromptSuggestion } from "@/registry/ai/prompt-suggestions";
import type { Demo } from "@/registry/types";

const CARDS: PromptSuggestion[] = [
  { title: "Explain a metric", prompt: "Why did weekly active teams drop 8% in the week of 17 November?", icon: <LineChartIcon /> },
  { title: "Find in documents", prompt: "Which customer contracts renew in January and have a price cap clause?", icon: <FileSearchIcon /> },
  { title: "Draft a reply", prompt: "Reply to Tomás Ibarra: we can ship the export fix on Thursday, not Monday.", icon: <MailIcon /> },
  { title: "Plan my week", prompt: "Block two hours of focus time each morning and move my 1:1s to the afternoon.", icon: <CalendarClockIcon /> },
];

const CHIPS: PromptSuggestion[] = [
  { title: "Make it shorter", prompt: "Make that answer half as long." },
  { title: "Show the SQL", prompt: "Show me the query you used." },
  { title: "Compare with Q2", prompt: "Compare these numbers with Q2." },
  { title: "Turn into a table", prompt: "Put that in a table." },
  { title: "Draft a Slack update", prompt: "Draft a three-line Slack update for #growth." },
];

function WelcomeDemo() {
  const [value, setValue] = useState("");
  return (
    <div className="flex min-h-[560px] w-full flex-col justify-center py-10">
      <ThreadWelcome title="Good afternoon, Priya" description="Ask about your workspace data, documents or calendar." mark={<SparkleIcon />}>
        <PromptComposer value={value} onValueChange={setValue} placeholder="Ask anything" onSubmit={() => setValue("")} allowAttachments={false} />
        <SuggestionCards suggestions={CARDS} onSelect={setValue} />
      </ThreadWelcome>
    </div>
  );
}

function ChipsDemo() {
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <div className="w-full max-w-xl space-y-3">
      <SuggestionChips suggestions={CHIPS} onSelect={setPicked} />
      <p className="px-1 text-xs text-muted-foreground" aria-live="polite">
        {picked ? `Would send: "${picked}"` : "Follow-up chips sit just above the composer after an answer."}
      </p>
    </div>
  );
}

export const demos: Demo[] = [
  {
    name: "Empty thread",
    description: "Greeting, composer and starter cards. Picking a card fills the composer instead of sending.",
    layout: "full",
    render: () => <WelcomeDemo />,
  },
  {
    name: "Follow-up chips",
    layout: "padded",
    render: () => <ChipsDemo />,
  },
  {
    name: "Narrow",
    description: "Cards stack to one column; chips scroll sideways.",
    layout: "padded",
    render: () => (
      <div className="w-[343px] space-y-4">
        <SuggestionCards suggestions={CARDS.slice(0, 3)} />
        <SuggestionChips suggestions={CHIPS} />
      </div>
    ),
  },
];
