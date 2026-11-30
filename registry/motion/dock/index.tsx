// Dock — adapted from motion-primitives (MIT, https://github.com/ibelick/motion-primitives, components/core/dock.tsx).
// Changes: items are real <button>s inside a role=toolbar with roving Arrow-key focus (was div role=button);
// the label is a token tooltip shown on hover AND keyboard focus; focused items magnify too; springs use
// visualDuration/bounce; no cloneElement prop injection (context instead); reduced motion and touch
// pointers get a static dock with no magnification.
import * as React from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotionConfig, useSpring, useTransform, type MotionValue } from "motion/react";
import { cn } from "@/lib/utils";
import { duration, ease } from "@/lib/motion";

type DockCtx = { mouseX: MotionValue<number>; base: number; magnification: number; distance: number; still: boolean };
const Ctx = React.createContext<DockCtx | null>(null);

type DockProps = {
  children: React.ReactNode;
  className?: string;
  /** Accessible name of the toolbar. */
  label: string;
  /** Resting item size in px. */
  size?: number;
  /** Size of the item under the pointer in px. */
  magnification?: number;
  /** Pointer distance in px over which neighbours grow. */
  distance?: number;
};

function Dock({ children, className, label, size = 40, magnification = 64, distance = 140 }: DockProps) {
  const reduced = useReducedMotionConfig();
  const mouseX = useMotionValue(Infinity);
  const [coarse, setCoarse] = React.useState(false);
  React.useEffect(() => setCoarse(window.matchMedia("(pointer: coarse)").matches), []);
  const ref = React.useRef<HTMLDivElement>(null);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const items = Array.from(ref.current?.querySelectorAll<HTMLButtonElement>("[data-dock-item]") ?? []);
    const i = items.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0) return;
    const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: items.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    items[(next + items.length) % items.length]?.focus();
  };

  return (
    <Ctx.Provider value={{ mouseX, base: size, magnification, distance, still: !!reduced || coarse }}>
      <div
        ref={ref}
        role="toolbar"
        aria-label={label}
        aria-orientation="horizontal"
        onKeyDown={onKeyDown}
        onMouseMove={(e) => mouseX.set(e.clientX)}
        onMouseLeave={() => mouseX.set(Infinity)}
        className={cn("mx-auto flex w-fit items-end gap-2 rounded-2xl border border-border bg-card/90 px-2 pb-2 shadow-overlay backdrop-blur", className)}
        style={{ height: size + 16 }}
      >
        {children}
      </div>
    </Ctx.Provider>
  );
}

type DockItemProps = {
  label: string;
  children: React.ReactNode;
  onClick?: () => void;
  /** Shows a small dot under the item (e.g. open app, unread). */
  active?: boolean;
  className?: string;
};

function DockItem({ label, children, onClick, active, className }: DockItemProps) {
  const ctx = React.useContext(Ctx);
  if (!ctx) throw new Error("DockItem must be inside Dock");
  const { mouseX, base, magnification, distance, still } = ctx;
  const ref = React.useRef<HTMLButtonElement>(null);
  const [show, setShow] = React.useState(false);
  const focused = useMotionValue(0);
  const dist = useTransform(mouseX, (x) => {
    const r = ref.current?.getBoundingClientRect();
    return r ? x - r.left - r.width / 2 : Infinity;
  });
  const fromPointer = useTransform(dist, [-distance, 0, distance], [base, magnification, base], { clamp: true });
  const target = useTransform([fromPointer, focused] as MotionValue<number>[], ([p, f]: number[]) => Math.max(p, f ? magnification * 0.85 : base));
  const sizeMv = useSpring(target, { visualDuration: 0.18, bounce: 0.15 });
  const iconSize = useTransform(sizeMv, (s) => s * 0.5);

  return (
    <div className="relative flex flex-col items-center">
      <AnimatePresence>
        {show && (
          <motion.span
            role="tooltip"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0, transition: { duration: duration.fast, ease: ease.standard } }}
            exit={{ opacity: 0, transition: { duration: duration.instant } }}
            className="pointer-events-none absolute -top-8 rounded-md border border-border bg-popover px-2 py-0.5 text-xs whitespace-nowrap text-popover-foreground shadow-raised"
          >
            {label}
          </motion.span>
        )}
      </AnimatePresence>
      <motion.button
        ref={ref}
        type="button"
        data-dock-item
        aria-label={label}
        onClick={onClick}
        onPointerEnter={() => setShow(true)}
        onPointerLeave={() => setShow(false)}
        onFocus={() => {
          setShow(true);
          focused.set(1);
        }}
        onBlur={() => {
          setShow(false);
          focused.set(0);
        }}
        style={still ? { width: base, height: base } : { width: sizeMv, height: sizeMv }}
        className={cn(
          "grid cursor-pointer place-items-center rounded-xl bg-muted text-foreground outline-none hover:bg-accent focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
          className,
        )}
      >
        <motion.span className="grid place-items-center [&_svg]:size-full" style={still ? { width: base / 2, height: base / 2 } : { width: iconSize, height: iconSize }} aria-hidden>
          {children}
        </motion.span>
      </motion.button>
      {active && <span aria-hidden className="absolute -bottom-1.5 size-1 rounded-full bg-foreground/60" />}
    </div>
  );
}

function DockSeparator() {
  return <div role="separator" aria-orientation="vertical" className="mx-1 h-8 w-px self-center bg-border" />;
}

export { Dock, DockItem, DockSeparator, type DockProps, type DockItemProps };
