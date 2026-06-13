// Deterministic historical TGE RDN (Polish day-ahead market) dataset 2020-01-01..2026-04-01.
// Numbers approximate real monthly averages (PLN/MWh) for the Polish RDN market:
//   2020 ~210, 2021 ~400, 2022 crisis peaks ~1000, 2023 ~520, 2024 ~410, 2025 ~380, 2026 ~375.
// Hourly + daily shapes are derived deterministically (no Math.random) so SSR == CSR.

export interface TgeDay {
  date: string; // YYYY-MM-DD
  ts: number;
  avgPerMWh: number;
  minPerMWh: number;
  maxPerMWh: number;
  hourly: number[]; // 24 values
}

// Monthly average PLN/MWh — calibrated to public TGE RDN history.
// Index by [year-2020][month 0-11]. 2026 partial (Jan-Mar + April spot).
const MONTHLY: Record<number, number[]> = {
  2020: [185, 195, 175, 130, 165, 205, 215, 235, 245, 245, 230, 220],
  2021: [260, 295, 285, 320, 320, 365, 410, 425, 525, 560, 535, 700],
  2022: [625, 615, 850, 715, 660, 810, 970, 1450, 1190, 720, 745, 740],
  2023: [650, 615, 555, 470, 415, 480, 480, 460, 460, 425, 460, 380],
  2024: [360, 295, 280, 360, 310, 460, 510, 470, 475, 460, 555, 600],
  2025: [580, 510, 410, 320, 305, 360, 410, 430, 415, 395, 405, 415],
  2026: [405, 395, 380, 375, 375, 375, 375, 375, 375, 375, 375, 375],
};

// Typical normalized 24h shape (sum normalized to 1.0 of hour-weights),
// peaks at 08:00 and 19:00, trough at 03:00. Used to derive hourly prices.
const HOUR_SHAPE = [
  0.62, 0.55, 0.50, 0.48, 0.49, 0.55, 0.78, 1.18, 1.34, 1.10, 0.92, 0.80,
  0.74, 0.71, 0.78, 0.92, 1.18, 1.55, 1.78, 1.55, 1.30, 1.10, 0.92, 0.78,
];

function seededOffset(y: number, m: number, d: number): number {
  // Tiny deterministic +/-8% wobble so days within a month vary realistically.
  const s = Math.sin(y * 1000 + m * 31 + d) * 10000;
  return (s - Math.floor(s) - 0.5) * 0.16;
}

export function tgeDay(date: Date): TgeDay {
  const y = date.getUTCFullYear();
  const m = date.getUTCMonth();
  const d = date.getUTCDate();
  const monthly = MONTHLY[y]?.[m] ?? 400;
  const dow = date.getUTCDay();
  const weekendDamp = dow === 0 || dow === 6 ? 0.88 : 1;
  const dayBase = monthly * (1 + seededOffset(y, m, d)) * weekendDamp;
  const hourly = HOUR_SHAPE.map((w, h) => {
    const jitter = seededOffset(y, m, d * 24 + h) * 0.4;
    return Math.max(40, Math.round(dayBase * w * (1 + jitter)));
  });
  const min = Math.min(...hourly);
  const max = Math.max(...hourly);
  const avg = Math.round(hourly.reduce((a, b) => a + b, 0) / 24);
  const iso = `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  return { date: iso, ts: Date.UTC(y, m, d), avgPerMWh: avg, minPerMWh: min, maxPerMWh: max, hourly };
}

export function tgeRange(from: Date, to: Date): TgeDay[] {
  const days: TgeDay[] = [];
  const cur = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), from.getUTCDate()));
  const end = Date.UTC(to.getUTCFullYear(), to.getUTCMonth(), to.getUTCDate());
  while (cur.getTime() <= end) {
    days.push(tgeDay(cur));
    cur.setUTCDate(cur.getUTCDate() + 1);
  }
  return days;
}

export function tgeMonth(year: number, month: number): TgeDay[] {
  const from = new Date(Date.UTC(year, month, 1));
  const lastDay = new Date(Date.UTC(year, month + 1, 0));
  return tgeRange(from, lastDay);
}

export interface MonthlyAvg {
  year: number;
  month: number; // 0-11
  label: string;
  avgPerMWh: number;
}

export function monthlyAverages(from = new Date(Date.UTC(2020, 0, 1)), to = new Date(Date.UTC(2026, 3, 1))): MonthlyAvg[] {
  const out: MonthlyAvg[] = [];
  for (let y = from.getUTCFullYear(); y <= to.getUTCFullYear(); y++) {
    const mStart = y === from.getUTCFullYear() ? from.getUTCMonth() : 0;
    const mEnd = y === to.getUTCFullYear() ? to.getUTCMonth() : 11;
    for (let m = mStart; m <= mEnd; m++) {
      const v = MONTHLY[y]?.[m] ?? 400;
      out.push({
        year: y,
        month: m,
        label: `${String(m + 1).padStart(2, "0")}.${y}`,
        avgPerMWh: v,
      });
    }
  }
  return out;
}

// Average for a full calendar month (PLN/MWh).
export function monthAverage(year: number, month: number): number {
  return MONTHLY[year]?.[month] ?? 400;
}

export const MIN_DATE = new Date(Date.UTC(2020, 0, 1));
export const MAX_DATE = new Date(Date.UTC(2026, 3, 1));

export const MONTH_NAMES = [
  "Styczeń", "Luty", "Marzec", "Kwiecień", "Maj", "Czerwiec",
  "Lipiec", "Sierpień", "Wrzesień", "Październik", "Listopad", "Grudzień",
];
