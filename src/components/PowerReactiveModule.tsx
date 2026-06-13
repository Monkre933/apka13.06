import { useState, useMemo, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Gauge, Battery, AlertTriangle, CheckCircle2 } from "lucide-react";
import { getUserData, getUnit } from "@/lib/userData";

export default function PowerReactiveModule() {
  const userData = getUserData();
  const [unit, setUnit] = useState(getUnit());
  // Contracted Power
  const [mocUmowna, setMocUmowna] = useState(userData.power);
  const [mocSzczytowa, setMocSzczytowa] = useState(userData.power * 0.85);
  const [stawkaPrzekroczenia, setStawkaPrzekroczenia] = useState(28.50);
  const [stawkaSieciowa, setStawkaSieciowa] = useState(18.72);

  // Reactive Energy
  const [energiaCzynna, setEnergiaCzynna] = useState(userData.annualKWh / 12);
  const [cosfi, setCosfi] = useState(0.78);
  const [stawkaReaktywna, setStawkaReaktywna] = useState(0.1194);
  const [kosztKompensacji, setKosztKompensacji] = useState(25000);

  useEffect(() => {
    const handleStorageChange = () => {
      setUnit(getUnit());
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const displayEnergiaCzynna = unit === "kWh" ? energiaCzynna : energiaCzynna / 1000;

  // Power calculations
  const powerCalc = useMemo(() => {
    const zapas = mocUmowna - mocSzczytowa;
    const zapasPercent = (zapas / mocUmowna) * 100;
    const nadmiarowyKoszt = zapas * stawkaSieciowa * 12;
    const optymalnaMoc = Math.ceil(mocSzczytowa * 1.1);
    const oszczednosc = (mocUmowna - optymalnaMoc) * stawkaSieciowa * 12;
    const ryzykoKary = mocSzczytowa > mocUmowna;
    const karaRoczna = ryzykoKary ? (mocSzczytowa - mocUmowna) * stawkaPrzekroczenia * 12 : 0;

    return {
      zapas,
      zapasPercent,
      nadmiarowyKoszt,
      optymalnaMoc,
      oszczednosc,
      ryzykoKary,
      karaRoczna,
      status: zapasPercent > 30 ? "za_wysoka" : zapasPercent < 5 ? "za_niska" : "optymalna",
    };
  }, [mocUmowna, mocSzczytowa, stawkaPrzekroczenia, stawkaSieciowa]);

  // Reactive calculations
  const reactiveCalc = useMemo(() => {
    const tanfi = Math.sqrt(1 / (cosfi * cosfi) - 1);
    const energiaReaktywna = energiaCzynna * tanfi;
    const limitBezplatny = energiaCzynna * 0.4;
    const nadwyzka = Math.max(0, energiaReaktywna - limitBezplatny);
    const rocznaKara = nadwyzka * stawkaReaktywna;
    const roi = rocznaKara > 0 ? kosztKompensacji / rocznaKara : Infinity;
    const oszczednosc5lat = rocznaKara * 5 - kosztKompensacji;

    return {
      tanfi,
      energiaReaktywna: Math.round(energiaReaktywna),
      limitBezplatny: Math.round(limitBezplatny),
      nadwyzka: Math.round(nadwyzka),
      rocznaKara: Math.round(rocznaKara),
      roi: roi === Infinity ? "∞" : roi.toFixed(1),
      oszczednosc5lat: Math.round(oszczednosc5lat),
      oplacalny: roi <= 3,
    };
  }, [energiaCzynna, cosfi, stawkaReaktywna, kosztKompensacji]);

  return (
    <div className="space-y-6">
      {/* CONTRACTED POWER SECTION */}
      <div>
        <h3 className="text-lg font-bold text-foreground flex items-center gap-2 mb-4">
          🔧 Audyt Mocy Umownej
        </h3>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Inputs */}
          <Card className="glass">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-foreground">Parametry mocy</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <Label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Moc umowna</Label>
                <div className="relative mt-1">
                  <Input type="number" value={mocUmowna} onChange={(e) => setMocUmowna(Number(e.target.value) || 0)} step={5} />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground font-mono">kW</span>
                </div>
              </div>
              <div>
                <Label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Moc szczytowa (15-min)</Label>
                <div className="relative mt-1">
                  <Input type="number" value={mocSzczytowa} onChange={(e) => setMocSzczytowa(Number(e.target.value) || 0)} step={1} />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground font-mono">kW</span>
                </div>
              </div>
              <div>
                <Label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Stawka sieciowa stała</Label>
                <div className="relative mt-1">
                  <Input type="number" value={stawkaSieciowa} onChange={(e) => setStawkaSieciowa(Number(e.target.value) || 0)} step={0.1} />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground font-mono">zł/kW/m</span>
                </div>
              </div>
              <div>
                <Label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Kara za przekroczenie</Label>
                <div className="relative mt-1">
                  <Input type="number" value={stawkaPrzekroczenia} onChange={(e) => setStawkaPrzekroczenia(Number(e.target.value) || 0)} step={0.5} />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground font-mono">zł/kW/m</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Results */}
          <Card className="glass lg:col-span-2">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-foreground">Wynik analizy</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Status indicator */}
              <div className={`p-4 rounded-lg border glass ${
                powerCalc.status === "za_wysoka" ? "border-warn" :
                powerCalc.status === "za_niska" ? "border-destructive" :
                "border-accent"
              }`}>
                <div className="flex items-center gap-2 mb-2">
                  {powerCalc.status === "optymalna" ? (
                    <CheckCircle2 className="w-5 h-5 text-accent" />
                  ) : (
                    <AlertTriangle className={`w-5 h-5 ${powerCalc.status === "za_wysoka" ? "text-warn" : "text-destructive"}`} />
                  )}
                  <span className={`font-bold text-sm ${
                    powerCalc.status === "za_wysoka" ? "text-warn" :
                    powerCalc.status === "za_niska" ? "text-destructive" :
                    "text-accent"
                  }`}>
                    {powerCalc.status === "za_wysoka" ? "Moc umowna za wysoka!" :
                     powerCalc.status === "za_niska" ? "Ryzyko przekroczenia!" :
                     "Moc umowna optymalna"}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {powerCalc.status === "za_wysoka"
                    ? `Zapas ${powerCalc.zapasPercent.toFixed(0)}% (${powerCalc.zapas} kW) — przepłacasz za niewykorzystaną moc.`
                    : powerCalc.status === "za_niska"
                    ? `Szczyt ${mocSzczytowa} kW przekracza umowę ${mocUmowna} kW — grożą kary!`
                    : `Zapas ${powerCalc.zapasPercent.toFixed(0)}% — bezpieczny margines bez przepłacania.`}
                </p>
              </div>

              {/* Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="bg-secondary/40 border border-border rounded-lg p-3">
                  <div className="text-[9px] text-muted-foreground uppercase font-semibold">Zapas mocy</div>
                  <div className="text-lg font-bold text-foreground mt-1">{powerCalc.zapas} kW</div>
                  <div className="text-[10px] text-muted-foreground">{powerCalc.zapasPercent.toFixed(0)}%</div>
                </div>
                <div className="bg-secondary/40 border border-border rounded-lg p-3">
                  <div className="text-[9px] text-muted-foreground uppercase font-semibold">Optymalna moc</div>
                  <div className="text-lg font-bold text-primary mt-1">{powerCalc.optymalnaMoc} kW</div>
                  <div className="text-[10px] text-muted-foreground">+10% margines</div>
                </div>
                <div className="bg-secondary/40 border border-border rounded-lg p-3">
                  <div className="text-[9px] text-muted-foreground uppercase font-semibold">Potencjalna oszczędność</div>
                  <div className={`text-lg font-bold mt-1 ${powerCalc.oszczednosc > 0 ? "text-accent" : "text-muted-foreground"}`}>
                    {powerCalc.oszczednosc > 0 ? `${Math.round(powerCalc.oszczednosc).toLocaleString("pl-PL")} zł/rok` : "—"}
                  </div>
                </div>
              </div>

              {powerCalc.ryzykoKary && (
                <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-3">
                  <div className="text-xs text-destructive font-semibold">⚠️ Szacunkowa kara roczna: {Math.round(powerCalc.karaRoczna).toLocaleString("pl-PL")} zł</div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* REACTIVE ENERGY SECTION */}
      <div>
        <h3 className="text-lg font-bold text-foreground flex items-center gap-2 mb-4">
          🔋 Kompensacja Energii Biernej
        </h3>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Inputs */}
          <Card className="glass">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-foreground">Parametry instalacji</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <Label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Energia czynna roczna</Label>
                <div className="relative mt-1">
                  <Input type="number" value={displayEnergiaCzynna} onChange={(e) => setEnergiaCzynna(unit === "kWh" ? Number(e.target.value) || 0 : (Number(e.target.value) || 0) * 1000)} step={5} />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground font-mono">{unit}/rok</span>
                </div>
              </div>
              <div>
                <Label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Współczynnik cos φ</Label>
                <div className="relative mt-1">
                  <Input type="number" value={cosfi} onChange={(e) => setCosfi(Number(e.target.value) || 0)} step={0.01} min={0.5} max={1} />
                </div>
              </div>
              <div>
                <Label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Stawka za en. bierną</Label>
                <div className="relative mt-1">
                  <Input type="number" value={stawkaReaktywna} onChange={(e) => setStawkaReaktywna(Number(e.target.value) || 0)} step={0.01} />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground font-mono">zł/kvarh</span>
                </div>
              </div>
              <div>
                <Label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Koszt baterii kondensatorów</Label>
                <div className="relative mt-1">
                  <Input type="number" value={kosztKompensacji} onChange={(e) => setKosztKompensacji(Number(e.target.value) || 0)} step={1000} />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground font-mono">zł</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Results */}
          <Card className="glass lg:col-span-2">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-foreground">Analiza ROI kompensacji</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className={`p-4 rounded-lg border glass ${reactiveCalc.oplacalny ? "border-accent" : "border-border"}`}>
                <div className="flex items-center gap-2 mb-2">
                  {reactiveCalc.oplacalny ? (
                    <CheckCircle2 className="w-5 h-5 text-accent" />
                  ) : (
                    <AlertTriangle className="w-5 h-5 text-muted-foreground" />
                  )}
                  <span className={`font-bold text-sm ${reactiveCalc.oplacalny ? "text-accent" : "text-foreground"}`}>
                    {reactiveCalc.oplacalny ? "Kompensacja się opłaca!" : "Kompensacja nieopłacalna"}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {reactiveCalc.oplacalny
                    ? `Zwrot inwestycji w ${reactiveCalc.roi} lat. Oszczędność 5-letnia: ${reactiveCalc.oszczednosc5lat.toLocaleString("pl-PL")} zł netto.`
                    : `Przy obecnym cos φ = ${cosfi} kara jest zbyt niska, aby uzasadnić inwestycję.`}
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-secondary/40 border border-border rounded-lg p-3">
                  <div className="text-[9px] text-muted-foreground uppercase font-semibold">tg φ</div>
                  <div className="text-lg font-bold text-foreground mt-1">{reactiveCalc.tanfi.toFixed(2)}</div>
                  <div className="text-[10px] text-muted-foreground">limit: 0.40</div>
                </div>
                <div className="bg-secondary/40 border border-border rounded-lg p-3">
                  <div className="text-[9px] text-muted-foreground uppercase font-semibold">Nadwyżka</div>
                  <div className="text-lg font-bold text-warn mt-1">{reactiveCalc.nadwyzka.toLocaleString("pl-PL")}</div>
                  <div className="text-[10px] text-muted-foreground">kvarh/rok</div>
                </div>
                <div className="bg-secondary/40 border border-border rounded-lg p-3">
                  <div className="text-[9px] text-muted-foreground uppercase font-semibold">Kara roczna</div>
                  <div className="text-lg font-bold text-destructive mt-1">{reactiveCalc.rocznaKara.toLocaleString("pl-PL")} zł</div>
                </div>
                <div className="bg-secondary/40 border border-border rounded-lg p-3">
                  <div className="text-[9px] text-muted-foreground uppercase font-semibold">ROI</div>
                  <div className={`text-lg font-bold mt-1 ${reactiveCalc.oplacalny ? "text-accent" : "text-muted-foreground"}`}>{reactiveCalc.roi} lat</div>
                </div>
              </div>

              <div className="bg-secondary/40 border border-border rounded-lg p-3">
                <div className="text-[9px] text-muted-foreground uppercase font-semibold mb-1">Formuła</div>
                <code className="text-[11px] font-mono text-primary">
                  Nadwyżka = E_czynna × (tgφ − 0.4) = {energiaCzynna.toLocaleString("pl-PL")} × ({reactiveCalc.tanfi.toFixed(2)} − 0.40) = {reactiveCalc.nadwyzka.toLocaleString("pl-PL")} kvarh
                </code>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}