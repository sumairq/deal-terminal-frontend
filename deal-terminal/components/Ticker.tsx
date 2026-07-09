"use client";

import { fmtNum, fmtPct } from "@/lib/format";

type Tick = { sym: string; mark: number; day: number };

function TickItem({ t }: { t: Tick }) {
  const up = t.day >= 0;
  return (
    <span className="inline-flex items-center gap-2 px-4 border-r border-rule">
      <span className="text-[11px] text-ink font-medium tracking-[0.06em]">
        {t.sym}
      </span>
      <span className="text-[11px] text-ink-muted tabular-nums">
        {fmtNum(t.mark, 2)}
      </span>
      <span
        className={`text-[11px] tabular-nums ${
          up ? "text-audit" : "text-crimson"
        }`}
      >
        {up ? "▲" : "▼"} {fmtPct(t.day, 2, true)}
      </span>
    </span>
  );
}

export function Ticker({ ticks }: { ticks: Tick[] }) {
  const doubled = [...ticks, ...ticks];
  return (
    <div className="tape-wrap shrink-0 flex items-center border-b border-rule-strong bg-canvas h-[30px] overflow-hidden">
      <div className="flex shrink-0 items-center h-full px-3 bg-ink">
        <span className="text-[10px] tracking-[0.2em] text-canvas">TAPE</span>
      </div>
      <div className="relative flex-1 overflow-hidden">
        <div className="tape flex w-max items-center whitespace-nowrap">
          {doubled.map((t, i) => (
            <TickItem key={i} t={t} />
          ))}
        </div>
      </div>
    </div>
  );
}
