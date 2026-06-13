import { useEffect, useMemo, useState } from "react";
import { Activity, TrendingDown, TrendingUp } from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  ReferenceLine,
} from "recharts";
import { tgeDay, tgeRange, monthlyAverages } from "@/lib/pro/tgeHistory";

type View = "today" | "year" | "history";

const VIEWS: { id: View; label: string }[] = [
  { id: "today", label: "Dziś — godzinowo" },
  { id: "year", label: "Ostatnie 12 miesięcy" },
  { id: "history", label: "2020 → dziś" },
];

// Fixed reference timestamp on the server so SSR and first client render match.
// After mount we switch to the real "now".
const SSR_DATE = new Date(Date.UTC(2026, 3, 1));

export function TgeLive() {
  const [mounted, setMounted] = useState(false);
  const [view, setView] = useState<View>("today");
  useEffect(() => setMounted(true), []);
  const now = mounted ? new Date() : SSR_DATE;

  return (
    <div className="glass rounded-2xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="grid h-8 w-8 place-items-center rounded-lg bg-secondary/60 text-primary">
            <Activity className="h-4 w-4" />
          </div>
          <div>
            <div className="text-sm font-semibold">TGE RDN — analiza cen</div>
            <div className="text-xs text-muted-foreground">dane historyczne 2020 – kwiecień 2026</div>
          </div>
        </div>
        <div className="flex flex-wrap gap-1 rounded-lg bg-secondary/40 p-1">
          {VIEWS.map((v) => (
            <button
              key={v.id}
              onClick={() => setView(v.id)}
              className={`rounded-md px-3 py-1.5 text-[11px] font-medium transition ${
                view === v.id ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>
      </div>

      {view === "today" && <TodayView now={now} mounted={mounted} />}
      {view === "year" && <YearView now={now} />}
      {view === "history" && <HistoryView />}
    </div>
  );
}

function TodayView({ now, mounted }: { now: Date; mounted: boolean }) {
  const day = useMemo(() => tgeDay(now), [now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()]);
  const data = day.hourly.map((p, h) => ({ h: `${String(h).padStart(2, "0")}:00`, hour: h, cena: p }));
  const currentHour = mounted ? now.getHours() : 12;
  const nowPrice = day.hourly[currentHour];
  const min = day.minPerMWh;
  const max = day.maxPerMWh;
  const cheapHour = day.hourly.indexOf(min);
  const peakHour = day.hourly.indexOf(max);

  return (
    <>
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label={mounted ? `Teraz · ${currentHour}:00` : "Cena teraz"} value={`${nowPrice} zł`} highlight />
        <Stat label="Średnia doby" value={`${day.avgPerMWh} zł`} />
        <Stat label={`Min · ${cheapHour}:00`} value={`${min} zł`} good />
        <Stat label={`Szczyt · ${peakHour}:00`} value={`${max} zł`} bad />
      </div>

      <div className="mt-4 h-64">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
            <CartesianGrid stroke="oklch(0.3 0.02 240 / 0.3)" strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="h" interval={2} tick={{ fontSize: 10, fill: "oklch(0.7 0.02 240)" }} />
            <YAxis tick={{ fontSize: 10, fill: "oklch(0.7 0.02 240)" }} unit=" zł" />
            <Tooltip content={<ChartTooltip unit=" zł/MWh" />} />
            <Bar dataKey="cena" fill="oklch(0.7 0.18 240 / 0.45)" radius={[3, 3, 0, 0]} />
            <Line type="monotone" dataKey="cena" stroke="oklch(0.82 0.19 155)" strokeWidth={2} dot={false} />
            {mounted && <ReferenceLine x={`${String(currentHour).padStart(2, "0")}:00`} stroke="oklch(0.82 0.19 155)" strokeDasharray="3 3" />}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <p className="mt-3 text-[11px] text-muted-foreground">
        Wskazówka: przenieś zmywarki, pralnie, ładowanie wózków i pompy ciepła na godziny {cheapHour}:00–{(cheapHour + 3) % 24}:00 — różnica do {Math.round(((max - min) / max) * 100)}% ceny.
      </p>
    </>
  );
}

function YearView({ now }: { now: Date }) {
  const data = useMemo(() => {
    const from = new Date(now);
    from.setUTCDate(from.getUTCDate() - 364);
    return tgeRange(from, now).map((d) => ({ d: d.date.slice(5), avg: d.avgPerMWh, min: d.minPerMWh, max: d.maxPerMWh }));
  }, [now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()]);
  const avg = Math.round(data.reduce((a, b) => a + b.avg, 0) / data.length);
  const minD = data.reduce((a, b) => (a.avg < b.avg ? a : b));
  const maxD = data.reduce((a, b) => (a.avg > b.avg ? a : b));

  return (
    <>
      <div className="mt-4 grid grid-cols-3 gap-2">
        <Stat label="Średnia 12 mies." value={`${avg} zł`} />
        <Stat label={`Min · ${minD.d}`} value={`${minD.avg} zł`} good />
        <Stat label={`Max · ${maxD.d}`} value={`${maxD.avg} zł`} bad />
      </div>
      <div className="mt-4 h-72">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="gAvg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="oklch(0.7 0.18 240)" stopOpacity={0.55} />
                <stop offset="100%" stopColor="oklch(0.7 0.18 240)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="oklch(0.3 0.02 240 / 0.3)" strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="d" interval={29} tick={{ fontSize: 10, fill: "oklch(0.7 0.02 240)" }} />
            <YAxis tick={{ fontSize: 10, fill: "oklch(0.7 0.02 240)" }} unit=" zł" />
            <Tooltip content={<ChartTooltip unit=" zł/MWh" />} />
            <Area type="monotone" dataKey="avg" stroke="oklch(0.7 0.18 240)" fill="url(#gAvg)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </>
  );
}

function HistoryView() {
  const data = useMemo(() => monthlyAverages().map((m) => ({ d: m.label, avg: m.avgPerMWh })), []);
  const avg = Math.round(data.reduce((a, b) => a + b.avg, 0) / data.length);
  const minM = data.reduce((a, b) => (a.avg < b.avg ? a : b));
  const maxM = data.reduce((a, b) => (a.avg > b.avg ? a : b));
  return (
    <>
      <div className="mt-4 grid grid-cols-3 gap-2">
        <Stat label="Średnia 2020-2026" value={`${avg} zł`} />
        <Stat label={`Najtaniej · ${minM.d}`} value={`${minM.avg} zł`} good />
        <Stat label={`Najdrożej · ${maxM.d}`} value={`${maxM.avg} zł`} bad />
      </div>
      <div className="mt-4 h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
            <CartesianGrid stroke="oklch(0.3 0.02 240 / 0.3)" strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="d" interval={5} tick={{ fontSize: 10, fill: "oklch(0.7 0.02 240)" }} />
            <YAxis tick={{ fontSize: 10, fill: "oklch(0.7 0.02 240)" }} unit=" zł" />
            <Tooltip content={<ChartTooltip unit=" zł/MWh" />} />
            <Bar dataKey="avg" fill="oklch(0.82 0.19 155 / 0.7)" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="mt-3 text-[11px] text-muted-foreground">
        Pełna historia średnich miesięcznych RDN TGE — od stabilnych 200 zł/MWh (2020) przez kryzys energetyczny 2022 (peak {maxM.avg} zł w {maxM.d}) po normalizację 2025/2026.
      </p>
    </>
  );
}

function Stat({ label, value, good, bad, highlight }: { label: string; value: string; good?: boolean; bad?: boolean; highlight?: boolean }) {
  return (
    <div className={`rounded-lg border p-2 ${highlight ? "border-primary/40 bg-primary/5" : "border-border bg-secondary/30"}`}>
      <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-muted-foreground">
        {good && <TrendingDown className="h-3 w-3 text-accent" />}
        {bad && <TrendingUp className="h-3 w-3 text-warn" />}
        {label}
      </div>
      <div className={`mt-0.5 text-base font-semibold tabular-nums ${good ? "text-accent" : bad ? "text-warn" : highlight ? "text-money" : "text-foreground"}`}>{value}</div>
    </div>
  );
}

function ChartTooltip({ active, payload, label, unit }: { active?: boolean; payload?: { value: number; name: string }[]; label?: string; unit: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-card/95 px-3 py-2 text-xs shadow-xl backdrop-blur">
      <div className="text-muted-foreground">{label}</div>
      {payload.map((p, i) => (
        <div key={i} className="font-semibold tabular-nums text-foreground">
          {Math.round(p.value).toLocaleString("pl-PL")}{unit}
        </div>
      ))}
    </div>
  );
}
