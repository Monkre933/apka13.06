import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { ArrowRight, Plus, Save, Trash2 } from "lucide-react";
import killBillLogo from "@/assets/kill-bill-logo.png.asset.json";
import { OSD_LIST, getAvailableTariffs, ensureAllowedTariff, type OsdCode, type TariffCode } from "@/data/osdTariffs";
import { useAuth } from "@/lib/auth";
import {
  deviceAnnualKWh,
  getUnit,
  getUserData,
  setUnit,
  setUserData,
  subscribeUserData,
  type AlwaysOnDevice,
  type UnitType,
  type UserData,
} from "@/lib/userData";

// Input liczbowy, który po focusie czyści placeholder "0" i pisze od lewej.
// Trzymamy tekstową reprezentację, by 0 nie blokowało wpisywania.
function NumberField({
  value,
  onChange,
  step = "any",
  placeholder = "",
  className = "",
}: {
  value: number;
  onChange: (n: number) => void;
  step?: string;
  placeholder?: string;
  className?: string;
}) {
  const [text, setText] = useState<string>(value ? String(value) : "");
  useEffect(() => {
    setText(value ? String(value) : "");
  }, [value]);
  return (
    <Input
      type="text"
      inputMode="decimal"
      value={text}
      placeholder={placeholder || "0"}
      onFocus={(e) => {
        // Cały tekst zaznaczony — pisanie zastępuje (np. 33 → wpisanie 4 = 4)
        e.currentTarget.select();
      }}
      onChange={(e) => {
        const raw = e.target.value.replace(",", ".").replace(/[^0-9.]/g, "");
        setText(raw);
        const n = Number(raw);
        onChange(Number.isFinite(n) ? n : 0);
      }}
      className={`bg-secondary border-border text-foreground text-left ${className}`}
      style={{ textAlign: "left" }}
    />
  );
}

function formatHour(h: number): string {
  const hh = Math.max(0, Math.min(24, Math.round(h)));
  return `${String(hh).padStart(2, "0")}:00`;
}

function HoursRange({
  label,
  value,
  onChange,
}: {
  label: string;
  value: { start: number; end: number };
  onChange: (v: { start: number; end: number }) => void;
}) {
  const v: [number, number] = [value.start, value.end];
  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between">
        <Label className="text-[11px] text-[var(--text-3)]">{label}</Label>
        <span className="text-xs font-medium tabular-nums text-[var(--brand)]">
          {formatHour(value.start)} – {formatHour(value.end)}
        </span>
      </div>
      <Slider
        value={v}
        onValueChange={(arr) => {
          const [a, b] = arr;
          if (a == null || b == null) return;
          const start = Math.min(a, b);
          const end = Math.max(a, b);
          onChange({ start, end });
        }}
        min={0}
        max={24}
        step={1}
      />
      <div className="flex justify-between text-[10px] text-[var(--text-3)] tabular-nums">
        <span>00:00</span>
        <span>06:00</span>
        <span>12:00</span>
        <span>18:00</span>
        <span>24:00</span>
      </div>
    </div>
  );
}

export function UserDataForm({ onComplete }: { onComplete: () => void }) {
  const [u, setU] = useState<UserData>(getUserData());
  const [unit, setUnitState] = useState<UnitType>(getUnit());
  const { isB2B } = useAuth();
  const segment = isB2B ? "business" as const : "residential" as const;
  const tariffOptions = getAvailableTariffs(u.osd as OsdCode, segment);

  // Jeżeli segment/OSD wykluczają obecną taryfę — wymuś dozwoloną (np. firma nie może mieć G11).
  useEffect(() => {
    const safe = ensureAllowedTariff(u.osd as OsdCode, segment, u.currentTariff as TariffCode);
    if (safe !== u.currentTariff) setU((prev) => ({ ...prev, currentTariff: safe }));
  }, [u.osd, segment]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => subscribeUserData(() => setUnitState(getUnit())), []);

  const annualDisplay =
    unit === "MWh" ? (u.annualKWh ? u.annualKWh / 1000 : 0) : u.annualKWh;

  const toggleUnit = () => {
    const next: UnitType = unit === "kWh" ? "MWh" : "kWh";
    setUnitState(next);
    setUnit(next); // notify globalnie
  };

  const addDevice = () => {
    const dev: AlwaysOnDevice = {
      id: crypto.randomUUID(),
      name: "",
      powerKW: 0,
    };
    setU({ ...u, alwaysOnDevices: [...u.alwaysOnDevices, dev] });
  };
  const updDevice = (id: string, patch: Partial<AlwaysOnDevice>) =>
    setU({
      ...u,
      alwaysOnDevices: u.alwaysOnDevices.map((d) =>
        d.id === id ? { ...d, ...patch } : d,
      ),
    });
  const rmDevice = (id: string) =>
    setU({ ...u, alwaysOnDevices: u.alwaysOnDevices.filter((d) => d.id !== id) });

  const handleSave = () => {
    setUserData(u);
    // ZAWSZE wywołaj onComplete – ojciec wymusi przeładowanie widoku
    onComplete();
  };

  return (
    <Card className="bg-[var(--bg-2)]/90 border-[var(--line)]">
      <CardHeader className="space-y-4">
        {/* LOGO zamiast tekstu Kill Bill */}
        <div className="flex justify-center">
          <img
            src={killBillLogo.url}
            alt="Kill Bill"
            className="w-full max-w-[520px] h-auto object-contain mix-blend-screen"
            style={{ filter: "drop-shadow(0 0 20px rgba(0,140,255,0.35))" }}
          />
        </div>
        <div className="text-center">
          <CardTitle className="text-xl text-[var(--text)]">Twoje dane energetyczne</CardTitle>
          <p className="text-sm text-[var(--text-3)] mt-1">
            Wprowadź swoje parametry — wszystkie ceny w PLN <span className="text-[var(--brand)] font-semibold">NETTO</span>.
          </p>
        </div>
        <div className="flex justify-end">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={toggleUnit}
            className="border-[var(--brand)] bg-[var(--brand)]/10 text-[var(--brand)] font-semibold"
          >
            Jednostka: {unit}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* OSD */}
        <div>
          <Label className="text-[10px] font-semibold text-[var(--text-2)] uppercase tracking-wider">
            Operator Systemu Dystrybucji (OSD)
          </Label>
          <select
            value={u.osd}
            onChange={(e) => setU({ ...u, osd: e.target.value })}
            className="w-full mt-1 bg-secondary border border-border text-foreground rounded-md px-3 py-2 text-sm"
          >
            {OSD_LIST.map((osd) => (
              <option key={osd.code} value={osd.code}>{osd.name}</option>
            ))}
          </select>
        </div>

        {/* Taryfa */}
        <div>
          <Label className="text-[10px] font-semibold text-[var(--text-2)] uppercase tracking-wider">
            Obecna taryfa
          </Label>
          <select
            value={u.currentTariff}
            onChange={(e) => setU({ ...u, currentTariff: e.target.value as TariffCode })}
            className="w-full mt-1 bg-secondary border border-border text-foreground rounded-md px-3 py-2 text-sm"
          >
            {tariffOptions.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>

        {/* Zużycie roczne */}
        <div>
          <Label className="text-[10px] font-semibold text-[var(--text-2)] uppercase tracking-wider">
            Zużycie roczne
          </Label>
          <div className="flex gap-2 mt-1">
            <NumberField
              value={annualDisplay}
              onChange={(n) => {
                const kwh = unit === "MWh" ? n * 1000 : n;
                setU({ ...u, annualKWh: kwh });
              }}
            />
            <span className="flex items-center text-[11px] text-[var(--text-3)] min-w-[64px]">
              {unit}/rok
            </span>
          </div>
        </div>

        {/* Cena energii NETTO */}
        <div>
          <Label className="text-[10px] font-semibold text-[var(--text-2)] uppercase tracking-wider">
            Cena energii na umowie (NETTO)
          </Label>
          <div className="flex gap-2 mt-1">
            <NumberField
              value={u.pricePerMWhNet}
              onChange={(n) => setU({ ...u, pricePerMWhNet: n })}
            />
            <span className="flex items-center text-[11px] text-[var(--text-3)] min-w-[64px]">
              zł/MWh
            </span>
          </div>
        </div>

        {/* Moc umowna */}
        <div>
          <Label className="text-[10px] font-semibold text-[var(--text-2)] uppercase tracking-wider">
            Moc umowna
          </Label>
          <div className="flex gap-2 mt-1">
            <NumberField value={u.power} onChange={(n) => setU({ ...u, power: n })} />
            <span className="flex items-center text-[11px] text-[var(--text-3)] min-w-[64px]">kW</span>
          </div>
        </div>

        {/* Okres umowy */}
        <div>
          <Label className="text-[10px] font-semibold text-[var(--text-2)] uppercase tracking-wider">
            Okres obowiązywania aktualnej umowy
          </Label>
          <div className="grid grid-cols-2 gap-2 mt-1">
            <div>
              <Label className="text-[10px] text-[var(--text-3)]">Od</Label>
              <Input
                type="date"
                value={u.contractStart}
                onChange={(e) => setU({ ...u, contractStart: e.target.value })}
                className="bg-secondary border-border text-foreground"
              />
            </div>
            <div>
              <Label className="text-[10px] text-[var(--text-3)]">Do</Label>
              <Input
                type="date"
                value={u.contractEnd}
                onChange={(e) => setU({ ...u, contractEnd: e.target.value })}
                className="bg-secondary border-border text-foreground"
              />
            </div>
          </div>
        </div>

        {/* Profil zużycia – godziny pracy */}
        <div className="space-y-4 pt-2 border-t border-[var(--line)]">
          <Label className="text-[10px] font-semibold text-[var(--text-2)] uppercase tracking-wider">
            Profil zużycia (godziny pracy obiektu)
          </Label>
          <HoursRange
            label="Zużycie w godzinach pracy obiektu"
            value={u.workHours}
            onChange={(v) => setU({ ...u, workHours: v })}
          />
          <HoursRange
            label="Weekend — Sobota — godziny pracy zakładu"
            value={u.satHours}
            onChange={(v) => setU({ ...u, satHours: v })}
          />
          <HoursRange
            label="Weekend — Niedziela — godziny pracy zakładu"
            value={u.sunHours}
            onChange={(v) => setU({ ...u, sunHours: v })}
          />
        </div>

        {/* Urządzenia 24/7 */}
        <div className="space-y-3 pt-2 border-t border-[var(--line)]">
          <div>
            <Label className="text-[10px] font-semibold text-[var(--text-2)] uppercase tracking-wider">
              Urządzenia pracujące całą dobę
            </Label>
            <p className="text-[11px] text-[var(--text-3)] mt-1">
              Dodaj wszystkie urządzenia i ich parametry (np. lodówki, chłodnie, monitoring, klimatyzacja, ogrzewanie).
              System policzy zużycie roczne i procent udziału w Twoim całkowitym zużyciu.
            </p>
          </div>

          <div className="space-y-2">
            {u.alwaysOnDevices.map((d) => {
              const annKwh = deviceAnnualKWh(d.powerKW);
              const annDisp = unit === "MWh" ? annKwh / 1000 : annKwh;
              const pct =
                u.annualKWh > 0 ? (annKwh / u.annualKWh) * 100 : 0;
              return (
                <div
                  key={d.id}
                  className="grid grid-cols-[1fr,120px,auto] gap-2 items-center bg-[var(--bg-3)]/40 border border-[var(--line)] rounded-md p-2"
                >
                  <Input
                    type="text"
                    placeholder="Nazwa / model urządzenia"
                    value={d.name}
                    onChange={(e) => updDevice(d.id, { name: e.target.value })}
                    className="bg-secondary border-border text-foreground"
                  />
                  <div className="flex items-center gap-1">
                    <NumberField
                      value={d.powerKW}
                      onChange={(n) => updDevice(d.id, { powerKW: n })}
                    />
                    <span className="text-[10px] text-[var(--text-3)]">kW</span>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => rmDevice(d.id)}
                    className="text-[var(--text-3)] hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                  <div className="col-span-3 text-[11px] text-[var(--text-3)] tabular-nums">
                    Szac. zużycie: <span className="text-[var(--text)] font-medium">{annDisp.toFixed(2)} {unit}/rok</span>
                    {u.annualKWh > 0 && (
                      <> · Udział: <span className="text-[var(--brand)] font-medium">{pct.toFixed(1)}%</span> rocznego zużycia</>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={addDevice}
            className="w-full border-dashed border-[var(--brand)]/50 text-[var(--brand)] hover:bg-[var(--brand)]/10"
          >
            <Plus className="mr-2 h-4 w-4" /> Dodaj urządzenie
          </Button>
        </div>

        <Button
          onClick={handleSave}
          className="w-full h-12 text-base bg-[var(--brand)] hover:bg-[var(--brand)]/90"
        >
          <Save className="mr-2 h-5 w-5" />
          Zapisz i przejdź dalej <ArrowRight className="ml-2 h-5 w-5" />
        </Button>
      </CardContent>
    </Card>
  );
}
