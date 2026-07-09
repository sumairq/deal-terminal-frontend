/* Formatting helpers — all output is fixed-width friendly (tabular figures). */

export function fmtUSD(n: number, dp = 1): string {
  const abs = Math.abs(n);
  const sign = n < 0 ? "-" : "";
  return `${sign}$${abs.toLocaleString("en-US", {
    minimumFractionDigits: dp,
    maximumFractionDigits: dp,
  })}`;
}

/** Compact money with unit suffix, right-aligned friendly: $1.24B / $840.0M */
export function fmtBig(n: number): string {
  const abs = Math.abs(n);
  const sign = n < 0 ? "-" : "";
  if (abs >= 1_000) return `${sign}$${(abs / 1_000).toFixed(2)}B`;
  return `${sign}$${abs.toFixed(1)}M`;
}

export function fmtPct(n: number, dp = 1, signed = false): string {
  const sign = signed && n > 0 ? "+" : "";
  return `${sign}${n.toFixed(dp)}%`;
}

export function fmtNum(n: number, dp = 2): string {
  return n.toLocaleString("en-US", {
    minimumFractionDigits: dp,
    maximumFractionDigits: dp,
  });
}

export function fmtBps(n: number): string {
  const sign = n > 0 ? "+" : "";
  return `${sign}${Math.round(n)}bp`;
}

/** Pad a mono string to width on the right, used for alignment guards. */
export function signOf(n: number): "pos" | "neg" | "flat" {
  if (n > 0) return "pos";
  if (n < 0) return "neg";
  return "flat";
}

export function clock(d: Date): string {
  const p = (x: number) => String(x).padStart(2, "0");
  return `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

export function stamp(d: Date): string {
  const months = [
    "JAN", "FEB", "MAR", "APR", "MAY", "JUN",
    "JUL", "AUG", "SEP", "OCT", "NOV", "DEC",
  ];
  const p = (x: number) => String(x).padStart(2, "0");
  return `${p(d.getDate())} ${months[d.getMonth()]} ${d.getFullYear()}`;
}
