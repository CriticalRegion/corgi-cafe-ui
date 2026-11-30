import { SAMPLE_EMAILS } from "./types";
import type { Ticket } from "./types";

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

function localDate(day: string, month: string, year: string, time: string): string {
  const monthIndex = MONTHS.indexOf(month.slice(0, 3).toLowerCase());
  if (monthIndex < 0) throw new Error(`Unrecognised month: ${month}`);
  const iso = `${year}-${String(monthIndex + 1).padStart(2, "0")}-${day.padStart(2, "0")}T${time}`;
  const parsed = new Date(`${iso}:00Z`);
  if (!Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 16) !== iso) {
    throw new Error("The ticket contains an invalid date or time.");
  }
  return iso;
}

/** Regex-only parser. Throws a helpful error rather than inventing missing ticket details. */
export function parseTicket(text: string): Ticket {
  if (!text.trim()) throw new Error("Paste an e-ticket email first.");
  const input = text.replace(/\r\n?/g, "\n").replace(/\u00a0/g, " ").trim();
  const operator = /\bAvanti West Coast\b/i.test(input) ? "Avanti West Coast"
    : /\bLNER\b/i.test(input) ? "LNER"
    : /\bGWR\b|Great Western Railway/i.test(input) ? "GWR" : undefined;
  if (!operator) throw new Error("Could not identify the operator. The demo supports Avanti West Coast, LNER and GWR.");

  const bookingRef = input.match(/\b(?:booking\s+(?:reference|ref)|reference)\s*:?\s*([A-Z0-9-]+)/i)?.[1]?.toUpperCase();
  if (!bookingRef) throw new Error("Could not find a booking reference.");

  const route = input.match(/(?:^|\n)\s*(?:(?:Outward|From)\s*:\s*)?([^\n()]+?)\s*\(([A-Z]{3})\)\s*(?:to\s*:?\s*|->|→)\s*([^\n()]+?)\s*\(([A-Z]{3})\)/i);
  if (!route) throw new Error("Could not find both stations and their three-letter CRS codes.");

  const datedTimes = [...input.matchAll(/\b(\d{1,2})\s+([A-Za-z]{3,9})\s+(\d{4})\s+(\d{2}:\d{2})\b/g)];
  if (!datedTimes.length) throw new Error("Could not find a journey date and departure time.");
  const departure = datedTimes[0];
  const departs = localDate(departure[1], departure[2], departure[3], departure[4]);
  let arrives: string;
  if (datedTimes.length > 1) {
    const arrival = datedTimes[1];
    arrives = localDate(arrival[1], arrival[2], arrival[3], arrival[4]);
  } else {
    const afterDeparture = input.slice(departure.index! + departure[0].length);
    const arrivalTime = afterDeparture.match(/^\s*(?:-|–|—|to)\s*(\d{2}:\d{2})\b/)?.[1];
    if (!arrivalTime) throw new Error("Could not find a scheduled arrival time.");
    arrives = localDate(departure[1], departure[2], departure[3], arrivalTime);
    if (arrives < departs) {
      const nextDay = new Date(`${arrives}:00Z`);
      nextDay.setUTCDate(nextDay.getUTCDate() + 1);
      arrives = nextDay.toISOString().slice(0, 16);
    }
  }
  if (arrives < departs) throw new Error("Scheduled arrival is before departure.");

  const fare = input.match(/(?:£|GBP\s*)(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d{2}))?(?![\d.])/i);
  if (!fare) throw new Error("Could not find a fare in pounds.");
  const pricePence = Number(fare[1].replace(/,/g, "")) * 100 + Number(fare[2] ?? 0);
  if (!Number.isSafeInteger(pricePence)) throw new Error("The fare is too large.");
  const type = /\breturn\b/i.test(input) ? "return" : /\bsingle\b/i.test(input) ? "single" : undefined;
  if (!type) throw new Error("Could not tell whether this is a single or return ticket.");

  return {
    id: `${bookingRef}-${route[2].toUpperCase()}-${route[4].toUpperCase()}-${departs}`,
    operator,
    from: route[2].toUpperCase(),
    to: route[4].toUpperCase(),
    fromName: route[1].trim(),
    toName: route[3].trim(),
    departs,
    arrives,
    type,
    pricePence,
    bookingRef,
    source: SAMPLE_EMAILS.some((sample) => sample.replace(/\r\n?/g, "\n").trim() === input) ? "sample" : "email",
  };
}
