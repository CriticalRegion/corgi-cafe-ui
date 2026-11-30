// Adapted from Vercel AI Elements `suggestion.tsx` (Apache-2.0, Copyright 2023 Vercel, Inc.),
// with the empty-thread welcome layout following assistant-ui's ThreadWelcome (MIT).
// Kept: suggestions are buttons that hand their prompt to onSelect; chips sit in a horizontal
// row that scrolls. Changed: a two-line card variant (title plus the fuller prompt, optional
// icon), a welcome block with a display-font greeting, a scroll-snapping chip row without a
// ScrollArea dependency, and a staggered entrance that is skipped under reduced motion.
import * as React from "react";
import { ArrowUpRightIcon } from "lucide-react";
import { motion, useReducedMotionConfig } from "motion/react";
import { cn } from "@/lib/utils";
import { distance, duration, ease } from "@/lib/motion";

interface PromptSuggestion {
  /** Short label, e.g. "Summarise a PDF". */
  title: string;
  /** The full prompt sent on click. Shown as the second line in cards. */
  prompt: string;
  icon?: React.ReactNode;
}

type SuggestionChipsProps = Omit<React.ComponentProps<"div">, "onSelect"> & {
  suggestions: PromptSuggestion[];
  onSelect?: (prompt: string, suggestion: PromptSuggestion) => void;
};

/** One row of pill buttons that scrolls sideways. Use above the composer once a thread has started. */
function SuggestionChips({ suggestions, onSelect, className, ...props }: SuggestionChipsProps) {
  return (
    <div
      role="group"
      aria-label="Suggested prompts"
      className={cn("flex w-full snap-x gap-2 overflow-x-auto pb-1 [scrollbar-width:none]", className)}
      {...props}
    >
      {suggestions.map((s) => (
        <button
          key={s.title}
          type="button"
          onClick={() => onSelect?.(s.prompt, s)}
          className="inline-flex h-8 shrink-0 snap-start items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-sm whitespace-nowrap text-foreground transition-colors hover:border-input hover:bg-accent [&_svg]:size-3.5 [&_svg]:text-muted-foreground"
        >
          {s.icon}
          {s.title}
        </button>
      ))}
    </div>
  );
}

type SuggestionCardsProps = Omit<React.ComponentProps<"div">, "onSelect"> & {
  suggestions: PromptSuggestion[];
  onSelect?: (prompt: string, suggestion: PromptSuggestion) => void;
};

/** A 2-column grid of two-line suggestions for an empty thread. */
function SuggestionCards({ suggestions, onSelect, className, ...props }: SuggestionCardsProps) {
  const reduced = useReducedMotionConfig();
  return (
    <div role="group" aria-label="Suggested prompts" className={cn("grid w-full gap-2 sm:grid-cols-2", className)} {...props}>
      {suggestions.map((s, i) => (
        <motion.button
          key={s.title}
          type="button"
          onClick={() => onSelect?.(s.prompt, s)}
          initial={reduced ? false : { opacity: 0, y: distance.small }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: duration.slow, ease: ease.emphasized, delay: 0.05 * i }}
          className="group/card flex items-start gap-3 rounded-xl border border-border bg-card p-3.5 text-left transition-colors hover:border-input hover:bg-accent/50"
        >
          {s.icon && (
            <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground [&_svg]:size-4">
              {s.icon}
            </span>
          )}
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-medium text-foreground">{s.title}</span>
            <span className="mt-0.5 line-clamp-2 block text-xs leading-relaxed text-muted-foreground">{s.prompt}</span>
          </span>
          <ArrowUpRightIcon
            aria-hidden="true"
            className="size-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover/card:opacity-100 group-focus-visible/card:opacity-100"
          />
        </motion.button>
      ))}
    </div>
  );
}

type ThreadWelcomeProps = React.ComponentProps<"div"> & {
  /** Display-font greeting, e.g. "Good morning, Priya". */
  title: React.ReactNode;
  description?: React.ReactNode;
  /** A small mark above the greeting (logo or icon). */
  mark?: React.ReactNode;
};

/** The empty-thread hero: greeting, one line of help, then whatever you pass (cards, composer). */
function ThreadWelcome({ title, description, mark, className, children, ...props }: ThreadWelcomeProps) {
  return (
    <div className={cn("mx-auto flex w-full max-w-2xl flex-col items-center gap-6 px-4 text-center", className)} {...props}>
      <div className="space-y-2">
        {mark && <div className="mb-4 flex justify-center text-primary [&_svg]:size-6">{mark}</div>}
        <h2 className="font-display text-3xl font-medium tracking-tight text-balance text-foreground">{title}</h2>
        {description && <p className="text-pretty text-muted-foreground">{description}</p>}
      </div>
      {children}
    </div>
  );
}

export { SuggestionChips, SuggestionCards, ThreadWelcome, type PromptSuggestion };
