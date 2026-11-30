import type { Claim, Delay, Journey, RefundBand, Ticket } from "./types";
import { getDelay } from "./rail";

/** Demo bands requested for the hackathon; operators' actual policies may differ. */
export function refundBand(minutesLate: number): RefundBand {
  if (!Number.isFinite(minutesLate) || minutesLate < 0) throw new Error("Delay must be a non-negative number of minutes.");
  if (minutesLate < 15) return "none";
  if (minutesLate < 30) return "15-29";
  if (minutesLate < 60) return "30-59";
  if (minutesLate < 120) return "60-119";
  return "120+";
}

/**
 * All money is in pence. Match the team's demo rules: 15–29 / 30–59 pay
 * 25% / 50% of the single-leg fare; 60–119 pays one single fare (half a return);
 * 120+ pays the full fare paid. Compensation never exceeds the ticket price.
 */
export function refundFor(minutesLate: number, farePence: number, ticketType: Ticket["type"] = "single"): number {
  if (!Number.isSafeInteger(farePence) || farePence < 0) throw new Error("Fare must be a non-negative integer number of pence.");
  const band = refundBand(minutesLate);
  const singleLegFare = ticketType === "return" ? farePence / 2 : farePence;
  switch (band) {
    case "none": return 0;
    case "15-29": return Math.round(singleLegFare * 0.25);
    case "30-59": return Math.round(singleLegFare * 0.5);
    case "60-119": return Math.round(singleLegFare);
    case "120+": return farePence;
  }
}

/** Adapter for the existing Wallet and OwedBanner screens. Uses mock rail data. */
export function buildJourneys(tickets: Ticket[]): Journey[] {
  return tickets.map((ticket) => {
    const delay = getDelay(ticket);
    return {
      ticket,
      delay,
      band: refundBand(delay.minutesLate),
      owedPence: refundFor(delay.minutesLate, ticket.pricePence, ticket.type),
    };
  });
}

const OPERATOR_URLS: Record<string, string> = {
  "Avanti West Coast": "https://www.avantiwestcoast.co.uk/help-and-support/delay-repay",
  LNER: "https://www.lner.co.uk/support/refunds-and-compensation/delay-repay/",
  GWR: "https://www.gwr.com/help-and-support/refunds-and-compensation/delay-repay",
  Southern: "https://www.southernrailway.com/delay-repay",
  Northern: "https://www.northernrailway.co.uk/delay-repay",
};

function claimText(ticket: Ticket, delay: Delay): string {
  if (delay.ticketId !== ticket.id) throw new Error("This delay belongs to a different ticket.");
  if (delay.cancelled) throw new Error("Cancelled journeys need manual review; the demo calculates arrival delays only.");
  const amount = refundFor(delay.minutesLate, ticket.pricePence, ticket.type);
  if (amount === 0) throw new Error("This journey is not eligible under the demo's 15-minute threshold.");
  const pounds = (pence: number) => `£${(pence / 100).toFixed(2)}`;
  return [
    `Dear ${ticket.operator} Delay Repay team,`,
    "",
    `I would like to claim Delay Repay compensation for my journey on ${ticket.departs.slice(0, 10)}.`,
    `Booking reference: ${ticket.bookingRef}`,
    `Route: ${ticket.fromName} (${ticket.from}) to ${ticket.toName} (${ticket.to})`,
    `Scheduled departure: ${ticket.departs.replace("T", " ")}`,
    `Scheduled arrival: ${ticket.arrives.replace("T", " ")}`,
    `Actual arrival: ${delay.actualArrival?.replace("T", " ") ?? "Not available"}`,
    `Delay at destination: ${delay.minutesLate} minutes`,
    `Ticket: ${ticket.type}; fare paid ${pounds(ticket.pricePence)}`,
    `Estimated compensation requested: ${pounds(amount)} (band ${refundBand(delay.minutesLate)}).`,
    "",
    "I will attach my ticket and any supporting evidence when submitting this claim.",
    "",
    "DEMO DRAFT — arrival times are mock data, not verified rail evidence.",
    "Check the actual delay, operator's rules and claim deadline before submitting.",
  ].join("\n");
}

/** Text API from the brief; the Journey overload supplies the existing ClaimDrafts screen. */
export function draftClaim(ticket: Ticket, delay: Delay): string;
export function draftClaim(journey: Journey): Claim;
export function draftClaim(ticketOrJourney: Ticket | Journey, delay?: Delay): string | Claim {
  if (!("ticket" in ticketOrJourney)) {
    if (!delay) throw new Error("A delay is required to draft a claim.");
    return claimText(ticketOrJourney, delay);
  }
  const { ticket, delay: journeyDelay } = ticketOrJourney;
  const body = claimText(ticket, journeyDelay);
  const operatorUrl = OPERATOR_URLS[ticket.operator];
  if (!operatorUrl) throw new Error("No claim form is configured for this operator.");
  const deadline = new Date(`${ticket.departs.slice(0, 10)}T00:00:00Z`);
  deadline.setUTCDate(deadline.getUTCDate() + 28);
  const journey: Journey = {
    ticket,
    delay: journeyDelay,
    band: refundBand(journeyDelay.minutesLate),
    owedPence: refundFor(journeyDelay.minutesLate, ticket.pricePence, ticket.type),
  };
  return { id: `claim-${ticket.id}`, journey, status: "draft", body, operatorUrl, deadline: deadline.toISOString().slice(0, 10) };
}
