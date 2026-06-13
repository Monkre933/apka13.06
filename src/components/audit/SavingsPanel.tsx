import { AnimatedNumber } from "./AnimatedNumber";
import type { AuditResult, ModuleResult } from "@/lib/audit/engine";
import { fmtNum, fmtPLN } from "@/lib/audit/engine";
import { ArrowRight, Leaf, TrendingDown, Wallet } from "lucide-react";

export function SavingsPanel({ result }: { result: AuditResult }) {
  const sorted = [...result.modules].sort((a, b) => b.annualSavingsPLN - a.annualSavingsPLN);
  const active = sorted.filter((m) => m.annualSavingsPLN > 0);

  return (
    <div className="space-y-4">
      {/* Hero number */}
      <div className="glass ring-glow relative overflow-hidden rounded-2xl p-6">
        <div className="absolute inset-0 grid-bg opacity-40" />
        <div className="relative">
          <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground">
            <span className="inline-block h-1.5 w-1.5 animate-pulse-glow rounded-full bg-accent" />
            Roczna oszczędność
          </div>
          <div className="mt-2 text-5xl font-bold tracking-tight text-money sm:text-6xl">
            <AnimatedNumber value={result.totalAnnualSavings} format={fmtPLN} />
          </div>
          <div className="mt-1 text-sm text-muted-foreground">
            to <span className="font-semibold text-accent"><AnimatedNumber value={result.savingsPct} format={(n) => n.toFixed(1) + "%"} /></span>{" "}
            obecnych rachunków •{" "}
            <AnimatedNumber value={result.totalAnnualSavings / 12} format={fmtPLN} /> / mies.
          </div>

          <div className="mt-5 grid grid-cols-3 gap-3 text-left">
            <Stat
              icon={<Wallet className="h-3.5 w-3.5" />}
              label="Inwestycja"
              value={fmtPLN(result.totalInvestment)}
              sub={result.blendedPaybackYears > 0 ? `zwrot ${result.blendedPaybackYears.toFixed(1)} lat` : "—"}
            />
            <Stat
              icon={<TrendingDown className="h-3.5 w-3.5" />}
              label="Mniej energii"
              value={fmtNum(result.totalKwhSaved) + " kWh"}
              sub="rocznie"
            />
            <Stat
              icon={<Leaf className="h-3.5 w-3.5 text-accent" />}
              label="Mniej CO₂"
              value={fmtNum(result.totalCO2Saved / 1000, 1) + " t"}
              sub={"= " + fmtNum(result.totalCO2Saved / 21) + " drzew"}
            />
          </div>

          {/* Spending bar */}
          <div className="mt-5 space-y-2">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Teraz: {fmtPLN(result.currentAnnualSpend)}/rok</span>
              <span>Po wdrożeniu: <span className="text-accent font-medium">{fmtPLN(result.newAnnualSpend)}/rok</span></span>
            </div>
            <div className="relative h-2 overflow-hidden rounded-full bg-secondary">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: `${Math.min(100, (result.newAnnualSpend / Math.max(1, result.currentAnnualSpend)) * 100)}%`,
                  background: "var(--gradient-money)",
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Modules list */}
      <div className="space-y-2">
        <div className="px-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Plan oszczędności ({active.length})
        </div>
        {sorted.map((m) => (
          <ModuleCard key={m.id} m={m} maxSavings={sorted[0]?.annualSavingsPLN || 1} />
        ))}
      </div>
    </div>
  );
}

function Stat({ icon, label, value, sub }: { icon: React.ReactNode; label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-xl border border-border bg-secondary/30 p-3">
      <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-muted-foreground">
        {icon}
        {label}
      </div>
      <div className="mt-1 text-base font-semibold text-foreground tabular-nums">{value}</div>
      {sub && <div className="text-[10px] text-muted-foreground">{sub}</div>}
    </div>
  );
}

function ModuleCard({ m, maxSavings }: { m: ModuleResult; maxSavings: number }) {
  const inactive = m.annualSavingsPLN <= 0;
  const pct = (m.annualSavingsPLN / maxSavings) * 100;
  const difficulty = ["Łatwe", "Średnie", "Trudne"][m.difficulty - 1];

  return (
    <div className={`glass group relative overflow-hidden rounded-xl p-4 transition-all ${inactive ? "opacity-50" : "hover:border-primary/40"}`}>
      {!inactive && (
        <div
          className="absolute inset-y-0 left-0 -z-0 transition-all"
          style={{
            width: `${pct}%`,
            background: "linear-gradient(90deg, oklch(0.82 0.19 155 / 0.10), transparent)",
          }}
        />
      )}
      <div className="relative flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h4 className="truncate text-sm font-semibold text-foreground">{m.title}</h4>
            <span className="rounded-full border border-border px-1.5 py-0.5 text-[10px] text-muted-foreground">
              {difficulty}
            </span>
          </div>
          <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{m.why}</p>
          {!inactive && m.action && (
            <p className="mt-2 flex items-center gap-1 text-[11px] text-primary">
              <ArrowRight className="h-3 w-3" />
              {m.action}
            </p>
          )}
        </div>
        <div className="shrink-0 text-right">
          <div className={`text-base font-bold tabular-nums ${inactive ? "text-muted-foreground" : "text-money"}`}>
            {inactive ? "—" : fmtPLN(m.annualSavingsPLN)}
          </div>
          <div className="text-[10px] text-muted-foreground">/ rok</div>
          {m.investmentPLN > 0 && !inactive && (
            <div className="mt-1 text-[10px] text-muted-foreground">
              inwest. {fmtPLN(m.investmentPLN)}
              <br />zwrot {m.paybackYears.toFixed(1)} lat
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
