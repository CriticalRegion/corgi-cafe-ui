import type { Delay, Journey, Ticket } from "./types";
import { SEED_JOURNEYS } from "./seed";

// FAKE: no live rail API. Reuse the team's five demo services as the source of truth,
// so pasted tickets and the demo wallet cannot disagree about the same train.
export const MOCK_TIMETABLE = SEED_JOURNEYS.map(({ ticket, delay }) => ({
  from: ticket.from,
  to: ticket.to,
  departs: ticket.departs,
  scheduledArrival: ticket.arrives,
  actualArrival: delay.actualArrival,
  cancelled: delay.cancelled,
}));

/** Returns demo arrival evidence; unknown services fail instead of appearing on time. */
export function getDelay(ticket: Ticket): Delay {
  const service = MOCK_TIMETABLE.find(
    (entry) => entry.from === ticket.from && entry.to === ticket.to && entry.departs === ticket.departs,
  );
  if (!service) throw new Error("No mock rail data for this service. Try a sample email or load the team demo.");
  if (ticket.arrives !== service.scheduledArrival) {
    throw new Error("The ticket arrival time does not match the mock timetable.");
  }
  // Treat the timezone-free local timetable as UTC for arithmetic, independent of device timezone.
  const minutesLate = service.actualArrival === null ? 0 : Math.max(0, Math.round(
    (Date.parse(`${service.actualArrival}Z`) - Date.parse(`${service.scheduledArrival}Z`)) / 60_000,
  ));
  return { ticketId: ticket.id, actualArrival: service.actualArrival, minutesLate, cancelled: service.cancelled };
}

/** Minutes late, accepting either a parsed ticket or an already assembled journey. */
export function delayFor(journey: Ticket | Journey): number {
  return "ticket" in journey ? journey.delay.minutesLate : getDelay(journey).minutesLate;
}
