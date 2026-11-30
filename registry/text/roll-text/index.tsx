// Roll Text — adapted from Animata (MIT, https://github.com/codse/animata, animata/text/roll-text.tsx
// and roll-text.css). Changes: the keyframe state machine and stylesheet are replaced by Tailwind
// group-hover / group-focus-visible transitions (so it also rolls back on leave), theme ease and
// duration tokens, and reduced motion turns the roll off entirely (motion-reduce:).
import * as React from "react";
import { cn } from "@/lib/utils";

export type RollStagger = "none" | "word" | "character";

export interface RollTextProps extends Omit<React.ComponentPropsWithoutRef<"span">, "children"> {
  /** The label. It is drawn twice (stacked) and rolled to the second copy. */
  text: string;
  /**
   * Stagger the roll per word or per character. "none" rolls the whole label at once.
   * @default "character"
   */
  stagger?: RollStagger;
  /** ms between staggered units. */
  staggerMs?: number;
  /** ms per unit. */
  durationMs?: number;
  /** Classes for the second (revealed) copy, e.g. "text-primary". */
  rollClassName?: string;
}

/**
 * Decorative rolling label. It rolls when the nearest ancestor with the `group/roll` class is
 * hovered or keyboard-focused, so put `group/roll` on the link or button that wraps it.
 */
function RollText({
  text,
  stagger = "character",
  staggerMs = 18,
  durationMs = 360,
  rollClassName,
  className,
  style,
  ...props
}: RollTextProps) {
  const units = React.useMemo(() => {
    if (stagger === "none") return [text];
    if (stagger === "word") return text.split(/(\s+)/);
    return Array.from(text);
  }, [text, stagger]);

  return (
    <span className={cn("relative inline-block whitespace-pre", className)} style={style} {...props}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="select-none">
        {units.map((unit, i) => (
          <span
            key={`${i}-${unit}`}
            className="relative inline-grid overflow-clip align-baseline [clip-path:inset(0)] [font-kerning:none]"
          >
            <span className="invisible col-start-1 row-start-1 whitespace-pre">{unit}</span>
            <span
              className={cn(
                "absolute inset-x-0 top-0 flex flex-col whitespace-pre",
                "transition-transform ease-emphasized will-change-transform",
                "group-hover/roll:-translate-y-1/2 group-focus-visible/roll:-translate-y-1/2",
                "motion-reduce:transition-none motion-reduce:group-hover/roll:translate-y-0 motion-reduce:group-focus-visible/roll:translate-y-0",
              )}
              style={{ transitionDuration: `${durationMs}ms`, transitionDelay: `${i * staggerMs}ms` }}
            >
              <span className="block">{unit}</span>
              <span className={cn("block", rollClassName)}>{unit}</span>
            </span>
          </span>
        ))}
      </span>
    </span>
  );
}

export { RollText };
