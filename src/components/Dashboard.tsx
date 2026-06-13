import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from "recharts";
import { Tooltip as UiTooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { TrendingUp, Zap, Building2, Sun, DollarSign, Activity, Info } from "lucide-react";
import { getUserData, getUnit, subscribeUserData } from "@/lib/userData";
import { calcTariffCost, getTariffCandidates, findBestTariff } from "@/lib/osdCalculator";
import { OSD_LIST, type OsdCode, type TariffCode } from "@/data/osdTariffs";
import { useAuth } from "@/lib/auth";

const PLN = (n: number) =>
  n.toLocaleString("pl-PL", { maximumFractionDigits: 0 }) + " zł";

// Sezonowe wagi miesięcy (Polska — wyższe zużycie zimą)
const MONTH_WEIGHTS = [
  { m: "Sty", w: 1.18 }, { m: "Lut", w: 1.10 }, { m: "Mar", w: 1.05 },
  { m: "Kwi", w: 0.92 }, { m: "Maj", w: 0.85 }, { m: "Cze", w: 0.80 },
  { m: "Lip", w: 0.82 }, { m: "Sie", w: 0.85 }, { m: "Wrz", w: 0.93 },
  { m: "Paź", w: 1.02 }, { m: "Lis", w: 1.12 }, { m: "Gru", w: 1.20 },
];

export default function Dashboard() {
  const [, setTick] = useState(0);
  useEffect(() => subscribeUserData(() => setTick((x) => x + 1)), []);

  const userData = getUserData();
  const unit = getUnit();
  const { isB2B } = useAuth();
  const segment = isB2B ? "business" : "residential";

  const osdCode = (OSD_LIST.find((o) => o.code === (userData.osd as OsdCode))?.code ?? "PGE") as OsdCode;
  const osdName = OSD_LIST.find((o) => o.code === osdCode)?.name ?? userData.osd;
  const tariffCode = (userData.currentTariff || (isB2B ? "C11" : "G11")) as TariffCode;

  // ===== Koszty roczne =====
  const annualKWh = userData.annualKWh || 0;
  const annualMWh = annualKWh / 1000;
  const pricePerMWh = userData.pricePerMWhNet || 0;

  const saleCost = pricePerMWh * annualMWh; // bez OH
  const share = userData.share?.peak ? userData.share : { peak: 50, day: 70, weekend: 30 };

  const distribution = useMemo(() => {
    try {
      return calcTariffCost(tariffCode, {
        osd: osdCode,
        annualKWh,
        power: userData.power || 0,
        share,
      });
    } catch {
      return null;
    }
  }, [tariffCode, osdCode, annualKWh, userData.power, share.peak, share.day, share.weekend]);

  const distTotal = distribution?.total ?? 0;
  const totalAnnual = saleCost + distTotal;

  // ===== Monthly costs =====
  const monthlyCosts = useMemo(() => {
    const weightSum = MONTH_WEIGHTS.reduce((s, x) => s + x.w, 0);
    return MONTH_WEIGHTS.map(({ m, w }) => ({
      month: m,
      koszt: Math.round((totalAnnual * w) / weightSum),
    }));
  }, [totalAnnual]);

  // ===== Cost breakdown pie =====
  const costBreakdown = useMemo(() => {
    if (!distribution || totalAnnual === 0) {
      return [
        { name: "Sprzedaż", value: 1, color: "hsl(var(--warning))" },
        { name: "Dystrybucja", value: 1, color: "hsl(var(--primary))" },
      ];
    }
    return [
      { name: "Sprzedaż energii", value: Math.round(saleCost), color: "hsl(var(--warning))" },
      { name: "Energia (dystr.)", value: Math.round(distribution.energy), color: "hsl(var(--primary))" },
      { name: "Opłata mocowa", value: Math.round(distribution.mocowa), color: "hsl(var(--success))" },
      { name: "Sieciowa (kW)", value: Math.round(distribution.capacity), color: "#9b87f5" },
      { name: "Pozostałe", value: Math.round(distribution.jakosciowa + distribution.oze + distribution.kogeneracyjna + distribution.abon + distribution.trans), color: "var(--text-3)" },
    ];
  }, [distribution, saleCost, totalAnnual]);

  // ===== Best tariff savings =====
  const bestTariffSavings = useMemo(() => {
    if (!annualKWh) return { saving: 0, code: tariffCode, currentTotal: 0, bestTotal: 0 };
    const candidates = getTariffCandidates(userData.power || 0, annualKWh, segment, osdCode);
    const results = candidates.map((c) =>
      calcTariffCost(c, { osd: osdCode, annualKWh, power: userData.power || 0, share })
    );
    const current = results.find((r) => r.code === tariffCode) ?? results[0];
    const best = findBestTariff(results);
    return {
      saving: Math.max(0, current.total - best.total),
      code: best.code,
      currentTotal: current.total,
      bestTotal: best.total,
    };
  }, [annualKWh, userData.power, osdCode, tariffCode, share.peak, share.day, share.weekend]);

  // TGE SPOT — szacunek ~8% taniej od stałej ceny (realistycznie 5-12%)
  const tgeSaving = Math.round(saleCost * 0.08);

  // PV — założenia
  const pvKWp = Math.max(5, Math.min(50, Math.round(annualKWh / 1000)));
  const pvAnnualKWh = pvKWp * 950; // ~950 kWh/kWp w PL
  const pvAnnualSaving = Math.min(annualKWh, pvAnnualKWh) * (pricePerMWh / 1000 + 0.2); // sprzedaż + dyst.
  const pvCost = pvKWp * 3800; // ~3.8k zł/kWp netto
  const pvRoi = pvAnnualSaving > 0 ? (pvCost / pvAnnualSaving) : 0;

  const totalSavings = bestTariffSavings.saving + tgeSaving + pvAnnualSaving * 0.4;

  const displayConsumption = unit === "kWh" ? annualKWh : annualMWh;

  const savingsData = [
    { category: "Taryfa OSD", savings: Math.round(bestTariffSavings.saving), desc: `Zmiana z ${tariffCode} na ${bestTariffSavings.code} przy obecnym profilu zużycia w ${osdName}` },
    { category: "TGE SPOT", savings: tgeSaving, desc: `~8% niższa cena energii względem oferty stałej (${PLN(saleCost)}/rok)` },
    { category: "PV", savings: Math.round(pvAnnualSaving * 0.4), desc: `Instalacja ${pvKWp} kWp generuje ~${pvAnnualKWh.toLocaleString("pl-PL")} kWh/rok` },
  ];

  // ===== Custom tooltips =====
  const MonthlyTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    const idx = monthlyCosts.findIndex((m) => m.month === label);
    const prev = idx > 0 ? monthlyCosts[idx - 1].koszt : null;
    const curr = payload[0].value as number;
    const delta = prev != null ? curr - prev : null;
    return (
      <div className="rounded-lg border border-[var(--line)] bg-[var(--bg-2)] px-3 py-2 shadow-xl">
        <div className="text-base font-bold text-white">{label}</div>
        <div className="text-base font-bold text-white">koszt = {PLN(curr)}</div>
        {delta != null && (
          <div className={`text-sm font-semibold ${delta > 0 ? "text-red-400" : delta < 0 ? "text-green-400" : "text-white/70"}`}>
            {delta > 0 ? "▲ +" : delta < 0 ? "▼ " : ""}{PLN(Math.abs(delta))} {delta > 0 ? "drożej" : delta < 0 ? "taniej" : ""} vs {monthlyCosts[idx - 1]?.month}
          </div>
        )}
      </div>
    );
  };

  const SavingsTooltip = ({ active, payload }: any) => {
    if (!active || !payload?.length) return null;
    const p = payload[0].payload;
    return (
      <div className="rounded-lg border border-[var(--line)] bg-[var(--bg-2)] px-3 py-2 shadow-xl max-w-xs">
        <div className="text-base font-bold text-white">{p.category}</div>
        <div className="text-base font-bold text-white">{PLN(p.savings)}/rok</div>
        <div className="text-xs text-white/80 mt-1">{p.desc}</div>
      </div>
    );
  };

  const PieTooltip = ({ active, payload }: any) => {
    if (!active || !payload?.length) return null;
    const p = payload[0];
    return (
      <div className="rounded-lg border border-[var(--line)] bg-[var(--bg-2)] px-3 py-2 shadow-xl">
        <div className="text-sm font-bold text-white">{p.name}</div>
        <div className="text-sm font-bold text-white">{PLN(p.value)}</div>
      </div>
    );
  };

  return (
    <TooltipProvider delayDuration={150}>
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Sprzedaż energii */}
        <Card className="bg-[var(--bg-2)]/90 border-[var(--line)]">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold text-[var(--text-3)] uppercase tracking-wider flex items-center gap-2">
              <DollarSign className="w-4 h-4" />
              Koszt roczny — sprzedaż energii (bez OH)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-[var(--text)]">{PLN(saleCost)}</div>
            <div className="text-[10px] text-[var(--text-3)] mt-1">
              {pricePerMWh.toLocaleString("pl-PL")} zł/MWh × {annualMWh.toLocaleString("pl-PL")} MWh netto
            </div>
          </CardContent>
        </Card>

        {/* Dystrybucja z tooltipem */}
        <UiTooltip>
          <TooltipTrigger asChild>
            <Card className="bg-[var(--bg-2)]/90 border-[var(--line)] cursor-help hover:border-[var(--brand)]/60 transition-colors">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-semibold text-[var(--text-3)] uppercase tracking-wider flex items-center gap-2">
                  <Building2 className="w-4 h-4" />
                  Koszt roczny — dystrybucja
                  <Info className="w-3 h-3 ml-auto opacity-60" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-[var(--text)]">{PLN(distTotal)}</div>
                <div className="text-[10px] text-[var(--text-3)] mt-1">{osdName} • taryfa {tariffCode}</div>
              </CardContent>
            </Card>
          </TooltipTrigger>
          <TooltipContent side="bottom" className="bg-[var(--bg-2)] border-[var(--line)] text-white p-3 max-w-sm">
            <div className="text-sm font-bold mb-2">Składniki rachunku dystrybucyjnego</div>
            {distribution ? (
              <div className="space-y-1 text-xs">
                <Row label="Składnik zmienny (energia)" value={distribution.energy} />
                <Row label="Opłata sieciowa (moc umowna)" value={distribution.capacity} />
                <Row label="Opłata mocowa" value={distribution.mocowa} />
                <Row label="Opłata jakościowa" value={distribution.jakosciowa} />
                <Row label="Opłata OZE" value={distribution.oze} />
                <Row label="Opłata kogeneracyjna" value={distribution.kogeneracyjna} />
                <Row label="Opłata abonamentowa" value={distribution.abon} />
                <Row label="Opłata przejściowa" value={distribution.trans} />
                <div className="border-t border-white/20 mt-1 pt-1 flex justify-between font-bold">
                  <span>Razem</span><span>{PLN(distribution.total)}</span>
                </div>
              </div>
            ) : <div className="text-xs">Uzupełnij dane, aby zobaczyć składniki.</div>}
          </TooltipContent>
        </UiTooltip>

        <Card className="bg-[var(--bg-2)]/90 border-[var(--line)]">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold text-[var(--text-3)] uppercase tracking-wider flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[var(--good)]" />
              Potencjalne oszczędności
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-[var(--good)]">{PLN(totalSavings)}</div>
            <div className="text-[10px] text-[var(--text-3)] mt-1">Suma: taryfa + SPOT + PV</div>
          </CardContent>
        </Card>

        <Card className="bg-[var(--bg-2)]/90 border-[var(--line)]">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold text-[var(--text-3)] uppercase tracking-wider flex items-center gap-2">
              <Zap className="w-4 h-4" />
              Zużycie roczne
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-[var(--text)]">
              {displayConsumption.toLocaleString("pl-PL")} {unit}
            </div>
            <div className="text-[10px] text-[var(--text-3)] mt-1">Moc umowna: {userData.power || 0} kW</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="bg-[var(--bg-2)]/90 border-[var(--line)]">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold text-[var(--text)]">
              Koszty miesięczne NETTO — faktura SPRZEDAŻ + DYSTRYBUCJA
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={monthlyCosts} margin={{ top: 5, right: 5, left: 0, bottom: 0 }}>
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: 'var(--text-2)' }} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip content={<MonthlyTooltip />} cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
                <Bar dataKey="koszt" radius={[4, 4, 0, 0]}>
                  {monthlyCosts.map((_, i) => (
                    <Cell key={i} fill="var(--brand)" opacity={0.85} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="bg-[var(--bg-2)]/90 border-[var(--line)]">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold text-[var(--text)]">Struktura kosztów rocznych</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={costBreakdown} cx="50%" cy="50%" innerRadius={45} outerRadius={80} paddingAngle={4} dataKey="value">
                  {costBreakdown.map((entry, index) => (<Cell key={index} fill={entry.color} />))}
                </Pie>
                <Tooltip content={<PieTooltip />} />
                <Legend wrapperStyle={{ fontSize: '10px' }} iconSize={10} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-[var(--bg-2)]/90 border-[var(--line)]">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold text-[var(--text)]">Potencjalne oszczędności (najedź dla szczegółów)</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={savingsData} layout="vertical" margin={{ top: 5, right: 30, left: 80, bottom: 5 }}>
              <XAxis type="number" hide />
              <YAxis type="category" dataKey="category" tick={{ fontSize: 12, fill: 'var(--text-2)' }} axisLine={false} tickLine={false} />
              <Tooltip content={<SavingsTooltip />} cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
              <Bar dataKey="savings" radius={[0, 4, 4, 0]}>
                {savingsData.map((_, i) => (<Cell key={i} fill="var(--good)" opacity={0.85} />))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-3">
        <UiTooltip>
          <TooltipTrigger asChild>
            <Card className="bg-[var(--bg-2)]/90 border-[var(--line)] cursor-help hover:border-[var(--brand)]/60 transition-colors">
              <CardHeader className="pb-3">
                <CardTitle className="text-xs font-semibold text-[var(--text-3)] uppercase tracking-wider flex items-center gap-2">
                  <Building2 className="w-4 h-4" /> Taryfa OSD <Info className="w-3 h-3 ml-auto opacity-60" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-lg font-bold text-[var(--text)]">{bestTariffSavings.code}</div>
                <div className="text-[10px] text-[var(--good)] mt-1">Oszczędność: {PLN(bestTariffSavings.saving)}/rok</div>
              </CardContent>
            </Card>
          </TooltipTrigger>
          <TooltipContent side="top" className="bg-[var(--bg-2)] border-[var(--line)] text-white p-3 max-w-sm">
            <div className="text-sm font-bold mb-1">Rekomendowana taryfa: {bestTariffSavings.code}</div>
            <div className="text-xs space-y-1">
              <div>Obecna ({tariffCode}): <b>{PLN(bestTariffSavings.currentTotal)}/rok</b></div>
              <div>Rekomendowana ({bestTariffSavings.code}): <b>{PLN(bestTariffSavings.bestTotal)}/rok</b></div>
              <div className="text-green-400">Różnica: {PLN(bestTariffSavings.saving)}/rok</div>
              <div className="text-white/70 mt-1">Wyliczone na podstawie cennika {osdName}, mocy {userData.power} kW i profilu pracy.</div>
            </div>
          </TooltipContent>
        </UiTooltip>

        <UiTooltip>
          <TooltipTrigger asChild>
            <Card className="bg-[var(--bg-2)]/90 border-[var(--line)] cursor-help hover:border-[var(--brand)]/60 transition-colors">
              <CardHeader className="pb-3">
                <CardTitle className="text-xs font-semibold text-[var(--text-3)] uppercase tracking-wider flex items-center gap-2">
                  <Zap className="w-4 h-4" /> TGE SPOT <Info className="w-3 h-3 ml-auto opacity-60" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-lg font-bold text-[var(--text)]">Dostępny</div>
                <div className="text-[10px] text-[var(--good)] mt-1">Oszczędność: {PLN(tgeSaving)}/rok</div>
              </CardContent>
            </Card>
          </TooltipTrigger>
          <TooltipContent side="top" className="bg-[var(--bg-2)] border-[var(--line)] text-white p-3 max-w-sm">
            <div className="text-sm font-bold mb-1">Rozliczenie po cenach TGE (indeks RDN)</div>
            <div className="text-xs space-y-1">
              <div>Obecna cena: <b>{pricePerMWh} zł/MWh netto</b></div>
              <div>Średnia RDN ~ {Math.round(pricePerMWh * 0.92)} zł/MWh (ostatnie 12 mies.)</div>
              <div>Oszczędność: 8% × {PLN(saleCost)} = <b className="text-green-400">{PLN(tgeSaving)}/rok</b></div>
              <div className="text-white/70 mt-1">Wymaga układu pomiarowego godzinowego.</div>
            </div>
          </TooltipContent>
        </UiTooltip>

        <UiTooltip>
          <TooltipTrigger asChild>
            <Card className="bg-[var(--bg-2)]/90 border-[var(--line)] cursor-help hover:border-[var(--brand)]/60 transition-colors">
              <CardHeader className="pb-3">
                <CardTitle className="text-xs font-semibold text-[var(--text-3)] uppercase tracking-wider flex items-center gap-2">
                  <Sun className="w-4 h-4" /> Fotowoltaika <Info className="w-3 h-3 ml-auto opacity-60" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-lg font-bold text-[var(--text)]">{pvKWp} kWp</div>
                <div className="text-[10px] text-[var(--good)] mt-1">ROI: {pvRoi.toFixed(1)} lat</div>
              </CardContent>
            </Card>
          </TooltipTrigger>
          <TooltipContent side="top" className="bg-[var(--bg-2)] border-[var(--line)] text-white p-3 max-w-sm">
            <div className="text-sm font-bold mb-1">Założenia ROI fotowoltaiki</div>
            <div className="text-xs space-y-1">
              <div>Moc instalacji: <b>{pvKWp} kWp</b> (dobrana do zużycia)</div>
              <div>Uzysk: 950 kWh/kWp → <b>{pvAnnualKWh.toLocaleString("pl-PL")} kWh/rok</b></div>
              <div>Koszt netto: ~3 800 zł/kWp = <b>{PLN(pvCost)}</b></div>
              <div>Roczna oszczędność: <b>{PLN(pvAnnualSaving)}</b></div>
              <div className="text-green-400">ROI = {PLN(pvCost)} / {PLN(pvAnnualSaving)} = <b>{pvRoi.toFixed(1)} lat</b></div>
            </div>
          </TooltipContent>
        </UiTooltip>
      </div>
    </div>
    </TooltipProvider>
  );
}

function Row({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-white/80">{label}</span>
      <span className="font-semibold">{PLN(value)}</span>
    </div>
  );
}
