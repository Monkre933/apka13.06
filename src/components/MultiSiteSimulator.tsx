import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Trash2, Building2, TrendingUp, TrendingDown } from "lucide-react";
import type { OsdCode, TariffCode } from "@/data/osdTariffs";
import { OSD_LIST, COMMON_FEES } from "@/data/osdTariffs";
import { calcTariffCost, getTariffCandidates, findBestTariff, calculateSavings } from "@/lib/osdCalculator";
import { getUserData, getUnit } from "@/lib/userData";
import { useAuth } from "@/lib/auth";

interface Site {
  id: string;
  name: string;
  osd: OsdCode;
  currentTariff: TariffCode;
  annualKWh: number;
  power: number;
  share: { peak: number; day: number; weekend: number };
}

interface SiteResult {
  id: string;
  name: string;
  currentCost: number;
  bestCost: number;
  savings: number;
  savingsPct: number;
}

export function MultiSiteSimulator() {
  const userData = getUserData();
  const { isB2B } = useAuth();
  const segment = isB2B ? "business" : "residential";
  const [unit, setUnit] = useState(getUnit());
  const [sites, setSites] = useState<Site[]>([
    {
      id: "1",
      name: "Siedziba główna",
      osd: userData.osd as OsdCode,
      currentTariff: userData.currentTariff as TariffCode,
      annualKWh: userData.annualKWh,
      power: userData.power,
      share: userData.share,
    },
  ]);

  useEffect(() => {
    const handleStorageChange = () => {
      setUnit(getUnit());
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const displayAnnualKWh = unit === "kWh" ? userData.annualKWh : userData.annualKWh / 1000;

  const calculateSiteResults = (): SiteResult[] => {
    return sites.map(site => {
      const input = { osd: site.osd, annualKWh: site.annualKWh, power: site.power, share: site.share };
      const candidates = getTariffCandidates(site.power, site.annualKWh, segment, site.osd);
      const costs = candidates.map(c => ({ code: c, cost: calcTariffCost(c, input).total }));
      const best = costs.reduce((a, b) => (b.cost < a.cost ? b : a));
      const currentCost = calcTariffCost(site.currentTariff, input).total;
      const bestCost = best.cost;
      const savings = currentCost - bestCost;
      const savingsPct = currentCost > 0 ? (savings / currentCost) * 100 : 0;

      return {
        id: site.id,
        name: site.name,
        currentCost,
        bestCost,
        savings,
        savingsPct,
      };
    });
  };

  const results = calculateSiteResults();
  const totalCurrentCost = results.reduce((sum, r) => sum + r.currentCost, 0);
  const totalBestCost = results.reduce((sum, r) => sum + r.bestCost, 0);
  const totalSavings = totalCurrentCost - totalBestCost;
  const totalSavingsPct = totalCurrentCost > 0 ? (totalSavings / totalCurrentCost) * 100 : 0;

  const addSite = () => {
    const newId = (sites.length + 1).toString();
    setSites([...sites, {
      id: newId,
      name: `Lokalizacja ${newId}`,
      osd: "PGE",
      currentTariff: "C11",
      annualKWh: 30000,
      power: 20,
      share: { peak: 20, day: 75, weekend: 25 },
    }]);
  };

  const removeSite = (id: string) => {
    setSites(sites.filter(s => s.id !== id));
  };

  const updateSite = (id: string, field: keyof Site, value: any) => {
    setSites(sites.map(s => s.id === id ? { ...s, [field]: value } : s));
  };

  return (
    <Card className="bg-[var(--bg-2)]/90 border-[var(--line)]">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold text-[var(--text)] flex items-center gap-2">
            <Building2 className="w-4 h-4 text-[var(--brand)]" />
            Multi-site symulator
          </CardTitle>
          <button
            onClick={addSite}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--bg-3)]/40 px-2.5 py-1 text-[10px] font-semibold text-[var(--text-3)] hover:border-[var(--brand)]/50 hover:text-[var(--brand)] transition"
          >
            <Plus className="h-3 w-3" /> Dodaj lokalizację
          </button>
        </div>
        <p className="-mt-2 text-[12px] text-[var(--text-3)]">
          Porównaj oszczędności dla wielu lokalizacji - idealne dla firm z wieloma oddziałami.
        </p>
      </CardHeader>
      <CardContent>
        <div className="mb-4 grid gap-3 rounded-xl border border-[var(--line)] bg-[var(--bg-3)]/40 p-4 md:grid-cols-3">
          <div>
            <div className="text-[10px] uppercase text-[var(--text-3)]">Całkowity koszt obecny</div>
            <div className="text-2xl font-bold text-[var(--text)]">{totalCurrentCost.toLocaleString("pl-PL")} zł</div>
          </div>
          <div>
            <div className="text-[10px] uppercase text-[var(--text-3)]">Całkowite oszczędności</div>
            <div className="text-2xl font-bold text-[var(--good)]">{totalSavings.toLocaleString("pl-PL")} zł</div>
          </div>
          <div>
            <div className="text-[10px] uppercase text-[var(--text-3)]">Potencjał oszczędności</div>
            <div className="text-2xl font-bold text-[var(--brand)]">{totalSavingsPct.toFixed(1)}%</div>
          </div>
        </div>

        <div className="space-y-3">
          {sites.map(site => {
            const result = results.find(r => r.id === site.id);
            return (
              <div key={site.id} className="rounded-xl border border-[var(--line)] bg-[var(--bg-3)]/40 p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
                    <div>
                      <Label className="text-[10px] font-semibold text-[var(--text-2)] uppercase tracking-wider">Nazwa</Label>
                      <Input
                        value={site.name}
                        onChange={(e) => updateSite(site.id, "name", e.target.value)}
                        className="bg-[var(--bg-2)] border-[var(--line)] text-[var(--text)] mt-1 text-sm"
                      />
                    </div>
                    <div>
                      <Label className="text-[10px] font-semibold text-[var(--text-2)] uppercase tracking-wider">OSD</Label>
                      <select
                        value={site.osd}
                        onChange={(e) => updateSite(site.id, "osd", e.target.value)}
                        className="bg-[var(--bg-2)] border-[var(--line)] text-[var(--text)] mt-1 px-2 py-1.5 rounded-md text-sm w-full"
                      >
                        {OSD_LIST.map(o => <option key={o.code} value={o.code}>{o.code}</option>)}
                      </select>
                    </div>
                    <div>
                      <Label className="text-[10px] font-semibold text-[var(--text-2)] uppercase tracking-wider">Zużycie roczne ({unit})</Label>
                      <Input
                        type="number"
                        value={unit === "kWh" ? site.annualKWh : site.annualKWh / 1000}
                        onChange={(e) => updateSite(site.id, "annualKWh", unit === "kWh" ? +e.target.value : (+e.target.value) * 1000)}
                        className="bg-[var(--bg-2)] border-[var(--line)] text-[var(--text)] mt-1 text-sm"
                      />
                    </div>
                    <div>
                      <Label className="text-[10px] font-semibold text-[var(--text-2)] uppercase tracking-wider">Moc umowna</Label>
                      <Input
                        type="number"
                        value={site.power}
                        onChange={(e) => updateSite(site.id, "power", +e.target.value)}
                        className="bg-[var(--bg-2)] border-[var(--line)] text-[var(--text)] mt-1 text-sm"
                      />
                    </div>
                    <div>
                      <Label className="text-[10px] font-semibold text-[var(--text-2)] uppercase tracking-wider">Udział szczytu</Label>
                      <Input
                        type="number"
                        value={site.share.peak}
                        onChange={(e) => updateSite(site.id, "share", { ...site.share, peak: +e.target.value })}
                        className="bg-[var(--bg-2)] border-[var(--line)] text-[var(--text)] mt-1 text-sm"
                      />
                    </div>
                    <div className="flex items-end">
                      <button
                        onClick={() => removeSite(site.id)}
                        className="w-full rounded-lg border border-[var(--warn)]/30 bg-[var(--warn)]/5 px-3 py-2 text-sm font-semibold text-[var(--warn)] hover:bg-[var(--warn)]/10 transition"
                      >
                        <Trash2 className="h-4 w-4 mx-auto" />
                      </button>
                    </div>
                  </div>
                  {result && (
                    <div className="min-w-[200px] rounded-lg border border-[var(--line)] bg-[var(--bg-2)] p-3">
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-[10px] uppercase text-[var(--text-3)]">Obecna taryfa</span>
                        <span className="text-sm font-semibold">{site.currentTariff}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-[10px] uppercase text-[var(--text-3)]">Koszt obecny</span>
                        <span className="text-sm font-semibold">{result.currentCost.toLocaleString("pl-PL")} zł</span>
                      </div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-[10px] uppercase text-[var(--text-3)]">Koszt optymalny</span>
                        <span className="text-sm font-semibold text-[var(--good)]">{result.bestCost.toLocaleString("pl-PL")} zł</span>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--line)]">
                        <span className="text-[10px] uppercase text-[var(--text-3)]">Oszczędność</span>
                        <span className={`text-sm font-bold ${result.savings > 0 ? "text-[var(--good)]" : "text-[var(--text-3)]"}`}>
                          {result.savings > 0 ? (
                            <>
                              <TrendingDown className="inline h-3 w-3 mr-1" />
                              {result.savings.toLocaleString("pl-PL")} zł
                            </>
                          ) : (
                            <>
                              <TrendingUp className="inline h-3 w-3 mr-1" />
                              0 zł
                            </>
                          )}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
