import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { GitCompare, TrendingUp, TrendingDown } from "lucide-react";
import { OSD_LIST, getAvailableTariffs, ensureAllowedTariff, type OsdCode, type TariffCode } from "@/data/osdTariffs";
import { calcTariffCost, type TariffCostInput } from "@/lib/osdCalculator";
import { getUserData, getUnit } from "@/lib/userData";
import { useAuth } from "@/lib/auth";

export function OsdComparison() {
  const userData = getUserData();
  const { isB2B } = useAuth();
  const segment = isB2B ? "business" as const : "residential" as const;
  // Wybieramy "wspólny mianownik" — referencyjny OSD do iteracji po dostępnych taryfach.
  const refTariffs = getAvailableTariffs("PGE", segment);
  const [unit, setUnit] = useState(getUnit());
  const [annualKWh, setAnnualKWh] = useState(userData.annualKWh);
  const [power, setPower] = useState(userData.power);
  const [share, setShare] = useState(userData.share);
  const [selectedTariff, setSelectedTariff] = useState<TariffCode>(
    ensureAllowedTariff("PGE", segment, userData.currentTariff as TariffCode),
  );

  useEffect(() => {
    const handleStorageChange = () => {
      setUnit(getUnit());
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const displayAnnualKWh = unit === "kWh" ? annualKWh : annualKWh / 1000;

  const input: TariffCostInput = {
    osd: "PGE",
    annualKWh,
    power,
    share,
  };

  const osdComparison = OSD_LIST
    .filter((osd) => getAvailableTariffs(osd.code, segment).includes(selectedTariff))
    .map((osd) => {
      const cost = calcTariffCost(selectedTariff, { ...input, osd: osd.code });
      return {
        name: osd.code,
        fullName: osd.name,
        cost: cost.total,
        region: osd.region,
      };
    });

  const sortedOsd = [...osdComparison].sort((a, b) => a.cost - b.cost);
  const cheapest = sortedOsd[0] ?? { name: "—", fullName: "—", cost: 0, region: "" };
  const mostExpensive = sortedOsd[sortedOsd.length - 1] ?? cheapest;
  const savings = mostExpensive.cost - cheapest.cost;

  const chartData = osdComparison.map(osd => ({
    name: osd.name,
    value: Math.round(osd.cost),
    isCheapest: osd.name === cheapest.fullName,
  }));

  return (
    <Card className="bg-[var(--bg-2)]/90 border-[var(--line)]">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold text-[var(--text)] flex items-center gap-2">
          <GitCompare className="w-4 h-4 text-[var(--brand)]" />
          Porównanie operatorów OSD
        </CardTitle>
        <p className="-mt-2 text-[12px] text-[var(--text-3)]">
          Porównaj koszty dystrybucji między różnymi operatorami
        </p>
      </CardHeader>
      <CardContent>
        <div className="mb-4 grid gap-3 rounded-xl border border-[var(--line)] bg-[var(--bg-3)]/40 p-4 md:grid-cols-3">
          <div>
            <Label className="text-[10px] font-semibold text-[var(--text-2)] uppercase tracking-wider mb-2 block">Zużycie roczne ({unit})</Label>
            <Input
              type="number"
              value={displayAnnualKWh}
              onChange={(e) => setAnnualKWh(unit === "kWh" ? +e.target.value : (+e.target.value) * 1000)}
              className="bg-[var(--bg-2)] border-[var(--line)] text-[var(--text)] text-sm"
            />
          </div>
          <div>
            <Label className="text-[10px] font-semibold text-[var(--text-2)] uppercase tracking-wider mb-2 block">Moc umowna (kW)</Label>
            <Input
              type="number"
              value={power}
              onChange={(e) => setPower(+e.target.value)}
              className="bg-[var(--bg-2)] border-[var(--line)] text-[var(--text)] text-sm"
            />
          </div>
          <div>
            <Label className="text-[10px] font-semibold text-[var(--text-2)] uppercase tracking-wider mb-2 block">Taryfa</Label>
            <select
              value={selectedTariff}
              onChange={(e) => setSelectedTariff(e.target.value as TariffCode)}
              className="bg-[var(--bg-2)] border-[var(--line)] text-[var(--text)] mt-1 px-2 py-1.5 rounded-md text-sm w-full"
            >
              {refTariffs.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="mb-4 grid gap-3 rounded-xl border border-[var(--line)] bg-[var(--bg-3)]/40 p-4 md:grid-cols-2">
          <div>
            <div className="text-[10px] uppercase text-[var(--text-3)]">Najtańszy operator</div>
            <div className="text-lg font-bold text-[var(--good)]">{cheapest.fullName}</div>
            <div className="text-xs text-[var(--text-3)]">{cheapest.cost.toLocaleString("pl-PL")} zł/rok</div>
          </div>
          <div>
            <div className="text-[10px] uppercase text-[var(--text-3)]">Potencjalna oszczędność</div>
            <div className="text-lg font-bold text-[var(--brand)]">{savings.toLocaleString("pl-PL")} zł</div>
            <div className="text-xs text-[var(--text-3)]">Najdroższy: {mostExpensive.fullName}</div>
          </div>
        </div>

        <div className="mb-4">
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData} margin={{ left: 0, right: 60, top: 0, bottom: 0 }}>
              <XAxis 
                dataKey="name" 
                tick={{ fontSize: 10, fill: 'var(--text-2)' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis hide />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'var(--bg-2)', 
                  border: '1px solid var(--line)',
                  borderRadius: '8px',
                  fontSize: '11px',
                }}
                formatter={(value: number) => value.toLocaleString("pl-PL") + " zł"}
              />
              <Bar dataKey="value" radius={[0, 6, 6, 0]} label={{ position: 'right', formatter: v => `${v.toLocaleString("pl-PL")} zł`, fontSize: 10, fill: 'var(--text-2)' }}>
                {chartData.map((entry, i) => (
                  <Cell
                    key={i}
                    fill={entry.isCheapest ? 'var(--good)' : 'var(--text-3)'}
                    opacity={entry.isCheapest ? 1 : 0.6}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="space-y-2">
          <div className="text-[10px] font-semibold text-[var(--text-2)] uppercase tracking-wider mb-2">Szczegółowe zestawienie</div>
          {sortedOsd.map((osd, i) => (
            <div
              key={osd.name}
              className="flex items-center justify-between gap-4 rounded-lg border border-[var(--line)] bg-[var(--bg-3)]/40 p-3"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary/60 text-[var(--brand)] font-bold text-xs">
                  {i + 1}
                </div>
                <div>
                  <div className="text-sm font-semibold">{osd.fullName}</div>
                  <div className="text-[10px] text-[var(--text-3)]">{osd.region}</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="text-sm font-semibold">{osd.cost.toLocaleString("pl-PL")} zł</div>
                {i === 0 && (
                  <div className="flex items-center gap-1 rounded-full bg-[var(--good)]/15 px-2 py-0.5 text-[10px] font-semibold text-[var(--good)]">
                    <TrendingDown className="h-3 w-3" />
                    Najtańszy
                  </div>
                )}
                {i === sortedOsd.length - 1 && i > 0 && (
                  <div className="flex items-center gap-1 rounded-full bg-[var(--warn)]/15 px-2 py-0.5 text-[10px] font-semibold text-[var(--warn)]">
                    <TrendingUp className="h-3 w-3" />
                    Najdroższy
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
