// Delay Repay Bot: the shared contract. rail.ts, tickets.ts, refund.ts and the screens all code
// against these types. Change them only with a board note to the team (`hk note`).

/** A ticket as the passenger bought it (parsed from an e-ticket email or a photo). */
export interface Ticket {
  id: string;
  /** Operator that runs the train, e.g. "Avanti West Coast". Delay Repay is claimed from them. */
  operator: string;
  /** CRS station codes, e.g. "EUS" (London Euston), "MAN" (Manchester Piccadilly). */
  from: string;
  to: string;
  fromName: string;
  toName: string;
  /** Scheduled departure and arrival, ISO 8601 local time, e.g. "2026-11-24T08:30". */
  departs: string;
  arrives: string;
  type: "single" | "return";
  /** Price paid in pence (avoid floating-point money). */
  pricePence: number;
  /** Booking reference from the e-ticket. */
  bookingRef: string;
  /** Where the ticket came from. */
  source: "email" | "photo" | "sample";
}

/** What actually happened to the journey (from rail data; mocked for the demo). */
export interface Delay {
  ticketId: string;
  /** Actual arrival, ISO 8601 local time, or null if the train was cancelled. */
  actualArrival: string | null;
  /** Minutes late at the destination (0 if on time). */
  minutesLate: number;
  cancelled: boolean;
}

/** Delay Repay compensation bands. */
export type RefundBand = "none" | "15-29" | "30-59" | "60-119" | "120+";

export interface Journey {
  ticket: Ticket;
  delay: Delay;
  band: RefundBand;
  /** Compensation owed in pence. */
  owedPence: number;
}

export type ClaimStatus = "draft" | "submitted" | "paid";

export interface Claim {
  id: string;
  journey: Journey;
  status: ClaimStatus;
  /** Filled-in claim text, ready to paste into the operator's Delay Repay form. */
  body: string;
  /** Operator's Delay Repay page. */
  operatorUrl: string;
  /** Claims must be made within 28 days of travel. ISO date. */
  deadline: string;
}

/** Three sample e-ticket emails for the demo and for testing parseTicket(). */
export const SAMPLE_EMAILS: string[] = [
  `Your Avanti West Coast e-ticket
Booking reference: AVW7Q2K9
Outward: London Euston (EUS) to Manchester Piccadilly (MAN)
Departs: 24 Nov 2026 08:30  Arrives: 24 Nov 2026 10:38
Ticket type: Off-Peak Single
Total paid: £54.20`,
  `LNER booking confirmed
Reference: LN4H8TZC
From: London Kings Cross (KGX)  To: York (YRK)
Departure 26 Nov 2026 17:00, arrival 26 Nov 2026 18:52
Anytime Return
Amount charged £118.60`,
  `GWR e-ticket
Booking ref GW9P3MXA
Bristol Temple Meads (BRI) -> London Paddington (PAD)
28 Nov 2026 07:15 - 08:57
Advance Single  £31.50`,
];
