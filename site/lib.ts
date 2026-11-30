import { useCallback, useEffect, useState, useSyncExternalStore } from "react";

// ---- tiny hash router ------------------------------------------------------

export type Route =
  | { name: "home" }
  | { name: "element"; id: string; tab: "preview" | "code" }
  | { name: "themes" }
  | { name: "frame"; id: string; demo: number; params: URLSearchParams }
  | { name: "missing"; hash: string };

function subscribe(cb: () => void) {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
}

export function parseHash(hash: string): Route {
  const [path, query = ""] = hash.replace(/^#/, "").split("?");
  const params = new URLSearchParams(query);
  const parts = path.split("/").filter(Boolean).map(decodeURIComponent);
  if (parts.length === 0) return { name: "home" };
  if (parts[0] === "e" && parts[1]) return { name: "element", id: parts[1], tab: parts[2] === "code" ? "code" : "preview" };
  if (parts[0] === "themes") return { name: "themes" };
  if (parts[0] === "frame" && parts[1]) return { name: "frame", id: parts[1], demo: Number(parts[2] ?? 0) || 0, params };
  return { name: "missing", hash };
}

export function useRoute(): Route {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash, () => "");
  return parseHash(hash);
}

export const href = {
  home: () => "#/",
  element: (id: string, tab?: "code") => `#/e/${encodeURIComponent(id)}${tab ? `/${tab}` : ""}`,
  themes: () => "#/themes",
  frame: (id: string, demo: number, o: { theme: string; mode: string; reduced?: boolean }) =>
    `#/frame/${encodeURIComponent(id)}/${demo}?theme=${o.theme}&mode=${o.mode}${o.reduced ? "&reduced=1" : ""}`,
};

// ---- persisted state ---------------------------------------------------------

export function useStored<T>(key: string, initial: T): [T, (v: T | ((p: T) => T)) => void] {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? initial : (JSON.parse(raw) as T);
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage blocked: keep in memory */
    }
  }, [key, value]);
  return [value, setValue];
}

// ---- clipboard ---------------------------------------------------------------

export function useCopy(timeout = 1400) {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = useCallback(
    async (text: string, label = "copied") => {
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        const ta = document.createElement("textarea");
        ta.value = text;
        document.body.append(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
      }
      setCopied(label);
      window.setTimeout(() => setCopied(null), timeout);
    },
    [timeout],
  );
  return { copied, copy };
}

export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export function licenceOf(meta: { source: { kind: string; license?: string } }) {
  if (meta.source.kind === "original") return "original";
  return meta.source.license ?? "unknown";
}
