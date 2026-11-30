import type { Delay, Journey, Ticket } from "./types";

// FAKE: no live rail API. These fixed services exist only for the sample-email demo.
export const MOCK_TIMETABLE = [
  { from: "EUS", to: "MAN", departs: "2026-11-24T08:30", scheduledArrival: "2026-11-24T10:38", actualArrival: "2026-11-24T11:16" },
  { from: "KGX", to: "YRK", departs: "2026-11-26T17:00", scheduledArrival: "2026-11-26T18:52", actualArrival: "2026-11-26T20:04" },
  { from: "BRI", to: "PAD", departs: "2026-11-28T07:15", scheduledArrival: "2026-11-28T08:57", actualArrival: "2026-11-28T09:05" },
] as const;

/** Returns demo arrival evidence; unknown services fail instead of appearing on time. */
export function getDelay(ticket: Ticket): Delay {
  const service = MOCK_TIMETABLE.find(
    (entry) => entry.from === ticket.from && entry.to === ticket.to && entry.departs === ticket.departs,
  );
  if (!service) throw new Error("No mock rail data for this service. Try one of the three sample emails.");
  if (ticket.arrives !== service.scheduledArrival) {
    throw new Error("The ticket arrival time does not match the mock timetable.");
  }
  // Treat the timezone-free local timetable as UTC for arithmetic, independent of device timezone.
  const minutesLate = Math.max(0, Math.round(
    (Date.parse(`${service.actualArrival}Z`) - Date.parse(`${service.scheduledArrival}Z`)) / 60_000,
  ));
  return { ticketId: ticket.id, actualArrival: service.actualArrival, minutesLate, cancelled: false };
}

/** Minutes late, accepting either a parsed ticket or an already assembled journey. */
export function delayFor(journey: Ticket | Journey): number {
  return "ticket" in journey ? journey.delay.minutesLate : getDelay(journey).minutesLate;
}
