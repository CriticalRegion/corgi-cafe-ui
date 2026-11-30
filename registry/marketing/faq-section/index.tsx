// FAQ section — adapted from Tailark Mist "faqs/one" (MIT, https://github.com/tailark/blocks,
// registry/bases/base/mist/blocks/faqs/one.tsx). Changes: two-column layout with a sticky heading and
// a support contact card, Radix Accordion from the unified radix-ui package (single or multiple),
// plus/minus indicator, height animation that is disabled under reduced motion, tokens only.
import * as React from "react";
import { Accordion } from "radix-ui";
import { PlusIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import "./faq-section.css";

type FaqItem = { question: string; answer: React.ReactNode };

type FaqSectionProps = Omit<React.ComponentProps<"section">, "title"> & {
  title?: React.ReactNode;
  description?: React.ReactNode;
  items: FaqItem[];
  /** Let several answers stay open at once. */
  multiple?: boolean;
  /** Index of the answer open on load. */
  defaultOpen?: number;
  /** Where to go when the answer is not here: a contact card under the heading. */
  contact?: React.ReactNode;
};

function FaqSection({
  title = "Questions, answered",
  description,
  items,
  multiple = false,
  defaultOpen,
  contact,
  className,
  ...props
}: FaqSectionProps) {
  const value = (i: number) => `faq-${i}`;
  const list = items.map((item, i) => (
    <Accordion.Item key={i} value={value(i)} className="border-b border-border first:border-t">
      <Accordion.Header>
        <Accordion.Trigger className="group flex w-full cursor-pointer items-start justify-between gap-6 py-5 text-left font-medium outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
          {item.question}
          <PlusIcon
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-muted-foreground transition-transform duration-200 ease-standard group-data-[state=open]:rotate-45 motion-reduce:transition-none"
          />
        </Accordion.Trigger>
      </Accordion.Header>
      <Accordion.Content className="overflow-hidden text-muted-foreground data-[state=closed]:animate-[faq-section-up_200ms_var(--ease-exit)] data-[state=open]:animate-[faq-section-down_260ms_var(--ease-emphasized)] motion-reduce:animate-none">
        <div className="pr-10 pb-5 text-pretty">{item.answer}</div>
      </Accordion.Content>
    </Accordion.Item>
  ));

  return (
    <section data-slot="faq-section" className={cn("py-16 md:py-24", className)} {...props}>
      <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-16">
        <div className="md:sticky md:top-24 md:self-start">
          <h2 className="font-display text-3xl font-semibold tracking-tight text-balance md:text-4xl">{title}</h2>
          {description && <p className="mt-4 text-lg text-pretty text-muted-foreground">{description}</p>}
          {contact && <div className="mt-8 rounded-xl border border-border bg-card p-5 text-sm">{contact}</div>}
        </div>
        {multiple ? (
          <Accordion.Root type="multiple" defaultValue={defaultOpen !== undefined ? [value(defaultOpen)] : undefined}>
            {list}
          </Accordion.Root>
        ) : (
          <Accordion.Root type="single" collapsible defaultValue={defaultOpen !== undefined ? value(defaultOpen) : undefined}>
            {list}
          </Accordion.Root>
        )}
      </div>
    </section>
  );
}

export { FaqSection, type FaqSectionProps, type FaqItem };
