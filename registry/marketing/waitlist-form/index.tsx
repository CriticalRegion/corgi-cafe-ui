// Waitlist form — adapted from HyperUI "newsletter-signup/1" (MIT, https://github.com/markmead/hyperui,
// public/examples/marketing/newsletter-signup/1.html). Changes: converted to React with an async
// onSubmit, client validation, submitting/error/already-joined states, and a success state that
// replaces the form with the visitor's queue position and a copyable referral link. Tokens only.
import * as React from "react";
import { AnimatePresence, motion, useReducedMotionConfig } from "motion/react";
import { CheckIcon, CircleAlertIcon, CopyIcon, LoaderCircleIcon } from "lucide-react";
import { duration, ease, distance } from "@/lib/motion";
import { cn } from "@/lib/utils";

type WaitlistResult = { position?: number; referralUrl?: string; alreadyJoined?: boolean };

type WaitlistFormProps = Omit<React.ComponentProps<"div">, "title" | "onSubmit"> & {
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Resolve with the queue position; throw an Error with a readable message to show it. */
  onSubmit: (email: string) => Promise<WaitlistResult>;
  submitLabel?: string;
  /** Proof and privacy line under the field, e.g. "Join 3,180 teams. No spam." */
  helper?: React.ReactNode;
  /** Text shown under the success heading. */
  successText?: React.ReactNode;
  align?: "left" | "center";
  /** Start in the success state, e.g. for a returning visitor you already know joined. */
  defaultSuccess?: WaitlistResult & { email: string };
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function WaitlistForm({
  eyebrow,
  title,
  description,
  onSubmit,
  submitLabel = "Join the waitlist",
  helper,
  successText = "We will email you when your invite is ready. Share your link to move up the list.",
  align = "left",
  defaultSuccess,
  className,
  ...props
}: WaitlistFormProps) {
  const id = React.useId();
  const reduce = useReducedMotionConfig();
  const [email, setEmail] = React.useState(defaultSuccess?.email ?? "");
  const [status, setStatus] = React.useState<"idle" | "submitting" | "error" | "done">(defaultSuccess ? "done" : "idle");
  const [error, setError] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<WaitlistResult | null>(defaultSuccess ?? null);
  const [copied, setCopied] = React.useState(false);
  const center = align === "center";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const v = email.trim();
    if (!EMAIL.test(v)) {
      setStatus("error");
      setError("Enter a full email address, like ama@paperfold.co.");
      return;
    }
    setStatus("submitting");
    setError(null);
    try {
      const r = await onSubmit(v);
      setResult(r);
      setStatus("done");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Something went wrong. Try again in a moment.");
    }
  };

  const copy = async () => {
    if (!result?.referralUrl) return;
    try {
      await navigator.clipboard.writeText(result.referralUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* Clipboard blocked: the link stays selectable. */
    }
  };

  return (
    <div data-slot="waitlist-form" className={cn("max-w-xl", center && "mx-auto text-center", className)} {...props}>
      {eyebrow && <p className="mb-2 text-sm font-medium text-primary">{eyebrow}</p>}
      <h2 className="font-display text-2xl font-semibold tracking-tight text-balance sm:text-3xl">{title}</h2>
      {description && <p className="mt-3 text-pretty text-muted-foreground">{description}</p>}

      <div className="mt-6" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          {status !== "done" ? (
            <motion.form
              key="form"
              onSubmit={submit}
              noValidate
              exit={{ opacity: 0 }}
              transition={{ duration: duration.fast }}
            >
              <label htmlFor={`${id}-email`} className="sr-only">
                Email address
              </label>
              <div className={cn("flex flex-col gap-3 sm:flex-row", center && "sm:justify-center")}>
                <input
                  id={`${id}-email`}
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (status === "error") setStatus("idle");
                  }}
                  aria-invalid={status === "error" || undefined}
                  aria-describedby={`${id}-help`}
                  disabled={status === "submitting"}
                  className={cn(
                    "h-11 w-full rounded-md border border-input bg-card px-3.5 text-sm shadow-raised outline-none placeholder:text-muted-foreground sm:max-w-xs",
                    "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-60",
                    status === "error" && "border-destructive",
                  )}
                />
                <button
                  type="submit"
                  disabled={status === "submitting"}
                  aria-busy={status === "submitting" || undefined}
                  className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground shadow-raised transition-colors duration-150 hover:bg-primary/90 disabled:cursor-progress disabled:opacity-80"
                >
                  {status === "submitting" && <LoaderCircleIcon className="size-4 animate-spin" aria-hidden="true" />}
                  {status === "submitting" ? "Joining…" : submitLabel}
                </button>
              </div>
              <div id={`${id}-help`} className="mt-3 text-sm">
                {status === "error" && error ? (
                  <p className={cn("flex items-center gap-1.5 text-destructive", center && "justify-center")}>
                    <CircleAlertIcon className="size-4 shrink-0" aria-hidden="true" />
                    {error}
                  </p>
                ) : (
                  helper && <p className="text-muted-foreground">{helper}</p>
                )}
              </div>
            </motion.form>
          ) : (
            <motion.div
              key="done"
              initial={{ opacity: 0, y: reduce ? 0 : distance.small }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: duration.slow, ease: ease.emphasized }}
              className={cn("rounded-xl border border-border bg-card p-5 text-left shadow-raised", center && "mx-auto max-w-md")}
            >
              <p className="flex items-center gap-2 font-medium">
                <span className="flex size-6 items-center justify-center rounded-full bg-success-soft text-success">
                  <CheckIcon className="size-3.5" aria-hidden="true" />
                </span>
                {result?.alreadyJoined ? "You're already on the list" : "You're on the list"}
                {result?.position !== undefined && (
                  <span className="ml-auto font-mono text-sm text-muted-foreground tabular-nums">
                    #{result.position.toLocaleString("en-US")}
                  </span>
                )}
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                {email.trim()} · {successText}
              </p>
              {result?.referralUrl && (
                <div className="mt-4 flex items-center gap-2 rounded-md border border-border bg-muted p-1 pl-3">
                  <span className="min-w-0 flex-1 truncate font-mono text-xs select-all">{result.referralUrl}</span>
                  <button
                    type="button"
                    onClick={copy}
                    className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-sm bg-card px-2.5 text-xs font-medium shadow-raised"
                  >
                    {copied ? <CheckIcon className="size-3.5" aria-hidden="true" /> : <CopyIcon className="size-3.5" aria-hidden="true" />}
                    {copied ? "Copied" : "Copy link"}
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export { WaitlistForm, type WaitlistFormProps, type WaitlistResult };
