// Logo strip — adapted from Tailark Mist "logo-cloud/one" (MIT, https://github.com/tailark/blocks,
// registry/bases/base/mist/blocks/logo-cloud/one.tsx). Changes: logos are a prop (any SVG or
// wordmark, tinted with currentColor), an optional proof stat, an optional edge-faded marquee that
// pauses on hover/focus and falls back to a static wrap under reduced motion, and theme tokens only.
import * as React from "react";
import { useReducedMotionConfig } from "motion/react";
import { cn } from "@/lib/utils";
import "./logo-strip.css";

type Logo = {
  name: string;
  /** An SVG or wordmark that uses currentColor. Decorative: the name is the accessible text. */
  logo: React.ReactNode;
  href?: string;
};

type LogoStripProps = React.ComponentProps<"section"> & {
  /** Short lead-in, e.g. "Trusted by finance teams at". */
  label?: React.ReactNode;
  /** A single proof number shown beside the label, e.g. "2,400 teams". */
  stat?: React.ReactNode;
  logos: Logo[];
  /** Scroll continuously. Only worth it past ~7 logos; static wrap is the default. */
  marquee?: boolean;
  /** Seconds per loop when marquee is on. */
  speed?: number;
};

function LogoItem({ item }: { item: Logo }) {
  const inner = (
    <>
      <span aria-hidden="true" className="flex items-center">
        {item.logo}
      </span>
      <span className="sr-only">{item.name}</span>
    </>
  );
  const cls =
    "flex h-10 shrink-0 items-center text-muted-foreground/80 transition-colors duration-150 hover:text-foreground [&_svg]:h-6 [&_svg]:w-auto";
  return item.href ? (
    <a href={item.href} className={cls}>
      {inner}
    </a>
  ) : (
    <span className={cls}>{inner}</span>
  );
}

function LogoStrip({ label, stat, logos, marquee = false, speed = 40, className, ...props }: LogoStripProps) {
  const reduce = useReducedMotionConfig();
  const scrolling = marquee && !reduce;

  return (
    <section data-slot="logo-strip" className={cn("py-10", className)} {...props}>
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {(label || stat) && (
          <p className="mb-6 text-center text-sm text-muted-foreground">
            {stat && <strong className="font-semibold text-foreground">{stat} </strong>}
            {label}
          </p>
        )}
        {scrolling ? (
          <div
            className="group relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]"
          >
            <ul
              className="flex w-max animate-[logo-strip-scroll_var(--logo-strip-speed)_linear_infinite] gap-14 pr-14 group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused] motion-reduce:animate-none"
              style={{ "--logo-strip-speed": `${speed}s` } as React.CSSProperties}
            >
              {[0, 1].flatMap((copy) =>
                logos.map((item) => (
                  <li key={`${copy}-${item.name}`} aria-hidden={copy === 1 || undefined} inert={copy === 1 || undefined}>
                    <LogoItem item={item} />
                  </li>
                )),
              )}
            </ul>
          </div>
        ) : (
          <ul className="flex flex-wrap items-center justify-center gap-x-12 gap-y-6 sm:gap-x-14">
            {logos.map((item) => (
              <li key={item.name}>
                <LogoItem item={item} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

export { LogoStrip, type LogoStripProps, type Logo };
