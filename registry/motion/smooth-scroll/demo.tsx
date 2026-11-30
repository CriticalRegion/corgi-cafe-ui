import { useRef } from "react";
import { Button } from "@/registry/actions/button";
import { SmoothScroll, useSmoothScroll } from "@/registry/motion/smooth-scroll";
import type { Demo } from "@/registry/types";

const chapters = [
  ["01:00", "The forge is lit before dawn", "Charcoal takes 40 minutes to reach 1,100°C, hot enough to fold the steel."],
  ["03:30", "Sixteen folds", "Each fold doubles the layers: by the last one the blade has 65,536."],
  ["09:00", "Quench in clay", "The spine is coated thicker than the edge, so the edge cools faster and hardens."],
  ["14:00", "Polish by hand", "Seven stones, from 220 to 8,000 grit. About 30 hours for one knife."],
];

function Jump() {
  const lenis = useSmoothScroll();
  return <Button size="sm" variant="outline" onClick={() => lenis ? lenis.scrollTo("#polish") : document.getElementById("polish")?.scrollIntoView()}>Jump to polishing</Button>;
}

function Story() {
  const wrapper = useRef<HTMLDivElement>(null);
  return (
    <SmoothScroll wrapper={wrapper}>
      <div ref={wrapper} className="h-[420px] w-full max-w-xl overflow-y-auto rounded-xl border border-border bg-card">
        <div className="space-y-24 p-8 pb-48">
          <div className="flex items-center justify-between"><p className="text-sm text-muted-foreground">How a Seki gyuto is made</p><Jump /></div>
          {chapters.map(([t, h, d], i) => (
            <section key={t} id={i === 3 ? "polish" : undefined}>
              <p className="font-mono text-xs text-muted-foreground tabular-nums">{t}</p>
              <h3 className="mt-1 font-display text-2xl">{h}</h3>
              <p className="mt-2 text-muted-foreground">{d}</p>
            </section>
          ))}
        </div>
      </div>
    </SmoothScroll>
  );
}

export const demos: Demo[] = [{ name: "Story in a container", description: "Wheel-scroll inside the card. Off on touch screens and under reduced motion.", layout: "padded", render: () => <Story /> }];
