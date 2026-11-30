import { useEffect, useRef, useState } from "react";
import { MessagesSquareIcon } from "lucide-react";
import { ChatCodeBlock } from "@/registry/ai/chat-code-block";
import {
  Conversation,
  ConversationContent,
  ConversationEmptyState,
  ConversationScrollButton,
  Message,
  MessageActions,
  MessageContent,
  MessageCopyAction,
  MessageError,
  MessageFeedback,
  MessageResponse,
  MessageRetryAction,
} from "@/registry/ai/message-thread";
import { PromptComposer, type ComposerStatus } from "@/registry/ai/prompt-composer";
import type { Demo } from "@/registry/types";

type Turn = { id: string; role: "user" | "assistant"; text: string; error?: string };

const renderCode = (code: string, lang: string, closed: boolean) => (
  <ChatCodeBlock code={code} language={lang} highlight={closed} className="my-1" />
);

const FIRST_ANSWER = `Adding a column with a default is cheap on Postgres 11+, but the **backfill** is what locks you out. Split it into three steps:

1. Add the column as nullable, with no default.
2. Backfill in batches of about 5,000 rows so each transaction stays short.
3. Add the \`NOT NULL\` constraint as \`NOT VALID\`, then validate it separately.

\`\`\`sql
ALTER TABLE invoices ADD COLUMN currency text;

UPDATE invoices SET currency = 'EUR'
WHERE id IN (SELECT id FROM invoices WHERE currency IS NULL LIMIT 5000);

ALTER TABLE invoices ADD CONSTRAINT invoices_currency_nn
  CHECK (currency IS NOT NULL) NOT VALID;
ALTER TABLE invoices VALIDATE CONSTRAINT invoices_currency_nn;
\`\`\`

\`VALIDATE\` only takes a share update exclusive lock, so reads and writes keep flowing.`;

const REPLIES = [
  `For 38 million rows at 5,000 per batch that is about 7,600 transactions. At the ~40 ms each you measured, the backfill finishes in roughly **five minutes** of wall time.

Run it from a job with a short sleep between batches (50 ms is plenty) so replication lag stays under a second. Watch \`pg_stat_replication.replay_lag\` while it runs.`,
  `Short answer: about five minutes for 38 million rows, if each 5,000-row batch takes ~40 ms.

- Total batches: ~7,600
- Add a 50 ms pause between batches to keep replicas close
- Track \`replay_lag\` and stop the job if it passes 5 seconds`,
];

const SEED: Turn[] = [
  { id: "u1", role: "user", text: "We need to add a currency column to invoices (38M rows) without downtime. What's the safest way on Postgres 15?" },
  { id: "a1", role: "assistant", text: FIRST_ANSWER },
];

function ChatDemo() {
  const [turns, setTurns] = useState<Turn[]>(SEED);
  const [status, setStatus] = useState<ComposerStatus>("ready");
  const [streamingId, setStreamingId] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const variant = useRef(0);

  useEffect(() => () => clearTimeout(timer.current), []);

  const stream = (id: string, full: string) => {
    setStreamingId(id);
    setStatus("submitted");
    let pos = 0;
    const tick = () => {
      setStatus("streaming");
      pos = Math.min(full.length, pos + 3 + Math.floor(Math.random() * 6));
      setTurns((all) => all.map((t) => (t.id === id ? { ...t, text: full.slice(0, pos) } : t)));
      if (pos < full.length) timer.current = setTimeout(tick, 24);
      else {
        setStatus("ready");
        setStreamingId(null);
      }
    };
    timer.current = setTimeout(tick, 600);
  };

  const stop = () => {
    clearTimeout(timer.current);
    setStatus("ready");
    setStreamingId(null);
  };

  const ask = (text: string) => {
    const id = `a${Date.now()}`;
    setTurns((all) => [...all, { id: `u${Date.now()}`, role: "user", text }, { id, role: "assistant", text: "" }]);
    stream(id, REPLIES[variant.current++ % REPLIES.length]);
  };

  const retry = (id: string) => {
    setTurns((all) => all.map((t) => (t.id === id ? { ...t, text: "", error: undefined } : t)));
    stream(id, REPLIES[variant.current++ % REPLIES.length]);
  };

  const lastId = turns[turns.length - 1]?.id;

  return (
    <div className="flex h-[640px] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-border bg-background">
      <Conversation>
        <ConversationContent>
          {turns.map((t) => (
            <Message key={t.id} from={t.role}>
              <MessageContent from={t.role}>
                {t.role === "user" ? (
                  t.text
                ) : (
                  <MessageResponse streaming={t.id === streamingId} renderCode={renderCode}>
                    {t.text}
                  </MessageResponse>
                )}
              </MessageContent>
              {t.role === "assistant" && t.id !== streamingId && t.text && (
                <MessageActions autohide={t.id !== lastId}>
                  <MessageCopyAction text={t.text} />
                  <MessageRetryAction onClick={() => retry(t.id)} />
                  <MessageFeedback />
                </MessageActions>
              )}
            </Message>
          ))}
        </ConversationContent>
        <ConversationScrollButton />
      </Conversation>
      <div className="mx-auto w-full max-w-3xl px-4 pb-4">
        <PromptComposer
          status={status}
          onStop={stop}
          allowAttachments={false}
          placeholder="Ask a follow-up"
          defaultValue="How long will the backfill take?"
          onSubmit={({ text }) => ask(text)}
        />
      </div>
    </div>
  );
}

function ErrorTurnDemo() {
  return (
    <div className="w-full max-w-2xl space-y-8">
      <Message from="user">
        <MessageContent from="user">Draft a reply to Marguerite declining the Thursday review, and propose Monday at 10:30.</MessageContent>
      </Message>
      <Message from="assistant">
        <MessageContent>
          <MessageResponse>{"Hi Marguerite, thanks for the invite. I can't make Thursday's review, but"}</MessageResponse>
        </MessageContent>
        <MessageError onRetry={() => {}}>
          <p className="font-medium">The response stopped early.</p>
          <p className="text-muted-foreground">The connection dropped after 2.4s. Retry picks up from your last message.</p>
        </MessageError>
      </Message>
    </div>
  );
}

export const demos: Demo[] = [
  {
    name: "Conversation with follow-up",
    description: "Send the prefilled follow-up: it streams in, follows the bottom, and actions appear when it finishes.",
    layout: "padded",
    render: () => <ChatDemo />,
  },
  {
    name: "Interrupted reply",
    description: "Partial text stays; the error says what happened and offers Retry.",
    layout: "padded",
    render: () => <ErrorTurnDemo />,
  },
  {
    name: "Empty thread",
    render: () => (
      <div className="h-72 w-full max-w-xl rounded-xl border border-dashed border-border">
        <ConversationEmptyState
          icon={<MessagesSquareIcon />}
          title="Ask about your workspace"
          description="Answers cite the docs, tickets and dashboards they come from."
        />
      </div>
    ),
  },
];
