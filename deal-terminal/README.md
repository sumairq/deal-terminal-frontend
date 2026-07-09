# MERIDIAN & STERLING — Deal Desk Terminal

An institutional, light-mode "corporate ledger" financial data terminal.
Front-end viewport only — a Next.js SPA with fully hardcoded demo data
(no backend). The demo transport layer in `lib/api.ts` mirrors the shape a
real FastAPI streaming client would use, so the UI is unchanged when wired
to live endpoints.

## Run

```bash
npm install
npm run dev      # http://localhost:3000
```

Production build: `npm run build && npm start`.

## Design mandate (per brief)

| Constraint             | Implementation                                            |
| ---------------------- | --------------------------------------------------------- |
| Strict 4-color palette | `#F8F9FA` canvas · `#0A192F` navy · `#D32F2F` · `#1B5E20` |
| Zero gradients         | Flat fills only                                           |
| Zero rounded corners   | Global `border-radius: 0` mandate                         |
| No dark mode           | Light ledger throughout                                   |
| Manila folder nav      | Skeuomorphic clip-path trapezoid tabs (`FolderTabs.tsx`)  |
| Fixed-width numerics   | JetBrains Mono, `tnum` + slashed-zero, right-aligned      |

## Features

- **Five folder ledgers** — Pipeline · Positions · Counterparties · Settlements · RLS Access Ledger. Clicking a folder tab re-fetches and re-renders the grid.
- **Live mark stream** — Positions ticks every 1.6s; changed cells flash green/crimson, totals recompute.
- **Column sort** — click any header (▲/▼), numeric-aware.
- **Live filter** — the `FILTER ROWS` field narrows rows and totals in real time; empty state shows an RLS "zero rows" plate.
- **Keyboard command layer** — `↑`/`↓` select rows · `←`/`→` switch folders · `/` focus filter · `Esc` clear.
- **Ledger totals bar** — per-folder aggregates (sum/avg/count) over the filtered set.
- **Running tape**, live EST clock, and a secure-connection status line.

## Structure

```
app/
  layout.tsx     fonts (JetBrains Mono + Libre Caslon wordmark) + metadata
  globals.css    design tokens, zero-radius mandate, animations
  page.tsx       mounts <Terminal/>
components/
  Terminal.tsx   state orchestration: fetch, stream, filter, sort, keyboard
  Masthead.tsx   letterhead wordmark · RLS session · live clock
  Ticker.tsx     marquee tape
  FolderTabs.tsx skeuomorphic manila filing tabs
  Toolbar.tsx    folder title · search · stream lamp · row count
  DataGrid.tsx   ledger grid: gutter, sort, zebra, selection, live flash
  SummaryBar.tsx totals footer
  StatusBar.tsx  command line + secure-conn readout
  cells.tsx      shared formatting + tone + badge
lib/
  data.ts        folder schema + hardcoded datasets
  api.ts         demo transport (latency + stream tick)
  format.ts      tabular number/currency helpers
```

> Note: the brief listed Vite; this was delivered as a **Next.js** SPA
> (fully client-rendered) per request. Swapping to Vite is mechanical —
> the components and `lib/` are framework-agnostic React.
