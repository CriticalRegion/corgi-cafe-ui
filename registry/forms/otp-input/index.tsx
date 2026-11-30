// OTP input — adapted from shadcn/ui (MIT, https://github.com/shadcn-ui/ui, apps/v4/registry/new-york-v4/ui/input-otp.tsx)
// on input-otp by Guilherme Rodz (MIT, https://github.com/guilhermerodz/input-otp). One real <input> sits under the
// slots, so paste, SMS autofill (autocomplete=one-time-code), password managers and screen readers all behave.
// Changes: Hack Design tokens, individual rounded slots, grouping, a labelled `OtpField` with hint/error/loading,
// aria-invalid + described-by wiring, and a caret that only blinks when motion is allowed.
import * as React from "react";
import { OTPInput, OTPInputContext, REGEXP_ONLY_DIGITS, REGEXP_ONLY_DIGITS_AND_CHARS } from "input-otp";
import { LoaderCircleIcon } from "lucide-react";
import { cn } from "@/lib/utils";

function OtpSlot({ index, invalid }: { index: number; invalid?: boolean }) {
  const context = React.useContext(OTPInputContext);
  const { char, hasFakeCaret, isActive } = context.slots[index] ?? {};
  return (
    <div
      data-slot="otp-slot"
      data-active={isActive || undefined}
      data-filled={char ? true : undefined}
      aria-hidden="true"
      className={cn(
        "relative flex h-11 w-10 items-center justify-center rounded-md border border-input bg-background text-lg font-medium tabular-nums text-foreground shadow-raised",
        "transition-[border-color,box-shadow] duration-150 ease-standard",
        "data-[active]:z-10 data-[active]:border-ring data-[active]:outline-solid data-[active]:outline-2 data-[active]:outline-offset-1 data-[active]:outline-ring",
        invalid && "border-destructive data-[active]:border-destructive data-[active]:outline-destructive",
      )}
    >
      {char}
      {hasFakeCaret && (
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span className="h-5 w-px bg-foreground motion-safe:animate-pulse" />
        </span>
      )}
    </div>
  );
}

type OtpFieldProps = {
  label: React.ReactNode;
  /** Total characters. Default 6. */
  length?: number;
  /** Split the slots into groups, e.g. [3, 3]. Must add up to length. */
  groups?: number[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Fires once when every slot is filled. Return a promise and the field shows loading until it settles. */
  onComplete?: (value: string) => void | Promise<unknown>;
  hint?: React.ReactNode;
  error?: React.ReactNode;
  /** Allow letters as well as digits. */
  alphanumeric?: boolean;
  disabled?: boolean;
  loading?: boolean;
  autoFocus?: boolean;
  name?: string;
  className?: string;
};

/**
 * Label + slots + hint/error. Type or paste; Backspace goes back; arrow keys move the caret. The control is one
 * input, so the label points at it with htmlFor and the hint/error with aria-describedby.
 */
function OtpField({
  label,
  length = 6,
  groups,
  value,
  defaultValue,
  onChange,
  onComplete,
  hint,
  error,
  alphanumeric,
  disabled,
  loading,
  autoFocus,
  name,
  className,
}: OtpFieldProps) {
  const id = React.useId();
  const messageId = `${id}-message`;
  const layout = groups && groups.reduce((a, b) => a + b, 0) === length ? groups : [length];
  const [pending, setPending] = React.useState(false);
  const [inner, setInner] = React.useState(defaultValue ?? "");
  const current = value ?? inner;
  const busy = loading || pending;

  return (
    <div data-slot="otp-field" className={cn("flex flex-col items-start gap-2", className)}>
      <label htmlFor={id} className="text-sm leading-5 font-medium text-foreground">
        {label}
      </label>
      <div className="flex items-center gap-3">
        <OTPInput
          id={id}
          name={name}
          maxLength={length}
          value={current}
          onChange={(next) => {
            setInner(next);
            onChange?.(next);
          }}
          onComplete={(code) => {
            const result = onComplete?.(code);
            if (result && typeof (result as Promise<unknown>).then === "function") {
              setPending(true);
              (result as Promise<unknown>).finally(() => setPending(false));
            }
          }}
          pattern={alphanumeric ? REGEXP_ONLY_DIGITS_AND_CHARS : REGEXP_ONLY_DIGITS}
          inputMode={alphanumeric ? "text" : "numeric"}
          autoComplete="one-time-code"
          autoFocus={autoFocus}
          disabled={disabled || busy}
          aria-invalid={error ? true : undefined}
          aria-describedby={hint || error ? messageId : undefined}
          aria-busy={busy || undefined}
          containerClassName={cn("group flex items-center gap-3 has-[:disabled]:opacity-60", busy && "cursor-progress")}
          className="disabled:cursor-not-allowed"
        >
          {layout.map((size, groupIndex) => {
            const start = layout.slice(0, groupIndex).reduce((x, y) => x + y, 0);
            return (
              <div key={groupIndex} className="flex items-center gap-2">
                {Array.from({ length: size }, (_, slotIndex) => (
                  <OtpSlot key={start + slotIndex} index={start + slotIndex} invalid={Boolean(error)} />
                ))}
                {groupIndex < layout.length - 1 && <span aria-hidden="true" className="ml-1 h-px w-2.5 bg-input" />}
              </div>
            );
          })}
        </OTPInput>
        {busy && <LoaderCircleIcon aria-hidden="true" className="size-4 animate-spin text-muted-foreground" />}
      </div>
      <div id={messageId} className="min-h-5 text-xs leading-5">
        {error ? (
          <p role="alert" className="font-medium text-destructive">
            {error}
          </p>
        ) : hint ? (
          <p className="text-muted-foreground">{hint}</p>
        ) : null}
      </div>
    </div>
  );
}

export { OtpField, OtpSlot, type OtpFieldProps };
