// Feature rows — adapted from Tailark Mist "content/one" (MIT, https://github.com/tailark/blocks,
// registry/bases/base/mist/blocks/content/one.tsx). Changes: data-driven rows that alternate copy
// and UI automatically, optional proof points and a per-row link, the visual sits on a muted
// "stage" so live JSX mocks read as product, and theme tokens only.
import * as React from "react";
import { ArrowRightIcon, CheckIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type FeatureRow = {
  /** Short label above the title: the module or job, e.g. "Reconcile". */
  eyebrow?: string;
  title: React.ReactNode;
  description: React.ReactNode;
  /** 2-3 concrete proof points. */
  points?: React.ReactNode[];
  link?: { label: string; href: string };
  /** The product UI for this feature: a screenshot <img> or a small JSX mock. */
  visual: React.ReactNode;
};

type FeatureRowsProps = Omit<React.ComponentProps<"section">, "title"> & {
  title?: React.ReactNode;
  description?: React.ReactNode;
  features: FeatureRow[];
  /** Which side the first visual sits on. Later rows alternate. */
  start?: "left" | "right";
};

function FeatureRows({ title, description, features, start = "right", className, ...props }: FeatureRowsProps) {
  return (
    <section data-slot="feature-rows" className={cn("py-16 md:py-24", className)} {...props}>
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {(title || description) && (
          <header className="mb-14 max-w-2xl md:mb-20">
            {title && <h2 className="font-display text-3xl font-semibold tracking-tight text-balance md:text-4xl">{title}</h2>}
            {description && <p className="mt-4 text-lg text-pretty text-muted-foreground">{description}</p>}
          </header>
        )}
        <div className="space-y-16 md:space-y-28">
          {features.map((f, i) => {
            const visualFirst = (i % 2 === 0) === (start === "left");
            return (
              <article key={i} className="grid items-center gap-8 md:grid-cols-2 md:gap-14 lg:gap-20">
                <div className={cn("max-w-md", visualFirst && "md:order-2")}>
                  {f.eyebrow && <p className="mb-3 text-sm font-medium text-primary">{f.eyebrow}</p>}
                  <h3 className="font-display text-2xl font-semibold tracking-tight text-balance md:text-[1.75rem]">{f.title}</h3>
                  <p className="mt-4 text-pretty text-muted-foreground">{f.description}</p>
                  {f.points && f.points.length > 0 && (
                    <ul className="mt-6 space-y-2.5 text-sm">
                      {f.points.map((p, j) => (
                        <li key={j} className="flex gap-2.5">
                          <CheckIcon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                          <span>{p}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  {f.link && (
                    <a
                      href={f.link.href}
                      className="group mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-foreground underline decoration-border underline-offset-4 transition-colors duration-150 hover:decoration-foreground"
                    >
                      {f.link.label}
                      <ArrowRightIcon
                        className="size-3.5 transition-transform duration-150 ease-standard group-hover:translate-x-0.5 motion-reduce:transition-none"
                        aria-hidden="true"
                      />
                    </a>
                  )}
                </div>
                <div className={cn("rounded-2xl bg-muted p-4 sm:p-8", visualFirst && "md:order-1")}>{f.visual}</div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export { FeatureRows, type FeatureRowsProps, type FeatureRow };
