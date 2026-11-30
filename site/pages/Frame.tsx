// #/frame/<id>/<demoIndex>?theme=&mode=&reduced=1
// Renders exactly one demo on the themed canvas. Used by the element page (in an iframe, so
// breakpoints, portals and dark: variants behave like a real app) and by scripts/shot.ts.
import { Component, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { MotionConfig } from "motion/react";
import { cn } from "@/lib/utils";
import type { Demo } from "@/registry/types";
import { byId, themeIds } from "../registry";

export function Frame({ id, demo, params }: { id: string; demo: number; params: URLSearchParams }) {
  const theme = themeIds.includes(params.get("theme") ?? "") ? params.get("theme")! : "neutral";
  const mode = params.get("mode") === "dark" ? "dark" : "light";
  const reduced = params.get("reduced") === "1";
  const entry = byId.get(id);
  const [demos, setDemos] = useState<Demo[] | null>(null);
  const [error, setError] = useState<string | null>(entry ? null : `Unknown registry id "${id}"`);
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const html = document.documentElement;
    html.dataset.theme = theme;
    html.classList.toggle("dark", mode === "dark");
    if (reduced) html.dataset.reducedMotion = "";
    else delete html.dataset.reducedMotion;
    document.title = `${id} · frame ${demo}`;
  }, [theme, mode, reduced, id, demo]);

  useEffect(() => {
    if (!entry) return;
    let live = true;
    entry
      .loadDemos()
      .then((d) => live && setDemos(d))
      .catch((e: Error) => live && setError(`demo.tsx failed to load: ${e.message}`));
    return () => {
      live = false;
    };
  }, [entry]);

  // Report our height to the parent element page so its iframe fits the content.
  useEffect(() => {
    if (window.parent === window || !root.current) return;
    const el = root.current;
    const post = () => window.parent.postMessage({ type: "hd-frame-size", height: Math.ceil(el.getBoundingClientRect().height) }, "*");
    const ro = new ResizeObserver(post);
    ro.observe(el);
    post();
    return () => ro.disconnect();
  }, [demos, error]);

  const current = demos?.[demo];
  const missing = demos && !current ? `Demo ${demo} does not exist (${demos.length} demos)` : null;
  const layout = current?.layout ?? "center";

  return (
    <MotionConfig reducedMotion={reduced ? "always" : "user"}>
      <div
        ref={root}
        data-frame-root
        className={cn(
          "min-h-24 bg-background text-foreground",
          layout === "center" && "flex items-center justify-center p-8 sm:p-10",
          layout === "padded" && "p-6",
        )}
      >
        {error || missing ? (
          <p data-frame-error className="font-mono text-sm text-destructive">
            {error ?? missing}
          </p>
        ) : current ? (
          <Boundary>
            <div data-frame-ready data-demo-count={demos!.length} className={cn(layout === "center" ? "w-full max-w-full" : "contents")}>
              <div className={cn(layout === "center" && "flex justify-center")}>{current.render()}</div>
            </div>
          </Boundary>
        ) : (
          <p className="font-mono text-xs text-muted-foreground">Loading…</p>
        )}
      </div>
    </MotionConfig>
  );
}

class Boundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <pre data-frame-error className="max-w-full overflow-auto font-mono text-xs whitespace-pre-wrap text-destructive">
          Demo crashed: {this.state.error.message}
        </pre>
      );
    }
    return this.props.children;
  }
}
