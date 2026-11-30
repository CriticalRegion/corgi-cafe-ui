import { LottiePlayer } from "@/registry/motion/lottie-player";
import type { Demo } from "@/registry/types";

// An original 2-second Lottie: three dots bouncing in turn (a "parcel on its way" loop), written by hand
// so the demo carries no third-party animation.
const dot = (x: number, delay: number) => ({
  ty: 4, nm: `dot ${x}`, ip: 0, op: 60, st: 0, sr: 1, ks: {
    o: { a: 0, k: 100 }, r: { a: 0, k: 0 }, s: { a: 0, k: [100, 100] }, a: { a: 0, k: [0, 0] },
    p: { a: 1, k: [{ t: delay, s: [x, 60], i: { x: 0.4, y: 1 }, o: { x: 0.6, y: 0 } }, { t: delay + 10, s: [x, 40], i: { x: 0.4, y: 1 }, o: { x: 0.6, y: 0 } }, { t: delay + 20, s: [x, 60] }] },
  },
  shapes: [{ ty: "gr", it: [{ ty: "el", p: { a: 0, k: [0, 0] }, s: { a: 0, k: [14, 14] } }, { ty: "fl", c: { a: 0, k: [0.64, 0.23, 0.11, 1] }, o: { a: 0, k: 100 } }, { ty: "tr", p: { a: 0, k: [0, 0] }, a: { a: 0, k: [0, 0] }, s: { a: 0, k: [100, 100] }, r: { a: 0, k: 0 }, o: { a: 0, k: 100 } }] }],
});
const bouncing = { v: "5.7.0", fr: 30, ip: 0, op: 60, w: 120, h: 100, nm: "parcel dots", ddd: 0, assets: [], layers: [dot(36, 0), dot(60, 8), dot(84, 16)] };

export const demos: Demo[] = [
  {
    name: "Tracking state",
    description: "A hand-written Lottie JSON passed as data. Pauses when scrolled away; still under reduced motion.",
    render: () => (
      <div className="flex w-80 items-center gap-4 rounded-xl border border-border bg-card p-5">
        <LottiePlayer data={bouncing} label="" className="h-16 w-20" />
        <div>
          <p className="font-medium">Your parcel is on its way</p>
          <p className="text-sm text-muted-foreground">DPD, arriving Thursday 10:00 to 11:00. Tracking 15502 847 113.</p>
        </div>
      </div>
    ),
  },
];
