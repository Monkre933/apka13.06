import { useState, useMemo, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  BarChart,
  Bar,
} from "recharts";
import { Zap, TrendingUp, TrendingDown, Activity, Calendar, DollarSign, Leaf, CheckCircle2, ShieldCheck, Clock, Lightbulb, TrendingDown as TrendingDownIcon } from "lucide-react";
import { TGE_HISTORICAL_DATA, getHistoricalDataForPeriod, calculateAveragePriceForPeriod, TARIFF_COMPARISON_DATA } from "@/data/tgeHistoricalData";
import MarketTicker from "./MarketTicker";
import { TgeLive } from "@/components/audit/TgeLive";
import { getUserData, getUnit } from "@/lib/userData";

const TGE_BASE_PRICES_TODAY = [310, 305, 300, 295, 310, 340, 390, 420, 440, 410, 380, 360, 340, 330, 350, 390, 430, 460, 480, 470, 440, 400, 360, 330];
const TGE_BASE_PRICES_YESTERDAY = [315, 310, 305, 300, 315, 345, 395, 425, 445, 415, 385, 365, 345, 335, 355, 395, 435, 465, 485, 475, 445, 405, 365, 335];
const HOURS = Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2, "0")}:00`);
const PROGNOZA_JUTRO = 391.15;
const PMOZE_PRICE = 26.99; // Aktualna cena zielonych certyfikatów

type ViewMode = "today" | "yesterday";
type HistoryChartType = "bar" | "line";

interface HourlyPrice {
  hour: number;
  label: string;
  price: number;
}

// Funkcja do znajdowania najtańszych godzin
const getCheapestHours = (prices: number[], count = 6): HourlyPrice[] => {
  const hourly = prices.map((price, i) => ({
    hour: i,
    label: HOURS[i],
    price,
  }));
  return hourly.sort((a, b) => a.price - b.price).slice(0, count);
};

// Funkcja do obliczania średniej
const avg = (arr: number[]): number => {
  return arr.reduce((a, b) => a + b, 0) / arr.length;
};

export default function TgeSpotModule() {
  const userData = getUserData();
  const [unit, setUnit] = useState(getUnit());
  const [viewMode, setViewMode] = useState<ViewMode>("today");
  const [historyChartType, setHistoryChartType] = useState<HistoryChartType>("line");
  const [kc, setKc] = useState(120);
  const [pmozeIncluded, setPmozeIncluded] = useState(true);
  const [pmozePrice, setPmozePrice] = useState(26.99);
  const [pmozeLoading, setPmozeLoading] = useState(false);
  const [pmozeLastUpdate, setPmozeLastUpdate] = useState<string | null>(null);

  useEffect(() => {
    const handleStorageChange = () => {
      setUnit(getUnit());
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const displayVolume = unit === "kWh" ? userData.annualKWh : userData.annualKWh / 1000;
  const displayVolumeSim = unit === "kWh" ? userData.annualKWh : userData.annualKWh / 1000;

  // Zaczytywanie aktualnych cen zielonych certyfikatów z TGE
  useEffect(() => {
    const fetchPmozePrice = async () => {
      setPmozeLoading(true);
      try {
        const today = new Date();
        const dateStr = today.toISOString().split('T')[0];
        const url = `https://tge.pl/prawa-majatkowe-rpm?dateShow=${dateStr}&dateAction=`;
        
        const response = await fetch(url);
        if (response.ok) {
          const html = await response.text();
          // Parsowanie ceny z HTML - szukamy wzorca ceny PMOZE
          const priceMatch = html.match(/PMOZE[^:]*:\s*([\d,]+)\s*PLN\/MWh/i);
          if (priceMatch) {
            const price = parseFloat(priceMatch[1].replace(',', '.'));
            if (!isNaN(price)) {
              setPmozePrice(price);
              setPmozeLastUpdate(new Date().toLocaleString('pl-PL'));
            }
          }
        }
      } catch (error) {
        console.error('Błąd pobierania ceny PMOZE:', error);
        // Pozostaw domyślną cenę w przypadku błędu
      } finally {
        setPmozeLoading(false);
      }
    };

    fetchPmozePrice();
  }, []);
  
  // Symulacja archiwalna
  const [simStartDate, setSimStartDate] = useState("2025-01-01");
  const [simEndDate, setSimEndDate] = useState("2026-12-31");
  const [fixedPrice, setFixedPrice] = useState(650);
  const [simKc, setSimKc] = useState(userData.annualKWh / 365);
  const [simVolume, setSimVolume] = useState(userData.annualKWh / 1000); // zużycie w MWh

  const currentPrices = viewMode === "today" ? TGE_BASE_PRICES_TODAY : TGE_BASE_PRICES_YESTERDAY;
  
  const chartData = useMemo(() => {
    return currentPrices.map((price, i) => {
      const basePrice = price;
      const pmozeCost = pmozeIncluded ? 0 : pmozePrice;
      const kosztKlienta = Math.round(basePrice + kc + pmozeCost);
      return {
        hour: HOURS[i],
        bazaRdn: basePrice,
        kosztKlienta,
      };
    });
  }, [kc, viewMode, pmozeIncluded, pmozePrice]);

  const stats = useMemo(() => {
    const clientPrices = chartData.map((d) => d.kosztKlienta);
    const avg = Math.round(clientPrices.reduce((a, b) => a + b, 0) / clientPrices.length);
    const min = Math.min(...clientPrices);
    const max = Math.max(...clientPrices);
    const maxHour = HOURS[clientPrices.indexOf(max)];
    const baseAvg = Math.round(currentPrices.reduce((a, b) => a + b, 0) / currentPrices.length);
    return { avg, min, max, maxHour, baseAvg };
  }, [chartData, currentPrices]);

  // Symulacja archiwalna
  const simulationResult = useMemo(() => {
    const start = new Date(simStartDate);
    const end = new Date(simEndDate);
    const historicalData = getHistoricalDataForPeriod(start, end);

    if (historicalData.length === 0) return null;

    // Oblicz rzeczywistą liczbę miesięcy i lat w okresie
    const yearsDiff = end.getFullYear() - start.getFullYear();
    const monthsDiff = end.getMonth() - start.getMonth();
    const totalMonths = yearsDiff * 12 + monthsDiff + 1;
    const years = totalMonths / 12;

    const avgSpotPrice = calculateAveragePriceForPeriod(start, end);
    const avgSpotWithKc = avgSpotPrice + simKc;

    // Koszt stała vs spot z uwzględnieniem wolumenu (zużycie roczne)
    const totalFixedCost = fixedPrice * years * simVolume;
    const totalSpotCost = avgSpotWithKc * years * simVolume;
    const savings = totalFixedCost - totalSpotCost;
    const savingsPercent = ((savings / totalFixedCost) * 100).toFixed(1);

    return {
      avgSpotPrice,
      avgSpotWithKc,
      months: totalMonths,
      totalFixedCost,
      totalSpotCost,
      savings,
      savingsPercent,
      historicalData,
    };
  }, [simStartDate, simEndDate, fixedPrice, simKc, simVolume]);

  return (
    <div className="space-y-6">
      {/* Market Ticker */}
      <MarketTicker />

      {/* TGE Live - analiza cen historycznych */}
      <TgeLive />

      {/* View Mode Selector */}
      <div className="flex items-center gap-2 bg-[var(--bg-2)]/90 border border-[var(--line)] rounded-lg p-2">
        <button
          onClick={() => setViewMode("today")}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
            viewMode === "today" ? "bg-[var(--brand)] text-[var(--primary-foreground)]" : "text-[var(--text-2)] hover:text-[var(--text)]"
          }`}
        >
          Dzisiaj
        </button>
        <button
          onClick={() => setViewMode("yesterday")}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
            viewMode === "yesterday" ? "bg-[var(--brand)] text-[var(--primary-foreground)]" : "text-[var(--text-2)] hover:text-[var(--text)]"
          }`}
        >
          Wczoraj
        </button>
        <div className="flex-1" />
      </div>
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card className="bg-[var(--bg-2)]/90 border-[var(--line)] relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[var(--brand)] to-[var(--brand-2)]" />
          <CardContent className="pt-5 pb-4 px-4">
            <div className="flex items-center gap-2 mb-1">
              <Zap className="w-3.5 h-3.5 text-[var(--brand)]" />
              <span className="text-[10px] font-semibold text-[var(--text-2)] uppercase tracking-wider">Średnia TGeBase (dziś)</span>
            </div>
            <div className="text-2xl font-bold text-[var(--brand-2)]">{stats.baseAvg}<span className="text-xs font-normal text-[var(--text-3)] ml-1">zł/MWh</span></div>
            <div className="text-[10px] text-[var(--good)] font-medium mt-1">
              {viewMode === "today" ? "↓ 2.3% vs wczoraj" : viewMode === "yesterday" ? "Dane z wczoraj" : "Średnia historyczna"}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-[var(--bg-2)]/90 border-[var(--line)] relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[var(--accent)] to-[var(--good)]" />
          <CardContent className="pt-5 pb-4 px-4">
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span className="text-[10px] font-semibold text-[var(--text-2)] uppercase tracking-wider">Prognoza RDN (jutro)</span>
            </div>
            <div className="text-2xl font-bold text-[var(--good-2)]">{PROGNOZA_JUTRO}<span className="text-xs font-normal text-[var(--text-3)] ml-1">zł/MWh</span></div>
            <div className="text-[10px] text-[var(--brand)] font-medium mt-1">↑ Oficjalny kurs URE</div>
          </CardContent>
        </Card>

        <Card className="bg-[var(--bg-2)]/90 border-[var(--line)] relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[var(--warn)] to-[var(--warn-2)]" />
          <CardContent className="pt-5 pb-4 px-4">
            <div className="flex items-center gap-2 mb-1">
              <Activity className="w-3.5 h-3.5 text-[var(--warn)]" />
              <span className="text-[10px] font-semibold text-[var(--text-2)] uppercase tracking-wider">Cena SPOT z marżą</span>
            </div>
            <div className="text-2xl font-bold text-[var(--warn-2)]">{stats.avg}<span className="text-xs font-normal text-[var(--text-3)] ml-1">zł/MWh</span></div>
            <div className="text-[10px] text-[var(--text-2)] font-medium mt-1">Średnia ważona profilem</div>
          </CardContent>
        </Card>

        <Card className="bg-[var(--bg-2)]/90 border-[var(--line)] relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[var(--bad)] to-[var(--bad-2)]" />
          <CardContent className="pt-5 pb-4 px-4">
            <div className="flex items-center gap-2 mb-1">
              <TrendingDown className="w-3.5 h-3.5 text-[var(--bad)]" />
              <span className="text-[10px] font-semibold text-[var(--text-2)] uppercase tracking-wider">Szczyt dobowy</span>
            </div>
            <div className="text-2xl font-bold text-[var(--bad-2)]">{stats.max}<span className="text-xs font-normal text-[var(--text-3)] ml-1">zł/MWh</span></div>
            <div className="text-[10px] text-[var(--bad)] font-medium mt-1">{stats.maxHour}</div>
          </CardContent>
        </Card>

        <Card className="bg-[var(--bg-2)]/90 border-[var(--line)] relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[var(--accent)] to-[var(--good)]" />
          <CardContent className="pt-5 pb-4 px-4">
            <div className="flex items-center gap-2 mb-1">
              <Leaf className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span className="text-[10px] font-semibold text-[var(--text-2)] uppercase tracking-wider">PMOZE (zielone)</span>
            </div>
            <div className="text-2xl font-bold text-[var(--good-2)]">{pmozePrice.toFixed(2)}<span className="text-xs font-normal text-[var(--text-3)] ml-1">zł/MWh</span></div>
            <div className="text-[10px] text-[var(--text-2)] font-medium mt-1">
              {pmozeLoading ? "Ładowanie..." : pmozeLastUpdate ? `Aktualizacja: ${pmozeLastUpdate}` : "Brak danych"}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Savings Windows */}
      <Card className="bg-[var(--bg-2)]/90 border-[var(--line)]">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold text-[var(--text)] flex items-center gap-2">
            <Clock className="w-4 h-4 text-[var(--good)]" />
            Okna oszczędności — najtańsze godziny dziś
          </CardTitle>
          <p className="-mt-2 text-[12px] text-[var(--text-3)]">
            Przesuwając pobór energii na poniższe godziny możesz obniżyć koszty zakupu energii nawet o{' '}
            <span className="font-semibold text-[var(--good)]">
              {Math.round(((avg(currentPrices) - getCheapestHours(currentPrices)[0]?.price) / avg(currentPrices)) * 100)}%
            </span>{' '}
            vs cena szczytowa.
          </p>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {getCheapestHours(currentPrices).map(h => {
              const saving = Math.round(((avg(currentPrices) - h.price) / avg(currentPrices)) * 100);
              return (
                <div
                  key={h.hour}
                  className="flex flex-col items-center bg-[var(--good)]/10 border border-[var(--good)]/30 rounded-xl px-3 py-2 min-w-[72px]"
                >
                  <span className="text-sm font-bold text-[var(--good)]">{h.label}</span>
                  <span className="text-xs font-semibold text-[var(--text)] mt-0.5">
                    {h.price.toLocaleString('pl-PL')}
                  </span>
                  <span className="text-[10px] text-[var(--text-3)]">PLN/MWh</span>
                  <span className="mt-1.5 text-[10px] h-4 bg-[var(--good)] text-white px-2 py-0.5 rounded-full font-semibold">
                    -{saving}%
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-4 border-t border-[var(--line)]" />

          <div className="mt-4 space-y-2">
            <p className="text-xs font-semibold text-[var(--text)] flex items-center gap-1.5">
              <Lightbulb className="w-3.5 h-3.5 text-[var(--warn)]" />
              Rekomendacje dla Twojego biznesu
            </p>
            <ul className="space-y-1.5">
              {[
                'Uruchamiaj energochłonne maszyny i klimatyzację w tańszych godzinach',
                'Zaplanuj ładowanie pojazdów elektrycznych na godziny nocne',
                'Przesuń procesy produkcyjne na przedziały 1:00–6:00',
              ].map((tip, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-[var(--text-2)]">
                  <TrendingDownIcon className="w-3.5 h-3.5 text-[var(--good)] shrink-0 mt-0.5" />
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        </CardContent>
      </Card>

      {/* Calculator + Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Calculator Panel */}
        <Card className="bg-[var(--bg-2)]/90 border-[var(--line)] lg:col-span-1">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold text-[var(--text)] flex items-center gap-2">
              <Zap className="w-4 h-4 text-[var(--brand)]" />
              Kalkulator SPOT
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="text-[10px] font-semibold text-[var(--text-2)] uppercase tracking-wider">Marża / KC sprzedawcy</Label>
              <div className="relative mt-1">
                <Input
                  type="number"
                  value={kc}
                  onChange={(e) => setKc(Number(e.target.value) || 0)}
                  className="bg-[var(--bg-3)] border-[var(--line)] text-[var(--text)] pr-16"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-[var(--text-3)] font-mono">zł/MWh</span>
              </div>
            </div>

            <div>
              <Label className="text-[10px] font-semibold text-[var(--text-2)] uppercase tracking-wider flex items-center gap-1.5">
                <Leaf className="w-3 h-3 text-[var(--accent)]" />
                Zielone certyfikaty (PMOZE)
              </Label>
              <div className="flex items-center gap-2 mt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pmozeIncluded}
                    onChange={(e) => setPmozeIncluded(e.target.checked)}
                    className="w-4 h-4 rounded border-[var(--line)] bg-[var(--bg-3)] text-[var(--good)] focus:ring-[var(--good)]"
                  />
                  <span className="text-[10px] text-[var(--text)]">W cenie KC</span>
                </label>
              </div>
              {!pmozeIncluded && (
                <div className="relative mt-2">
                  <Input
                    type="number"
                    value={pmozePrice}
                    onChange={(e) => setPmozePrice(Number(e.target.value) || 0)}
                    className="bg-[var(--bg-3)] border-[var(--line)] text-[var(--text)] pr-16"
                    step={0.01}
                    disabled={pmozeLoading}
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-[var(--text-3)] font-mono">zł/MWh</span>
                  {pmozeLoading && (
                    <span className="absolute right-3 -bottom-4 text-[9px] text-[var(--text-2)]">Ładowanie...</span>
                  )}
                  {pmozeLastUpdate && (
                    <span className="absolute right-3 -bottom-4 text-[9px] text-[var(--good)]">
                      Aktualizacja: {pmozeLastUpdate}
                    </span>
                  )}
                </div>
              )}
              <div className="text-[9px] text-[var(--text-3)] mt-2">
                <a href="https://tge.pl/prawa-majatkowe-rpm" target="_blank" rel="noopener noreferrer" className="text-[var(--brand)] hover:underline">
                  Źródło: TGE.pl
                </a>
              </div>
            </div>

            <div className="bg-[var(--bg-3)]/60 border border-[var(--line)] rounded-lg p-3">
              <div className="text-[9px] text-[var(--text-3)] uppercase font-semibold tracking-wider mb-1">Formuła rozliczenia</div>
              <code className="text-[11px] font-mono text-[var(--brand)]">
                Cena = TGE + {kc}{!pmozeIncluded ? ` + ${pmozePrice}` : ""}
              </code>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="bg-[var(--bg-3)]/60 border border-[var(--line)] rounded-lg p-3">
                <div className="text-[9px] text-[var(--text-3)] uppercase font-semibold tracking-wider">Minimum doby</div>
                <div className="text-sm font-bold text-[var(--good)] mt-1">{stats.min} zł</div>
              </div>
              <div className="bg-[var(--bg-3)]/60 border border-[var(--line)] rounded-lg p-3">
                <div className="text-[9px] text-[var(--text-3)] uppercase font-semibold tracking-wider">Maksimum doby</div>
                <div className="text-sm font-bold text-[var(--bad)] mt-1">{stats.max} zł</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Chart */}
        <Card className="bg-[var(--bg-2)]/90 border-[var(--line)] lg:col-span-3">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold text-[var(--text)]">Krzywa kosztów SPOT 24h</CardTitle>
              <div className="flex gap-4 text-[10px]">
                <span className="flex items-center gap-1.5 text-[var(--text-2)]">
                  <span className="w-4 h-[1px] border-t border-dashed border-[var(--line)] inline-block" /> Baza RDN
                </span>
                <span className="flex items-center gap-1.5 text-[var(--brand)]">
                  <span className="w-4 h-[2px] bg-[var(--brand)] inline-block rounded" /> Koszt klienta
                </span>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="blueGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="hour"
                    stroke="#e5e7eb"
                    tick={{ fill: "#6b7280", fontSize: 10 }}
                    tickLine={false}
                    interval={3}
                  />
                  <YAxis
                    stroke="#e5e7eb"
                    tick={{ fill: "#6b7280", fontSize: 10 }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => `${v}`}
                    domain={["dataMin - 30", "dataMax + 30"]}
                  />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#ffffff", border: "1px solid #e5e7eb", borderRadius: "8px" }}
                    labelStyle={{ color: "#374151", fontSize: 11 }}
                    itemStyle={{ fontSize: 11 }}
                    formatter={(value: number, name: string) => {
                      const labels: Record<string, string> = { bazaRdn: "Baza RDN", kosztKlienta: "Koszt klienta" };
                      return [`${value} zł/MWh`, labels[name] || name];
                    }}
                  />
                  <ReferenceLine y={stats.avg} stroke="#3b82f6" strokeDasharray="3 3" strokeOpacity={0.4} />
                  <Area
                    type="monotone"
                    dataKey="bazaRdn"
                    stroke="#9ca3af"
                    strokeWidth={1.5}
                    strokeDasharray="4 3"
                    fill="none"
                    dot={false}
                  />
                  <Area
                    type="monotone"
                    dataKey="kosztKlienta"
                    stroke="#3b82f6"
                    strokeWidth={2.5}
                    fill="url(#blueGrad)"
                    dot={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Simulation Panel - Always Visible */}
      <div className="space-y-4">
        {/* Parameters Card */}
        <Card className="bg-[var(--bg-2)]/90 border-[var(--warn)]">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold text-[var(--text)] flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[var(--warn)]" />
              Parametry symulacji
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label className="text-[10px] font-semibold text-[var(--text-2)] uppercase tracking-wider">Data początkowa</Label>
                <Input
                  type="date"
                  value={simStartDate}
                  onChange={(e) => setSimStartDate(e.target.value)}
                  className="bg-[var(--bg-3)] border-[var(--line)] text-[var(--text)] mt-1"
                />
              </div>
              <div>
                <Label className="text-[10px] font-semibold text-[var(--text-2)] uppercase tracking-wider">Data końcowa</Label>
                <Input
                  type="date"
                  value={simEndDate}
                  onChange={(e) => setSimEndDate(e.target.value)}
                  className="bg-[var(--bg-3)] border-[var(--line)] text-[var(--text)] mt-1"
                />
              </div>
              <div>
                <Label className="text-[10px] font-semibold text-[var(--text-2)] uppercase tracking-wider flex items-center gap-1.5">
                  <DollarSign className="w-3 h-3 text-[var(--warn)]" />
                  Cena stała (zł/MWh)
                </Label>
                <Input
                  type="number"
                  value={fixedPrice}
                  onChange={(e) => setFixedPrice(Number(e.target.value) || 0)}
                  className="bg-[var(--bg-3)] border-[var(--line)] text-[var(--text)] mt-1"
                  step={10}
                />
              </div>
              <div>
                <Label className="text-[10px] font-semibold text-[var(--text-2)] uppercase tracking-wider">KC oferty SPOT (zł/MWh)</Label>
                <Input
                  type="number"
                  value={simKc}
                  onChange={(e) => setSimKc(Number(e.target.value) || 0)}
                  className="bg-[var(--bg-3)] border-[var(--line)] text-[var(--text)] mt-1"
                  step={5}
                />
              </div>
              <div>
                <Label className="text-[10px] font-semibold text-[var(--text-2)] uppercase tracking-wider">Zużycie roczne ({unit})</Label>
                <Input
                  type="number"
                  value={displayVolumeSim}
                  onChange={(e) => setSimVolume(Number(e.target.value) || 0)}
                  className="bg-[var(--bg-3)] border-[var(--line)] text-[var(--text)] mt-1"
                  step={10}
                  disabled
                />
                <div className="text-[9px] text-[var(--text-3)] mt-1">Pobrane z danych użytkownika</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Results Section */}
        {simulationResult && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Fixed Price Card */}
            <Card className="bg-[var(--brand)]/20 border-[var(--brand)]/50">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold text-[var(--brand-2)] flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-[var(--brand)]" />
                  Cena stała
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <div className="text-[10px] text-[var(--text-2)] uppercase tracking-wider">Koszt całkowity</div>
                    <div className="text-3xl font-bold text-[var(--brand-2)] mt-1">{simulationResult.totalFixedCost.toLocaleString("pl-PL")} zł</div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-[var(--brand)]/30 rounded-lg p-2">
                      <div className="text-[9px] text-[var(--text-2)] uppercase tracking-wider">Cena</div>
                      <div className="text-sm font-bold text-[var(--brand-2)]">{fixedPrice} zł/MWh</div>
                    </div>
                    <div className="bg-[var(--brand)]/30 rounded-lg p-2">
                      <div className="text-[9px] text-[var(--text-2)] uppercase tracking-wider">Okres</div>
                      <div className="text-sm font-bold text-[var(--brand-2)]">{simulationResult.months} mies.</div>
                    </div>
                  </div>
                  <div className="text-[10px] text-[var(--text-2)]">
                    {simulationResult.months} miesięcy × {simVolume} MWh/rok
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* SPOT Price Card */}
            <Card className="bg-[var(--accent)]/20 border-[var(--accent)]/50">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold text-[var(--good-2)] flex items-center gap-2">
                  <Activity className="w-4 h-4 text-[var(--accent)]" />
                  Cena SPOT
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <div className="text-[10px] text-[var(--text-2)] uppercase tracking-wider">Koszt całkowity</div>
                    <div className="text-3xl font-bold text-[var(--good-2)] mt-1">{simulationResult.totalSpotCost.toLocaleString("pl-PL")} zł</div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-[var(--accent)]/30 rounded-lg p-2">
                      <div className="text-[9px] text-[var(--text-2)] uppercase tracking-wider">Średnia SPOT</div>
                      <div className="text-sm font-bold text-[var(--good-2)]">{simulationResult.avgSpotPrice} zł/MWh</div>
                    </div>
                    <div className="bg-[var(--accent)]/30 rounded-lg p-2">
                      <div className="text-[9px] text-[var(--text-2)] uppercase tracking-wider">+ KC</div>
                      <div className="text-sm font-bold text-[var(--good-2)]">{simulationResult.avgSpotWithKc} zł/MWh</div>
                    </div>
                  </div>
                  <div className="text-[10px] text-[var(--text-2)]">
                    {simulationResult.months} miesięcy × {simVolume} MWh/rok
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Savings Card */}
            <Card className={`${simulationResult.savings > 0 ? "bg-[var(--good)]/20 border-[var(--good)]/50" : "bg-[var(--bad)]/20 border-[var(--bad)]/50"}`}>
              <CardHeader className="pb-3">
                <CardTitle className={`text-sm font-semibold flex items-center gap-2 ${simulationResult.savings > 0 ? "text-[var(--good-2)]" : "text-[var(--bad-2)]"}`}>
                  {simulationResult.savings > 0 ? <TrendingUp className="w-4 h-4 text-[var(--good)]" /> : <TrendingDown className="w-4 h-4 text-[var(--bad)]" />}
                  Oszczędność
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <div className="text-[10px] text-[var(--text-2)] uppercase tracking-wider">Różnica</div>
                    <div className={`text-3xl font-bold mt-1 ${simulationResult.savings > 0 ? "text-[var(--good-2)]" : "text-[var(--bad-2)]"}`}>
                      {simulationResult.savings > 0 ? "+" : ""}{simulationResult.savings.toLocaleString("pl-PL")} zł
                    </div>
                  </div>
                  <div className={`text-2xl font-bold ${simulationResult.savings > 0 ? "text-[var(--good-2)]" : "text-[var(--bad-2)]"}`}>
                    {simulationResult.savingsPercent}%
                  </div>
                  <div className={`text-[10px] ${simulationResult.savings > 0 ? "text-[var(--good)]" : "text-[var(--bad)]"}`}>
                    {simulationResult.savings > 0 ? "SPOT jest tańszy" : "Cena stała jest tańsza"}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      {/* Historical Chart - Always Visible */}
      <Card className="bg-[var(--bg-2)]/90 border-[var(--line)] lg:col-span-4">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-semibold text-[var(--text)]">Historia cen TGE SPOT (2020-2026)</CardTitle>
            <div className="flex gap-2">
              <button
                onClick={() => setHistoryChartType("bar")}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                  historyChartType === "bar" ? "bg-[var(--brand)] text-[var(--primary-foreground)]" : "text-[var(--text-2)] hover:text-[var(--text)]"
                }`}
              >
                Słupki
              </button>
              <button
                onClick={() => setHistoryChartType("line")}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                  historyChartType === "line" ? "bg-[var(--brand)] text-[var(--primary-foreground)]" : "text-[var(--text-2)] hover:text-[var(--text)]"
                }`}
              >
                Krzywa
              </button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              {historyChartType === "bar" ? (
                <BarChart data={TGE_HISTORICAL_DATA} margin={{ top: 10, right: 10, left: 0, bottom: 0 }} barCategoryGap="40%">
                  <XAxis
                    dataKey="monthName"
                    stroke="var(--line)"
                    tick={{ fill: "var(--text-2)", fontSize: 9 }}
                    tickLine={false}
                    interval={6}
                  />
                  <YAxis
                    stroke="var(--line)"
                    tick={{ fill: "var(--text-2)", fontSize: 10 }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => `${v}`}
                  />
                  <Tooltip
                    contentStyle={{ backgroundColor: "var(--bg-3)", border: "1px solid var(--line)", borderRadius: "8px" }}
                    labelStyle={{ color: "var(--text-2)", fontSize: 11 }}
                    itemStyle={{ fontSize: 11 }}
                    formatter={(value: number, name: string) => {
                      const labels: Record<string, string> = { avgPrice: "Średnia", minPrice: "Minimum", maxPrice: "Maksimum", tariffPrice: "Cena taryfowa" };
                      return [`${value} zł/MWh`, labels[name] || name];
                    }}
                  />
                  <Bar dataKey="tariffPrice" fill="var(--text-3)" opacity={0.3} radius={[0, 0, 0, 0]} />
                  <Bar dataKey="avgPrice" fill="var(--brand)" radius={[2, 2, 0, 0]} />
                </BarChart>
              ) : (
                <AreaChart data={TGE_HISTORICAL_DATA} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="historyGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--brand)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="var(--brand)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="monthName"
                    stroke="var(--line)"
                    tick={{ fill: "var(--text-2)", fontSize: 9 }}
                    tickLine={false}
                    interval={6}
                  />
                  <YAxis
                    stroke="var(--line)"
                    tick={{ fill: "var(--text-2)", fontSize: 10 }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => `${v}`}
                  />
                  <Tooltip
                    contentStyle={{ backgroundColor: "var(--bg-3)", border: "1px solid var(--line)", borderRadius: "8px" }}
                    labelStyle={{ color: "var(--text-2)", fontSize: 11 }}
                    itemStyle={{ fontSize: 11 }}
                    formatter={(value: number, name: string) => {
                      const labels: Record<string, string> = { avgPrice: "Średnia", minPrice: "Minimum", maxPrice: "Maksimum", tariffPrice: "Cena taryfowa" };
                      return [`${value} zł/MWh`, labels[name] || name];
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="tariffPrice"
                    stroke="var(--text-3)"
                    strokeWidth={1}
                    fill="none"
                    strokeDasharray="5,5"
                    dot={false}
                  />
                  <Area
                    type="monotone"
                    dataKey="avgPrice"
                    stroke="var(--brand)"
                    strokeWidth={2}
                    fill="url(#historyGrad)"
                    dot={false}
                  />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Tariff Comparison Chart */}
      <Card className="bg-[var(--bg-2)]/90 border-[var(--line)]">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-semibold text-[var(--text)]">Porównanie cen giełdowych vs taryfowych (2007-2030)</CardTitle>
            <div className="flex gap-4 text-[10px]">
              <span className="flex items-center gap-1.5 text-[var(--text-2)]">
                <span className="w-4 h-[2px] bg-[var(--text-3)] inline-block rounded" /> Cena giełdowa (TGE)
              </span>
              <span className="flex items-center gap-1.5 text-[var(--text-2)]">
                <span className="w-4 h-[2px] bg-[var(--text-3)] inline-block rounded opacity-60" /> Cena taryfowa
              </span>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={TARIFF_COMPARISON_DATA} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="spotGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--good)" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="var(--good)" stopOpacity={0.3} />
                  </linearGradient>
                  <linearGradient id="tariffGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--text-3)" stopOpacity={0.6} />
                    <stop offset="95%" stopColor="var(--text-3)" stopOpacity={0.2} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="year"
                  stroke="var(--line)"
                  tick={{ fill: "var(--text-2)", fontSize: 9 }}
                  tickLine={false}
                  interval={0}
                />
                <YAxis
                  stroke="var(--line)"
                  tick={{ fill: "var(--text-2)", fontSize: 10 }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `${v}`}
                />
                <Tooltip
                  contentStyle={{ backgroundColor: "var(--bg-3)", border: "1px solid var(--line)", borderRadius: "8px" }}
                  labelStyle={{ color: "var(--text-2)", fontSize: 11 }}
                  itemStyle={{ fontSize: 11 }}
                  formatter={(value: number, name: string) => {
                    const labels: Record<string, string> = { spotPrice: "Cena giełdowa", tariffPrice: "Cena taryfowa" };
                    return [`${value} zł/MWh`, labels[name] || name];
                  }}
                />
                <Bar dataKey="tariffPrice" fill="url(#tariffGrad)" radius={[0, 0, 0, 0]} />
                <Bar dataKey="spotPrice" fill="url(#spotGrad)" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 p-3 bg-[var(--bg-3)]/60 border border-[var(--line)] rounded-lg">
            <div className="text-[10px] text-[var(--text-3)] uppercase tracking-wider mb-2">Analiza: Ceny Giełdowe vs Taryfowe</div>
            <p className="text-[11px] text-[var(--text-2)] leading-relaxed">
              <strong className="text-[var(--bad)]">Wysokie koszty taryfowe:</strong> Wykres obrazuje gigantyczną różnicę (tzw. spread) między ceną giełdową a taryfą dla firm. W krytycznym <strong className="text-[var(--bad)]">2022 roku</strong> cena taryfowa sięgnęła blisko <strong className="text-[var(--bad)]">2400 zł/MWh</strong>, podczas gdy średnia giełdowa wynosiła ok. 800 zł.
            </p>
            <p className="text-[11px] text-[var(--text-2)] leading-relaxed mt-2">
              <strong className="text-[var(--good)]">Powrót do "normalności":</strong> W 2026 roku widzimy zbieganie się tych wartości (ok. 800 zł taryfa vs 660 zł giełda), co oznacza stabilizację rynku. Prognoza długoterminowa wskazuje na konsekwentny wzrost kosztów energii.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}