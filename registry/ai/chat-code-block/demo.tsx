import { PlayIcon } from "lucide-react";
import { Button } from "@/registry/actions/button";
import { ChatCodeBlock } from "@/registry/ai/chat-code-block";
import type { Demo } from "@/registry/types";

const MIGRATION = `-- Adds per-seat billing without locking the accounts table
ALTER TABLE accounts ADD COLUMN seat_limit integer;

UPDATE accounts
SET seat_limit = CASE plan
  WHEN 'team' THEN 10
  WHEN 'business' THEN 50
  ELSE 3
END
WHERE seat_limit IS NULL;

CREATE INDEX CONCURRENTLY idx_accounts_plan ON accounts (plan);`;

const HOOK = `import { useEffect, useState } from "react";

/** Debounces a value so search only fires after the user pauses typing. */
export function useDebounced<T>(value: T, delay = 250): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}`;

const LONG_LINE = `curl -X POST https://api.northwind.dev/v2/exports -H "Authorization: Bearer $NORTHWIND_TOKEN" -H "Content-Type: application/json" -d '{"range":"2026-10-01/2026-10-31","format":"parquet","include":["invoices","refunds"]}'`;

export const demos: Demo[] = [
  {
    name: "Filename, language and copy",
    description: "Token colours come from the theme's chart tokens; switch themes to see them follow.",
    layout: "padded",
    render: () => (
      <div className="w-full max-w-2xl">
        <ChatCodeBlock code={MIGRATION} language="sql" filename="db/migrations/0042_seat_limits.sql" />
      </div>
    ),
  },
  {
    name: "Line numbers and changed lines",
    layout: "padded",
    render: () => (
      <div className="w-full max-w-2xl">
        <ChatCodeBlock code={HOOK} language="ts" filename="src/hooks/use-debounced.ts" showLineNumbers highlightLines={[6, 7]} />
      </div>
    ),
  },
  {
    name: "Long line with wrap toggle and an extra action",
    description: "Scrolls sideways by default; the wrap button reflows it.",
    layout: "padded",
    render: () => (
      <div className="w-full max-w-xl">
        <ChatCodeBlock
          code={LONG_LINE}
          language="bash"
          actions={
            <Button type="button" variant="ghost" size="xs" className="text-muted-foreground hover:text-foreground">
              <PlayIcon />
              Run
            </Button>
          }
        />
      </div>
    ),
  },
  {
    name: "Plain text, unknown language",
    render: () => (
      <div className="w-full max-w-md">
        <ChatCodeBlock code={"Build finished in 41.2s\n3 warnings, 0 errors\nOutput: dist/ (2.4 MB)"} language="text" />
      </div>
    ),
  },
];
