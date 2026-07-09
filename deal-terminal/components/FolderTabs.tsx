"use client";

import type { Folder } from "@/lib/data";

/* Folder-tab silhouette: flat top, sides splaying outward to a wider
   base — the classic filing-tab trapezoid. Zero curvature. */
const CLIP = "polygon(11px 0, calc(100% - 11px) 0, 100% 100%, 0 100%)";

const ACCENT: Record<Folder["accent"], string> = {
  ink: "bg-ink",
  crimson: "bg-crimson",
  audit: "bg-audit",
};

function Tab({
  folder,
  active,
  onSelect,
}: {
  folder: Folder;
  active: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={active}
      title={folder.name}
      className={`group relative shrink-0 outline-none transition-[height,transform] duration-150 ${
        active
          ? "h-[38px] z-20"
          : "h-[31px] z-0 translate-y-[1px] hover:h-[34px]"
      }`}
      style={{ minWidth: 148 }}
    >
      {/* navy rim */}
      <span
        aria-hidden
        className="absolute inset-0 bg-ink"
        style={{ clipPath: CLIP }}
      />
      {/* fill — active fills with canvas and reaches past the base line to
          "open" into the sheet; inactive is a hair recessed & greyer */}
      <span
        aria-hidden
        className={`absolute left-[1.5px] right-[1.5px] top-[1.5px] ${
          active ? "bottom-[-2px] bg-canvas" : "bottom-[1.5px] bg-zebra"
        } transition-colors`}
        style={{ clipPath: CLIP }}
      />
      {/* label */}
      <span className="relative z-10 flex h-full items-center gap-2 px-4">
        <span
          className={`h-2.5 w-2.5 shrink-0 ${ACCENT[folder.accent]} ${
            active ? "" : "opacity-45 group-hover:opacity-80"
          }`}
        />
        <span
          className={`text-[11px] tracking-[0.12em] ${
            active
              ? "text-ink font-semibold"
              : "text-ink-muted group-hover:text-ink"
          }`}
        >
          {folder.code}
        </span>
        <span
          className={`ml-auto text-[10px] tabular-nums ${
            active ? "text-ink-muted" : "text-ink-faint"
          }`}
        >
          {folder.rows.length}
        </span>
      </span>
    </button>
  );
}

export function FolderTabs({
  folders,
  activeId,
  onSelect,
}: {
  folders: Folder[];
  activeId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <nav className="relative shrink-0 bg-canvas px-4 pt-2.5">
      <div className="flex items-end gap-1.5">
        {folders.map((f) => (
          <Tab
            key={f.id}
            folder={f}
            active={f.id === activeId}
            onSelect={() => onSelect(f.id)}
          />
        ))}
      </div>
      {/* the folder rim / sheet top edge */}
      <div className="h-[2px] w-full bg-ink" />
    </nav>
  );
}
