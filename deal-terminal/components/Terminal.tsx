"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FOLDERS, TICKER, type Row } from "@/lib/data";
import { fetchFolder, streamTick } from "@/lib/api";
import { Masthead } from "./Masthead";
import { Ticker } from "./Ticker";
import { FolderTabs } from "./FolderTabs";
import { Toolbar } from "./Toolbar";
import { DataGrid, type SortDir } from "./DataGrid";
import { SummaryBar } from "./SummaryBar";
import { StatusBar } from "./StatusBar";

export default function Terminal() {
  const [activeId, setActiveId] = useState(FOLDERS[0].id);
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [selected, setSelected] = useState(0);
  const [now, setNow] = useState<Date | null>(null);
  const [latency, setLatency] = useState(0);
  const [tape, setTape] = useState(TICKER);

  const searchRef = useRef<HTMLInputElement>(null);

  const folder = useMemo(
    () => FOLDERS.find((f) => f.id === activeId)!,
    [activeId],
  );
  const isLive = useMemo(
    () => folder.columns.some((c) => c.live),
    [folder],
  );

  /* ---- load a folder (mimics GET /v1/desk/{folder}) ---- */
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setSelected(0);
    setQuery("");
    setSortKey(null);
    const t0 = performance.now();
    fetchFolder(activeId).then((data) => {
      if (cancelled) return;
      setLatency(Math.round(performance.now() - t0));
      setRows(data);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [activeId]);

  /* ---- live mark stream for streaming folders ---- */
  useEffect(() => {
    if (!isLive || loading) return;
    const id = setInterval(() => {
      setRows((prev) => streamTick(prev, folder.columns));
    }, 1600);
    return () => clearInterval(id);
  }, [isLive, loading, folder]);

  /* ---- wall clock + independent tape drift ---- */
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    const id = setInterval(() => {
      setTape((prev) =>
        prev.map((t) => {
          const day = Math.max(
            -9.99,
            Math.min(9.99, t.day + (Math.random() - 0.5) * 0.4),
          );
          return { ...t, mark: +(t.mark * (1 + (day - t.day) / 100)).toFixed(2), day };
        }),
      );
    }, 2400);
    return () => clearInterval(id);
  }, []);

  /* ---- filter + sort pipeline ---- */
  const view = useMemo(() => {
    const q = query.trim().toLowerCase();
    let out = q
      ? rows.filter((r) =>
          folder.columns.some((c) =>
            String(r[c.key]).toLowerCase().includes(q),
          ),
        )
      : rows;
    if (sortKey) {
      const dir = sortDir === "asc" ? 1 : -1;
      out = [...out].sort((a, b) => {
        const av = a[sortKey];
        const bv = b[sortKey];
        if (typeof av === "number" && typeof bv === "number")
          return (av - bv) * dir;
        return String(av).localeCompare(String(bv)) * dir;
      });
    }
    return out;
  }, [rows, query, sortKey, sortDir, folder]);

  const sel = Math.min(selected, Math.max(0, view.length - 1));

  const onSort = useCallback(
    (key: string) => {
      setSortKey((prevKey) => {
        if (prevKey === key) {
          setSortDir((d) => (d === "asc" ? "desc" : "asc"));
          return key;
        }
        setSortDir("asc");
        return key;
      });
    },
    [],
  );

  /* ---- keyboard command layer ---- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing =
        document.activeElement === searchRef.current;

      if (e.key === "Escape") {
        setQuery("");
        searchRef.current?.blur();
        return;
      }
      if (typing) return;

      if (e.key === "/") {
        e.preventDefault();
        searchRef.current?.focus();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelected((s) => Math.min(s + 1, view.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelected((s) => Math.max(s - 1, 0));
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        const i = FOLDERS.findIndex((f) => f.id === activeId);
        setActiveId(FOLDERS[(i + 1) % FOLDERS.length].id);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        const i = FOLDERS.findIndex((f) => f.id === activeId);
        setActiveId(FOLDERS[(i - 1 + FOLDERS.length) % FOLDERS.length].id);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [view.length, activeId]);

  return (
    <div className="flex h-full flex-col bg-canvas">
      <Masthead now={now} />
      <Ticker ticks={tape} />
      <FolderTabs
        folders={FOLDERS}
        activeId={activeId}
        onSelect={setActiveId}
      />
      <Toolbar
        ref={searchRef}
        folder={folder}
        query={query}
        onQuery={setQuery}
        shown={view.length}
        total={rows.length}
        live={isLive}
      />
      <DataGrid
        columns={folder.columns}
        rows={view}
        loading={loading}
        selected={sel}
        onSelect={setSelected}
        sortKey={sortKey}
        sortDir={sortDir}
        onSort={onSort}
      />
      <SummaryBar aggregates={folder.aggregates} rows={view} />
      <StatusBar path={activeId} rows={view.length} latency={latency} />
    </div>
  );
}
