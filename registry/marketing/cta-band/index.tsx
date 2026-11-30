// CTA band — adapted from Tailark Mist "call-to-action/three" (MIT, https://github.com/tailark/blocks,
// registry/bases/base/mist/blocks/call-to-action/three.tsx). Changes: muted and inverted (primary)
// tones, a two-tone headline (muted lead + strong claim), a reassurance list under the actions,
// split layout from md, theme tokens only.
import * as React from "react";
import { CheckIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type CtaBandProps = Omit<React.ComponentProps<"section">, "title"> & {
  /** Muted first half of the headline, e.g. "Month-end in three days." */
  lead?: React.ReactNode;
  /** The claim, shown in full contrast after the lead. */
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Buttons. On tone "inverted", use variant="secondary" for the primary action so it contrasts. */
  actions: React.ReactNode;
  /** Short risk reducers: "No card required", "Cancel any time". */
  reassurance?: string[];
  tone?: "muted" | "inverted";
};

function CtaBand({ lead, title, description, actions, reassurance, tone = "muted", className, ...props }: CtaBandProps) {
  const inverted = tone === "inverted";
  return (
    <section data-slot="cta-band" className={cn("px-4 py-10 sm:px-6", className)} {...props}>
      <div
        className={cn(
          "mx-auto grid max-w-6xl gap-8 rounded-2xl px-6 py-10 sm:px-10 md:grid-cols-[minmax(0,3fr)_auto] md:items-end md:py-14",
          inverted ? "bg-primary text-primary-foreground" : "border border-border bg-muted",
        )}
      >
        <div className="max-w-2xl">
          <h2 className="font-display text-3xl font-semibold tracking-tight text-balance md:text-4xl">
            {lead && <span className={inverted ? "opacity-70" : "text-muted-foreground"}>{lead} </span>}
            {title}
          </h2>
          {description && (
            <p className={cn("mt-4 text-lg text-pretty", inverted ? "opacity-80" : "text-muted-foreground")}>{description}</p>
          )}
        </div>
        <div className="flex flex-col gap-4 md:items-end">
          <div className="flex flex-col gap-3 sm:flex-row">{actions}</div>
          {reassurance && reassurance.length > 0 && (
            <ul className={cn("flex flex-wrap gap-x-4 gap-y-1 text-sm", inverted ? "opacity-80" : "text-muted-foreground")}>
              {reassurance.map((r) => (
                <li key={r} className="flex items-center gap-1.5">
                  <CheckIcon className="size-3.5" aria-hidden="true" />
                  {r}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

export { CtaBand, type CtaBandProps };
