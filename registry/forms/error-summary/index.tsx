// Error summary — original Hack Design component recreating the GOV.UK Design System "error summary" idea
// (https://design-system.service.gov.uk/components/error-summary/), written from the behaviour only: after a failed submit, focus moves to a summary
// that lists every problem as a link to the field it belongs to. Clicking (or pressing Enter on) a link focuses
// the field and scrolls it into view instead of jumping the URL hash.
import * as React from "react";
import { CircleAlertIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type FormError = {
  /** The id of the input this error belongs to. */
  fieldId: string;
  message: React.ReactNode;
};

type ErrorSummaryProps = {
  errors: FormError[];
  /** Heading text. Default "There is a problem". */
  title?: React.ReactNode;
  /** Intro line under the heading, e.g. "Fix these to continue:". */
  description?: React.ReactNode;
  /**
   * Increment this (for example on every failed submit) to move focus to the summary. Focus is not stolen on
   * the first render unless this is greater than 0.
   */
  focusSignal?: number;
  className?: string;
};

/** Renders nothing when there are no errors. Heading level is h2: place it above the form, below the page h1. */
function ErrorSummary({ errors, title = "There is a problem", description, focusSignal = 0, className }: ErrorSummaryProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const lastSignal = React.useRef(0);
  const headingId = React.useId();

  React.useEffect(() => {
    if (focusSignal > lastSignal.current && errors.length) {
      ref.current?.focus();
      ref.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
    lastSignal.current = focusSignal;
  }, [focusSignal, errors.length]);

  if (!errors.length) return null;

  const goTo = (event: React.MouseEvent<HTMLAnchorElement>, fieldId: string) => {
    const target = document.getElementById(fieldId);
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ block: "center", behavior: "smooth" });
    target.focus({ preventScroll: true });
  };

  return (
    <div
      ref={ref}
      role="alert"
      tabIndex={-1}
      aria-labelledby={headingId}
      data-slot="error-summary"
      className={cn(
        "flex w-full items-start gap-3 rounded-lg border border-destructive bg-destructive-soft p-4 text-foreground outline-none",
        "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-destructive",
        className,
      )}
    >
      <CircleAlertIcon aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-destructive" />
      <div className="flex min-w-0 flex-col gap-2">
        <h2 id={headingId} className="text-sm leading-5 font-semibold">
          {title}
        </h2>
        {description && <p className="text-sm leading-5 text-muted-foreground">{description}</p>}
        <ul className="flex list-disc flex-col gap-1 pl-5 text-sm leading-5 marker:text-destructive">
          {errors.map((error) => (
            <li key={error.fieldId}>
              <a
                href={`#${error.fieldId}`}
                onClick={(event) => goTo(event, error.fieldId)}
                className="font-medium text-destructive underline decoration-destructive/40 underline-offset-4 transition-colors duration-150 hover:decoration-destructive focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {error.message}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export { ErrorSummary, type ErrorSummaryProps, type FormError };
