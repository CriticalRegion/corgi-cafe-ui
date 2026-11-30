// AnimatedNumber — a thin wrapper over Number Flow (MIT, Maxwell Barvian, https://github.com/barvian/number-flow).
// The package does the work (Intl formatting, per-digit rolls, width transitions, grouping); this file adds:
// lib/motion timings, the gallery/MotionConfig reduced-motion setting on top of the OS query,
// tabular numerals, and an optional tone for signed deltas.
import NumberFlow, { NumberFlowGroup, type Format } from "@number-flow/react";
import { useReducedMotionConfig } from "motion/react";
import { cn } from "@/lib/utils";
import { duration } from "@/lib/motion";

type AnimatedNumberProps = {
  value: number;
  /** Intl.NumberFormat options: currency, percent, compact notation, fraction digits. */
  format?: Format;
  locales?: Intl.LocalesArgument;
  prefix?: string;
  suffix?: string;
  /** Digit direction. 0 = each digit takes the shortest path; 1 = always up; -1 = always down. Default: follows the value. */
  trend?: number;
  /** Clamp digits so rollovers work (e.g. seconds: { 1: { max: 5 } }). */
  digits?: Record<number, { max?: number }>;
  /** Colour by sign: positive success, negative destructive, zero muted. For deltas only. */
  signTone?: boolean;
  className?: string;
  /** Force-disable animation (e.g. while the user is typing into a related input). */
  animated?: boolean;
};

const ms = (s: number) => Math.round(s * 1000);

function AnimatedNumber({
  value,
  format,
  locales,
  prefix,
  suffix,
  trend,
  digits,
  signTone = false,
  className,
  animated = true,
}: AnimatedNumberProps) {
  const reduced = useReducedMotionConfig();
  return (
    <NumberFlow
      value={value}
      format={format}
      locales={locales}
      prefix={prefix}
      suffix={suffix}
      digits={digits}
      trend={trend}
      animated={animated && !reduced}
      respectMotionPreference
      willChange
      transformTiming={{ duration: ms(duration.deliberate), easing: "cubic-bezier(0.22, 1, 0.36, 1)" }}
      spinTiming={{ duration: ms(duration.deliberate), easing: "cubic-bezier(0.22, 1, 0.36, 1)" }}
      opacityTiming={{ duration: ms(duration.base), easing: "ease-out" }}
      className={cn(
        "tabular-nums",
        signTone && (value > 0 ? "text-success" : value < 0 ? "text-destructive" : "text-muted-foreground"),
        className,
      )}
    />
  );
}

export { AnimatedNumber, NumberFlowGroup as AnimatedNumberGroup, type AnimatedNumberProps };
