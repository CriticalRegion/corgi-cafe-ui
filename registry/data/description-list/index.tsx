// DescriptionList — original (Hack Design). A semantic <dl> of key-value rows for record details:
// two layouts (stacked on narrow, side-by-side on wide), mono values for ids, a copy button that
// announces itself, "Not set" for missing values, and a loading skeleton.
import * as React from "react";
import { CheckIcon, CopyIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface DescriptionItem {
  term: string;
  /** Value. null or undefined renders a muted "Not set". */
  value?: React.ReactNode;
  /** Monospace and no wrapping, for ids, hashes, keys. */
  mono?: boolean;
  /** Adds a copy button. Provide the plain text to copy. */
  copy?: string;
}

export interface DescriptionListProps extends Omit<React.ComponentProps<"dl">, "children"> {
  items: DescriptionItem[];
  /** "inline" puts term and value on one row from 28rem up; "stacked" always stacks. */
  layout?: "inline" | "stacked";
  /** Draw a hairline between rows. */
  divided?: boolean;
  loading?: boolean;
}

function CopyButton({ text, term }: { text: string; term: string }) {
  const [copied, setCopied] = React.useState(false);
  const timer = React.useRef<number | undefined>(undefined);
  React.useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard can be blocked (insecure origin, permissions). The button still confirms the intent.
    }
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1600);
  };
  return (
    <button
      type="button"
      onClick={copy}
      aria-label={copied ? `${term} copied` : `Copy ${term}`}
      className="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none transition-colors duration-150 ease-standard hover:bg-accent hover:text-accent-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-ring"
    >
      {copied ? <CheckIcon className="size-3.5 text-success" /> : <CopyIcon className="size-3.5" />}
      <span className="sr-only" role="status">
        {copied ? "Copied" : ""}
      </span>
    </button>
  );
}

export function DescriptionList({ items, layout = "inline", divided = true, loading = false, className, ...props }: DescriptionListProps) {
  return (
    <dl
      aria-busy={loading || undefined}
      className={cn("text-sm", divided && "divide-y divide-border", className)}
      {...props}
    >
      {items.map((item) => (
        <div
          key={item.term}
          className={cn("grid gap-1 py-2.5 first:pt-0 last:pb-0", layout === "inline" && "min-[28rem]:grid-cols-[minmax(7rem,2fr)_3fr] min-[28rem]:gap-4")}
        >
          <dt className="text-muted-foreground">{item.term}</dt>
          <dd className="flex min-w-0 items-start justify-between gap-2 text-foreground">
            {loading ? (
              <span aria-hidden className="mt-0.5 h-4 w-3/4 animate-pulse-soft rounded-sm bg-muted motion-reduce:animate-none" />
            ) : item.value === null || item.value === undefined || item.value === "" ? (
              <span className="text-muted-foreground">Not set</span>
            ) : (
              <span className={cn("min-w-0", item.mono ? "truncate font-mono text-[0.8125rem]" : "break-words")}>{item.value}</span>
            )}
            {!loading && item.copy && <CopyButton text={item.copy} term={item.term} />}
          </dd>
        </div>
      ))}
    </dl>
  );
}
