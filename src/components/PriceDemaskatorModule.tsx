import { useState, useMemo, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Shield, AlertTriangle, Eye, TrendingUp } from "lucide-react";
import { getUserData, getUnit } from "@/lib/userData";

const MARKET_BENCHMARKS = {
  tgeBase2026: 375.20,
  avgKcMarket: 55,
  avgOpust: 2.5,
  minCenaRynkowa: 410,
  maxCenaRynkowa: 520,
  avgCenaRynkowa: 455,
};

export default function PriceDemaskatorModule() {
  const userData = getUserData();
  const [unit, setUnit] = useState(getUnit());
  const [cenaFaktury, setCenaFaktury] = useState(540);
  const [wolumen, setWolumen] = useState(userData.annualKWh / 1000);
  const [typUmowy, setTypUmowy] = useState<"stala" | "spot">("stala");
  const [deklarowanyKc, setDeklarowanyKc] = useState(65);

  useEffect(() => {
    const handleStorageChange = () => {
      setUnit(getUnit());
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const displayWolumen = unit === "kWh" ? userData.annualKWh : userData.annualKWh / 1000;

  const analysis = useMemo(() => {
    const rynkowaCena = typUmowy === "spot"
      ? MARKET_BENCHMARKS.tgeBase2026 + MARKET_BENCHMARKS.avgKcMarket
      : MARKET_BENCHMARKS.avgCenaRynkowa;

    const nadwyzka = cenaFaktury - rynkowaCena;
    const nadwyzkaPercent = (nadwyzka / rynkowaCena) * 100;
    const roczneNadplacie = nadwyzka * wolumen;

    const ukrytaMarza = cenaFaktury - MARKET_BENCHMARKS.tgeBase2026;
    const deklarowanaMarza = deklarowanyKc;
    const roznicaMarzy = ukrytaMarza - deklarowanaMarza;

    let ratingColor = "text-accent";
    let ratingBg = "glass";
    let ratingText = "Cena uczciwa";
    let ratingIcon = "✅";

    if (nadwyzkaPercent > 20) {
      ratingColor = "text-destructive";
      ratingBg = "glass";
      ratingText = "ALARM — drastyczne zawyżenie!";
      ratingIcon = "🚨";
    } else if (nadwyzkaPercent > 10) {
      ratingColor = "text-warn";
      ratingBg = "glass";
      ratingText = "Podejrzane zawyżenie ceny";
      ratingIcon = "⚠️";
    } else if (nadwyzkaPercent > 3) {
      ratingColor = "text-primary";
      ratingBg = "glass";
      ratingText = "Lekko powyżej rynku";
      ratingIcon = "🔍";
    }

    return {
      rynkowaCena: Math.round(rynkowaCena),
      nadwyzka: Math.round(nadwyzka),
      nadwyzkaPercent: nadwyzkaPercent.toFixed(1),
      roczneNadplacie: Math.round(roczneNadplacie),
      ukrytaMarza: Math.round(ukrytaMarza),
      roznicaMarzy: Math.round(roznicaMarzy),
      ratingColor,
      ratingBg,
      ratingText,
      ratingIcon,
    };
  }, [cenaFaktury, wolumen, typUmowy, deklarowanyKc]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="glass">
        <CardContent className="py-3 px-4 flex items-start gap-3">
          🛡️
          <div>
            <div className="text-sm font-bold text-foreground">Demaskator Cen — Twój audytor marży sprzedawcy</div>
            <div className="text-xs text-muted-foreground mt-1">
              Porównujemy Twoją cenę z aktualnymi benchmarkami rynkowymi TGE i ofertami konkurencji. 
              Sprawdź, czy Twój sprzedawca nie zawyża marży ponad normę rynkową.
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Inputs */}
        <Card className="glass">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-2">
              👁️ Dane z Twojej umowy
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Typ umowy</Label>
              <select
                value={typUmowy}
                onChange={(e) => setTypUmowy(e.target.value as "stala" | "spot")}
                className="w-full mt-1 bg-secondary border border-border text-foreground rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-primary focus:border-transparent"
              >
                <option value="stala">Cena stała (fixed)</option>
                <option value="spot">Cena zmienna (SPOT)</option>
              </select>
            </div>
            <div>
              <Label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Cena z faktury / umowy</Label>
              <div className="relative mt-1">
                <Input type="number" value={cenaFaktury} onChange={(e) => setCenaFaktury(Number(e.target.value) || 0)} className="bg-secondary border-border text-foreground pr-14" step={5} />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground font-mono">zł/MWh</span>
              </div>
            </div>
            <div>
              <Label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Roczny wolumen</Label>
              <div className="relative mt-1">
                <Input type="number" value={displayWolumen} onChange={(e) => setWolumen(unit === "kWh" ? (Number(e.target.value) || 0) / 1000 : Number(e.target.value) || 0)} className="bg-secondary border-border text-foreground pr-14" step={5} />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground font-mono">{unit}/rok</span>
              </div>
            </div>
            <div>
              <Label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Deklarowana marża KC</Label>
              <div className="relative mt-1">
                <Input type="number" value={deklarowanyKc} onChange={(e) => setDeklarowanyKc(Number(e.target.value) || 0)} className="bg-secondary border-border text-foreground pr-14" step={5} />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground font-mono">zł/MWh</span>
              </div>
            </div>

            {/* Market reference */}
            <div className="bg-secondary/40 border border-border rounded-lg p-3">
              <div className="text-[9px] text-muted-foreground uppercase font-semibold mb-2">Benchmarki rynkowe 2026</div>
              <div className="space-y-1 text-[10px]">
                <div className="flex justify-between text-muted-foreground">
                  <span>TGeBase średnia:</span>
                  <span className="text-foreground font-mono">{MARKET_BENCHMARKS.tgeBase2026} zł/MWh</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Śr. marża rynkowa:</span>
                  <span className="text-foreground font-mono">{MARKET_BENCHMARKS.avgKcMarket} zł/MWh</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Cena stała (zakres):</span>
                  <span className="text-foreground font-mono">{MARKET_BENCHMARKS.minCenaRynkowa}–{MARKET_BENCHMARKS.maxCenaRynkowa}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Results */}
        <Card className="glass lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-2">
              ⚠️ Wynik analizy marży
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Rating */}
            <div className={`p-4 rounded-lg border ${analysis.ratingBg}`}>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-lg">{analysis.ratingIcon}</span>
                <span className={`font-bold text-sm ${analysis.ratingColor}`}>{analysis.ratingText}</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Twoja cena {cenaFaktury} zł/MWh jest o <strong className={analysis.ratingColor}>{analysis.nadwyzka} zł/MWh ({analysis.nadwyzkaPercent}%)</strong> {Number(analysis.nadwyzkaPercent) >= 0 ? "powyżej" : "poniżej"} benchmarku rynkowego ({analysis.rynkowaCena} zł/MWh).
              </p>
            </div>

            {/* Key metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-secondary/40 border border-border rounded-lg p-3">
                <div className="text-[9px] text-muted-foreground uppercase font-semibold">Cena rynkowa</div>
                <div className="text-lg font-bold text-primary mt-1">{analysis.rynkowaCena}</div>
                <div className="text-[10px] text-muted-foreground">zł/MWh</div>
              </div>
              <div className="bg-secondary/40 border border-border rounded-lg p-3">
                <div className="text-[9px] text-muted-foreground uppercase font-semibold">Ukryta marża</div>
                <div className="text-lg font-bold text-warn mt-1">{analysis.ukrytaMarza}</div>
                <div className="text-[10px] text-muted-foreground">zł/MWh</div>
              </div>
              <div className="bg-secondary/40 border border-border rounded-lg p-3">
                <div className="text-[9px] text-muted-foreground uppercase font-semibold">Różnica vs dekl.</div>
                <div className={`text-lg font-bold mt-1 ${analysis.roznicaMarzy > 0 ? "text-destructive" : "text-accent"}`}>
                  {analysis.roznicaMarzy > 0 ? "+" : ""}{analysis.roznicaMarzy}
                </div>
                <div className="text-[10px] text-muted-foreground">zł/MWh</div>
              </div>
              <div className="bg-secondary/40 border border-border rounded-lg p-3">
                <div className="text-[9px] text-muted-foreground uppercase font-semibold">Nadpłata roczna</div>
                <div className={`text-lg font-bold mt-1 ${analysis.roczneNadplacie > 0 ? "text-destructive" : "text-accent"}`}>
                  {analysis.roczneNadplacie > 0 ? "" : ""}{analysis.roczneNadplacie.toLocaleString("pl-PL")}
                </div>
                <div className="text-[10px] text-muted-foreground">zł/rok</div>
              </div>
            </div>

            {/* Margin breakdown */}
            <div className="bg-secondary/40 border border-border rounded-lg p-4">
              <div className="text-[10px] text-muted-foreground uppercase font-semibold tracking-wider mb-3 flex items-center gap-1">
                📈 Dekompozycja ceny
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Baza TGE (hurtowa)</span>
                  <div className="flex items-center gap-2">
                    <div className="w-32 h-2 bg-secondary rounded-full overflow-hidden">
                      <div className="h-full bg-primary rounded-full" style={{ width: `${(MARKET_BENCHMARKS.tgeBase2026 / cenaFaktury) * 100}%` }} />
                    </div>
                    <span className="text-xs text-foreground font-mono w-16 text-right">{MARKET_BENCHMARKS.tgeBase2026}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Marża deklarowana (KC)</span>
                  <div className="flex items-center gap-2">
                    <div className="w-32 h-2 bg-secondary rounded-full overflow-hidden">
                      <div className="h-full bg-warn rounded-full" style={{ width: `${(deklarowanyKc / cenaFaktury) * 100}%` }} />
                    </div>
                    <span className="text-xs text-foreground font-mono w-16 text-right">{deklarowanyKc}</span>
                  </div>
                </div>
                {analysis.roznicaMarzy > 0 && (
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-destructive font-semibold">Ukryta nadwyżka ⚠️</span>
                    <div className="flex items-center gap-2">
                      <div className="w-32 h-2 bg-secondary rounded-full overflow-hidden">
                        <div className="h-full bg-destructive rounded-full" style={{ width: `${(analysis.roznicaMarzy / cenaFaktury) * 100}%` }} />
                      </div>
                      <span className="text-xs text-destructive font-mono w-16 text-right">{analysis.roznicaMarzy}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Recommendation */}
            <div className="bg-primary/10 border border-primary/30 rounded-lg p-3">
              <div className="text-[10px] text-primary uppercase font-semibold mb-1">💡 Rekomendacja</div>
              <p className="text-xs text-foreground">
                {Number(analysis.nadwyzkaPercent) > 10
                  ? "Natychmiast renegocjuj umowę lub zmień sprzedawcę. Twoja cena znacząco przekracza normy rynkowe. Rozważ przejście na SPOT z niskim KC."
                  : Number(analysis.nadwyzkaPercent) > 3
                  ? "Poproś sprzedawcę o wyjaśnienie składników ceny. Porównaj z 2-3 ofertami konkurencji."
                  : "Twoja cena mieści się w normie rynkowej. Monitoruj ją kwartalnie."}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}