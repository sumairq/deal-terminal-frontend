"use client";

function Key({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="border border-canvas/25 px-1.5 py-[1px] text-[9px] leading-[13px] text-canvas/90">
      {children}
    </kbd>
  );
}

export function StatusBar({
  path,
  rows,
  latency,
}: {
  path: string;
  rows: number;
  latency: number;
}) {
  return (
    <footer className="shrink-0 flex items-center gap-4 bg-ink px-4 h-[28px] text-canvas overflow-hidden">
      {/* command prompt */}
      <div className="flex items-center gap-0 text-[11px] tracking-[0.04em] whitespace-nowrap">
        <span className="text-audit">ms</span>
        <span className="text-canvas/50">@</span>
        <span className="text-canvas/80">deal-desk</span>
        <span className="text-canvas/50">:</span>
        <span className="text-canvas">/{path}</span>
        <span className="text-canvas/50">$</span>
        <span className="cursor-blink ml-1 text-audit">▮</span>
      </div>

      {/* keyboard map */}
      <div className="hidden lg:flex items-center gap-3 ml-2 text-canvas/70 text-[10px] tracking-[0.08em]">
        <span className="flex items-center gap-1">
          <Key>↑</Key>
          <Key>↓</Key> SELECT
        </span>
        <span className="flex items-center gap-1">
          <Key>←</Key>
          <Key>→</Key> FOLDER
        </span>
        <span className="flex items-center gap-1">
          <Key>/</Key> FILTER
        </span>
        <span className="flex items-center gap-1">
          <Key>ESC</Key> CLEAR
        </span>
      </div>

      {/* right cluster */}
      <div className="ml-auto flex items-center gap-4 text-[10px] tracking-[0.1em] whitespace-nowrap">
        <span className="text-canvas/70">
          ROWS <span className="text-canvas tabular-nums">{rows}</span>
        </span>
        <span className="text-canvas/70">
          LAT{" "}
          <span className="text-canvas tabular-nums">{latency}ms</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 bg-audit lamp" />
          <span className="text-canvas/90">SECURE · TLS 1.3 · RLS</span>
        </span>
        <span className="hidden xl:inline text-canvas/40">
          MERIDIAN&amp;STERLING · BUILD 2026.07
        </span>
      </div>
    </footer>
  );
}
