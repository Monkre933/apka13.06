import { useMemo, useState } from "react";
import { ChevronDown, Crown, Info, ShieldCheck, TrendingDown, X } from "lucide-react";
import {
  TARIFFS,
  FEE_LABELS,
  compareAllTariffs,
  type TariffCostBreakdown,
  type TariffCode,
} from "@/lib/audit/tariffs";
import { annualElecKwh, fmtPLN, fmtNum, type AuditInput } from "@/lib/audit/engine";

const FEE_KEYS = [
  "energyCost",
  "distVarCost",
  "capacityCost",
  "qualityCost",
  "cogenCost",
  "ozeCost",
  "fixedNetworkCost",
  "subscriptionCost",
  "tradeFeeCost",
  "contractedPowerCost",
] as const;

export function TariffComparator({ input }: { input: AuditInput }) {
  const [contractedPower, setContractedPower] = useState(() => {
    // heurystyka: rachunek/100 ≈ moc umowna w kW
    return Math.max(6, Math.round(input.monthlyElecBillPLN / 110));
  });
  const [expanded, setExpanded] = useState<TariffCode | null>(null);

  const annualKwh = useMemo(() => annualElecKwh(input), [input]);

  const results = useMemo(
    () =>
      compareAllTariffs({
        annualKwh,
        nightSharePct: input.nightSharePct,
        contractedPower_kW: contractedPower,
      }),
    [annualKwh, input.nightSharePct, contractedPower],
  );

  const eligible = results.filter((r) => r.eligible);
  const best = eligible[0];
  const current = results.find((r) => r.code === input.currentTariff);
  const max = Math.max(...results.map((r) => r.totalAnnual));

  const savingsVsCurrent = current && best ? current.totalAnnual - best.totalAnnual : 0;

  return (
    <section id="taryfy" className="mt-20">
      <div className="flex flex-col items-center text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs text-primary">
          <TrendingDown className="h-3 w-3" /> Porównywarka taryf 2025
        </div>
        <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
          Sprawdź, która <span className="text-grad">taryfa</span> kosztuje Cię najmniej
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Porównujemy <strong>9 taryf</strong> G / C / B z rozbiciem na 10 składników opłat (energia, dystrybucja,
          moc, jakościowa, kogeneracyjna, OZE, abonament, handlowa, moc umowna).
        </p>
      </div>

      {/* Profil */}
      <div className="glass mt-8 rounded-2xl p-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <Stat label="Roczne zużycie" value={`${fmtNum(annualKwh)} kWh`} sub={`z rachunku ${fmtPLN(input.monthlyElecBillPLN)}/mc`} />
          <Stat label="Udział nocny" value={`${input.nightSharePct}%`} sub="z głównego formularza" />
          <div>
            <div className="mb-1 text-[11px] uppercase tracking-wide text-muted-foreground">Moc umowna [kW]</div>
            <input
              type="number"
              min={3}
              max={500}
              value={contractedPower}
              onChange={(e) => setContractedPower(Number(e.target.value) || 0)}
              className="w-full rounded-lg border border-border bg-background/50 px-3 py-2 text-sm focus:border-primary focus:outline-none"
            />
            <div className="mt-1 text-[10px] text-muted-foreground">Znajdziesz na fakturze (poz. „moc umowna").</div>
          </div>
        </div>
      </div>

      {/* Rekomendacja */}
      {best && (
        <div className="mt-4 overflow-hidden rounded-2xl border border-primary/40" style={{ background: "var(--gradient-brand)" }}>
          <div className="bg-background/85 p-5 backdrop-blur">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-2 rounded-full bg-primary/15 px-3 py-1 text-xs font-semibold text-primary">
                <Crown className="h-3.5 w-3.5" /> Najtańsza dla Twojego profilu
              </div>
              <div className="text-2xl font-bold">{best.def.label}</div>
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <Stat label="Roczny koszt" value={fmtPLN(best.totalAnnual)} sub={`${best.blendedPerKwh.toFixed(3)} zł/kWh blended`} />
              <Stat
                label="Obecna taryfa"
                value={current ? fmtPLN(current.totalAnnual) : "—"}
                sub={current ? `${current.def.code} • ${current.blendedPerKwh.toFixed(3)} zł/kWh` : ""}
              />
              <Stat
                label={savingsVsCurrent > 0 ? "Oszczędność / rok" : "Już masz najlepszą"}
                value={savingsVsCurrent > 0 ? fmtPLN(savingsVsCurrent) : "✓"}
                sub={savingsVsCurrent > 0 ? `${((savingsVsCurrent / (current?.totalAnnual || 1)) * 100).toFixed(1)}% niższy rachunek` : "Brak taniej alternatywy"}
                highlight={savingsVsCurrent > 0}
              />
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              <ShieldCheck className="mr-1 inline h-3 w-3 text-accent" />
              {best.def.description} Zmiana taryfy jest <strong>bezpłatna</strong>, wniosek do OSD rozpatrywany do 14 dni.
              Można ją zmieniać raz na 12 miesięcy.
            </p>
          </div>
        </div>
      )}

      {/* Ranking */}
      <div className="glass mt-6 overflow-hidden rounded-2xl">
        <div className="grid grid-cols-[1fr_auto_auto_auto] items-center gap-3 border-b border-border/60 px-4 py-3 text-[11px] uppercase tracking-wide text-muted-foreground">
          <div>Taryfa</div>
          <div className="hidden sm:block">zł/kWh</div>
          <div>Roczny koszt</div>
          <div className="w-6" />
        </div>
        <ul>
          {results.map((r, idx) => {
            const isCurrent = r.code === input.currentTariff;
            const isBest = best && r.code === best.code && r.eligible;
            const isOpen = expanded === r.code;
            const widthPct = max > 0 ? (r.totalAnnual / max) * 100 : 0;
            const delta = current ? r.totalAnnual - current.totalAnnual : 0;
            return (
              <li key={r.code} className={`border-b border-border/40 last:border-0 ${!r.eligible ? "opacity-50" : ""}`}>
                <button
                  onClick={() => setExpanded(isOpen ? null : r.code)}
                  className="grid w-full grid-cols-[1fr_auto_auto_auto] items-center gap-3 px-4 py-3 text-left transition hover:bg-secondary/40"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold">{r.def.code}</span>
                      {isBest && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-semibold text-primary">
                          <Crown className="h-3 w-3" /> NAJTAŃSZA
                        </span>
                      )}
                      {isCurrent && (
                        <span className="rounded-full border border-accent/50 bg-accent/10 px-2 py-0.5 text-[10px] font-semibold text-accent">
                          OBECNA
                        </span>
                      )}
                      {r.def.zones > 1 && (
                        <span className="rounded-full border border-border bg-secondary/40 px-2 py-0.5 text-[10px] text-muted-foreground">
                          {r.def.zones} strefy • {r.def.cheapHours}
                        </span>
                      )}
                      {!r.eligible && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-destructive/40 bg-destructive/10 px-2 py-0.5 text-[10px] text-destructive">
                          <X className="h-3 w-3" /> niedostępna
                        </span>
                      )}
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-secondary/40">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${widthPct}%`,
                          background: isBest ? "var(--gradient-brand)" : "color-mix(in oklab, var(--muted-foreground) 50%, transparent)",
                        }}
                      />
                    </div>
                  </div>
                  <div className="hidden text-right text-xs tabular-nums text-muted-foreground sm:block">
                    {r.blendedPerKwh.toFixed(3)}
                  </div>
                  <div className="text-right">
                    <div className="font-semibold tabular-nums">{fmtPLN(r.totalAnnual)}</div>
                    {current && r.code !== current.code && r.eligible && (
                      <div className={`text-[10px] tabular-nums ${delta < 0 ? "text-primary" : "text-muted-foreground"}`}>
                        {delta < 0 ? "−" : "+"}
                        {fmtPLN(Math.abs(delta))}
                      </div>
                    )}
                  </div>
                  <ChevronDown className={`h-4 w-4 text-muted-foreground transition ${isOpen ? "rotate-180" : ""}`} />
                </button>
                {isOpen && (
                  <div className="bg-background/40 px-4 pb-4 pt-1">
                    <p className="mb-3 text-xs text-muted-foreground">{r.def.description}</p>
                    {r.ineligibleReason && (
                      <div className="mb-3 rounded-lg border border-destructive/30 bg-destructive/10 p-2 text-xs text-destructive">
                        {r.ineligibleReason}
                      </div>
                    )}
                    <BreakdownTable b={r} />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      <p className="mt-3 flex items-start gap-2 text-[11px] text-muted-foreground">
        <Info className="mt-0.5 h-3 w-3 shrink-0" />
        Stawki uśrednione dla głównych OSD (PGE, Tauron, Enea, Energa) — Taryfa URE 2025, ceny netto.
        Twoja faktura może się różnić ±3% w zależności od dystrybutora.
      </p>
    </section>
  );
}

function BreakdownTable({ b }: { b: TariffCostBreakdown }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border/60">
      <table className="w-full text-xs">
        <thead className="bg-secondary/40 text-[10px] uppercase tracking-wide text-muted-foreground">
          <tr>
            <th className="px-3 py-2 text-left">Składnik</th>
            <th className="px-3 py-2 text-right">Rocznie</th>
            <th className="px-3 py-2 text-right">% rachunku</th>
            <th className="hidden px-3 py-2 text-right sm:table-cell">Stawka</th>
          </tr>
        </thead>
        <tbody>
          {FEE_KEYS.map((k) => {
            const value = b[k];
            const pct = b.totalAnnual > 0 ? (value / b.totalAnnual) * 100 : 0;
            const meta = FEE_LABELS[k];
            const rate = rateOf(k, b);
            if (value === 0) return null;
            return (
              <tr key={k} className="border-t border-border/40">
                <td className="px-3 py-2">
                  <div className="font-medium">{meta.label}</div>
                  <div className="text-[10px] text-muted-foreground">{meta.tooltip}</div>
                </td>
                <td className="px-3 py-2 text-right tabular-nums">{fmtPLN(value)}</td>
                <td className="px-3 py-2 text-right tabular-nums text-muted-foreground">{pct.toFixed(1)}%</td>
                <td className="hidden px-3 py-2 text-right tabular-nums text-muted-foreground sm:table-cell">{rate}</td>
              </tr>
            );
          })}
          <tr className="border-t border-border bg-secondary/30">
            <td className="px-3 py-2 font-semibold">RAZEM rocznie</td>
            <td className="px-3 py-2 text-right font-bold tabular-nums">{fmtPLN(b.totalAnnual)}</td>
            <td className="px-3 py-2 text-right text-muted-foreground">100%</td>
            <td className="hidden px-3 py-2 text-right font-semibold tabular-nums sm:table-cell">
              {b.blendedPerKwh.toFixed(3)} zł/kWh
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

function rateOf(key: (typeof FEE_KEYS)[number], b: TariffCostBreakdown): string {
  const d = b.def;
  switch (key) {
    case "energyCost":
      return d.zones === 1 ? `${d.energyDay.toFixed(2)} zł/kWh` : `${d.energyDay.toFixed(2)} / ${d.energyNight.toFixed(2)}`;
    case "distVarCost":
      return d.zones === 1 ? `${d.distVarDay.toFixed(2)} zł/kWh` : `${d.distVarDay.toFixed(2)} / ${d.distVarNight.toFixed(2)}`;
    case "qualityCost":
      return `${d.qualityFee.toFixed(4)} zł/kWh`;
    case "ozeCost":
      return `${d.ozeFee.toFixed(4)} zł/kWh`;
    case "cogenCost":
      return `${d.cogenFee.toFixed(5)} zł/kWh`;
    case "capacityCost":
      return `${d.capacityFeePerKwh.toFixed(4)} zł/kWh`;
    case "fixedNetworkCost":
      return `${d.fixedNetworkPerMonth.toFixed(2)} zł/mc`;
    case "subscriptionCost":
      return `${d.subscriptionPerMonth.toFixed(2)} zł/mc`;
    case "tradeFeeCost":
      return `${d.tradeFeePerMonth.toFixed(2)} zł/mc`;
    case "contractedPowerCost":
      return `${d.contractedPowerFee.toFixed(2)} zł/kW/mc`;
  }
}

function Stat({ label, value, sub, highlight }: { label: string; value: string; sub?: string; highlight?: boolean }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className={`mt-0.5 text-xl font-bold tabular-nums ${highlight ? "text-grad" : ""}`}>{value}</div>
      {sub && <div className="text-[10px] text-muted-foreground">{sub}</div>}
    </div>
  );
}

// Re-export for convenience
export { TARIFFS };
