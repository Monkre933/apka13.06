import { useState, useMemo, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Clock, Zap, TrendingDown, Info, Moon, Users, Calculator, AlertTriangle } from "lucide-react";
import { capacityFee } from "@/data/osdRates";
import { getUserData, getUnit } from "@/lib/userData";
import { ShiftCostSimulator } from "@/components/ShiftCostSimulator";

const ZONES = [
  { id: "szczyt", name: "Szczyt (7:00–21:00 dni rob.)", multiplier: 1.0, color: "text-destructive", bg: "glass" },
  { id: "pozaszczyt", name: "Pozaszczyty (21:00–7:00 + weekendy)", multiplier: 0.0, color: "text-accent", bg: "glass" },
];

const CORRECTION_CATEGORIES = [
  { id: "K1", name: "K1 – różnica <5%", discount: 0.17, color: "text-accent", bg: "glass" },
  { id: "K2", name: "K2 – różnica 5-10%", discount: 0.50, color: "text-primary", bg: "glass" },
  { id: "K3", name: "K3 – różnica 10-15%", discount: 0.83, color: "text-warn", bg: "glass" },
  { id: "K4", name: "K4 – różnica >15%", discount: 1.00, color: "text-destructive", bg: "glass" },
];

const TIPS = [
  "Przenieś ładowanie magazynów energii na godziny nocne (21:00–7:00)",
  "Planuj procesy produkcyjne wymagające dużej mocy na weekendy",
  "Unikaj jednoczesnego uruchamiania wielu maszyn w szczycie",
  "Rozważ zmianowy system pracy z nocną zmianą produkcyjną",
  "Zainstaluj system zarządzania energią (EMS) do peak shaving",
];

export default function CapacityFeeModule() {
  const userData = getUserData();
  const [unit, setUnit] = useState(getUnit());
  const [zuzycieMiesieczne, setZuzycieMiesieczne] = useState(userData.annualKWh / 12);
  const [udzialSzczytu, setUdzialSzczytu] = useState(userData.share.peak + userData.share.day);
  const [celowySzczyt, setCelowySzczyt] = useState(40);

  useEffect(() => {
    const handleStorageChange = () => {
      setUnit(getUnit());
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const displayZuzycie = unit === "kWh" ? zuzycieMiesieczne : zuzycieMiesieczne / 1000;

  const calc = useMemo(() => {
    const roczneZuzycie = zuzycieMiesieczne * 12;
    const zuzycieSzczyt = roczneZuzycie * (udzialSzczytu / 100);
    const oplataMocowa = zuzycieSzczyt * capacityFee.rateMWh;

    const zuzycieSzczytCelowe = roczneZuzycie * (celowySzczyt / 100);
    const oplataCelowa = zuzycieSzczytCelowe * capacityFee.rateMWh;
    const oszczednosc = oplataMocowa - oplataCelowa;
    const redukcjaPercent = ((oplataMocowa - oplataCelowa) / oplataMocowa) * 100;

    return {
      roczneZuzycie,
      zuzycieSzczyt,
      oplataMocowa: Math.round(oplataMocowa),
      oplataCelowa: Math.round(oplataCelowa),
      oszczednosc: Math.round(oszczednosc),
      redukcjaPercent: redukcjaPercent.toFixed(1),
    };
  }, [zuzycieMiesieczne, udzialSzczytu, celowySzczyt]);

  return (
    <div className="space-y-6">
      {/* Info banner */}
      <Card className="glass">
        <CardContent className="py-3 px-4 flex items-start gap-3">
          <Info className="w-4 h-4 text-primary mt-0.5 shrink-0" />
          <div className="text-xs text-foreground">
            <strong>Opłata mocowa</strong> (od 2021) obciąża zużycie w godzinach szczytu (7:00–21:00 dni robocze). 
            Stawka 2026: <strong>{capacityFee.rateMWh} zł/MWh</strong> (wzrosła o 50%+ od 1.01.2026).
            Firma przypisywana jest do kategorii K1-K4 zależnie od profilu zużycia – K1 płaci tylko 17% stawki!
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Inputs */}
        <Card className="glass">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Clock className="w-4 h-4 text-warn" />
              Parametry zużycia
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Zużycie miesięczne</Label>
              <div className="relative mt-1">
                <Input type="number" value={displayZuzycie} onChange={(e) => setZuzycieMiesieczne(unit === "kWh" ? Number(e.target.value) || 0 : (Number(e.target.value) || 0) * 1000)} className="bg-secondary border-border text-foreground pr-14" step={0.5} />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground font-mono">{unit}/mies</span>
              </div>
            </div>
            <div>
              <Label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Obecny udział szczytu</Label>
              <div className="relative mt-1">
                <Input type="number" value={udzialSzczytu} onChange={(e) => setUdzialSzczytu(Number(e.target.value) || 0)} className="bg-secondary border-border text-foreground pr-8" min={10} max={100} />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground font-mono">%</span>
              </div>
            </div>
            <div>
              <Label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Docelowy udział szczytu</Label>
              <div className="relative mt-1">
                <Input type="number" value={celowySzczyt} onChange={(e) => setCelowySzczyt(Number(e.target.value) || 0)} className="bg-secondary border-border text-foreground pr-8" min={10} max={100} />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground font-mono">%</span>
              </div>
            </div>

            <div className="bg-secondary/40 border border-border rounded-lg p-3">
              <div className="text-[9px] text-muted-foreground uppercase font-semibold mb-1">Strefy opłaty mocowej</div>
              {ZONES.map((z) => (
                <div key={z.id} className={`flex items-center justify-between p-2 rounded mt-1 border ${z.bg}`}>
                  <span className="text-[10px] text-foreground">{z.name}</span>
                  <span className={`text-[10px] font-bold ${z.color}`}>{z.multiplier === 0 ? "DARMOWA" : `${capacityFee.rateMWh} zł/MWh`}</span>
                </div>
              ))}
            </div>

            <div className="bg-secondary/40 border border-border rounded-lg p-3">
              <div className="text-[9px] text-muted-foreground uppercase font-semibold mb-1">Kategorie korygujące (K1-K4)</div>
              <div className="space-y-1">
                {CORRECTION_CATEGORIES.map((cat) => (
                  <div key={cat.id} className={`flex items-center justify-between p-2 rounded border ${cat.bg}`}>
                    <span className="text-[10px] text-foreground">{cat.name}</span>
                    <span className={`text-[10px] font-bold ${cat.color}`}>{cat.discount * 100}% stawki</span>
                  </div>
                ))}
              </div>
              <div className="text-[9px] text-muted-foreground mt-2">
                Różnica = (szczyt - pozaszczyt) / całkowite zużycie
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Results */}
        <Card className="glass lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-2">
              <TrendingDown className="w-4 h-4 text-accent" />
              Symulacja oszczędności
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Comparison */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-4">
                <div className="text-[10px] text-destructive uppercase font-semibold tracking-wider">Obecna opłata mocowa</div>
                <div className="text-2xl font-bold text-destructive mt-2">{calc.oplataMocowa.toLocaleString("pl-PL")} zł<span className="text-xs font-normal text-muted-foreground">/rok</span></div>
                <div className="text-[10px] text-muted-foreground mt-1">Udział szczytu: {udzialSzczytu}%</div>
              </div>
              <div className="bg-accent/10 border border-accent/30 rounded-lg p-4">
                <div className="text-[10px] text-accent uppercase font-semibold tracking-wider">Po optymalizacji</div>
                <div className="text-2xl font-bold text-accent mt-2">{calc.oplataCelowa.toLocaleString("pl-PL")} zł<span className="text-xs font-normal text-muted-foreground">/rok</span></div>
                <div className="text-[10px] text-muted-foreground mt-1">Docelowy szczyt: {celowySzczyt}%</div>
              </div>
            </div>

            {/* Savings highlight */}
            {calc.oszczednosc > 0 && (
              <div className="bg-gradient-to-r from-accent/30 to-primary/20 border border-accent/30 rounded-lg p-4 flex items-center justify-between">
                <div>
                  <div className="text-[10px] text-accent uppercase font-semibold tracking-wider">Roczna oszczędność</div>
                  <div className="text-2xl font-bold text-money mt-1">{calc.oszczednosc.toLocaleString("pl-PL")} zł</div>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-accent">−{calc.redukcjaPercent}%</div>
                  <div className="text-[10px] text-muted-foreground">redukcja opłaty</div>
                </div>
              </div>
            )}

            {/* Tips */}
            <div>
              <div className="text-[10px] text-muted-foreground uppercase font-semibold tracking-wider mb-2 flex items-center gap-1">
                <Zap className="w-3 h-3" /> Rekomendacje optymalizacyjne
              </div>
              <div className="space-y-1.5">
                {TIPS.map((tip, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs text-foreground">
                    <span className="text-accent mt-0.5">✓</span>
                    <span>{tip}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* === Symulator przesunięcia produkcji: prąd vs koszt pracownika === */}
      <ShiftCostSimulator />
    </div>
  );
}