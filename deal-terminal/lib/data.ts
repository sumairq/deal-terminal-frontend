/* ============================================================
   Hardcoded demo datasets + column schema.
   In production these rows arrive from the FastAPI streaming
   endpoints; the shape here mirrors those payloads 1:1.
   ============================================================ */

export type CellFormat =
  | "text"
  | "usd"
  | "big"
  | "pct"
  | "num"
  | "int"
  | "bps"
  | "id";

export type CellTone = "plain" | "muted" | "strong" | "signed" | "badge";

export interface Column {
  key: string;
  label: string;
  align: "left" | "right" | "center";
  /** CSS grid track for this column */
  w: string;
  format: CellFormat;
  tone: CellTone;
  /** numeric column that ticks under the live stream */
  live?: boolean;
  /** allowed drift as a fraction of value when streaming */
  vol?: number;
}

export type Row = Record<string, string | number>;

export interface Aggregate {
  label: string;
  key: string;
  op: "sum" | "avg" | "count";
  format: CellFormat;
  tone?: CellTone;
}

export interface Folder {
  id: string;
  code: string;
  name: string;
  index: string;
  accent: "ink" | "crimson" | "audit";
  blurb: string;
  columns: Column[];
  rows: Row[];
  aggregates: Aggregate[];
}

/* ---- Badge semantics: map a cell value to an accent tone ---- */
export function badgeTone(value: string): "ink" | "crimson" | "audit" {
  const v = value.toUpperCase();
  if (
    ["SIGNED", "CLOSING", "CLOSED", "SETTLED", "IN", "PERMIT", "AAA", "AA", "A"].includes(
      v,
    )
  )
    return "audit";
  if (["HOLD", "FAILED", "DENY", "OUT", "BBB", "IC REVIEW"].includes(v))
    return "crimson";
  return "ink";
}

/* ============================================================ */
/* 01 — DEAL PIPELINE                                           */
/* ============================================================ */

const PIPELINE: Row[] = [
  { code: "MS-4471", target: "Halcyon Grid Energy", sector: "Power & Utilities", stage: "CLOSING", ev: 4820, stake: 60, irr: 24.6, moic: 3.1, lead: "R.KANE" },
  { code: "MS-4468", target: "Northwind Logistics", sector: "Transport", stage: "SIGNED", ev: 2140, stake: 100, irr: 19.2, moic: 2.4, lead: "T.OSEI" },
  { code: "MS-4460", target: "Cygnus Biosciences", sector: "Healthcare", stage: "IC REVIEW", ev: 1310, stake: 45, irr: 31.8, moic: 4.0, lead: "M.VOSS" },
  { code: "MS-4455", target: "Ardent Semiconductor", sector: "Technology", stage: "DILIGENCE", ev: 6740, stake: 35, irr: 22.1, moic: 2.8, lead: "R.KANE" },
  { code: "MS-4451", target: "Meridian Ports Co.", sector: "Infrastructure", stage: "CLOSED", ev: 3960, stake: 80, irr: 16.4, moic: 2.1, lead: "A.FROST" },
  { code: "MS-4449", target: "Solent Water Group", sector: "Utilities", stage: "ORIGINATION", ev: 990, stake: 51, irr: 14.9, moic: 1.9, lead: "T.OSEI" },
  { code: "MS-4444", target: "Vantage Payments", sector: "Fintech", stage: "IC REVIEW", ev: 2870, stake: 40, irr: 28.7, moic: 3.6, lead: "M.VOSS" },
  { code: "MS-4440", target: "Keystone Aggregates", sector: "Materials", stage: "SIGNED", ev: 1560, stake: 100, irr: 17.6, moic: 2.2, lead: "A.FROST" },
  { code: "MS-4436", target: "Lumen Data Centres", sector: "Digital Infra", stage: "DILIGENCE", ev: 5210, stake: 55, irr: 21.3, moic: 2.7, lead: "R.KANE" },
  { code: "MS-4431", target: "Beaumont Aerospace", sector: "Defense", stage: "CLOSING", ev: 3340, stake: 70, irr: 20.5, moic: 2.6, lead: "L.HARA" },
  { code: "MS-4427", target: "Fairfield Care Homes", sector: "Healthcare", stage: "ORIGINATION", ev: 720, stake: 65, irr: 13.2, moic: 1.7, lead: "M.VOSS" },
  { code: "MS-4422", target: "Orion Renewables", sector: "Power & Utilities", stage: "SIGNED", ev: 4110, stake: 48, irr: 26.9, moic: 3.4, lead: "T.OSEI" },
  { code: "MS-4419", target: "Castellan Insurance", sector: "Financials", stage: "IC REVIEW", ev: 2680, stake: 30, irr: 18.8, moic: 2.3, lead: "A.FROST" },
  { code: "MS-4414", target: "Pinnacle Rail Freight", sector: "Transport", stage: "DILIGENCE", ev: 1890, stake: 100, irr: 15.7, moic: 2.0, lead: "L.HARA" },
  { code: "MS-4409", target: "Thornbury Chemicals", sector: "Materials", stage: "CLOSED", ev: 2450, stake: 85, irr: 19.9, moic: 2.5, lead: "R.KANE" },
  { code: "MS-4405", target: "Aster Cloud Systems", sector: "Technology", stage: "ORIGINATION", ev: 3520, stake: 42, irr: 33.4, moic: 4.3, lead: "M.VOSS" },
  { code: "MS-4401", target: "Granby Toll Roads", sector: "Infrastructure", stage: "SIGNED", ev: 4780, stake: 60, irr: 15.1, moic: 1.9, lead: "T.OSEI" },
  { code: "MS-4396", target: "Elmwood Specialty Foods", sector: "Consumer", stage: "IC REVIEW", ev: 830, stake: 100, irr: 21.7, moic: 2.6, lead: "A.FROST" },
  { code: "MS-4390", target: "Sable Offshore Wind", sector: "Power & Utilities", stage: "DILIGENCE", ev: 7120, stake: 33, irr: 23.9, moic: 2.9, lead: "R.KANE" },
  { code: "MS-4384", target: "Corvid Cybersecurity", sector: "Technology", stage: "ORIGINATION", ev: 1180, stake: 38, irr: 36.2, moic: 4.8, lead: "M.VOSS" },
];

/* ============================================================ */
/* 02 — LIVE POSITIONS                                         */
/* ============================================================ */

const POSITIONS: Row[] = [
  { sym: "HGE", name: "Halcyon Grid Energy", sector: "Power", cost: 82.4, mark: 118.62, day: 1.24, upnl: 362, moic: 1.44, wt: 8.2 },
  { sym: "NWL", name: "Northwind Logistics", sector: "Transport", cost: 44.1, mark: 51.08, day: -0.42, upnl: 158, moic: 1.16, wt: 5.1 },
  { sym: "CYB", name: "Cygnus Biosciences", sector: "Healthcare", cost: 210.0, mark: 287.35, day: 3.11, upnl: 774, moic: 1.37, wt: 6.6 },
  { sym: "ARS", name: "Ardent Semiconductor", sector: "Technology", cost: 96.7, mark: 141.90, day: 2.06, upnl: 1310, moic: 1.47, wt: 11.4 },
  { sym: "MPC", name: "Meridian Ports Co.", sector: "Infra", cost: 61.3, mark: 58.44, day: -1.18, upnl: -142, moic: 0.95, wt: 4.7 },
  { sym: "VPY", name: "Vantage Payments", sector: "Fintech", cost: 33.5, mark: 49.71, day: 4.82, upnl: 968, moic: 1.48, wt: 7.9 },
  { sym: "KSA", name: "Keystone Aggregates", sector: "Materials", cost: 118.9, mark: 129.40, day: 0.36, upnl: 210, moic: 1.09, wt: 3.9 },
  { sym: "LDC", name: "Lumen Data Centres", sector: "Digital Infra", cost: 74.2, mark: 96.15, day: 1.72, upnl: 640, moic: 1.30, wt: 9.1 },
  { sym: "BAE", name: "Beaumont Aerospace", sector: "Defense", cost: 152.6, mark: 168.02, day: -0.28, upnl: 288, moic: 1.10, wt: 5.5 },
  { sym: "ORN", name: "Orion Renewables", sector: "Power", cost: 40.8, mark: 62.33, day: 2.94, upnl: 812, moic: 1.53, wt: 8.8 },
  { sym: "CST", name: "Castellan Insurance", sector: "Financials", cost: 88.0, mark: 84.11, day: -0.91, upnl: -96, moic: 0.96, wt: 3.2 },
  { sym: "PRF", name: "Pinnacle Rail Freight", sector: "Transport", cost: 27.4, mark: 34.86, day: 0.64, upnl: 244, moic: 1.27, wt: 4.4 },
  { sym: "TBC", name: "Thornbury Chemicals", sector: "Materials", cost: 65.9, mark: 71.20, day: -1.44, upnl: 132, moic: 1.08, wt: 2.8 },
  { sym: "ACS", name: "Aster Cloud Systems", sector: "Technology", cost: 51.2, mark: 88.47, day: 5.36, upnl: 1490, moic: 1.73, wt: 12.6 },
  { sym: "GTR", name: "Granby Toll Roads", sector: "Infra", cost: 103.4, mark: 108.90, day: 0.12, upnl: 176, moic: 1.05, wt: 3.6 },
  { sym: "SOW", name: "Sable Offshore Wind", sector: "Power", cost: 58.7, mark: 79.62, day: 1.98, upnl: 706, moic: 1.36, wt: 7.1 },
  { sym: "CVD", name: "Corvid Cybersecurity", sector: "Technology", cost: 22.9, mark: 41.55, day: 6.02, upnl: 884, moic: 1.81, wt: 6.9 },
  { sym: "ELM", name: "Elmwood Foods", sector: "Consumer", cost: 39.6, mark: 43.10, day: -0.55, upnl: 88, moic: 1.09, wt: 2.1 },
];

/* ============================================================ */
/* 03 — COUNTERPARTIES                                         */
/* ============================================================ */

const COUNTERPARTIES: Row[] = [
  { id: "CP-018", name: "Ashford Global Markets", type: "BULGE", role: "Sell-side / M&A Advisory", expo: 1840, rating: "AA", deals: 14, since: "2009" },
  { id: "CP-022", name: "Blackpine Credit Partners", type: "LENDER", role: "Unitranche / TLB", expo: 3260, rating: "A", deals: 9, since: "2013" },
  { id: "CP-007", name: "Sterling Rothway", type: "BULGE", role: "Underwriting / DCM", expo: 2570, rating: "AAA", deals: 21, since: "2004" },
  { id: "CP-031", name: "Quill & Marsh LLP", type: "LAW", role: "Deal Counsel", expo: 92, rating: "A", deals: 33, since: "2007" },
  { id: "CP-014", name: "Vireo Capital", type: "SPONSOR", role: "Co-investment", expo: 1210, rating: "BBB", deals: 6, since: "2016" },
  { id: "CP-009", name: "Hartwell Boutique", type: "BOUTIQUE", role: "Sell-side Advisory", expo: 640, rating: "A", deals: 11, since: "2011" },
  { id: "CP-025", name: "Meridian Bridge Bank", type: "LENDER", role: "Revolver / Bridge", expo: 4100, rating: "AA", deals: 17, since: "2008" },
  { id: "CP-003", name: "Irongate Securities", type: "BULGE", role: "Placement Agent", expo: 1980, rating: "AA", deals: 12, since: "2006" },
  { id: "CP-040", name: "Larkspur Ventures", type: "SPONSOR", role: "Co-investment", expo: 870, rating: "BBB", deals: 4, since: "2019" },
  { id: "CP-011", name: "Doheny & Frost", type: "LAW", role: "Regulatory Counsel", expo: 58, rating: "A", deals: 27, since: "2010" },
  { id: "CP-028", name: "Cobalt Mezzanine", type: "LENDER", role: "Junior Debt", expo: 1440, rating: "BBB", deals: 8, since: "2015" },
  { id: "CP-005", name: "Whitcombe Rowe", type: "BOUTIQUE", role: "Fairness Opinion", expo: 310, rating: "A", deals: 15, since: "2005" },
  { id: "CP-033", name: "Anvil Direct Lending", type: "LENDER", role: "Senior Secured", expo: 2890, rating: "A", deals: 10, since: "2014" },
  { id: "CP-017", name: "Pemberton Group", type: "BULGE", role: "M&A Advisory", expo: 2210, rating: "AA", deals: 13, since: "2009" },
];

/* ============================================================ */
/* 04 — SETTLEMENTS LEDGER                                     */
/* ============================================================ */

const SETTLEMENTS: Row[] = [
  { ref: "STL-90184", vdate: "10 JUL 2026", cpty: "Blackpine Credit Partners", ccy: "USD", dir: "OUT", amt: -420.0, chan: "FEDWIRE", status: "SETTLED" },
  { ref: "STL-90183", vdate: "10 JUL 2026", cpty: "Halcyon Grid Energy Esc.", ccy: "USD", dir: "IN", amt: 1840.0, chan: "FEDWIRE", status: "SETTLED" },
  { ref: "STL-90181", vdate: "10 JUL 2026", cpty: "Quill & Marsh LLP", ccy: "GBP", dir: "OUT", amt: -3.4, chan: "SWIFT", status: "PENDING" },
  { ref: "STL-90178", vdate: "09 JUL 2026", cpty: "Meridian Bridge Bank", ccy: "USD", dir: "OUT", amt: -960.0, chan: "CHIPS", status: "SETTLED" },
  { ref: "STL-90176", vdate: "09 JUL 2026", cpty: "Vireo Capital Co-invest", ccy: "USD", dir: "IN", amt: 610.0, chan: "FEDWIRE", status: "SETTLED" },
  { ref: "STL-90174", vdate: "09 JUL 2026", cpty: "Ashford Global Markets", ccy: "EUR", dir: "OUT", amt: -18.6, chan: "SWIFT", status: "HOLD" },
  { ref: "STL-90171", vdate: "08 JUL 2026", cpty: "Northwind Logistics SPV", ccy: "USD", dir: "OUT", amt: -2140.0, chan: "FEDWIRE", status: "SETTLED" },
  { ref: "STL-90169", vdate: "08 JUL 2026", cpty: "Cobalt Mezzanine", ccy: "USD", dir: "IN", amt: 1440.0, chan: "CHIPS", status: "SETTLED" },
  { ref: "STL-90166", vdate: "08 JUL 2026", cpty: "Doheny & Frost", ccy: "USD", dir: "OUT", amt: -1.9, chan: "FEDWIRE", status: "FAILED" },
  { ref: "STL-90162", vdate: "07 JUL 2026", cpty: "Orion Renewables Esc.", ccy: "USD", dir: "IN", amt: 4110.0, chan: "FEDWIRE", status: "SETTLED" },
  { ref: "STL-90159", vdate: "07 JUL 2026", cpty: "Anvil Direct Lending", ccy: "USD", dir: "OUT", amt: -2890.0, chan: "CHIPS", status: "PENDING" },
  { ref: "STL-90155", vdate: "07 JUL 2026", cpty: "Sterling Rothway DCM", ccy: "USD", dir: "OUT", amt: -75.0, chan: "FEDWIRE", status: "SETTLED" },
  { ref: "STL-90151", vdate: "06 JUL 2026", cpty: "Aster Cloud Systems SPV", ccy: "USD", dir: "IN", amt: 3520.0, chan: "FEDWIRE", status: "SETTLED" },
  { ref: "STL-90147", vdate: "06 JUL 2026", cpty: "Pemberton Group", ccy: "EUR", dir: "OUT", amt: -22.1, chan: "SWIFT", status: "HOLD" },
  { ref: "STL-90142", vdate: "06 JUL 2026", cpty: "Larkspur Ventures", ccy: "USD", dir: "IN", amt: 870.0, chan: "CHIPS", status: "SETTLED" },
  { ref: "STL-90138", vdate: "05 JUL 2026", cpty: "Irongate Securities", ccy: "USD", dir: "OUT", amt: -46.5, chan: "FEDWIRE", status: "SETTLED" },
];

/* ============================================================ */
/* 05 — RLS ACCESS LEDGER (row-level-security audit trail)     */
/* ============================================================ */

const ACCESS: Row[] = [
  { ts: "14:02:19.418", who: "r.kane@deal-desk", action: "STREAM", resource: "positions.live", scope: "tenant:MS-CORE", rows: 18, result: "PERMIT" },
  { ts: "14:02:11.902", who: "m.voss@deal-desk", action: "SELECT", resource: "pipeline.deals", scope: "tenant:MS-CORE", rows: 20, result: "PERMIT" },
  { ts: "14:01:58.140", who: "guest@external", action: "SELECT", resource: "settlements.wire", scope: "tenant:NULL", rows: 0, result: "DENY" },
  { ts: "14:01:44.777", who: "t.osei@deal-desk", action: "EXPORT", resource: "counterparties", scope: "tenant:MS-CORE", rows: 14, result: "PERMIT" },
  { ts: "14:01:30.006", who: "a.frost@deal-desk", action: "SELECT", resource: "positions.cost", scope: "tenant:MS-CORE", rows: 18, result: "MASKED" },
  { ts: "14:01:12.559", who: "ext.audit@kpmg", action: "SELECT", resource: "settlements.wire", scope: "tenant:AUDIT-RO", rows: 16, result: "PERMIT" },
  { ts: "14:00:55.283", who: "l.hara@deal-desk", action: "STREAM", resource: "positions.live", scope: "tenant:MS-CORE", rows: 18, result: "PERMIT" },
  { ts: "14:00:41.910", who: "svc.report@cron", action: "SELECT", resource: "pipeline.deals", scope: "tenant:MS-CORE", rows: 20, result: "PERMIT" },
  { ts: "14:00:22.664", who: "guest@external", action: "EXPORT", resource: "positions.live", scope: "tenant:NULL", rows: 0, result: "DENY" },
  { ts: "14:00:09.201", who: "m.voss@deal-desk", action: "SELECT", resource: "counterparties", scope: "tenant:MS-CORE", rows: 14, result: "PERMIT" },
  { ts: "13:59:51.048", who: "ext.audit@kpmg", action: "EXPORT", resource: "positions.cost", scope: "tenant:AUDIT-RO", rows: 18, result: "MASKED" },
  { ts: "13:59:33.712", who: "r.kane@deal-desk", action: "SELECT", resource: "settlements.wire", scope: "tenant:MS-CORE", rows: 16, result: "PERMIT" },
  { ts: "13:59:14.320", who: "unknown@0.0.0.0", action: "SELECT", resource: "pipeline.deals", scope: "tenant:NULL", rows: 0, result: "DENY" },
  { ts: "13:58:59.885", who: "a.frost@deal-desk", action: "STREAM", resource: "positions.live", scope: "tenant:MS-CORE", rows: 18, result: "PERMIT" },
  { ts: "13:58:40.117", who: "t.osei@deal-desk", action: "SELECT", resource: "pipeline.deals", scope: "tenant:MS-CORE", rows: 20, result: "PERMIT" },
];

/* ============================================================ */
/* FOLDER SCHEMA                                               */
/* ============================================================ */

export const FOLDERS: Folder[] = [
  {
    id: "pipeline",
    code: "PIPELINE",
    name: "Deal Pipeline",
    index: "A",
    accent: "ink",
    blurb: "Live M&A origination through close",
    columns: [
      { key: "code", label: "DEAL ID", align: "left", w: "104px", format: "id", tone: "strong" },
      { key: "target", label: "TARGET", align: "left", w: "minmax(200px,1.6fr)", format: "text", tone: "strong" },
      { key: "sector", label: "SECTOR", align: "left", w: "minmax(150px,1fr)", format: "text", tone: "muted" },
      { key: "stage", label: "STAGE", align: "center", w: "132px", format: "text", tone: "badge" },
      { key: "ev", label: "ENT. VALUE", align: "right", w: "128px", format: "big", tone: "plain" },
      { key: "stake", label: "STAKE", align: "right", w: "84px", format: "pct", tone: "plain" },
      { key: "irr", label: "PROJ IRR", align: "right", w: "104px", format: "pct", tone: "signed" },
      { key: "moic", label: "MOIC", align: "right", w: "80px", format: "num", tone: "plain" },
      { key: "lead", label: "LEAD", align: "right", w: "96px", format: "text", tone: "muted" },
    ],
    rows: PIPELINE,
    aggregates: [
      { label: "DEALS", key: "code", op: "count", format: "int" },
      { label: "AGGREGATE EV", key: "ev", op: "sum", format: "big" },
      { label: "WTD IRR", key: "irr", op: "avg", format: "pct", tone: "signed" },
      { label: "AVG MOIC", key: "moic", op: "avg", format: "num" },
    ],
  },
  {
    id: "positions",
    code: "POSITIONS",
    name: "Live Positions",
    index: "B",
    accent: "audit",
    blurb: "Streaming marks · unrealized P&L",
    columns: [
      { key: "sym", label: "SYM", align: "left", w: "72px", format: "id", tone: "strong" },
      { key: "name", label: "HOLDING", align: "left", w: "minmax(190px,1.5fr)", format: "text", tone: "strong" },
      { key: "sector", label: "SECTOR", align: "left", w: "minmax(120px,1fr)", format: "text", tone: "muted" },
      { key: "cost", label: "AVG COST", align: "right", w: "104px", format: "usd", tone: "plain" },
      { key: "mark", label: "LAST MARK", align: "right", w: "116px", format: "usd", tone: "strong", live: true, vol: 0.004 },
      { key: "day", label: "DAY", align: "right", w: "92px", format: "pct", tone: "signed", live: true, vol: 0.5 },
      { key: "upnl", label: "UNREAL P&L", align: "right", w: "124px", format: "big", tone: "signed", live: true, vol: 0.01 },
      { key: "moic", label: "MOIC", align: "right", w: "80px", format: "num", tone: "plain" },
      { key: "wt", label: "WEIGHT", align: "right", w: "92px", format: "pct", tone: "plain" },
    ],
    rows: POSITIONS,
    aggregates: [
      { label: "POSITIONS", key: "sym", op: "count", format: "int" },
      { label: "NET UNREAL P&L", key: "upnl", op: "sum", format: "big", tone: "signed" },
      { label: "AVG DAY", key: "day", op: "avg", format: "pct", tone: "signed" },
      { label: "BOOK WEIGHT", key: "wt", op: "sum", format: "pct" },
    ],
  },
  {
    id: "counterparties",
    code: "COUNTERPARTIES",
    name: "Counterparties",
    index: "C",
    accent: "ink",
    blurb: "Advisors · lenders · sponsors · counsel",
    columns: [
      { key: "id", label: "CP ID", align: "left", w: "88px", format: "id", tone: "strong" },
      { key: "name", label: "INSTITUTION", align: "left", w: "minmax(210px,1.6fr)", format: "text", tone: "strong" },
      { key: "type", label: "CLASS", align: "center", w: "116px", format: "text", tone: "badge" },
      { key: "role", label: "MANDATE", align: "left", w: "minmax(180px,1.3fr)", format: "text", tone: "muted" },
      { key: "expo", label: "EXPOSURE", align: "right", w: "120px", format: "big", tone: "plain" },
      { key: "rating", label: "RATING", align: "center", w: "92px", format: "text", tone: "badge" },
      { key: "deals", label: "DEALS", align: "right", w: "80px", format: "int", tone: "plain" },
      { key: "since", label: "SINCE", align: "right", w: "80px", format: "text", tone: "muted" },
    ],
    rows: COUNTERPARTIES,
    aggregates: [
      { label: "COUNTERPARTIES", key: "id", op: "count", format: "int" },
      { label: "TOTAL EXPOSURE", key: "expo", op: "sum", format: "big" },
      { label: "MANDATES", key: "deals", op: "sum", format: "int" },
    ],
  },
  {
    id: "settlements",
    code: "SETTLEMENTS",
    name: "Settlements",
    index: "D",
    accent: "crimson",
    blurb: "Wire ledger · T+0 clearing status",
    columns: [
      { key: "ref", label: "WIRE REF", align: "left", w: "116px", format: "id", tone: "strong" },
      { key: "vdate", label: "VALUE DATE", align: "left", w: "128px", format: "text", tone: "muted" },
      { key: "cpty", label: "COUNTERPARTY", align: "left", w: "minmax(210px,1.7fr)", format: "text", tone: "strong" },
      { key: "ccy", label: "CCY", align: "center", w: "64px", format: "text", tone: "plain" },
      { key: "dir", label: "DIR", align: "center", w: "72px", format: "text", tone: "badge" },
      { key: "amt", label: "AMOUNT", align: "right", w: "132px", format: "big", tone: "signed" },
      { key: "chan", label: "CHANNEL", align: "left", w: "104px", format: "text", tone: "muted" },
      { key: "status", label: "STATUS", align: "center", w: "108px", format: "text", tone: "badge" },
    ],
    rows: SETTLEMENTS,
    aggregates: [
      { label: "WIRES", key: "ref", op: "count", format: "int" },
      { label: "NET FLOW", key: "amt", op: "sum", format: "big", tone: "signed" },
    ],
  },
  {
    id: "access",
    code: "ACCESS LEDGER",
    name: "RLS Access Ledger",
    index: "E",
    accent: "audit",
    blurb: "Row-level-security audit trail · live tail",
    columns: [
      { key: "ts", label: "TIMESTAMP", align: "left", w: "128px", format: "id", tone: "strong" },
      { key: "who", label: "PRINCIPAL", align: "left", w: "minmax(180px,1.4fr)", format: "text", tone: "strong" },
      { key: "action", label: "OP", align: "center", w: "96px", format: "text", tone: "muted" },
      { key: "resource", label: "RESOURCE", align: "left", w: "minmax(160px,1.2fr)", format: "text", tone: "plain" },
      { key: "scope", label: "RLS SCOPE", align: "left", w: "minmax(150px,1fr)", format: "text", tone: "muted" },
      { key: "rows", label: "ROWS", align: "right", w: "80px", format: "int", tone: "plain" },
      { key: "result", label: "POLICY", align: "center", w: "104px", format: "text", tone: "badge" },
    ],
    rows: ACCESS,
    aggregates: [
      { label: "EVENTS", key: "ts", op: "count", format: "int" },
      { label: "ROWS SERVED", key: "rows", op: "sum", format: "int" },
    ],
  },
];

/* Ticker tape source — flattened marquee items from positions */
export const TICKER = POSITIONS.map((p) => ({
  sym: p.sym as string,
  mark: p.mark as number,
  day: p.day as number,
}));
