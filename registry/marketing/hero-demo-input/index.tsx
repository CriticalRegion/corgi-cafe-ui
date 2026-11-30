// Hero with live demo input — original (Hack Design). Layout rhythm follows Tailark Mist's centred
// heroes (MIT, https://github.com/tailark/blocks); the try-it-now input, its idle/running/result/error
// states and the result reveal are written here.
import * as React from "react";
import { AnimatePresence, motion, useReducedMotionConfig } from "motion/react";
import { ArrowRightIcon, CircleAlertIcon, LoaderCircleIcon } from "lucide-react";
import { duration, ease, distance } from "@/lib/motion";
import { cn } from "@/lib/utils";

type DemoState =
  | { status: "idle" }
  | { status: "running"; value: string }
  | { status: "done"; value: string; result: React.ReactNode }
  | { status: "error"; value: string; message: string };

type HeroDemoInputProps = Omit<React.ComponentProps<"section">, "title" | "onSubmit"> & {
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  description: React.ReactNode;
  /** Visible label for the input (rendered sr-only); describe what to paste. */
  inputLabel: string;
  placeholder?: string;
  defaultValue?: string;
  submitLabel?: string;
  /** Example values shown as one-click chips under the input. */
  examples?: string[];
  /** Return an error message to block the run, or null when the value is fine. */
  validate?: (value: string) => string | null;
  /** Do the demo work. Resolve with the result to show, or throw an Error with a readable message. */
  onRun: (value: string) => Promise<React.ReactNode>;
  /** Small print under the input: no sign-up, limits, privacy. */
  footnote?: React.ReactNode;
  /** Run defaultValue once on mount so visitors land on a finished example. */
  autoRun?: boolean;
};

function HeroDemoInput({
  eyebrow,
  title,
  description,
  inputLabel,
  placeholder,
  defaultValue = "",
  submitLabel = "Try it",
  examples,
  validate,
  onRun,
  footnote,
  autoRun = false,
  className,
  ...props
}: HeroDemoInputProps) {
  const id = React.useId();
  const [value, setValue] = React.useState(defaultValue);
  const [state, setState] = React.useState<DemoState>({ status: "idle" });
  const reduce = useReducedMotionConfig();
  const run = React.useRef(0);

  const start = async (raw: string) => {
    const v = raw.trim();
    const invalid = validate?.(v) ?? (v ? null : "Paste something to try it.");
    if (invalid) {
      setState({ status: "error", value: v, message: invalid });
      return;
    }
    const ticket = ++run.current;
    setState({ status: "running", value: v });
    try {
      const result = await onRun(v);
      if (ticket === run.current) setState({ status: "done", value: v, result });
    } catch (e) {
      if (ticket === run.current)
        setState({ status: "error", value: v, message: e instanceof Error ? e.message : "Something went wrong. Try again." });
    }
  };

  React.useEffect(() => {
    if (autoRun && defaultValue) void start(defaultValue);
    // Mount only: later edits are the visitor's.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const running = state.status === "running";
  const error = state.status === "error" ? state.message : null;

  return (
    <section data-slot="hero-demo-input" className={cn("py-16 md:py-24", className)} {...props}>
      <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
        {eyebrow && <p className="mb-4 text-sm font-medium text-primary">{eyebrow}</p>}
        <h1 className="font-display text-4xl font-semibold tracking-tight text-balance sm:text-5xl">{title}</h1>
        <p className="mx-auto mt-5 max-w-xl text-lg text-pretty text-muted-foreground">{description}</p>

        <form
          className="mx-auto mt-10 max-w-xl text-left"
          onSubmit={(e) => {
            e.preventDefault();
            void start(value);
          }}
          noValidate
        >
          <label htmlFor={`${id}-input`} className="sr-only">
            {inputLabel}
          </label>
          <div
            className={cn(
              "flex items-center gap-2 rounded-xl border border-input bg-card p-1.5 shadow-raised transition-shadow duration-150",
              "focus-within:outline-solid focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring",
              error && "border-destructive",
            )}
          >
            <input
              id={`${id}-input`}
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                if (state.status === "error") setState({ status: "idle" });
              }}
              placeholder={placeholder}
              autoComplete="off"
              spellCheck={false}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? `${id}-error` : undefined}
              className="h-10 min-w-0 flex-1 bg-transparent px-3 font-mono text-sm outline-none placeholder:text-muted-foreground"
            />
            <button
              type="submit"
              disabled={running}
              aria-busy={running || undefined}
              className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors duration-150 hover:bg-primary/90 disabled:cursor-progress disabled:opacity-80"
            >
              {running ? (
                <LoaderCircleIcon className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <ArrowRightIcon className="size-4" aria-hidden="true" />
              )}
              <span className="max-sm:sr-only">{running ? "Running" : submitLabel}</span>
            </button>
          </div>
          {error && (
            <p id={`${id}-error`} className="mt-2 flex items-center gap-1.5 text-sm text-destructive">
              <CircleAlertIcon className="size-4 shrink-0" aria-hidden="true" />
              {error}
            </p>
          )}
          {examples && examples.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <span>Try</span>
              {examples.map((ex) => (
                <button
                  key={ex}
                  type="button"
                  disabled={running}
                  onClick={() => {
                    setValue(ex);
                    void start(ex);
                  }}
                  className="cursor-pointer rounded-full border border-border bg-background px-2.5 py-0.5 font-mono text-xs transition-colors duration-150 hover:border-input hover:text-foreground disabled:opacity-50"
                >
                  {ex}
                </button>
              ))}
            </div>
          )}
          {footnote && <p className="mt-4 text-xs text-muted-foreground">{footnote}</p>}
        </form>

        <div className="mx-auto mt-8 max-w-2xl text-left" aria-live="polite" aria-busy={running || undefined}>
          <AnimatePresence mode="wait" initial={false}>
            {running && (
              <motion.div
                key="running"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: duration.fast }}
                className="space-y-2.5 rounded-xl border border-border bg-card p-5"
              >
                <span className="sr-only">Working on {state.value}</span>
                {[92, 76, 84, 58].map((w, i) => (
                  <div key={i} className="h-3 animate-pulse-soft rounded bg-muted" style={{ width: `${w}%` }} />
                ))}
              </motion.div>
            )}
            {state.status === "done" && (
              <motion.div
                key={`done-${state.value}`}
                initial={{ opacity: 0, y: reduce ? 0 : distance.small }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: duration.slow, ease: ease.emphasized }}
              >
                {state.result}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

export { HeroDemoInput, type HeroDemoInputProps };
