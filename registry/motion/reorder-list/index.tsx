// ReorderList — original (Hack Design) on Motion's Reorder components (MIT,
// https://github.com/motiondivision/motion, dev/react/src/examples/Reorder-*.tsx for the pattern).
// Adds what the bare example lacks: a dedicated drag handle (so text stays selectable and touch
// scrolling still works), keyboard reordering on the handle (Arrow keys, Home, End), a polite live
// announcement, a lifted state while dragging, and reduced motion (no glide).
import * as React from "react";
import { Reorder, useDragControls, useReducedMotionConfig } from "motion/react";
import { GripVerticalIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { spring } from "@/lib/motion";

type ReorderListProps<T> = {
  items: T[];
  onReorder: (items: T[]) => void;
  getKey: (item: T) => string;
  /** Spoken name of an item, used in the handle label and announcements. */
  getLabel: (item: T) => string;
  renderItem: (item: T, index: number) => React.ReactNode;
  className?: string;
  itemClassName?: string;
  /** Accessible name for the list, e.g. "Checkout steps". */
  label: string;
};

function move<T>(list: T[], from: number, to: number) {
  const next = [...list];
  const [it] = next.splice(from, 1);
  next.splice(to, 0, it);
  return next;
}

function ReorderList<T>({ items, onReorder, getKey, getLabel, renderItem, className, itemClassName, label }: ReorderListProps<T>) {
  const [announcement, setAnnouncement] = React.useState("");
  const handles = React.useRef(new Map<string, HTMLButtonElement>());

  const moveBy = (index: number, to: number) => {
    const target = Math.max(0, Math.min(items.length - 1, to));
    if (target === index) return;
    const item = items[index];
    onReorder(move(items, index, target));
    setAnnouncement(`${getLabel(item)} moved to position ${target + 1} of ${items.length}`);
    // Keep focus on the moved item's handle after React re-renders.
    requestAnimationFrame(() => handles.current.get(getKey(item))?.focus());
  };

  return (
    <>
      <Reorder.Group as="ul" axis="y" values={items} onReorder={onReorder} aria-label={label} className={cn("relative space-y-2", className)}>
        {items.map((item, i) => (
          <Row
            key={getKey(item)}
            item={item}
            index={i}
            count={items.length}
            label={getLabel(item)}
            className={itemClassName}
            onMove={(to) => moveBy(i, to)}
            handleRef={(el) => {
              if (el) handles.current.set(getKey(item), el);
              else handles.current.delete(getKey(item));
            }}
            onDragEnd={() => setAnnouncement(`${getLabel(item)} dropped`)}
          >
            {renderItem(item, i)}
          </Row>
        ))}
      </Reorder.Group>
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </>
  );
}

type RowProps<T> = {
  item: T;
  index: number;
  count: number;
  label: string;
  className?: string;
  children: React.ReactNode;
  onMove: (to: number) => void;
  onDragEnd: () => void;
  handleRef: (el: HTMLButtonElement | null) => void;
};

function Row<T>({ item, index, count, label, className, children, onMove, onDragEnd, handleRef }: RowProps<T>) {
  const controls = useDragControls();
  const reduced = useReducedMotionConfig();
  const [dragging, setDragging] = React.useState(false);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const to = { ArrowUp: index - 1, ArrowDown: index + 1, Home: 0, End: count - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    onMove(to);
  };

  return (
    <Reorder.Item
      value={item}
      dragListener={false}
      dragControls={controls}
      transition={reduced ? { duration: 0 } : spring.snappy}
      onDragStart={() => setDragging(true)}
      onDragEnd={() => {
        setDragging(false);
        onDragEnd();
      }}
      data-dragging={dragging || undefined}
      whileDrag={reduced ? undefined : { scale: 1.02 }}
      className={cn(
        "relative flex items-center gap-2 rounded-lg border border-border bg-card p-2 pr-3 text-card-foreground",
        "data-[dragging]:z-10 data-[dragging]:shadow-overlay",
        className,
      )}
    >
      <button
        ref={handleRef}
        type="button"
        aria-label={`Reorder ${label}, position ${index + 1} of ${count}. Use arrow keys to move.`}
        onPointerDown={(e) => controls.start(e)}
        onKeyDown={onKeyDown}
        className={cn(
          "grid size-8 shrink-0 cursor-grab touch-none place-items-center select-none rounded-md text-muted-foreground",
          "outline-none hover:bg-accent hover:text-accent-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-ring active:cursor-grabbing",
        )}
      >
        <GripVerticalIcon className="size-4" aria-hidden />
      </button>
      <div className="min-w-0 flex-1">{children}</div>
    </Reorder.Item>
  );
}

export { ReorderList, type ReorderListProps };
