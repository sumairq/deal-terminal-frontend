/* ============================================================
   Demo transport layer.

   Stands in for the FastAPI streaming endpoints. Same call
   signatures a real client would use — swap the body of these
   functions for `fetch()` / EventSource and the UI is unchanged.
   ============================================================ */

import { FOLDERS, type Column, type Row } from "./data";

const jitter = (min: number, max: number) =>
  Math.round(min + Math.random() * (max - min));

/** GET /v1/desk/{folder}  — resolves after realistic wire latency. */
export function fetchFolder(folderId: string): Promise<Row[]> {
  const folder = FOLDERS.find((f) => f.id === folderId);
  const rows = folder ? folder.rows.map((r) => ({ ...r })) : [];
  return new Promise((resolve) => {
    setTimeout(() => resolve(rows), jitter(220, 460));
  });
}

/**
 * One frame of the live mark stream. Drifts every column flagged
 * `live` within its declared volatility and recomputes dependents.
 * Pure: returns a new array, never mutates the input.
 */
export function streamTick(rows: Row[], columns: Column[]): Row[] {
  const liveCols = columns.filter((c) => c.live);
  if (liveCols.length === 0) return rows;

  return rows.map((row) => {
    const next = { ...row };
    for (const col of liveCols) {
      const v = next[col.key];
      if (typeof v !== "number") continue;
      const vol = col.vol ?? 0.003;

      if (col.key === "day") {
        // day change wanders on an additive walk, clamped
        const drift = (Math.random() - 0.5) * vol * 2;
        next.day = Math.max(-9.99, Math.min(9.99, (v as number) + drift));
      } else {
        const drift = 1 + (Math.random() - 0.5) * vol * 2;
        next[col.key] = +(v * drift).toFixed(col.key === "upnl" ? 0 : 2);
      }
    }
    return next;
  });
}
