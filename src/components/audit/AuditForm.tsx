import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { AuditInput, BusinessType, Tariff } from "@/lib/audit/engine";
import { PRESETS, defaultInput } from "@/lib/audit/engine";
import { Building2, Flame, Lightbulb, Zap } from "lucide-react";

interface Props {
  value: AuditInput;
  onChange: (v: AuditInput) => void;
}

export function AuditForm({ value, onChange }: Props) {
  const set = <K extends keyof AuditInput>(k: K, v: AuditInput[K]) =>
    onChange({ ...value, [k]: v });

  const applyPreset = (t: BusinessType) => {
    onChange({ ...defaultInput(t) });
  };

  return (
    <div className="space-y-6">
      {/* Business presets */}
      <Section icon={<Building2 className="h-4 w-4" />} title="Twoja firma" subtitle="Zacznij od typu — uzupełnimy wartości startowe.">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {(Object.keys(PRESETS) as BusinessType[]).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => applyPreset(k)}
              className={`rounded-lg border px-3 py-2 text-xs font-medium transition-all ${
                value.businessType === k
                  ? "border-primary bg-primary/20 text-primary ring-glow"
                  : "border-border bg-secondary/30 text-muted-foreground hover:border-primary/50 hover:text-foreground"
              }`}
            >
              {PRESETS[k].label}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3 pt-3 sm:grid-cols-3">
          <Field label="Powierzchnia (m²)">
            <Input type="number" value={value.area_m2} onChange={(e) => set("area_m2", +e.target.value)} />
          </Field>
          <Field label="Pracownicy">
            <Input type="number" value={value.employees} onChange={(e) => set("employees", +e.target.value)} />
          </Field>
          <Field label="Godziny pracy / tydz.">
            <Input type="number" value={value.openHoursPerWeek} onChange={(e) => set("openHoursPerWeek", +e.target.value)} />
          </Field>
        </div>
      </Section>

      {/* Electricity */}
      <Section icon={<Zap className="h-4 w-4 text-primary" />} title="Energia elektryczna" subtitle="Wszystkie obliczenia opierają się na tej sekcji.">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Field label="Rachunek za prąd (zł / mies.)">
            <Input type="number" value={value.monthlyElecBillPLN} onChange={(e) => set("monthlyElecBillPLN", +e.target.value)} />
          </Field>
          <Field label="Cena prądu (zł / kWh)">
            <Input type="number" step="0.01" value={value.elecPricePerKwh} onChange={(e) => set("elecPricePerKwh", +e.target.value)} />
          </Field>
          <Field label="Taryfa">
            <Select value={value.currentTariff} onValueChange={(v) => set("currentTariff", v as Tariff)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {(["G11","G12","C11","C12a","C12b","B23"] as Tariff[]).map((t) => (
                  <SelectItem key={t} value={t}>{t}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Field label="Zużycie roczne (kWh)">
            <Input type="number" value={value.annualElecKwh || ""} onChange={(e) => set("annualElecKwh", +e.target.value || undefined)} placeholder="Opcjonalne" />
          </Field>
        </div>
        <SliderField
          label="Udział zużycia w godz. 22:00–06:00"
          value={value.nightSharePct}
          onChange={(v) => set("nightSharePct", v)}
          max={100}
          unit="%"
        />
        <SliderField
          label="Standby / urządzenia w czuwaniu"
          value={value.standbyHoursPerDay}
          onChange={(v) => set("standbyHoursPerDay", v)}
          max={24}
          unit=" h/doba"
        />
      </Section>

      {/* Heating */}
      <Section icon={<Flame className="h-4 w-4 text-warn" />} title="Ogrzewanie i gaz">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Field label="Źródło ciepła">
            <Select value={value.heatingSource} onValueChange={(v) => set("heatingSource", v as AuditInput["heatingSource"])}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="gas">Gaz ziemny</SelectItem>
                <SelectItem value="electric">Elektryczne</SelectItem>
                <SelectItem value="coal">Węgiel</SelectItem>
                <SelectItem value="district">Sieć ciepłownicza</SelectItem>
                <SelectItem value="oil">Olej opałowy</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <Field label="Rachunek za gaz (zł / mies.)">
            <Input type="number" value={value.monthlyGasBillPLN} onChange={(e) => set("monthlyGasBillPLN", +e.target.value)} />
          </Field>
          <Field label="Cena gazu (zł / kWh)">
            <Input type="number" step="0.01" value={value.gasPricePerKwh} onChange={(e) => set("gasPricePerKwh", +e.target.value)} />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Field label="Zużycie roczne gazu (kWh)">
            <Input type="number" value={value.annualGasKwh || ""} onChange={(e) => set("annualGasKwh", +e.target.value || undefined)} placeholder="Opcjonalne" />
          </Field>
        </div>
        <Field label="Izolacja budynku">
          <Select value={value.insulationLevel} onValueChange={(v) => set("insulationLevel", v as AuditInput["insulationLevel"])}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="poor">Słaba (przed 1995)</SelectItem>
              <SelectItem value="average">Średnia (1995–2015)</SelectItem>
              <SelectItem value="good">Dobra (po 2015)</SelectItem>
            </SelectContent>
          </Select>
        </Field>
      </Section>

      {/* Building & infrastructure */}
      <Section icon={<Lightbulb className="h-4 w-4 text-accent" />} title="Budynek i instalacje">
        <SliderField
          label="Udział oświetlenia LED"
          value={value.ledSharePct}
          onChange={(v) => set("ledSharePct", v)}
          max={100}
          unit="%"
        />
        <Field label="Powierzchnia dachu nadająca się pod PV (m²)">
          <Input type="number" value={value.roofArea_m2} onChange={(e) => set("roofArea_m2", +e.target.value)} />
        </Field>
        <div className="flex flex-col gap-3 sm:flex-row">
          <ToggleField
            label="Mam już fotowoltaikę"
            checked={value.hasPV}
            onChange={(v) => set("hasPV", v)}
          />
          <ToggleField
            label="Opłata za moc bierną na fakturze"
            checked={value.hasReactivePenalty}
            onChange={(v) => set("hasReactivePenalty", v)}
          />
        </div>
      </Section>
    </div>
  );
}

function Section({
  icon,
  title,
  subtitle,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="glass rounded-2xl p-5">
      <div className="mb-4 flex items-start gap-3">
        <div className="grid h-8 w-8 place-items-center rounded-lg bg-secondary/60">{icon}</div>
        <div>
          <h3 className="text-sm font-semibold text-foreground">{title}</h3>
          {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
        </div>
      </div>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}

function SliderField({
  label,
  value,
  onChange,
  max,
  unit,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  max: number;
  unit: string;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label className="text-xs text-muted-foreground">{label}</Label>
        <span className="text-xs font-medium text-foreground tabular-nums">
          {value}
          {unit}
        </span>
      </div>
      <Slider value={[value]} onValueChange={(v) => onChange(v[0])} min={0} max={max} step={1} />
    </div>
  );
}

function ToggleField({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex flex-1 cursor-pointer items-center justify-between rounded-lg border border-border bg-secondary/30 px-3 py-2.5">
      <span className="text-xs text-foreground">{label}</span>
      <Switch checked={checked} onCheckedChange={onChange} />
    </label>
  );
}
