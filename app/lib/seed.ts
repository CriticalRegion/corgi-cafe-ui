// Demo seed: a wallet of 5 journeys with varied delays so the banner reads £47.28 on first load.
// Self-contained (FAKE: mocked rail data), so the demo works even before rail.ts/refund.ts land.
// Once refund.ts exists, prefer its buildJourneys/draftClaim; seedClaim is the fallback.
import type { Claim, Delay, Journey, RefundBand, Ticket } from "./types";

/** Delay Repay bands: 15-29 min 25%, 30-59 50%, 60-119 100% of a single (half a return), 120+ 100% of a return. */
export function bandFor(minutesLate: number, cancelled = false): RefundBand {
  if (cancelled || minutesLate >= 120) return "120+";
  if (minutesLate >= 60) return "60-119";
  if (minutesLate >= 30) return "30-59";
  if (minutesLate >= 15) return "15-29";
  return "none";
}

export function owedFor(t: Ticket, band: RefundBand): number {
  const leg = t.type === "return" ? t.pricePence / 2 : t.pricePence;
  const share = { none: 0, "15-29": 0.25, "30-59": 0.5, "60-119": 1, "120+": 1 }[band];
  const base = band === "120+" ? t.pricePence : leg;
  return Math.round(base * share);
}

const ticket = (t: Omit<Ticket, "source">): Ticket => ({ ...t, source: "sample" });
const addMin = (iso: string, m: number) => {
  const d = new Date(iso + ":00Z");
  d.setUTCMinutes(d.getUTCMinutes() + m);
  return d.toISOString().slice(0, 16);
};

const SEED: [Ticket, number][] = [
  [ticket({ id: "t-avanti", operator: "Avanti West Coast", from: "EUS", to: "MAN", fromName: "London Euston", toName: "Manchester Piccadilly", departs: "2026-11-24T08:30", arrives: "2026-11-24T10:38", type: "single", pricePence: 5420, bookingRef: "AVW7Q2K9" }), 42],
  [ticket({ id: "t-lner", operator: "LNER", from: "KGX", to: "YRK", fromName: "London Kings Cross", toName: "York", departs: "2026-11-26T17:00", arrives: "2026-11-26T18:52", type: "return", pricePence: 11860, bookingRef: "LN4H8TZC" }), 22],
  [ticket({ id: "t-southern", operator: "Southern", from: "BTN", to: "VIC", fromName: "Brighton", toName: "London Victoria", departs: "2026-11-27T07:48", arrives: "2026-11-27T08:51", type: "single", pricePence: 2140, bookingRef: "SN2R6WQD" }), 16],
  [ticket({ id: "t-gwr", operator: "GWR", from: "BRI", to: "PAD", fromName: "Bristol Temple Meads", toName: "London Paddington", departs: "2026-11-28T07:15", arrives: "2026-11-28T08:57", type: "single", pricePence: 3150, bookingRef: "GW9P3MXA" }), 0],
  [ticket({ id: "t-northern", operator: "Northern", from: "LDS", to: "MAN", fromName: "Leeds", toName: "Manchester Victoria", departs: "2026-11-29T09:12", arrives: "2026-11-29T10:05", type: "single", pricePence: 1020, bookingRef: "NT8K1PLE" }), 9],
];

export const SEED_JOURNEYS: Journey[] = SEED.map(([t, late]) => {
  const delay: Delay = { ticketId: t.id, actualArrival: addMin(t.arrives, late), minutesLate: late, cancelled: false };
  const band = bandFor(late);
  return { ticket: t, delay, band, owedPence: owedFor(t, band) };
});

const OPERATOR_URLS: Record<string, string> = {
  "Avanti West Coast": "https://www.avantiwestcoast.co.uk/help-and-support/delay-repay",
  LNER: "https://www.lner.co.uk/support/refunds-and-compensation/delay-repay/",
  Southern: "https://www.southernrailway.com/delay-repay",
  GWR: "https://www.gwr.com/help-and-support/refunds-and-compensation/delay-repay",
  Northern: "https://www.northernrailway.co.uk/delay-repay",
};

const gbp = (p: number) => `£${(p / 100).toFixed(2)}`;
const pct = { none: "0%", "15-29": "25%", "30-59": "50%", "60-119": "100%", "120+": "100%" };

/** Fallback claim drafter (refund.ts's draftClaim replaces it when it lands). */
export function seedClaim(j: Journey): Claim {
  const t = j.ticket;
  const travel = new Date(t.departs + ":00Z");
  const deadline = new Date(travel.getTime() + 28 * 864e5).toISOString().slice(0, 10);
  const body = [
    `Delay Repay claim: ${t.operator}`,
    `Booking reference: ${t.bookingRef}`,
    `Journey: ${t.fromName} (${t.from}) to ${t.toName} (${t.to})`,
    `Scheduled: ${t.departs.replace("T", " ")} – ${t.arrives.slice(11)}`,
    `Actual arrival: ${j.delay.actualArrival?.slice(11) ?? "cancelled"} (${j.delay.minutesLate} minutes late)`,
    `Ticket: ${t.type} · ${gbp(t.pricePence)}`,
    `Delay band ${j.band} min → ${pct[j.band]}${t.type === "return" && j.band !== "120+" ? " of the single-leg fare" : ""}`,
    `Compensation requested: ${gbp(j.owedPence)}`,
  ].join("\n");
  return { id: `claim-${t.id}`, journey: j, status: "draft", body, operatorUrl: OPERATOR_URLS[t.operator] ?? "https://www.nationalrail.co.uk/help-and-assistance/compensation-and-refunds/delay-repay/", deadline };
}
