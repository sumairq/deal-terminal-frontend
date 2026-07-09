"use client";

import { memo, useEffect, useRef, useState } from "react";
import type { Column, Row } from "@/lib/data";
import { Badge, formatValue, toneClass } from "./cells";

export type SortDir = "asc" | "desc";

function alignCls(align: Column["align"]) {
  if (align === "right") return "justify-end text-right";
  if (align === "center") return "justify-center text-center";
  return "justify-start text-left";
}

/* A streaming numeric cell that flashes on change. */
function LiveCell({
  col,
  value,
}: {
  col: Column;
  value: string | number;
}) {
  const [flash, setFlash] = useState<"up" | "down" | null>(null);
  const prev = useRef(value);

  useEffect(() => {
    if (
      typeof value === "number" &&
      typeof prev.current === "number" &&
      value !== prev.current
    ) {
      setFlash(value > prev.current ? "up" : "down");
      const t = setTimeout(() => setFlash(null), 460);
      prev.current = value;
      return () => clearTimeout(t);
    }
    prev.current = value;
  }, [value]);

  const flashCls =
    flash === "up"
      ? "bg-audit/12"
      : flash === "down"
        ? "bg-crimson/12"
        : "bg-transparent";

  return (
    <div
      className={`flex h-full items-center px-3 ${alignCls(col.align)} ${flashCls} transition-colors duration-200`}
    >
      <span className={`truncate ${toneClass(col, value)}`}>
        {formatValue(col.format, value, col.tone === "signed")}
      </span>
    </div>
  );
}

function DataCell({ col, value }: { col: Column; value: string | number }) {
  if (col.live) return <LiveCell col={col} value={value} />;
  return (
    <div className={`flex h-full items-center px-3 ${alignCls(col.align)}`}>
      {col.tone === "badge" ? (
        <Badge value={String(value)} />
      ) : (
        <span className={`truncate ${toneClass(col, value)}`}>
          {formatValue(col.format, value, col.tone === "signed")}
        </span>
      )}
    </div>
  );
}

const GridRow = memo(function GridRow({
  row,
  columns,
  template,
  index,
  selected,
  onSelect,
}: {
  row: Row;
  columns: Column[];
  template: string;
  index: number;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <div
      role="row"
      onClick={onSelect}
      style={{
        gridTemplateColumns: template,
        animationDelay: `${Math.min(index * 14, 260)}ms`,
      }}
      className={`row-in grid h-[30px] cursor-pointer border-b border-rule text-[12px] leading-none ${
        selected
          ? "bg-ink/[0.06]"
          : index % 2 === 1
            ? "bg-zebra hover:bg-ink/[0.04]"
            : "bg-transparent hover:bg-ink/[0.04]"
      }`}
    >
      {/* line-number gutter / selection marker */}
      <div className="flex h-full items-center justify-center border-r border-rule">
        {selected ? (
          <span className="text-crimson text-[11px] leading-none">▶</span>
        ) : (
          <span className="text-ink-faint text-[10px] tabular-nums">
            {String(index + 1).padStart(2, "0")}
          </span>
        )}
      </div>
      {columns.map((col, ci) => (
        <div
          key={col.key}
          className={ci < columns.length ? "border-r border-rule h-full" : "h-full"}
        >
          <DataCell col={col} value={row[col.key]} />
        </div>
      ))}
    </div>
  );
});

function HeaderCell({
  col,
  sortKey,
  sortDir,
  onSort,
}: {
  col: Column;
  sortKey: string | null;
  sortDir: SortDir;
  onSort: (key: string) => void;
}) {
  const active = sortKey === col.key;
  return (
    <button
      type="button"
      onClick={() => onSort(col.key)}
      className={`flex h-full items-center gap-1 border-r border-rule-strong px-3 select-none hover:bg-ink/[0.05] ${alignCls(
        col.align,
      )}`}
    >
      <span
        className={`text-[10px] tracking-[0.1em] ${
          active ? "text-ink font-semibold" : "text-ink-muted"
        }`}
      >
        {col.label}
      </span>
      <span
        className={`text-[9px] leading-none ${
          active ? "text-crimson" : "text-ink-faint/60"
        }`}
      >
        {active ? (sortDir === "asc" ? "▲" : "▼") : "⇅"}
      </span>
    </button>
  );
}

export function DataGrid({
  columns,
  rows,
  loading,
  selected,
  onSelect,
  sortKey,
  sortDir,
  onSort,
}: {
  columns: Column[];
  rows: Row[];
  loading: boolean;
  selected: number;
  onSelect: (i: number) => void;
  sortKey: string | null;
  sortDir: SortDir;
  onSort: (key: string) => void;
}) {
  const template = ["46px", ...columns.map((c) => c.w)].join(" ");

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-canvas">
      {/* header */}
      <div
        role="row"
        style={{ gridTemplateColumns: template }}
        className="grid h-[34px] shrink-0 border-b-2 border-ink bg-zebra"
      >
        <div className="flex h-full items-center justify-center border-r border-rule-strong">
          <span className="text-[10px] text-ink-faint tracking-[0.1em]">LN</span>
        </div>
        {columns.map((col) => (
          <HeaderCell
            key={col.key}
            col={col}
            sortKey={sortKey}
            sortDir={sortDir}
            onSort={onSort}
          />
        ))}
      </div>

      {/* body */}
      <div className="min-h-0 flex-1 overflow-y-auto overflow-x-auto">
        <div className="min-w-max lg:min-w-0">
          {loading ? (
            <LoadingSheet template={template} columns={columns.length} />
          ) : rows.length === 0 ? (
            <div className="flex h-40 items-center justify-center">
              <div className="border border-dashed border-rule-strong px-6 py-4 text-center">
                <div className="text-[12px] tracking-[0.14em] text-ink-muted">
                  NO MATCHING RECORDS
                </div>
                <div className="mt-1 text-[10px] text-ink-faint tracking-[0.1em]">
                  RLS SCOPE RETURNED ZERO ROWS
                </div>
              </div>
            </div>
          ) : (
            rows.map((row, i) => (
              <GridRow
                key={String(row[columns[0].key]) + i}
                row={row}
                columns={columns}
                template={template}
                index={i}
                selected={selected === i}
                onSelect={() => onSelect(i)}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function LoadingSheet({
  template,
  columns,
}: {
  template: string;
  columns: number;
}) {
  return (
    <>
      {Array.from({ length: 12 }).map((_, i) => (
        <div
          key={i}
          style={{ gridTemplateColumns: template }}
          className="grid h-[30px] border-b border-rule"
        >
          <div className="border-r border-rule" />
          {Array.from({ length: columns }).map((_, c) => (
            <div key={c} className="flex items-center border-r border-rule px-3">
              <span
                className="lamp h-[9px] bg-rule-strong"
                style={{ width: `${40 + ((i * 7 + c * 13) % 45)}%` }}
              />
            </div>
          ))}
        </div>
      ))}
    </>
  );
}
