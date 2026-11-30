export const DEMO_PROFILE_STORAGE_KEY = "corgi-cafe.delay-repay.demo-profile.v1";

export type PayoutPreference = "operator-managed" | "bank-transfer" | "demo-card";

export interface DemoCard {
  lastFour: string;
  expiry: string;
}

// Display-only fragments: never generate or collect a full card number or CVV.
export function createDemoCard(random = Math.random, now = new Date()): DemoCard {
  const lastFour = Math.floor(random() * 10_000).toString().padStart(4, "0");
  const month = (Math.floor(random() * 12) + 1).toString().padStart(2, "0");
  return { lastFour, expiry: `${month}/${String(now.getFullYear() + 3).slice(-2)}` };
}

export interface DemoProfile {
  version: 1;
  name: string;
  email: string;
  payoutPreference: PayoutPreference;
  demoCard?: DemoCard;
  consent: true;
}

export type DemoProfileReadResult =
  | { status: "empty" }
  | { status: "valid"; profile: DemoProfile }
  | { status: "invalid"; message: string }
  | { status: "unavailable"; message: string };

export type DemoProfileStorage = Pick<Storage, "getItem" | "setItem">;

export function validateDemoProfile(value: unknown): DemoProfile | null {
  if (!value || typeof value !== "object") return null;
  const candidate = value as Record<string, unknown>;
  const name = typeof candidate.name === "string" ? candidate.name.trim() : "";
  const email = typeof candidate.email === "string" ? candidate.email.trim() : "";
  if (
    candidate.version !== 1 ||
    !name ||
    !isValidDemoEmail(email) ||
    typeof candidate.payoutPreference !== "string" ||
    !["operator-managed", "bank-transfer", "demo-card"].includes(candidate.payoutPreference) ||
    candidate.consent !== true
  ) return null;
  let demoCard: DemoCard | undefined;
  if (candidate.payoutPreference === "demo-card") {
    const card = candidate.demoCard as Partial<DemoCard> | undefined;
    if (!card || typeof card.lastFour !== "string" || !/^\d{4}$/.test(card.lastFour) ||
      typeof card.expiry !== "string" || !/^(0[1-9]|1[0-2])\/\d{2}$/.test(card.expiry)) return null;
    demoCard = { lastFour: card.lastFour, expiry: card.expiry };
  }
  return {
    version: 1,
    name,
    email,
    payoutPreference: candidate.payoutPreference as PayoutPreference,
    consent: true,
    ...(demoCard ? { demoCard } : {}),
  };
}

export function describeDemoPayout(profile: Pick<DemoProfile, "payoutPreference" | "demoCard">): string {
  if (profile.payoutPreference === "demo-card") {
    return profile.demoCard
      ? `Demo card ending ${profile.demoCard.lastFour} · expiry ${profile.demoCard.expiry} (simulated)`
      : "Demo card (simulated)";
  }
  return profile.payoutPreference === "bank-transfer" ? "Bank transfer preference" : "Operator-managed / direct payout";
}

export function isValidDemoEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function getBrowserStorage(): DemoProfileStorage {
  if (typeof window === "undefined") throw new Error("Browser storage is unavailable.");
  return window.localStorage;
}

export function readDemoProfile(storage?: DemoProfileStorage): DemoProfileReadResult {
  try {
    const raw = (storage ?? getBrowserStorage()).getItem(DEMO_PROFILE_STORAGE_KEY);
    if (raw === null) return { status: "empty" };
    const profile = validateDemoProfile(JSON.parse(raw));
    return profile
      ? { status: "valid", profile }
      : { status: "invalid", message: "Saved demo details have an unexpected format. They have not been changed." };
  } catch {
    return { status: "unavailable", message: "Browser storage could not be read. Your existing saved data has not been changed." };
  }
}

export function writeDemoProfile(profile: unknown, storage?: DemoProfileStorage): DemoProfile {
  const validated = validateDemoProfile(profile);
  if (!validated) throw new Error("Demo details are incomplete or invalid.");
  (storage ?? getBrowserStorage()).setItem(DEMO_PROFILE_STORAGE_KEY, JSON.stringify(validated));
  return validated;
}
