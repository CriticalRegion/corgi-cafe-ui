// Field message: adapted from the composition in shadcn/ui's Field (MIT, https://github.com/shadcn-ui/ui,
// apps/v4/registry/new-york-v4/ui/field.tsx: label, description and error under one control).
// Changes: one wrapper that wires id / aria-describedby / aria-invalid for any control through a render
// prop, error / warning / success / hint messages with icons, and a persistent polite live region so
// validation is announced when it appears, without role=alert on every field and without moving focus.
import * as React from "react";
import { CircleAlertIcon, CircleCheckIcon, InfoIcon, TriangleAlertIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type FieldState = "default" | "error" | "warning" | "success";

type ControlProps = {
  id: string;
  "aria-invalid"?: true;
  "aria-describedby": string;
  "aria-required"?: true;
};

type FormFieldProps = {
  label: React.ReactNode;
  /** Always-visible helper text, e.g. format or constraint. */
  hint?: React.ReactNode;
  /** Validation message. Shown with an icon and announced politely when it changes. */
  message?: React.ReactNode;
  state?: FieldState;
  required?: boolean;
  /** Mark optional fields in words instead of asterisks everywhere. */
  optional?: boolean;
  id?: string;
  className?: string;
  /** Receives the props that connect the control to its label, hint and message. */
  children: (props: ControlProps) => React.ReactNode;
};

const messageStyle: Record<FieldState, string> = {
  default: "text-muted-foreground",
  error: "text-destructive",
  warning: "text-warning",
  success: "text-success",
};

const messageIcon = {
  default: InfoIcon,
  error: CircleAlertIcon,
  warning: TriangleAlertIcon,
  success: CircleCheckIcon,
} as const;

function FormField({ label, hint, message, state = "default", required, optional, id: idProp, className, children }: FormFieldProps) {
  const auto = React.useId();
  const id = idProp ?? `field-${auto}`;
  const hintId = `${id}-hint`;
  const messageId = `${id}-message`;
  const Icon = messageIcon[state];
  const describedBy = [hint ? hintId : null, messageId].filter(Boolean).join(" ");

  return (
    <div data-slot="form-field" data-state={state} className={cn("flex w-full flex-col gap-1.5", className)}>
      <label htmlFor={id} className="flex items-baseline gap-1.5 text-sm leading-none font-medium">
        {label}
        {required && (
          <span className="text-muted-foreground" aria-hidden>
            *
          </span>
        )}
        {optional && <span className="text-xs font-normal text-muted-foreground">Optional</span>}
      </label>
      {children({
        id,
        "aria-describedby": describedBy,
        ...(state === "error" ? { "aria-invalid": true as const } : {}),
        ...(required ? { "aria-required": true as const } : {}),
      })}
      {hint && (
        <p id={hintId} className="text-xs leading-4 text-muted-foreground">
          {hint}
        </p>
      )}
      {/* Always mounted: screen readers announce text inserted into an existing live region. */}
      <div id={messageId} aria-live="polite" className="min-h-0 empty:-mt-1.5">
        {message && (
          <p data-slot="field-message-text" className={cn("flex items-start gap-1.5 text-xs leading-4 font-medium", messageStyle[state])}>
            <Icon className="mt-px size-3.5 shrink-0" aria-hidden />
            <span>{message}</span>
          </p>
        )}
      </div>
    </div>
  );
}

/** A text input styled to pair with FormField. Outline turns destructive when aria-invalid. */
function FieldInput({ className, state, ...props }: React.ComponentProps<"input"> & { state?: FieldState }) {
  return (
    <input
      data-slot="field-input"
      data-state={state}
      className={cn(
        "h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-raised outline-none transition-[border-color,box-shadow] duration-150 ease-standard",
        "placeholder:text-muted-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50",
        "aria-invalid:border-destructive aria-invalid:focus-visible:outline-destructive",
        state === "warning" && "border-warning",
        state === "success" && "border-success",
        className,
      )}
      {...props}
    />
  );
}

export { FormField, FieldInput };
export type { FieldState, ControlProps };
