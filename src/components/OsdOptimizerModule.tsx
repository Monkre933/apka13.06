import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Activity, CheckCircle2, ShieldCheck, ChevronDown, Crown, RotateCcw, Building2, Factory, Briefcase, Store, Info, AlertTriangle, Bell, CheckCircle as CheckCircleIcon, Download, FileSpreadsheet } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { OSD_LIST, BASE_TARIFFS, COMMON_FEES, TARIFF_INFO, getAvailableTariffs, ensureAllowedTariff, type OsdCode, type TariffCode } from "@/data/osdTariffs";
import { AnimatedNumber } from "@/components/AnimatedNumber";
import { calcTariffCost, getTariffCandidates, findBestTariff, calculateSavings, type TariffCostInput } from "@/lib/osdCalculator";
import { getRates, type ZoneKey } from "@/data/osdTariffs";
import { AiAdvisor } from "@/components/AiAdvisor";
import { exportToCsv, formatCurrency as formatCurrencyCsv, formatNumber as formatNumberCsv } from "@/lib/csvExport";
import { exportToExcel, formatCurrency, formatNumber } from "@/lib/excelExport";
import { getUserData, getUnit } from "@/lib/userData";
import { useAuth } from "@/lib/auth";

const COST_EXPLANATIONS = {
  energy: "Składnik zmienny dystrybucji - opłata za przesyłanie energii elektrycznej. Zależy od zużycia i stawki taryfowej.",
  capacity: "Składnik stały sieciowy - opłata za moc umowną (kW). Płacisz za zarezerwowaną moc, niezależnie od zużycia.",
  abon: "Opłata abonamentowa - stała opłata za obsługę klienta i utrzymanie sieci.",
  trans: "Opłata przejściowa - opłata za przejście z taryfy jednostrefowej na dwustrefową lub odwrotnie.",
  jakosciowa: "Opłata jakościowa - opłata za utrzymanie jakości energii (napięcie, częstotliwość).",
  oze: "Opłata OZE - opłata na rzecz wsparcia odnawialnych źródeł energii.",
  kogeneracyjna: "Opłata kogeneracyjna - opłata na rzecz wsparcia wysokosprawnej kogeneracji.",
  mocowa: "Opłata mocowa - opłata za moc zainstalowaną w systemie, finansująca inwestycje w moce.",
};

const PRESETS = [
  {
    id: "small-office",
    name: "Małe biuro",
    icon: Briefcase,
    annualKWh: 15000,
    power: 15,
    share: { peak: 15, day: 80, weekend: 20 },
    desc: "10-20 osób, 8h pracy dziennie",
  },
  {
    id: "medium-office",
    name: "Średnie biuro",
    icon: Building2,
    annualKWh: 50000,
    power: 25,
    share: { peak: 20, day: 75, weekend: 25 },
    desc: "30-50 osób, 8h pracy dziennie",
  },
  {
    id: "small-production",
    name: "Mała produkcja",
    icon: Factory,
    annualKWh: 120000,
    power: 40,
    share: { peak: 35, day: 85, weekend: 30 },
    desc: "Produkcja 1-zmianowa, 8h",
  },
  {
    id: "retail",
    name: "Sklep",
    icon: Store,
    annualKWh: 30000,
    power: 20,
    share: { peak: 25, day: 90, weekend: 60 },
    desc: "Sklep spożywczy, 12h dziennie",
  },
];

export default function OsdOptimizerModule() {
  const userData = getUserData();
  const { isB2B } = useAuth();
  const segment = isB2B ? "business" as const : "residential" as const;
  const [unit, setUnit] = useState(getUnit());
  const [osd, setOsd] = useState<OsdCode>(userData.osd as OsdCode);
  const [currentTariff, setCurrentTariff] = useState<TariffCode>(
    ensureAllowedTariff(userData.osd as OsdCode, segment, userData.currentTariff as TariffCode),
  );
  const [annualKWh, setAnnualKWh] = useState(userData.annualKWh);
  const [power, setPower] = useState(userData.power);
  const [share, setShare] = useState(userData.share);
  const [expandedTariff, setExpandedTariff] = useState<TariffCode | null>(null);

  // Lista taryf w obecnym OSD i segmencie (G* tylko dla B2C, C/B tylko dla B2B)
  const availableTariffs = getAvailableTariffs(osd, segment);

  // Jeżeli zmiana OSD/segmentu spowodowała, że bieżąca taryfa jest niedozwolona — wymuś dozwoloną.
  useEffect(() => {
    if (!availableTariffs.includes(currentTariff)) {
      setCurrentTariff(availableTariffs[0]);
    }
  }, [osd, segment, availableTariffs, currentTariff]);

  useEffect(() => {
    const handleStorageChange = () => {
      setUnit(getUnit());
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const displayAnnualKWh = unit === "kWh" ? annualKWh : annualKWh / 1000;

  // Load config from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('osdOptimizerConfig');
    if (saved) {
      try {
        const config = JSON.parse(saved);
        if (config.osd) setOsd(config.osd);
        if (config.currentTariff) setCurrentTariff(config.currentTariff);
        if (config.annualKWh) setAnnualKWh(config.annualKWh);
        if (config.power) setPower(config.power);
        if (config.share) setShare(config.share);
      } catch (e) {
        console.error('Failed to load config:', e);
      }
    }
  }, []);

  // Save config to localStorage on change
  useEffect(() => {
    const config = { osd, currentTariff, annualKWh, power, share };
    localStorage.setItem('osdOptimizerConfig', JSON.stringify(config));
  }, [osd, currentTariff, annualKWh, power, share]);

  const resetConfig = () => {
    setOsd("PGE");
    setCurrentTariff(segment === "business" ? "C11" : "G11");
    setAnnualKWh(segment === "business" ? 80000 : 3500);
    setPower(segment === "business" ? 35 : 0);
    setShare({ peak: 20, day: 70, weekend: 20 });
    localStorage.removeItem('osdOptimizerConfig');
  };

  const handleExportCsv = () => {
    const csvData = {
      headers: ["Taryfa", "Koszt roczny (PLN)", "Energia (PLN)", "Mocowa (PLN)", "Abonament (PLN)", "Opłata przejściowa (PLN)", "Jakościowa (PLN)", "OZE (PLN)", "Kogeneracyjna (PLN)", "Mocowa kWh (PLN)"],
      rows: tariffResults.map(r => [
        r.code,
        formatCurrencyCsv(r.total),
        formatCurrencyCsv(r.energy),
        formatCurrencyCsv(r.capacity),
        formatCurrencyCsv(r.abon),
        formatCurrencyCsv(r.trans),
        formatCurrencyCsv(r.jakosciowa),
        formatCurrencyCsv(r.oze),
        formatCurrencyCsv(r.kogeneracyjna),
        formatCurrencyCsv(r.mocowa),
      ]),
    };
    
    exportToCsv(`taryfy-osd-${osd}-${new Date().toISOString().split('T')[0]}`, csvData);
  };

  const handleExportExcel = () => {
    const excelData = {
      headers: ["Taryfa", "Koszt roczny (PLN)", "Energia (PLN)", "Mocowa (PLN)", "Abonament (PLN)", "Opłata przejściowa (PLN)", "Jakościowa (PLN)", "OZE (PLN)", "Kogeneracyjna (PLN)", "Mocowa kWh (PLN)"],
      rows: tariffResults.map(r => [
        r.code,
        formatCurrency(r.total),
        formatCurrency(r.energy),
        formatCurrency(r.capacity),
        formatCurrency(r.abon),
        formatCurrency(r.trans),
        formatCurrency(r.jakosciowa),
        formatCurrency(r.oze),
        formatCurrency(r.kogeneracyjna),
        formatCurrency(r.mocowa),
      ]),
      sheetName: "Taryfy OSD",
    };
    
    exportToExcel(`taryfy-osd-${osd}-${new Date().toISOString().split('T')[0]}`, excelData);
  };

  const input: TariffCostInput = { osd, annualKWh, power, share };
  const candidates = getTariffCandidates(power, annualKWh, segment, osd);
  const tariffResults = candidates.map(c => calcTariffCost(c, input));
  const currentTariffCost = calcTariffCost(currentTariff, input);
  const bestTariff = findBestTariff(tariffResults);
  const tariffSavings = calculateSavings(currentTariffCost, bestTariff);

  // Build alerts based on current data
  const alerts = [
    ...(tariffSavings > 500 ? [{
      level: "info" as const,
      title: "Możliwa zmiana taryfy",
      text: `Wniosek do OSD o taryfę ${bestTariff.code} = ${tariffSavings.toLocaleString("pl-PL")} zł rocznie, 0 zł kosztu.`,
      when: "do końca tygodnia",
    }] : []),
    ...(tariffSavings > currentTariffCost.total * 0.2 ? [{
      level: "ok" as const,
      title: `Potencjał ${((tariffSavings / currentTariffCost.total) * 100).toFixed(0)}% rachunku`,
      text: `Wdrożenie rekomendacji obetnie roczne wydatki o ${tariffSavings.toLocaleString("pl-PL")} zł.`,
      when: "audyt aktualny",
    }] : []),
    ...(annualKWh > 100000 && power < 30 ? [{
      level: "warn" as const,
      title: "Moc umowna może być za niska",
      text: `Przy zużyciu ${annualKWh.toLocaleString("pl-PL")} kWh/rok rozważ zwiększenie mocy umownej.`,
      when: "pilne",
    }] : []),
    {
      level: "info" as const,
      title: "Dane URE 2025/2026",
      text: "Stawki dystrybucyjne oparte na decyzjach URE. Aktualne dla roku 2025/2026.",
      when: "monitoring",
    },
  ];

  // Dane do wykresu słupkowego
  const chartData = tariffResults.map(row => ({
    name: row.code,
    value: Math.round(row.total),
    isCurrent: row.code === currentTariff,
    isBest: row.code === bestTariff.code,
    costs: row,
  }));

  // Składniki kosztów dla tooltip
  const costComponents = [
    { key: 'energy', label: 'Skł. zmienny dystrybucji', explanation: COST_EXPLANATIONS.energy },
    { key: 'capacity', label: 'Skł. stały (moc um. × 12)', explanation: COST_EXPLANATIONS.capacity },
    { key: 'abon', label: 'Opłata abonamentowa', explanation: COST_EXPLANATIONS.abon },
    { key: 'trans', label: 'Opłata przejściowa', explanation: COST_EXPLANATIONS.trans },
    { key: 'jakosciowa', label: 'Opłata jakościowa', explanation: COST_EXPLANATIONS.jakosciowa },
    { key: 'oze', label: 'Opłata OZE', explanation: COST_EXPLANATIONS.oze },
    { key: 'kogeneracyjna', label: 'Opłata kogeneracyjna', explanation: COST_EXPLANATIONS.kogeneracyjna },
    { key: 'mocowa', label: 'Opłata mocowa', explanation: COST_EXPLANATIONS.mocowa },
  ];

  // Custom tooltip dla wykresu
  const CustomBarTooltip = ({ active, payload }: any) => {
    if (!active || !payload?.length) return null;
    const d = payload[0].payload;
    const c = d.costs;
    if (!c) return null;
    const isCurrentTariff = d.isCurrent;

    return (
      <div className="bg-[var(--bg-3)] border border-[var(--line)] rounded-xl p-4 shadow-xl text-xs min-w-[280px]">
        <div className="font-bold text-sm mb-2 flex items-center gap-2 text-[var(--text)]">
          Taryfa {d.name}
          {d.isBest && <span className="text-[var(--good)] text-[10px] font-semibold">★ najtańsza</span>}
          {d.isCurrent && <span className="text-[var(--brand)] text-[10px] font-semibold">· obecna</span>}
        </div>
        <table className="w-full">
          <thead>
            <tr className="text-[var(--text-3)] border-b border-[var(--line)]">
              <th className="text-left pb-1 font-normal">Składnik</th>
              <th className="text-right pb-1 font-normal">Koszt</th>
              {!isCurrentTariff && <th className="text-right pb-1 font-normal">Różnica</th>}
            </tr>
          </thead>
          <tbody>
            {costComponents.map(comp => {
              const val = c[comp.key as keyof typeof c] as number;
              const diff = currentTariffCost ? val - (currentTariffCost[comp.key as keyof typeof currentTariffCost] as number) : 0;
              return (
                <tr key={comp.key} className="border-b border-[var(--line)]/40">
                  <td className="py-1 text-[var(--text-2)]">{comp.label}</td>
                  <td className="text-right py-1 font-mono text-[var(--text)]">{val.toLocaleString("pl-PL", { minimumFractionDigits: 0, maximumFractionDigits: 0 })} zł</td>
                  {!isCurrentTariff && currentTariffCost && (
                    <td className={`text-right py-1 font-mono font-semibold ${diff < 0 ? 'text-[var(--good)]' : diff > 0 ? 'text-[var(--warn)]' : 'text-[var(--text-3)]'}`}>
                      {diff < 0 ? '−' : diff > 0 ? '+' : ''}{Math.abs(diff).toLocaleString("pl-PL", { minimumFractionDigits: 0, maximumFractionDigits: 0 })} zł
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr>
              <td className="pt-2 font-bold text-[var(--text)]">Razem/rok</td>
              <td className="text-right pt-2 font-mono font-bold text-[var(--text)]">{c.total.toLocaleString("pl-PL", { minimumFractionDigits: 0, maximumFractionDigits: 0 })} zł</td>
              {!isCurrentTariff && currentTariffCost && (() => {
                const totalDiff = c.total - currentTariffCost.total;
                return (
                  <td className={`text-right pt-2 font-mono font-bold ${totalDiff < 0 ? 'text-[var(--good)]' : 'text-[var(--warn)]'}`}>
                    {totalDiff < 0 ? '−' : '+'}{Math.abs(totalDiff).toLocaleString("pl-PL", { minimumFractionDigits: 0, maximumFractionDigits: 0 })} zł
                  </td>
                );
              })()}
            </tr>
          </tfoot>
        </table>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <Card className="bg-[var(--bg-2)]/90 border-[var(--line)]">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-semibold text-[var(--text)] flex items-center gap-2">
              <Activity className="w-4 h-4 text-[var(--brand)]" />
              Optymalizator taryfy dystrybucyjnej
            </CardTitle>
            <div className="flex items-center gap-2">
              <button
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--bg-3)]/40 px-2.5 py-1 text-[10px] font-semibold text-[var(--text-3)] hover:border-[var(--brand)]/50 hover:text-[var(--brand)] transition"
              >
                <Download className="h-3 w-3" /> CSV
              </button>
              <button
                onClick={handleExportExcel}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--bg-3)]/40 px-2.5 py-1 text-[10px] font-semibold text-[var(--text-3)] hover:border-[var(--brand)]/50 hover:text-[var(--brand)] transition"
              >
                <FileSpreadsheet className="h-3 w-3" /> Excel
              </button>
              <button
                onClick={resetConfig}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--bg-3)]/40 px-2.5 py-1 text-[10px] font-semibold text-[var(--text-3)] hover:border-[var(--brand)]/50 hover:text-[var(--brand)] transition"
              >
                <RotateCcw className="h-3 w-3" /> Reset
              </button>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--good)]/30 bg-[var(--good)]/10 px-2.5 py-1 text-[11px] font-semibold text-[var(--good)]">
                <ShieldCheck className="h-3 w-3" />Dane URE 2025
              </span>
            </div>
          </div>
          <p className="-mt-2 text-[12px] text-[var(--text-3)]">
            Wybierz OSD, podaj zużycie roczne i profil pracy — dostaniesz dokładną kwotę oszczędności. Konfiguracja jest automatycznie zapisywana.
          </p>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <Label className="text-[10px] font-semibold text-[var(--text-2)] uppercase tracking-wider mb-2 block">Szybki profil</Label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {PRESETS.map(preset => {
                const Icon = preset.icon;
                return (
                  <button
                    key={preset.id}
                    onClick={() => {
                      setAnnualKWh(preset.annualKWh);
                      setPower(preset.power);
                      setShare(preset.share);
                    }}
                    className="flex flex-col items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--bg-3)]/40 p-3 text-center transition hover:border-[var(--brand)]/50 hover:bg-[var(--brand)]/5"
                  >
                    <div className="grid h-8 w-8 place-items-center rounded-lg bg-secondary/60 text-[var(--brand)]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-[11px] font-semibold text-[var(--text)]">{preset.name}</div>
                      <div className="text-[9px] text-[var(--text-3)]">{preset.desc}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-4">
            <div>
              <Label className="text-[10px] font-semibold text-[var(--text-2)] uppercase tracking-wider">Operator (OSD)</Label>
              <select
                value={osd}
                onChange={(e) => setOsd(e.target.value as OsdCode)}
                className="bg-[var(--bg-3)] border-[var(--line)] text-[var(--text)] mt-1 px-3 py-2 rounded-md text-sm"
              >
                {OSD_LIST.map(o => <option key={o.code} value={o.code}>{o.name}</option>)}
              </select>
            </div>
            <div>
              <Label className="text-[10px] font-semibold text-[var(--text-2)] uppercase tracking-wider">Obecna taryfa</Label>
              <select
                value={currentTariff}
                onChange={(e) => setCurrentTariff(e.target.value as TariffCode)}
                className="bg-[var(--bg-3)] border-[var(--line)] text-[var(--text)] mt-1 px-3 py-2 rounded-md text-sm"
              >
                {availableTariffs.map(c => <option key={c} value={c}>{c} — {TARIFF_INFO[c].desc}</option>)}
              </select>
            </div>
            <div>
              <Label className="text-[10px] font-semibold text-[var(--text-2)] uppercase tracking-wider">Zużycie roczne</Label>
              <div className="flex gap-1 mt-1">
                <Input
                  type="number"
                  value={displayAnnualKWh}
                  onChange={(e) => setAnnualKWh(unit === "kWh" ? +e.target.value : (+e.target.value) * 1000)}
                  className="bg-[var(--bg-3)] border-[var(--line)] text-[var(--text)]"
                />
                <span className="flex items-center text-[11px] text-[var(--text-3)]">{unit}</span>
              </div>
            </div>
            <div>
              <Label className="text-[10px] font-semibold text-[var(--text-2)] uppercase tracking-wider">Moc umowna</Label>
              <div className="flex gap-1 mt-1">
                <Input
                  type="number"
                  value={power}
                  onChange={(e) => setPower(+e.target.value)}
                  className="bg-[var(--bg-3)] border-[var(--line)] text-[var(--text)]"
                />
                <span className="flex items-center text-[11px] text-[var(--text-3)]">kW</span>
              </div>
            </div>
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-3">
            <div>
              <Label className="text-[10px] font-semibold text-[var(--text-2)] uppercase tracking-wider">Zużycie w godz. szczytu (7–13, 19–22)</Label>
              <Slider
                value={[share.peak]}
                onValueChange={(v) => setShare(s => ({ ...s, peak: v[0] }))}
                min={0}
                max={100}
                step={1}
                className="mt-1"
              />
              <div className="text-[11px] text-[var(--text-3)]">{share.peak}%</div>
            </div>
            <div>
              <Label className="text-[10px] font-semibold text-[var(--text-2)] uppercase tracking-wider">Zużycie w godz. 6–22 (dzień)</Label>
              <Slider
                value={[share.day]}
                onValueChange={(v) => setShare(s => ({ ...s, day: v[0] }))}
                min={0}
                max={100}
                step={1}
                className="mt-1"
              />
              <div className="text-[11px] text-[var(--text-3)]">{share.day}%</div>
            </div>
            <div>
              <Label className="text-[10px] font-semibold text-[var(--text-2)] uppercase tracking-wider">Zużycie w robocze dni (vs weekend)</Label>
              <Slider
                value={[share.weekend]}
                onValueChange={(v) => setShare(s => ({ ...s, weekend: v[0] }))}
                min={0}
                max={100}
                step={1}
                className="mt-1"
              />
              <div className="text-[11px] text-[var(--text-3)]">{share.weekend}%</div>
            </div>
          </div>

          <div className={`mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 ${
            tariffSavings > 0 ? "border-[var(--good)]/40" : "border-[var(--line)]"
          }`} style={tariffSavings > 0 ? { background: "var(--gradient-brand)" } : { background: "var(--bg-3)/40" }}>
            <div className="bg-[var(--bg-2)]/85 backdrop-blur">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                {tariffSavings > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--good)]/15 px-2 py-0.5 text-[10px] font-semibold text-[var(--good)]">
                    <Crown className="h-3 w-3" /> NAJTAŃSZA
                  </span>
                )}
              </div>
              <div className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-3)]">Rekomendacja</div>
              <div className="text-[15px] font-semibold text-[var(--text)]">
                {tariffSavings > 0 ? (
                  <>Przejdź z <b className="text-[var(--warn)]">{currentTariff}</b> na <b className="text-[var(--good)]">{bestTariff.code}</b> — {TARIFF_INFO[bestTariff.code].desc}</>
                ) : (
                  <>Twoja taryfa <b className="text-[var(--good)]">{currentTariff}</b> jest już optymalna 👌</>
                )}
              </div>
            </div>
            <div className="text-right bg-[var(--bg-2)]/85 backdrop-blur p-3 rounded-xl">
              <div className="text-[10px] uppercase text-[var(--text-3)]">Oszczędność roczna</div>
              <div className={`font-display text-3xl font-bold ${tariffSavings > 0 ? "text-[var(--good)]" : "text-[var(--text-3)]"}`}>
                {tariffSavings > 0 ? (
                  <AnimatedNumber value={tariffSavings} format={(n) => n.toLocaleString("pl-PL") + " zł"} />
                ) : "0 zł"}
              </div>
            </div>
          </div>

          {/* Wykres porównawczy */}
          <div className="mt-5">
            <div className="text-[11px] font-semibold text-[var(--text-3)] uppercase tracking-wider mb-3">
              Porównanie rocznych kosztów dystrybucji — {OSD_LIST.find(o => o.code === osd)?.name}
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={chartData} layout="vertical" margin={{ left: 0, right: 60, top: 0, bottom: 0 }}>
                <XAxis type="number" hide domain={[0, 'dataMax + 5000']} />
                <YAxis type="category" dataKey="name" width={40} tick={{ fontSize: 11, fill: 'var(--text-2)' }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomBarTooltip />} />
                <Bar dataKey="value" radius={[0, 6, 6, 0]} label={{ position: 'right', formatter: v => `${v.toLocaleString("pl-PL")} zł`, fontSize: 11, fill: 'var(--text-2)' }}>
                  {chartData.map((entry, i) => (
                    <Cell
                      key={i}
                      fill={entry.isBest ? 'var(--good)' : entry.isCurrent ? 'var(--brand)' : 'var(--text-3)'}
                      opacity={entry.isCurrent || entry.isBest ? 1 : 0.6}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <div className="flex gap-4 text-xs text-[var(--text-3)] mt-2">
              <span className="flex items-center gap-1.5"><span className="w-3 h-2 rounded-sm bg-[var(--brand)] inline-block" /> Twoja obecna</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-2 rounded-sm bg-[var(--good)] inline-block" /> Najlepsza opcja</span>
            </div>
          </div>

          <div className="mt-5 overflow-hidden rounded-xl border border-[var(--line)]">
            <div className="grid grid-cols-[1fr_auto_auto_auto] items-center gap-3 border-b border-[var(--line)] px-4 py-3 text-[11px] uppercase tracking-wider text-[var(--text-3)]">
              <div>Taryfa</div>
              <div className="hidden sm:block">zł/kWh</div>
              <div>Roczny koszt</div>
              <div className="w-6" />
            </div>
            <ul>
              {tariffResults.map(row => {
                const isCurrent = row.code === currentTariff;
                const isBest = row.code === bestTariff.code;
                const isExpanded = expandedTariff === row.code;
                const delta = row.total - currentTariffCost.total;
                const maxCost = Math.max(...tariffResults.map(r => r.total));
                const widthPct = maxCost > 0 ? (row.total / maxCost) * 100 : 0;
                return (
                  <li key={row.code} className="border-b border-[var(--line)]/40 last:border-0">
                    <button
                      onClick={() => setExpandedTariff(isExpanded ? null : row.code)}
                      className="grid w-full grid-cols-[1fr_auto_auto_auto] items-center gap-3 px-4 py-3 text-left transition hover:bg-[var(--bg-3)]/40"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold">{row.code}</span>
                          {isBest && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--good)]/15 px-2 py-0.5 text-[10px] font-semibold text-[var(--good)]">
                              <Crown className="h-3 w-3" /> NAJTAŃSZA
                            </span>
                          )}
                          {isCurrent && (
                            <span className="rounded-full border border-[var(--brand)]/50 bg-[var(--brand)]/10 px-2 py-0.5 text-[10px] font-semibold text-[var(--brand)]">
                              OBECNA
                            </span>
                          )}
                        </div>
                        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-3)]/40">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${widthPct}%`,
                              background: isBest ? "var(--gradient-brand)" : "color-mix(in oklab, var(--text-3) 50%, transparent)",
                            }}
                          />
                        </div>
                      </div>
                      <div className="hidden text-right text-xs tabular-nums text-[var(--text-3)] sm:block">
                        {(row.total / annualKWh).toFixed(3)}
                      </div>
                      <div className="text-right">
                        <div className="font-semibold tabular-nums">{row.total.toLocaleString("pl-PL", { minimumFractionDigits: 0, maximumFractionDigits: 0 })} zł</div>
                        {isCurrent && row.code !== bestTariff.code && (
                          <div className={`text-[10px] tabular-nums ${delta < 0 ? "text-[var(--good)]" : "text-[var(--text-3)]"}`}>
                            {delta < 0 ? "−" : "+"}{Math.abs(delta).toLocaleString("pl-PL", { minimumFractionDigits: 0, maximumFractionDigits: 0 })} zł
                          </div>
                        )}
                      </div>
                      <ChevronDown className={`h-4 w-4 text-[var(--text-3)] transition ${isExpanded ? "rotate-180" : ""}`} />
                    </button>
                    {isExpanded && (
                      <div className="bg-[var(--bg-3)]/40 px-4 pb-4 pt-1">
                        <p className="mb-3 text-xs text-[var(--text-3)]">{TARIFF_INFO[row.code].desc}</p>
                        <div className="overflow-x-auto rounded-xl border border-[var(--line)]/60">
                          <table className="w-full text-xs">
                            <thead className="bg-[var(--bg-3)]/70 text-[10px] uppercase tracking-wider text-[var(--text-3)]">
                              <tr>
                                <th className="px-3 py-2 text-left">Składnik</th>
                                <th className="px-3 py-2 text-right">Rocznie</th>
                                <th className="px-3 py-2 text-right">% rachunku</th>
                                <th className="hidden px-3 py-2 text-right sm:table-cell">Stawka</th>
                              </tr>
                            </thead>
                            <tbody>
                              {costComponents.map(comp => {
                                const val = row[comp.key as keyof typeof row] as number;
                                const pct = row.total > 0 ? (val / row.total) * 100 : 0;
                                const diff = currentTariffCost ? val - (currentTariffCost[comp.key as keyof typeof currentTariffCost] as number) : 0;
                                return (
                                  <tr key={comp.key} className="border-t border-[var(--line)]/40">
                                    <td className="px-3 py-2">
                                      <div className="flex items-center gap-2">
                                        <div className="font-medium">{comp.label}</div>
                                        <div className="group relative">
                                          <Info className="h-3 w-3 text-[var(--text-3)] cursor-help" />
                                          <div className="absolute left-0 top-full z-50 mt-1 w-64 rounded-lg border border-[var(--line)] bg-[var(--bg-2)] p-3 text-[10px] text-[var(--text)] shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition">
                                            {comp.explanation}
                                          </div>
                                        </div>
                                      </div>
                                    </td>
                                    <td className="px-3 py-2 text-right tabular-nums">{val.toLocaleString("pl-PL", { minimumFractionDigits: 0, maximumFractionDigits: 0 })} zł</td>
                                    <td className="px-3 py-2 text-right tabular-nums text-[var(--text-3)]">{pct.toFixed(1)}%</td>
                                    <td className="hidden px-3 py-2 text-right tabular-nums text-[var(--text-3)] sm:table-cell">
                                      {comp.key === 'energy' && row.r.variable.flat ? `${row.r.variable.flat.toFixed(4)} zł/kWh` : ''}
                                      {comp.key === 'energy' && row.r.variable.peak ? `${row.r.variable.peak.toFixed(4)} / ${row.r.variable.offpeak?.toFixed(4)} zł/kWh` : ''}
                                      {comp.key === 'capacity' && row.r.netCapacity > 0 ? `${row.r.netCapacity.toFixed(2)} zł/kW/m-c` : ''}
                                      {comp.key === 'abon' ? `${row.r.abonament.toFixed(2)} zł/m-c` : ''}
                                      {comp.key === 'trans' ? `${row.r.transition.toFixed(2)} zł/m-c` : ''}
                                      {comp.key === 'jakosciowa' ? `${COMMON_FEES.jakosciowa.toFixed(4)} zł/kWh` : ''}
                                      {comp.key === 'oze' ? `${COMMON_FEES.oze.toFixed(4)} zł/kWh` : ''}
                                      {comp.key === 'kogeneracyjna' ? `${COMMON_FEES.kogeneracyjna.toFixed(4)} zł/kWh` : ''}
                                      {comp.key === 'mocowa' ? `${COMMON_FEES.mocowa_kwh.toFixed(4)} zł/kWh` : ''}
                                    </td>
                                  </tr>
                                );
                              })}
                              <tr className="border-t border-[var(--line)] bg-[var(--bg-3)]/30">
                                <td className="px-3 py-2 font-semibold">RAZEM rocznie</td>
                                <td className="px-3 py-2 text-right font-bold tabular-nums">{row.total.toLocaleString("pl-PL", { minimumFractionDigits: 0, maximumFractionDigits: 0 })} zł</td>
                                <td className="px-3 py-2 text-right text-[var(--text-3)]">100%</td>
                                <td className="hidden px-3 py-2 text-right font-semibold tabular-nums sm:table-cell">
                                  {(row.total / annualKWh).toFixed(3)} zł/kWh
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <div className={`rounded-xl border p-4 ${tariffSavings > 0 ? "border-[var(--warn)]/30 bg-[var(--warn)]/5" : "border-[var(--good)]/30 bg-[var(--good)]/5"}`}>
              <div className="mb-2 flex items-center justify-between">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-3)]">{currentTariff} (obecna)</div>
                <span className="text-[10px] text-[var(--text-3)]">{osd}</span>
              </div>
              <ul className="space-y-1 text-[12px]">
                {Object.entries(currentTariffCost.r.variable).map(([k, v]) => (
                  <li key={k} className="flex justify-between text-[var(--text-2)]"><span className="capitalize">Składnik zmienny · {k}</span><b>{(v as number).toFixed(4)} zł/kWh</b></li>
                ))}
                {currentTariffCost.r.netCapacity > 0 && <li className="flex justify-between text-[var(--text-2)]"><span>Składnik stały sieciowy</span><b>{currentTariffCost.r.netCapacity.toFixed(2)} zł/kW/m-c</b></li>}
                <li className="flex justify-between text-[var(--text-2)]"><span>Opłata abonamentowa</span><b>{currentTariffCost.r.abonament.toFixed(2)} zł/m-c</b></li>
                <li className="flex justify-between text-[var(--text-2)]"><span>Opłata przejściowa</span><b>{currentTariffCost.r.transition.toFixed(2)} zł/m-c</b></li>
                <li className="flex justify-between text-[var(--text-2)]"><span>Opłata jakościowa</span><b>{COMMON_FEES.jakosciowa.toFixed(4)} zł/kWh</b></li>
                <li className="flex justify-between text-[var(--text-2)]"><span>Opłata OZE</span><b>{COMMON_FEES.oze.toFixed(4)} zł/kWh</b></li>
                <li className="flex justify-between text-[var(--text-2)]"><span>Opłata kogeneracyjna</span><b>{COMMON_FEES.kogeneracyjna.toFixed(4)} zł/kWh</b></li>
                <li className="flex justify-between text-[var(--text-2)]"><span>Opłata mocowa (kWh)</span><b>{COMMON_FEES.mocowa_kwh.toFixed(4)} zł/kWh</b></li>
              </ul>
            </div>
            <div className={`rounded-xl border p-4 ${tariffSavings > 0 ? "border-[var(--good)]/30 bg-[var(--good)]/5" : "border-[var(--warn)]/30 bg-[var(--warn)]/5"}`}>
              <div className="mb-2 flex items-center justify-between">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-3)]">{bestTariff.code} (rekomendowana)</div>
                <span className="text-[10px] text-[var(--text-3)]">{osd}</span>
              </div>
              <ul className="space-y-1 text-[12px]">
                {Object.entries(bestTariff.r.variable).map(([k, v]) => (
                  <li key={k} className="flex justify-between text-[var(--text-2)]"><span className="capitalize">Składnik zmienny · {k}</span><b>{(v as number).toFixed(4)} zł/kWh</b></li>
                ))}
                {bestTariff.r.netCapacity > 0 && <li className="flex justify-between text-[var(--text-2)]"><span>Składnik stały sieciowy</span><b>{bestTariff.r.netCapacity.toFixed(2)} zł/kW/m-c</b></li>}
                <li className="flex justify-between text-[var(--text-2)]"><span>Opłata abonamentowa</span><b>{bestTariff.r.abonament.toFixed(2)} zł/m-c</b></li>
                <li className="flex justify-between text-[var(--text-2)]"><span>Opłata przejściowa</span><b>{bestTariff.r.transition.toFixed(2)} zł/m-c</b></li>
                <li className="flex justify-between text-[var(--text-2)]"><span>Opłata jakościowa</span><b>{COMMON_FEES.jakosciowa.toFixed(4)} zł/kWh</b></li>
                <li className="flex justify-between text-[var(--text-2)]"><span>Opłata OZE</span><b>{COMMON_FEES.oze.toFixed(4)} zł/kWh</b></li>
                <li className="flex justify-between text-[var(--text-2)]"><span>Opłata kogeneracyjna</span><b>{COMMON_FEES.kogeneracyjna.toFixed(4)} zł/kWh</b></li>
                <li className="flex justify-between text-[var(--text-2)]"><span>Opłata mocowa (kWh)</span><b>{COMMON_FEES.mocowa_kwh.toFixed(4)} zł/kWh</b></li>
              </ul>
            </div>
          </div>

          {alerts.length > 0 && (
            <div className="mt-4 overflow-hidden rounded-xl border border-[var(--line)]">
              <div className="flex items-center justify-between border-b border-[var(--line)] px-4 py-3">
                <div className="flex items-center gap-2">
                  <div className="grid h-8 w-8 place-items-center rounded-lg bg-secondary/60 text-[var(--brand)]">
                    <Bell className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold">Alerty energetyczne</div>
                    <div className="text-xs text-[var(--text-3)]">Dostajesz na e-mail każdego ranka</div>
                  </div>
                </div>
                <span className="rounded-full border border-[var(--warn)]/40 bg-[var(--warn)]/10 px-2 py-0.5 text-[10px] font-semibold text-[var(--warn)]">
                  {alerts.filter((a: any) => a.level === "warn").length} pilne
                </span>
              </div>
              <ul className="divide-y divide-[var(--line)]/40">
                {alerts.map((alert: any, i: number) => (
                  <li key={i} className="flex gap-3 p-4">
                    <div className="mt-0.5">
                      {alert.level === "warn" && <AlertTriangle className="h-4 w-4 text-[var(--warn)]" />}
                      {alert.level === "info" && <Info className="h-4 w-4 text-[var(--brand)]" />}
                      {alert.level === "ok" && <CheckCircleIcon className="h-4 w-4 text-[var(--good)]" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <div className="truncate text-sm font-semibold">{alert.title}</div>
                        <div className="shrink-0 text-[10px] text-[var(--text-3)]">{alert.when}</div>
                      </div>
                      <p className="mt-0.5 text-xs text-[var(--text-3)]">{alert.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-4">
            <AiAdvisor
              currentTariff={currentTariff}
              bestTariff={bestTariff.code}
              savings={tariffSavings}
              annualKWh={annualKWh}
              power={power}
              osd={osd}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}