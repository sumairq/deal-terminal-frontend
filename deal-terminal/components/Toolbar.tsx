"use client";

import { forwardRef } from "react";
import type { Folder } from "@/lib/data";

const ACCENT: Record<Folder["accent"], string> = {
  ink: "bg-ink",
  crimson: "bg-crimson",
  audit: "bg-audit",
};

export const Toolbar = forwardRef<
  HTMLInputElement,
  {
    folder: Folder;
    query: string;
    onQuery: (v: string) => void;
    shown: number;
    total: number;
    live: boolean;
  }
>(function Toolbar({ folder, query, onQuery, shown, total, live }, ref) {
  return (
    <div className="shrink-0 flex items-center gap-4 border-b border-rule-strong bg-canvas px-5 py-2.5">
      <div className="flex items-center gap-3 min-w-0">
        <span className={`h-3.5 w-3.5 shrink-0 ${ACCENT[folder.accent]}`} />
        <h1 className="text-[15px] tracking-[0.06em] text-ink uppercase whitespace-nowrap">
          {folder.name}
        </h1>
        <span className="hidden md:inline truncate text-[11px] text-ink-faint tracking-[0.04em]">
          / {folder.blurb}
        </span>
      </div>

      <div className="ml-auto flex items-center gap-4">
        {/* live stream lamp */}
        <div className="hidden sm:flex items-center gap-2">
          <span
            className={`h-2 w-2 ${
              live ? "bg-audit lamp" : "bg-ink-faint"
            }`}
          />
          <span
            className={`text-[10px] tracking-[0.16em] ${
              live ? "text-audit" : "text-ink-faint"
            }`}
          >
            {live ? "STREAM LIVE" : "STATIC SNAPSHOT"}
          </span>
        </div>

        {/* record count */}
        <div className="hidden sm:block text-[11px] tabular-nums text-ink-muted tracking-[0.08em] border-l border-rule-strong pl-4">
          ROWS{" "}
          <span className="text-ink font-medium">
            {String(shown).padStart(2, "0")}
          </span>
          <span className="text-ink-faint">/{String(total).padStart(2, "0")}</span>
        </div>

        {/* ledger search field */}
        <div className="flex items-center gap-2 border border-ink bg-paper px-2.5 h-[30px] w-[210px]">
          <span className="text-ink-faint text-[12px] leading-none">⌕</span>
          <input
            ref={ref}
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder="FILTER ROWS"
            spellCheck={false}
            className="w-full bg-transparent text-[11px] tracking-[0.08em] text-ink placeholder:text-ink-faint outline-none uppercase"
          />
          <kbd className="hidden lg:inline text-[9px] text-ink-faint border border-rule-strong px-1 leading-[14px]">
            /
          </kbd>
        </div>
      </div>
    </div>
  );
});
