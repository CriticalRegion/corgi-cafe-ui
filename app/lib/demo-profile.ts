export const DEMO_PROFILE_STORAGE_KEY = "corgi-cafe.delay-repay.demo-profile.v1";

export type PayoutPreference = "operator-managed" | "bank-transfer";

export interface DemoProfile {
  version: 1;
  name: string;
  email: string;
  payoutPreference: PayoutPreference;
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
    !["operator-managed", "bank-transfer"].includes(candidate.payoutPreference) ||
    candidate.consent !== true
  ) return null;
  return {
    version: 1,
    name,
    email,
    payoutPreference: candidate.payoutPreference as PayoutPreference,
    consent: true,
  };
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
