// ExpandableCard — adapted from motion-primitives MorphingDialog (MIT, https://github.com/ibelick/motion-primitives,
// components/core/morphing-dialog.tsx). The card morphs into its detail view through shared layoutIds.
// Changes: rebuilt on Radix Dialog (real focus trap, Escape, scroll lock, aria-labelledby, focus return)
// instead of hand-rolled listeners; parts share layoutIds through context; token surfaces; spring tokens;
// reduced motion drops the morph and uses a plain fade.
import * as React from "react";
import { AnimatePresence, LayoutGroup, motion, useReducedMotionConfig } from "motion/react";
import { Dialog } from "radix-ui";
import { XIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { duration, ease, spring } from "@/lib/motion";

type Ctx = { open: boolean; setOpen: (o: boolean) => void; id: string; reduced: boolean };
const CardCtx = React.createContext<Ctx | null>(null);
const InContent = React.createContext(false);

function useCard() {
  const c = React.useContext(CardCtx);
  if (!c) throw new Error("ExpandableCard parts must be inside <ExpandableCard>");
  return c;
}

type ExpandableCardProps = {
  children: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

function ExpandableCard({ children, open: openProp, onOpenChange }: ExpandableCardProps) {
  const [inner, setInner] = React.useState(false);
  const open = openProp ?? inner;
  const setOpen = React.useCallback(
    (o: boolean) => {
      if (openProp === undefined) setInner(o);
      onOpenChange?.(o);
    },
    [openProp, onOpenChange],
  );
  const id = React.useId();
  const reduced = useReducedMotionConfig() ?? false;
  return (
    <CardCtx.Provider value={{ open, setOpen, id, reduced }}>
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <LayoutGroup id={id}>{children}</LayoutGroup>
      </Dialog.Root>
    </CardCtx.Provider>
  );
}

/** Layout id for a named part, or undefined under reduced motion (no morph). */
function useLayoutId(part: string) {
  const { id, reduced } = useCard();
  return reduced ? undefined : `${id}-${part}`;
}

type TriggerProps = Omit<React.ComponentProps<typeof motion.button>, "layoutId" | "children"> & { children: React.ReactNode };

function ExpandableCardTrigger({ className, children, ...props }: TriggerProps) {
  const layoutId = useLayoutId("card");
  return (
    <Dialog.Trigger asChild>
      <motion.button
        type="button"
        layoutId={layoutId}
        transition={spring.smooth}
        style={{ borderRadius: 12 }}
        className={cn(
          "flex cursor-pointer flex-col overflow-hidden border border-border bg-card text-left text-card-foreground",
          "outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
          className,
        )}
        {...props}
      >
        {children}
      </motion.button>
    </Dialog.Trigger>
  );
}

type ContentProps = {
  children: React.ReactNode;
  className?: string;
  /** Accessible description for the dialog, if the body text does not describe it. */
  "aria-describedby"?: string;
};

function ExpandableCardContent({ children, className, ...props }: ContentProps) {
  const { open, reduced } = useCard();
  const layoutId = useLayoutId("card");
  return (
    <Dialog.Portal forceMount>
      <AnimatePresence>
        {open && (
          <>
            <Dialog.Overlay forceMount asChild>
              <motion.div
                key="overlay"
                className="fixed inset-0 z-50 bg-background/70 backdrop-blur-[2px]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { duration: duration.base, ease: ease.standard } }}
                exit={{ opacity: 0, transition: { duration: duration.fast, ease: ease.exit } }}
              />
            </Dialog.Overlay>
            <div key="frame" className="pointer-events-none fixed inset-0 z-50 grid place-items-center p-4">
              <Dialog.Content forceMount asChild aria-describedby={props["aria-describedby"]}>
                <motion.div
                  layoutId={layoutId}
                  transition={spring.smooth}
                  style={{ borderRadius: 16 }}
                  initial={reduced ? { opacity: 0 } : undefined}
                  animate={reduced ? { opacity: 1 } : undefined}
                  exit={reduced ? { opacity: 0 } : undefined}
                  className={cn(
                    "pointer-events-auto relative flex max-h-[calc(100dvh-2rem)] w-full max-w-lg flex-col overflow-hidden border border-border bg-card text-card-foreground shadow-overlay outline-none",
                    className,
                  )}
                >
                  <InContent.Provider value={true}>{children}</InContent.Provider>
                </motion.div>
              </Dialog.Content>
            </div>
          </>
        )}
      </AnimatePresence>
    </Dialog.Portal>
  );
}

type PartProps = { children?: React.ReactNode; className?: string };

/** Shared media block (image, illustration). Same element in the card and the detail. */
function ExpandableCardMedia({ children, className }: PartProps) {
  const layoutId = useLayoutId("media");
  return (
    <motion.div layoutId={layoutId} transition={spring.smooth} className={cn("relative overflow-hidden", className)}>
      {children}
    </motion.div>
  );
}

/** The title. Inside the content it becomes the dialog's accessible name. */
function ExpandableCardTitle({ children, className }: PartProps) {
  const layoutId = useLayoutId("title");
  const inContent = React.useContext(InContent);
  const node = (
    <motion.div layoutId={layoutId} layout="position" transition={spring.smooth} className={cn("font-display font-semibold", className)}>
      {children}
    </motion.div>
  );
  return inContent ? <Dialog.Title asChild>{node}</Dialog.Title> : node;
}

function ExpandableCardSubtitle({ children, className }: PartProps) {
  const layoutId = useLayoutId("subtitle");
  return (
    <motion.div layoutId={layoutId} layout="position" transition={spring.smooth} className={cn("text-sm text-muted-foreground", className)}>
      {children}
    </motion.div>
  );
}

/** Detail-only body: fades in after the morph starts, leaves first on close. */
function ExpandableCardBody({ children, className }: PartProps) {
  return (
    <motion.div
      className={cn("overflow-y-auto", className)}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: duration.base, ease: ease.standard, delay: 0.08 } }}
      exit={{ opacity: 0, transition: { duration: duration.instant } }}
    >
      {children}
    </motion.div>
  );
}

function ExpandableCardClose({ className, label = "Close" }: { className?: string; label?: string }) {
  return (
    <Dialog.Close
      aria-label={label}
      className={cn(
        "absolute top-3 right-3 z-10 grid size-8 cursor-pointer place-items-center rounded-full bg-background/80 text-foreground backdrop-blur",
        "outline-none hover:bg-accent focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-ring",
        className,
      )}
    >
      <XIcon className="size-4" />
    </Dialog.Close>
  );
}

export {
  ExpandableCard,
  ExpandableCardTrigger,
  ExpandableCardContent,
  ExpandableCardMedia,
  ExpandableCardTitle,
  ExpandableCardSubtitle,
  ExpandableCardBody,
  ExpandableCardClose,
  type ExpandableCardProps,
};
