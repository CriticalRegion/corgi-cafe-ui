import { useState } from "react";
import { DatePicker, DateRangePicker, type DateRange } from "@/registry/forms/date-picker";
import type { Demo } from "@/registry/types";

const today = new Date();
today.setHours(0, 0, 0, 0);

function firstBusinessDay(date: Date) {
  const next = new Date(date);
  while (next.getDay() === 0 || next.getDay() === 6) next.setDate(next.getDate() + 1);
  return next;
}

function InvoiceDue() {
  const [due, setDue] = useState<Date | undefined>(firstBusinessDay(new Date(today.getFullYear(), today.getMonth() + 1, 5)));
  return (
    <DatePicker
      label="Payment due date"
      value={due}
      onValueChange={setDue}
      min={today}
      disabledDays={{ dayOfWeek: [0, 6] }}
      hint="Weekends are unavailable. Bank transfers settle on business days."
      required
      error={due ? undefined : "Choose when this invoice is due."}
    />
  );
}

function BookingRange() {
  const [range, setRange] = useState<DateRange | undefined>({
    from: new Date(today.getFullYear(), today.getMonth() + 1, 12),
    to: new Date(today.getFullYear(), today.getMonth() + 1, 16),
  });
  const nights = range?.from && range.to ? Math.round((range.to.getTime() - range.from.getTime()) / 86_400_000) : 0;
  return (
    <div className="flex flex-col gap-2">
      <DateRangePicker label="Stay" value={range} onValueChange={setRange} min={today} hint="Check-in from 15:00, check-out by 11:00." />
      <p className="text-xs text-muted-foreground tabular-nums">{nights > 0 ? `${nights} night${nights === 1 ? "" : "s"} in Lisbon` : "Pick check-in and check-out"}</p>
    </div>
  );
}

export const demos: Demo[] = [
  {
    name: "Single date with limits",
    description: "Enter or Space opens the calendar; arrow keys move, PageUp/PageDown change month, Escape closes. Past days and weekends are disabled.",
    render: () => (
      <div className="w-80 max-w-full">
        <InvoiceDue />
      </div>
    ),
  },
  {
    name: "Date range",
    description: "Click a start and an end; the popover closes once the range is complete.",
    render: () => (
      <div className="w-96 max-w-full">
        <BookingRange />
      </div>
    ),
  },
  {
    name: "Birth date with dropdowns",
    render: () => (
      <div className="w-80 max-w-full">
        <DatePicker label="Date of birth" dropdowns max={today} placeholder="DD Mon YYYY" optional hint="Used only to verify your identity." />
      </div>
    ),
  },
  {
    name: "Empty and disabled",
    render: () => (
      <div className="flex w-80 max-w-full flex-col gap-5">
        <DatePicker label="Statement end date" />
        <DatePicker label="Fiscal year start" disabled defaultValue={new Date(2026, 3, 1)} hint="Set by your accountant." />
      </div>
    ),
  },
];
