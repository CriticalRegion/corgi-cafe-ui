import { useEffect, useState } from "react";
import { Button } from "@/registry/actions/button";
import type { Demo } from "@/registry/types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/registry/overlays/dialog";
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/registry/overlays/drawer";

function PayoutDrawerDemo() {
  return (
    <Drawer>
      <DrawerTrigger asChild>
        <Button>Review payout</Button>
      </DrawerTrigger>
      <DrawerContent>
        <div className="mx-auto w-full max-w-sm">
          <DrawerHeader>
            <DrawerTitle>Approve payout PAY-88213</DrawerTitle>
            <DrawerDescription>$4,250.00 to Kestrel Marine, settles 2 December 2026.</DrawerDescription>
          </DrawerHeader>
          <dl className="mx-4 my-2 divide-y rounded-md border text-sm">
            {[
              ["From", "Operating account ••4417"],
              ["To", "Kestrel Marine · IBAN ••9032"],
              ["Fee", "$0.00"],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 px-3 py-2.5">
                <dt className="text-muted-foreground">{k}</dt>
                <dd className="font-medium">{v}</dd>
              </div>
            ))}
          </dl>
          <DrawerFooter>
            <DrawerClose asChild>
              <Button>Approve payout</Button>
            </DrawerClose>
            <DrawerClose asChild>
              <Button variant="outline">Cancel</Button>
            </DrawerClose>
          </DrawerFooter>
        </div>
      </DrawerContent>
    </Drawer>
  );
}

const ACTIVITY = [
  ["09:42", "Priya Raman approved INV-2041"],
  ["09:15", "Bank feed imported 212 transactions"],
  ["Yesterday", "Kestrel Marine viewed INV-2040"],
  ["Yesterday", "Reminder sent to Halden & Reyes LLP"],
  ["Mon", "Payout PAY-88190 settled, $1,920.00"],
  ["Mon", "Tax rate updated to 21% for PT"],
  ["Sun", "Monthly statement generated"],
  ["Fri", "Tomás Ibarra joined the workspace"],
];

function SnapDemo() {
  const snapPoints = [0.45, 1];
  const [snap, setSnap] = useState<number | string | null>(snapPoints[0]);
  return (
    <Drawer snapPoints={snapPoints} activeSnapPoint={snap} setActiveSnapPoint={setSnap}>
      <DrawerTrigger asChild>
        <Button variant="outline">Open activity</Button>
      </DrawerTrigger>
      <DrawerContent className="h-[92dvh]">
        <DrawerHeader>
          <DrawerTitle>Recent activity</DrawerTitle>
          <DrawerDescription>Drag the handle up to expand, down to dismiss.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody className={snap === 1 ? "" : "overflow-hidden"}>
          <ul className="divide-y text-sm">
            {ACTIVITY.map(([t, e]) => (
              <li key={e} className="flex gap-4 py-3">
                <span className="w-16 shrink-0 text-xs text-muted-foreground tabular-nums">{t}</span>
                {e}
              </li>
            ))}
          </ul>
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
}

function useIsDesktop() {
  const [yes, setYes] = useState(() => typeof window !== "undefined" && window.matchMedia("(min-width: 640px)").matches);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 640px)");
    const on = () => setYes(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return yes;
}

function ResponsiveDemo() {
  const desktop = useIsDesktop();
  const trigger = <Button variant="outline">Change plan</Button>;
  const body = (
    <ul className="grid gap-2 text-sm">
      {[
        ["Starter", "$29 / month · 5 seats"],
        ["Team", "$99 / month · 25 seats"],
        ["Scale", "$349 / month · unlimited seats"],
      ].map(([n, p], i) => (
        <li key={n} className={"flex justify-between rounded-md border px-3 py-2.5 " + (i === 1 ? "border-primary bg-accent" : "")}>
          <span className="font-medium">{n}</span>
          <span className="text-muted-foreground">{p}</span>
        </li>
      ))}
    </ul>
  );
  if (desktop) {
    return (
      <Dialog>
        <DialogTrigger asChild>{trigger}</DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change plan</DialogTitle>
            <DialogDescription>You are on Team. Changes apply at the next billing date, 1 January 2027.</DialogDescription>
          </DialogHeader>
          {body}
          <DialogFooter>
            <Button>Confirm change</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }
  return (
    <Drawer>
      <DrawerTrigger asChild>{trigger}</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Change plan</DrawerTitle>
          <DrawerDescription>You are on Team. Changes apply at the next billing date, 1 January 2027.</DrawerDescription>
        </DrawerHeader>
        <div className="px-4 py-2">{body}</div>
        <DrawerFooter>
          <DrawerClose asChild>
            <Button>Confirm change</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

export const demos: Demo[] = [
  {
    name: "Bottom sheet",
    description: "Drag the sheet down (or tap the scrim, press Escape) to dismiss. Works with touch, mouse and keyboard.",
    render: () => <PayoutDrawerDemo />,
  },
  {
    name: "Snap points",
    description: "Opens at 45% height; drag up to full height where the list becomes scrollable.",
    render: () => <SnapDemo />,
  },
  {
    name: "Responsive: dialog on desktop, drawer on phones",
    description: "Switches at 640px. The same content in a centred dialog above, a draggable bottom sheet below.",
    render: () => <ResponsiveDemo />,
  },
];
