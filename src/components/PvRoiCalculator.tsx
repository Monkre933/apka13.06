import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Sun, TrendingUp, Calculator, Zap } from "lucide-react";

export function PvRoiCalculator() {
  const [systemSize, setSystemSize] = useState(10); // kWp
  const [systemCost, setSystemCost] = useState(25000); // PLN
  const [annualProduction, setAnnualProduction] = useState(1000); // kWh/kWp
  const [electricityPrice, setElectricityPrice] = useState(0.80); // PLN/kWh
  const [selfConsumption, setSelfConsumption] = useState(30); // %

  const totalProduction = systemSize * annualProduction;
  const selfConsumedEnergy = totalProduction * (selfConsumption / 100);
  const exportedEnergy = totalProduction - selfConsumedEnergy;
  
  // Zakładamy 0.4 PLN/kWh za eksport (uproszczone)
  const exportPrice = 0.4;
  
  const annualSavings = (selfConsumedEnergy * electricityPrice) + (exportedEnergy * exportPrice);
  const paybackYears = systemCost / annualSavings;
  const roi25Years = (annualSavings * 25) - systemCost;
  const roiPercentage = ((annualSavings / systemCost) * 100).toFixed(1);

  return (
    <Card className="bg-[var(--bg-2)]/90 border-[var(--line)]">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold text-[var(--text)] flex items-center gap-2">
          <Calculator className="w-4 h-4 text-[var(--brand)]" />
          Kalkulator ROI fotowoltaiki
        </CardTitle>
        <p className="-mt-2 text-[12px] text-[var(--text-3)]">
          Oblicz zwrot z inwestycji w instalację PV
        </p>
      </CardHeader>
      <CardContent>
        <div className="mb-4 grid gap-3 rounded-xl border border-[var(--line)] bg-[var(--bg-3)]/40 p-4 md:grid-cols-2">
          <div>
            <Label className="text-[10px] font-semibold text-[var(--text-2)] uppercase tracking-wider mb-2 block">
              Moc instalacji (kWp)
            </Label>
            <div className="flex items-center gap-2">
              <Slider
                value={[systemSize]}
                onValueChange={(v) => setSystemSize(v[0])}
                min={3}
                max={50}
                step={1}
                className="flex-1"
              />
              <Input
                type="number"
                value={systemSize}
                onChange={(e) => setSystemSize(+e.target.value)}
                className="w-20 bg-[var(--bg-2)] border-[var(--line)] text-[var(--text)] text-sm"
              />
            </div>
          </div>
          <div>
            <Label className="text-[10px] font-semibold text-[var(--text-2)] uppercase tracking-wider mb-2 block">
              Koszt instalacji (PLN)
            </Label>
            <Input
              type="number"
              value={systemCost}
              onChange={(e) => setSystemCost(+e.target.value)}
              className="bg-[var(--bg-2)] border-[var(--line)] text-[var(--text)] text-sm"
            />
          </div>
          <div>
            <Label className="text-[10px] font-semibold text-[var(--text-2)] uppercase tracking-wider mb-2 block">
              Produkcja roczna (kWh/kWp)
            </Label>
            <Input
              type="number"
              value={annualProduction}
              onChange={(e) => setAnnualProduction(+e.target.value)}
              className="bg-[var(--bg-2)] border-[var(--line)] text-[var(--text)] text-sm"
            />
          </div>
          <div>
            <Label className="text-[10px] font-semibold text-[var(--text-2)] uppercase tracking-wider mb-2 block">
              Cena energii (PLN/kWh)
            </Label>
            <Input
              type="number"
              step="0.01"
              value={electricityPrice}
              onChange={(e) => setElectricityPrice(+e.target.value)}
              className="bg-[var(--bg-2)] border-[var(--line)] text-[var(--text)] text-sm"
            />
          </div>
          <div className="md:col-span-2">
            <Label className="text-[10px] font-semibold text-[var(--text-2)] uppercase tracking-wider mb-2 block">
              Autokonsumpcja: {selfConsumption}%
            </Label>
            <Slider
              value={[selfConsumption]}
              onValueChange={(v) => setSelfConsumption(v[0])}
              min={10}
              max={80}
              step={5}
            />
          </div>
        </div>

        <div className="mb-4 grid gap-3 rounded-xl border border-[var(--line)] bg-[var(--bg-3)]/40 p-4 md:grid-cols-4">
          <div>
            <div className="flex items-center gap-1 text-[10px] uppercase text-[var(--text-3)] mb-1">
              <Sun className="h-3 w-3" />
              Produkcja roczna
            </div>
            <div className="text-lg font-bold text-[var(--text)]">{totalProduction.toLocaleString("pl-PL")} kWh</div>
          </div>
          <div>
            <div className="flex items-center gap-1 text-[10px] uppercase text-[var(--text-3)] mb-1">
              <Zap className="h-3 w-3" />
              Oszczędność roczna
            </div>
            <div className="text-lg font-bold text-[var(--good)]">{annualSavings.toLocaleString("pl-PL")} zł</div>
          </div>
          <div>
            <div className="flex items-center gap-1 text-[10px] uppercase text-[var(--text-3)] mb-1">
              <TrendingUp className="h-3 w-3" />
              Zwrot inwestycji
            </div>
            <div className="text-lg font-bold text-[var(--brand)]">{paybackYears.toFixed(1)} lat</div>
          </div>
          <div>
            <div className="text-[10px] uppercase text-[var(--text-3)] mb-1">ROI (25 lat)</div>
            <div className={`text-lg font-bold ${roi25Years > 0 ? "text-[var(--good)]" : "text-[var(--warn)]"}`}>
              {roi25Years.toLocaleString("pl-PL")} zł
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-[10px] font-semibold text-[var(--text-2)] uppercase tracking-wider mb-2">Szczegółowe zestawienie</div>
          <div className="grid gap-2 text-xs">
            <div className="flex items-center justify-between p-2 rounded-lg bg-[var(--bg-3)]/40">
              <span className="text-[var(--text-2)]">Energia autokonsumowana</span>
              <span className="font-semibold">{selfConsumedEnergy.toLocaleString("pl-PL")} kWh</span>
            </div>
            <div className="flex items-center justify-between p-2 rounded-lg bg-[var(--bg-3)]/40">
              <span className="text-[var(--text-2)]">Energia wyeksportowana</span>
              <span className="font-semibold">{exportedEnergy.toLocaleString("pl-PL")} kWh</span>
            </div>
            <div className="flex items-center justify-between p-2 rounded-lg bg-[var(--bg-3)]/40">
              <span className="text-[var(--text-2)]">Oszczędność z autokonsumpcji</span>
              <span className="font-semibold text-[var(--good)]">{(selfConsumedEnergy * electricityPrice).toLocaleString("pl-PL")} zł</span>
            </div>
            <div className="flex items-center justify-between p-2 rounded-lg bg-[var(--bg-3)]/40">
              <span className="text-[var(--text-2)]">Przychód z eksportu</span>
              <span className="font-semibold text-[var(--good)]">{(exportedEnergy * exportPrice).toLocaleString("pl-PL")} zł</span>
            </div>
            <div className="flex items-center justify-between p-2 rounded-lg bg-[var(--bg-3)]/40">
              <span className="text-[var(--text-2)]">Roczny zwrot z inwestycji</span>
              <span className="font-semibold text-[var(--brand)]">{roiPercentage}%</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
