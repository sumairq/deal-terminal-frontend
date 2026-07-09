import type { Column, CellFormat } from "@/lib/data";
import { badgeTone } from "@/lib/data";
import {
  fmtBig,
  fmtNum,
  fmtPct,
  fmtUSD,
  signOf,
} from "@/lib/format";

/** Format a raw value according to a column's declared format. */
export function formatValue(
  format: CellFormat,
  value: string | number,
  signed = false,
): string {
  if (typeof value === "number") {
    switch (format) {
      case "usd":
        return fmtUSD(value, 2);
      case "big":
        return fmtBig(value);
      case "pct":
        return fmtPct(value, value % 1 === 0 ? 1 : 1, signed);
      case "num":
        return fmtNum(value, 2);
      case "int":
        return Math.round(value).toLocaleString("en-US");
      case "bps":
        return `${Math.round(value)}bp`;
      default:
        return String(value);
    }
  }
  return String(value);
}

/** Tailwind text-color class for a cell given its tone + value. */
export function toneClass(col: Column, value: string | number): string {
  switch (col.tone) {
    case "muted":
      return "text-ink-muted";
    case "strong":
      return "text-ink font-medium";
    case "signed": {
      if (typeof value !== "number") return "text-ink";
      const s = signOf(value);
      if (s === "pos") return "text-audit font-medium";
      if (s === "neg") return "text-crimson font-medium";
      return "text-ink-muted";
    }
    default:
      return "text-ink";
  }
}

/** A boxed accounting badge (no radius, hairline border, palette-legal). */
export function Badge({ value }: { value: string }) {
  const tone = badgeTone(value);
  const cls =
    tone === "crimson"
      ? "border-crimson text-crimson"
      : tone === "audit"
        ? "border-audit text-audit"
        : "border-ink text-ink";
  return (
    <span
      className={`inline-block border px-1.5 py-[1px] text-[10px] leading-[14px] tracking-[0.08em] ${cls}`}
    >
      {value}
    </span>
  );
}
