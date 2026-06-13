import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Moon,
  Sun,
  Users,
  Calculator,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Info,
  Zap,
} from "lucide-react";
import { capacityFee } from "@/data/osdRates";

/**
 * KILL BILL — Symulator przesunięcia produkcji
 * Zestawia oszczędność na rachunku za prąd (uniknięta opłata mocowa
 * + niższa stawka strefy nocnej/weekendowej) z dodatkowym kosztem
 * pracowniczym wynikającym z Kodeksu Pracy.
 *
 * Założenia prawne (PL, stan 2026):
 *  - Praca w porze nocnej (21:00–7:00): dodatek 20% stawki godzinowej z
 *    minimalnego wynagrodzenia ≈ 6,01 zł brutto/h.
 *  - Praca w niedzielę / święto BEZ dnia wolnego: dodatek 100% stawki.
 *  - Praca w sobotę (planowana, z odbiorem dnia wolnego): bez dodatku.
 *  - Pracodawca dodatkowo płaci ~20,5% narzutu (ZUS, FP, FGŚP itd.).
 */

const NIGHT_BONUS_PLN_PER_H = 6.01; // dodatek nocny 2026 (uśredniony)
const EMPLOYER_OVERHEAD = 0.205; // narzut pracodawcy
const TARIFF_NIGHT_DELTA_PLN_PER_KWH_DEFAULT = 0.18; // typowa różnica strefa szczyt vs noc

type ShiftType = "night_weekday" | "saturday" | "sunday_planned" | "sunday_overtime";

const SHIFT_TYPES: { id: ShiftType; label: string; icon: typeof Moon; hint: string; bonusMul: number; nightBonus: boolean }[] = [
  {
    id: "night_weekday",
    label: "Noc w tygodniu (21:00–7:00)",
    icon: Moon,
    hint: "Dodatek nocny 20% (≈6,01 zł/h) + brak opłaty mocowej.",
    bonusMul: 0,
    nightBonus: true,
  },
  {
    id: "saturday",
    label: "Sobota (planowana zmiana)",
    icon: Sun,
    hint: "Bez dodatku (odbiór dnia wolnego). Brak opłaty mocowej.",
    bonusMul: 0,
    nightBonus: false,
  },
  {
    id: "sunday_planned",
    label: "Niedziela (planowana, z dniem wolnym)",
    icon: Sun,
    hint: "Bez dodatku stawkowego (oddanie dnia wolnego). Brak opłaty mocowej.",
    bonusMul: 0,
    nightBonus: false,
  },
  {
    id: "sunday_overtime",
    label: "Niedziela/święto BEZ dnia wolnego",
    icon: AlertTriangle,
    hint: "Dodatek 100% stawki godzinowej + brak opłaty mocowej.",
    bonusMul: 1.0,
    nightBonus: false,
  },
];

function fmt(n: number) {
  return Math.round(n).toLocaleString("pl-PL");
}

export function ShiftCostSimulator() {
  // INPUTS
  const [hoursPerMonth, setHoursPerMonth] = useState(100);
  const [machinePowerKW, setMachinePowerKW] = useState(30);
  const [machines, setMachines] = useState(1);
  const [workers, setWorkers] = useState(2);
  const [hourlyRate, setHourlyRate] = useState(35);
  const [tariffDelta, setTariffDelta] = useState(TARIFF_NIGHT_DELTA_PLN_PER_KWH_DEFAULT);
  const [shift, setShift] = useState<ShiftType>("night_weekday");

  const calc = useMemo(() => {
    const cfg = SHIFT_TYPES.find((s) => s.id === shift)!;
    // ENERGIA
    const kWhMonth = hoursPerMonth * machinePowerKW * machines;
    const mWhMonth = kWhMonth / 1000;
    // Oszczędność: opłata mocowa (zł/MWh) + delta strefy (zł/kWh)
    const capacitySaving = mWhMonth * capacityFee.rateMWh;
    const tariffSaving = kWhMonth * tariffDelta;
    const energySaving = capacitySaving + tariffSaving;

    // KOSZTY PRACOWNIKA
    const basePayroll = hoursPerMonth * workers * hourlyRate;
    const surchargePerH =
      hourlyRate * cfg.bonusMul + (cfg.nightBonus ? NIGHT_BONUS_PLN_PER_H : 0);
    const grossSurcharge = hoursPerMonth * workers * surchargePerH;
    // narzut pracodawcy liczymy od części „nowej / dodatkowej”
    // (zakładamy że bazowa wypłata i tak była ponoszona w innej zmianie –
    // pokażemy więc DELTĘ kosztu vs ta sama liczba godzin w dzień)
    const extraCost = grossSurcharge * (1 + EMPLOYER_OVERHEAD);

    // Wersja „full” – gdyby ktoś chciał całkowity koszt brutto
    const fullPayrollCost = (basePayroll + grossSurcharge) * (1 + EMPLOYER_OVERHEAD);

    const netGain = energySaving - extraCost;
    const annualGain = netGain * 12;
    const roiPerKWh = kWhMonth > 0 ? netGain / kWhMonth : 0;

    return {
      kWhMonth,
      mWhMonth,
      capacitySaving,
      tariffSaving,
      energySaving,
      extraCost,
      fullPayrollCost,
      netGain,
      annualGain,
      roiPerKWh,
      surchargePerH,
      cfg,
    };
  }, [hoursPerMonth, machinePowerKW, machines, workers, hourlyRate, tariffDelta, shift]);

  const positive = calc.netGain >= 0;

  return (
    <TooltipProvider delayDuration={150}>
      <Card className="glass border-[var(--brand)]/30">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-2">
            <Calculator className="w-4 h-4 text-[var(--brand)]" />
            Symulator przesunięcia produkcji — PRĄD vs PRACOWNIK
            <Tooltip>
              <TooltipTrigger asChild>
                <button type="button" className="text-muted-foreground hover:text-foreground">
                  <Info className="w-3.5 h-3.5" />
                </button>
              </TooltipTrigger>
              <TooltipContent className="max-w-sm text-xs leading-relaxed">
                Sprawdza, czy przeniesienie ciężaru produkcji na noc/weekend
                opłaca się po uwzględnieniu Kodeksu Pracy:
                <br />• Dodatek nocny (21:00–7:00): <b>+6,01 zł/h brutto</b> (20% min. krajowej).
                <br />• Niedziela bez dnia wolnego: <b>+100% stawki</b>.
                <br />• Sobota / niedziela planowana (z odbiorem): <b>bez dodatku</b>.
                <br />• Narzut pracodawcy (ZUS/FP/FGŚP): <b>~20,5%</b>.
                <br />Oszczędność = opłata mocowa ({capacityFee.rateMWh} zł/MWh) + delta taryfowa (zł/kWh).
              </TooltipContent>
            </Tooltip>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          {/* TYP ZMIANY */}
          <div>
            <Label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
              Wariant przesunięcia
            </Label>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 mt-2">
              {SHIFT_TYPES.map((s) => {
                const Icon = s.icon;
                const active = s.id === shift;
                return (
                  <Tooltip key={s.id}>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        onClick={() => setShift(s.id)}
                        className={`text-left rounded-lg border p-2.5 transition-all ${
                          active
                            ? "border-[var(--brand)] bg-[var(--brand)]/10"
                            : "border-border bg-secondary/40 hover:bg-secondary/70"
                        }`}
                      >
                        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-foreground">
                          <Icon className="w-3.5 h-3.5" />
                          {s.label}
                        </div>
                      </button>
                    </TooltipTrigger>
                    <TooltipContent className="max-w-xs text-xs">{s.hint}</TooltipContent>
                  </Tooltip>
                );
              })}
            </div>
          </div>

          {/* INPUTY */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            <Field label="Godziny przeniesione (miesięcznie)" suffix="h/mies">
              <Input
                type="number"
                value={hoursPerMonth}
                onFocus={(e) => e.currentTarget.select()}
                onChange={(e) => setHoursPerMonth(Number(e.target.value) || 0)}
                className="bg-secondary border-border text-foreground text-left"
              />
            </Field>
            <Field label="Moc maszyn (sumarycznie 1 szt.)" suffix="kW">
              <Input
                type="number"
                value={machinePowerKW}
                onFocus={(e) => e.currentTarget.select()}
                onChange={(e) => setMachinePowerKW(Number(e.target.value) || 0)}
                className="bg-secondary border-border text-foreground text-left"
              />
            </Field>
            <Field label="Liczba maszyn na zmianie" suffix="szt">
              <Input
                type="number"
                value={machines}
                onFocus={(e) => e.currentTarget.select()}
                onChange={(e) => setMachines(Number(e.target.value) || 0)}
                className="bg-secondary border-border text-foreground text-left"
              />
            </Field>
            <Field label="Liczba pracowników na zmianie" suffix="os.">
              <Input
                type="number"
                value={workers}
                onFocus={(e) => e.currentTarget.select()}
                onChange={(e) => setWorkers(Number(e.target.value) || 0)}
                className="bg-secondary border-border text-foreground text-left"
              />
            </Field>
            <Field label="Stawka pracownika BRUTTO" suffix="zł/h">
              <Input
                type="number"
                value={hourlyRate}
                onFocus={(e) => e.currentTarget.select()}
                onChange={(e) => setHourlyRate(Number(e.target.value) || 0)}
                className="bg-secondary border-border text-foreground text-left"
              />
            </Field>
            <div>
              <Label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                Δ taryfy (szczyt → noc/weekend): {tariffDelta.toFixed(2)} zł/kWh
              </Label>
              <Slider
                value={[tariffDelta]}
                min={0}
                max={0.6}
                step={0.01}
                onValueChange={(v) => setTariffDelta(v[0] ?? 0)}
                className="mt-3"
              />
              <p className="text-[10px] text-muted-foreground mt-1">
                Realna różnica ceny energii czynnej między strefą szczytową a nocną/weekendową.
              </p>
            </div>
          </div>

          {/* OUTPUT */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* Oszczędność prąd */}
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="bg-accent/10 border border-accent/30 rounded-lg p-4 cursor-help">
                  <div className="text-[10px] text-accent uppercase font-semibold tracking-wider flex items-center gap-1">
                    <Zap className="w-3 h-3" /> Oszczędność na prądzie
                  </div>
                  <div className="text-2xl font-bold text-accent mt-1">
                    {fmt(calc.energySaving)} zł
                    <span className="text-xs font-normal text-muted-foreground">/mies</span>
                  </div>
                  <div className="text-[10px] text-muted-foreground mt-1">
                    {fmt(calc.kWhMonth)} kWh przeniesionej energii
                  </div>
                </div>
              </TooltipTrigger>
              <TooltipContent className="max-w-sm text-xs leading-relaxed">
                <div className="font-semibold mb-1">Jak to liczymy:</div>
                Energia = {hoursPerMonth} h × {machinePowerKW} kW × {machines} szt = <b>{fmt(calc.kWhMonth)} kWh</b>.
                <br />Mocowa = {calc.mWhMonth.toFixed(2)} MWh × {capacityFee.rateMWh} zł/MWh = <b>{fmt(calc.capacitySaving)} zł</b>.
                <br />Taryfa = {fmt(calc.kWhMonth)} kWh × {tariffDelta.toFixed(2)} zł = <b>{fmt(calc.tariffSaving)} zł</b>.
              </TooltipContent>
            </Tooltip>

            {/* Dodatkowy koszt pracownika */}
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-4 cursor-help">
                  <div className="text-[10px] text-destructive uppercase font-semibold tracking-wider flex items-center gap-1">
                    <Users className="w-3 h-3" /> Dodatkowy koszt pracowniczy
                  </div>
                  <div className="text-2xl font-bold text-destructive mt-1">
                    {fmt(calc.extraCost)} zł
                    <span className="text-xs font-normal text-muted-foreground">/mies</span>
                  </div>
                  <div className="text-[10px] text-muted-foreground mt-1">
                    Dodatek: {calc.surchargePerH.toFixed(2)} zł/h × {workers} os × {hoursPerMonth} h
                  </div>
                </div>
              </TooltipTrigger>
              <TooltipContent className="max-w-sm text-xs leading-relaxed">
                <div className="font-semibold mb-1">{calc.cfg.label}:</div>
                {calc.cfg.hint}
                <br />Stawka dodatkowa = <b>{calc.surchargePerH.toFixed(2)} zł/h</b>.
                <br />+ narzut pracodawcy {Math.round(EMPLOYER_OVERHEAD * 100)}% (ZUS, FP, FGŚP).
                <br />To DELTA vs identyczna zmiana w dzień — pokazuje wyłącznie koszt „awaryjny”.
              </TooltipContent>
            </Tooltip>

            {/* Wynik netto */}
            <div
              className={`rounded-lg p-4 border ${
                positive
                  ? "bg-gradient-to-br from-accent/30 to-primary/20 border-accent/40"
                  : "bg-destructive/20 border-destructive/40"
              }`}
            >
              <div className="text-[10px] uppercase font-semibold tracking-wider flex items-center gap-1 text-foreground/80">
                {positive ? (
                  <TrendingUp className="w-3 h-3" />
                ) : (
                  <TrendingDown className="w-3 h-3" />
                )}
                Wynik netto firmy
              </div>
              <div
                className={`text-3xl font-bold mt-1 ${
                  positive ? "text-money" : "text-destructive"
                }`}
              >
                {positive ? "+" : ""}
                {fmt(calc.netGain)} zł
                <span className="text-xs font-normal text-muted-foreground">/mies</span>
              </div>
              <div className="text-[11px] text-muted-foreground mt-1">
                Rocznie: <b className={positive ? "text-money" : "text-destructive"}>{fmt(calc.annualGain)} zł</b>
                {" · "}ROI: <b>{calc.roiPerKWh.toFixed(3)} zł/kWh</b>
              </div>
            </div>
          </div>

          {/* OSTRZEŻENIA */}
          <div className="bg-warn/10 border border-warn/30 rounded-lg p-3 text-[11px] text-foreground space-y-1.5">
            <div className="flex items-center gap-1.5 font-semibold text-warn">
              <AlertTriangle className="w-3.5 h-3.5" /> Pamiętaj o ograniczeniach
            </div>
            <div>• Pracownik nocny przy pracach niebezpiecznych/wysiłkowych: max <b>8 h/dobę</b> (KP).</div>
            <div>• Niedziele „pracujące” dla handlu — sprawdź ustawę o ograniczeniu handlu.</div>
            <div>• Rotacja kadr i wyższa stawka podstawowa za nocki — często konieczna ponad minimum.</div>
            <div>• Przy automatyzacji (dużo kW, mało ludzi) zysk rośnie szybko — to słodki spot tej strategii.</div>
          </div>

          {/* CTA */}
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="text-[11px] text-muted-foreground">
              Całkowity koszt brutto pracowników (baza + dodatki + narzut):{" "}
              <b className="text-foreground">{fmt(calc.fullPayrollCost)} zł/mies</b>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setHoursPerMonth(100);
                setMachinePowerKW(30);
                setMachines(1);
                setWorkers(2);
                setHourlyRate(35);
                setTariffDelta(TARIFF_NIGHT_DELTA_PLN_PER_KWH_DEFAULT);
                setShift("night_weekday");
              }}
            >
              Reset symulacji
            </Button>
          </div>
        </CardContent>
      </Card>
    </TooltipProvider>
  );
}

function Field({
  label,
  suffix,
  children,
}: {
  label: string;
  suffix: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <Label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
        {label}
      </Label>
      <div className="relative mt-1">
        {children}
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground font-mono pointer-events-none">
          {suffix}
        </span>
      </div>
    </div>
  );
}
