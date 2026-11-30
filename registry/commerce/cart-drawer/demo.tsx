import { useState } from "react";
import { ShoppingBagIcon } from "lucide-react";
import { Button } from "@/registry/actions/button";
import { CartDrawer, CartPanel, type CartLine } from "@/registry/commerce/cart-drawer";
import type { Demo } from "@/registry/types";

// Demo photos from Unsplash (Unsplash licence).
const img = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=200&h=200&q=70`;

const initial: CartLine[] = [
  { id: "oda-oat", title: "Oda stoneware mug", variant: "Oat glaze", image: img("1514228742587-6b1558fcca3d"), price: 28, quantity: 2, max: 6, href: "#/" },
  { id: "hollis", title: "Hollis bud vase, pair", variant: "Slate · 18 cm", image: img("1565193566173-7a0ee3dbe261"), price: 36, quantity: 1, max: 1 },
  { id: "ember", title: "Ember soy candle", variant: "Cedar and smoked tea", image: img("1603006905003-be475563bc59"), price: 22, quantity: 1 },
];

const shopCopy = {
  emptyText: "Mugs and vases ship from our Bristol studio within one working day.",
  totalsNote: "Including VAT. Duties are calculated at checkout outside the UK.",
};

const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms));

function useCart(start: CartLine[]) {
  const [lines, setLines] = useState(start);
  const [pending, setPending] = useState<string[]>([]);
  const [checkingOut, setCheckingOut] = useState(false);
  return {
    lines,
    pending,
    checkingOut,
    onQuantityChange: async (id: string, q: number) => {
      setPending((p) => [...p, id]);
      await wait(450); // a server round trip
      setLines((ls) => ls.map((l) => (l.id === id ? { ...l, quantity: q } : l)));
      setPending((p) => p.filter((x) => x !== id));
    },
    onRemove: (id: string) => setLines((ls) => ls.filter((l) => l.id !== id)),
    onCheckout: async () => {
      setCheckingOut(true);
      await wait(1600);
      setCheckingOut(false);
    },
  };
}

function Inline({ start }: { start: CartLine[] }) {
  const cart = useCart(start);
  return (
    <div className="h-[640px] w-full max-w-md overflow-hidden rounded-xl border border-border shadow-raised">
      <CartPanel {...cart} freeShippingAt={150} shipping={4.95} {...shopCopy} />
    </div>
  );
}

function Drawer() {
  const cart = useCart(initial);
  const [open, setOpen] = useState(false);
  const count = cart.lines.reduce((n, l) => n + l.quantity, 0);
  return (
    <CartDrawer
      {...cart}
      open={open}
      onOpenChange={setOpen}
      freeShippingAt={150}
      shipping={4.95}
      {...shopCopy}
      trigger={
        <Button variant="outline">
          <ShoppingBagIcon />
          Bag
          <span className="rounded-full bg-primary px-1.5 text-xs text-primary-foreground tabular-nums">{count}</span>
        </Button>
      }
    />
  );
}

export const demos: Demo[] = [
  {
    name: "Panel",
    description: "Steppers simulate a 450ms server update per line. The vase is limited to 1.",
    layout: "center",
    render: () => <Inline start={initial} />,
  },
  {
    name: "Drawer",
    description: "Radix Dialog: focus is trapped, Escape and the overlay close it. Slides in; fades under reduced motion.",
    render: () => <Drawer />,
  },
  {
    name: "Free delivery unlocked",
    layout: "center",
    render: () => <Inline start={[...initial, { id: "plates", title: "Tamsin side plates, set of 4", variant: "Speckled", image: img("1578749556568-bc2c40e68b61"), price: 54, quantity: 1 }]} />,
  },
  { name: "Empty", layout: "center", render: () => <Inline start={[]} /> },
];
