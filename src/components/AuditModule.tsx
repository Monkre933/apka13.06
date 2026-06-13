import { useState, useMemo } from "react";
import { AuditForm } from "@/components/audit/AuditForm";
import { SavingsPanel } from "@/components/audit/SavingsPanel";
import { TariffComparator } from "@/components/audit/TariffComparator";
import { defaultInput, runAudit, type AuditInput } from "@/lib/audit/engine";

export default function AuditModule() {
  const [input, setInput] = useState(() => defaultInput("office"));
  const result = useMemo(() => runAudit(input), [input]);

  return (
    <div className="space-y-6">

      {/* Main content */}
      <div className="grid gap-6 lg:grid-cols-[1fr_440px]">
        <section>
          <AuditForm value={input} onChange={setInput} />
        </section>
        <aside className="lg:sticky lg:top-6 lg:self-start">
          <SavingsPanel result={result} />
        </aside>
      </div>

      {/* Tariff Comparator */}
      <TariffComparator input={input} />
    </div>
  );
}
