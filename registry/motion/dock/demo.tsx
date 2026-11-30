import { useState } from "react";
import { CalendarIcon, FolderIcon, HomeIcon, InboxIcon, MessageSquareIcon, SearchIcon, SettingsIcon, Trash2Icon } from "lucide-react";
import { Dock, DockItem, DockSeparator } from "@/registry/motion/dock";
import type { Demo } from "@/registry/types";

function AppDock() {
  const [last, setLast] = useState("Home");
  const apps = [
    { label: "Home", icon: HomeIcon, active: true },
    { label: "Inbox, 4 unread", icon: InboxIcon, active: true },
    { label: "Calendar", icon: CalendarIcon },
    { label: "Messages", icon: MessageSquareIcon, active: true },
    { label: "Files", icon: FolderIcon },
    { label: "Search", icon: SearchIcon },
  ];
  return (
    <div className="flex h-60 w-full flex-col items-center justify-end gap-14">
      <p className="text-sm text-muted-foreground">
        Last opened: <span className="font-medium text-foreground">{last}</span>
      </p>
      <Dock label="Applications">
        {apps.map(({ label, icon: Icon, active }) => (
          <DockItem key={label} label={label} active={active} onClick={() => setLast(label)}>
            <Icon />
          </DockItem>
        ))}
        <DockSeparator />
        <DockItem label="Settings" onClick={() => setLast("Settings")}>
          <SettingsIcon />
        </DockItem>
        <DockItem label="Trash" onClick={() => setLast("Trash")}>
          <Trash2Icon />
        </DockItem>
      </Dock>
    </div>
  );
}

export const demos: Demo[] = [
  {
    name: "App dock",
    description: "Sweep the pointer along the dock. Tab in and use Arrow keys: the focused item grows and shows its label.",
    render: () => <AppDock />,
  },
  {
    name: "Small, subtle",
    description: "Lower magnification for a toolbar inside a canvas app.",
    render: () => (
      <div className="flex h-40 items-end">
        <Dock label="Canvas tools" size={32} magnification={44} distance={100}>
          <DockItem label="Search">
            <SearchIcon />
          </DockItem>
          <DockItem label="Files">
            <FolderIcon />
          </DockItem>
          <DockItem label="Settings">
            <SettingsIcon />
          </DockItem>
        </Dock>
      </div>
    ),
  },
];
