"use client";

import { useMemo } from "react";
import type { Aggregate, Row } from "@/lib/data";
import { formatValue } from "./cells";

function compute(agg: Aggregate, rows: Row[]): number {
  if (agg.op === "count") return rows.length;
  const nums = rows
    .map((r) => r[agg.key])
    .filter((v): v is number => typeof v === "number");
  const sum = nums.reduce((a, b) => a + b, 0);
  if (agg.op === "avg") return nums.length ? sum / nums.length : 0;
  return sum;
}

export function SummaryBar({
  aggregates,
  rows,
}: {
  aggregates: Aggregate[];
  rows: Row[];
}) {
  const values = useMemo(
    () => aggregates.map((a) => compute(a, rows)),
    [aggregates, rows],
  );

  return (
    <div className="shrink-0 flex items-stretch border-t-2 border-ink bg-zebra">
      <div className="flex items-center gap-2 px-4 border-r border-rule-strong">
        <span className="text-[9px] tracking-[0.2em] text-ink-faint leading-none">
          LEDGER
        </span>
        <span className="text-[11px] tracking-[0.14em] text-ink font-semibold leading-none">
          TOTALS
        </span>
      </div>
      <div className="flex flex-1 items-stretch overflow-x-auto">
        {aggregates.map((agg, i) => {
          const v = values[i];
          const tone =
            agg.tone === "signed"
              ? v > 0
                ? "text-audit"
                : v < 0
                  ? "text-crimson"
                  : "text-ink"
              : "text-ink";
          return (
            <div
              key={agg.label}
              className="flex min-w-[132px] flex-col justify-center px-4 py-1.5 border-r border-rule"
            >
              <span className="text-[9px] tracking-[0.14em] text-ink-faint leading-none mb-1.5">
                {agg.label}
              </span>
              <span className={`text-[14px] leading-none tabular-nums ${tone}`}>
                {formatValue(agg.format, v, agg.tone === "signed")}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
