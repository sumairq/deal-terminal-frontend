import { clock, stamp } from "@/lib/format";

function Field({
  label,
  children,
  accent,
}: {
  label: string;
  children: React.ReactNode;
  accent?: "audit" | "crimson";
}) {
  const valueColor =
    accent === "audit"
      ? "text-audit"
      : accent === "crimson"
        ? "text-crimson"
        : "text-ink";
  return (
    <div className="flex flex-col justify-center px-4 border-l border-rule-strong">
      <span className="text-[9px] tracking-[0.18em] text-ink-faint leading-none mb-1">
        {label}
      </span>
      <span className={`text-[12px] leading-none ${valueColor}`}>
        {children}
      </span>
    </div>
  );
}

export function Masthead({ now }: { now: Date | null }) {
  return (
    <header className="shrink-0 border-b-2 border-ink bg-canvas">
      {/* cloth-bound spine */}
      <div className="h-[5px] bg-ink" />
      <div className="flex items-stretch h-[62px]">
        {/* wordmark */}
        <div className="flex items-center gap-3 pl-5 pr-6 py-2">
          <div className="flex h-10 w-10 items-center justify-center bg-ink text-canvas font-serif text-[15px] tracking-tight select-none">
            M&amp;S
          </div>
          <div className="flex flex-col justify-center">
            <div className="font-serif text-[19px] leading-none text-ink">
              MERIDIAN &amp; STERLING
            </div>
            <div className="mt-1 text-[9px] tracking-[0.26em] text-ink-muted leading-none">
              PRIVATE CAPITAL · DEAL DESK TERMINAL
            </div>
          </div>
        </div>

        <div className="ml-auto flex items-stretch">
          <Field label="TRADING DESK">NEW YORK · 7F</Field>
          <Field label="RLS TENANT" accent="audit">
            MS-CORE ✓
          </Field>
          <Field label="SESSION">{now ? stamp(now) : "—"}</Field>
          <div className="flex flex-col justify-center px-5 border-l-2 border-ink bg-ink">
            <span className="text-[9px] tracking-[0.18em] text-canvas/60 leading-none mb-1">
              LOCAL / EST
            </span>
            <span className="text-[17px] leading-none text-canvas tabular-nums">
              {now ? clock(now) : "--:--:--"}
              <span className="cursor-blink text-audit">▮</span>
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
