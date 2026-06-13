import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { History, TrendingUp, TrendingDown, Calendar } from "lucide-react";
import type { TariffCode } from "@/data/osdTariffs";

interface TariffChange {
  id: string;
  date: string;
  fromTariff: TariffCode;
  toTariff: TariffCode;
  savings: number;
  reason: string;
}

export function TariffHistory() {
  const [history, setHistory] = useState<TariffChange[]>([
    {
      id: "1",
      date: "2024-06-15",
      fromTariff: "C11",
      toTariff: "C12a",
      savings: 2500,
      reason: "Zwiększenie zużycia w godzinach pozaszczytowych",
    },
    {
      id: "2",
      date: "2023-03-10",
      fromTariff: "C21",
      toTariff: "C22a",
      savings: 4200,
      reason: "Optymalizacja profilu zużycia",
    },
  ]);

  const addChange = () => {
    const newChange: TariffChange = {
      id: (history.length + 1).toString(),
      date: new Date().toISOString().split("T")[0],
      fromTariff: "C11",
      toTariff: "C12a",
      savings: 0,
      reason: "Nowa zmiana",
    };
    setHistory([...history, newChange]);
  };

  const totalSavings = history.reduce((sum, h) => sum + h.savings, 0);

  return (
    <Card className="bg-[var(--bg-2)]/90 border-[var(--line)]">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold text-[var(--text)] flex items-center gap-2">
            <History className="w-4 h-4 text-[var(--brand)]" />
            Historia zmian taryf
          </CardTitle>
          <Button
            onClick={addChange}
            variant="outline"
            size="sm"
            className="text-[10px] h-7 border-[var(--line)] bg-[var(--bg-3)]/40 text-[var(--text-2)] hover:bg-[var(--brand)]/10"
          >
            + Dodaj zmianę
          </Button>
        </div>
        <p className="-mt-2 text-[12px] text-[var(--text-3)]">
          Śledź historię zmian taryf i oszczędności
        </p>
      </CardHeader>
      <CardContent>
        <div className="mb-4 grid gap-3 rounded-xl border border-[var(--line)] bg-[var(--bg-3)]/40 p-4 md:grid-cols-2">
          <div>
            <div className="text-[10px] uppercase text-[var(--text-3)]">Całkowite oszczędności</div>
            <div className="text-2xl font-bold text-[var(--good)]">{totalSavings.toLocaleString("pl-PL")} zł</div>
          </div>
          <div>
            <div className="text-[10px] uppercase text-[var(--text-3)]">Liczba zmian</div>
            <div className="text-2xl font-bold text-[var(--text)]">{history.length}</div>
          </div>
        </div>

        <div className="space-y-3">
          {history.map((change) => (
            <div
              key={change.id}
              className="flex items-center justify-between gap-4 rounded-xl border border-[var(--line)] bg-[var(--bg-3)]/40 p-4"
            >
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-lg bg-secondary/60 text-[var(--brand)]">
                  <Calendar className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-semibold">{change.date}</div>
                  <div className="text-xs text-[var(--text-3)]">
                    {change.fromTariff} → {change.toTariff}
                  </div>
                  <div className="text-[10px] text-[var(--text-3)] mt-0.5">{change.reason}</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {change.savings > 0 ? (
                  <div className="flex items-center gap-1 rounded-full bg-[var(--good)]/15 px-3 py-1 text-[10px] font-semibold text-[var(--good)]">
                    <TrendingDown className="h-3 w-3" />
                    {change.savings.toLocaleString("pl-PL")} zł
                  </div>
                ) : (
                  <div className="flex items-center gap-1 rounded-full bg-[var(--warn)]/15 px-3 py-1 text-[10px] font-semibold text-[var(--warn)]">
                    <TrendingUp className="h-3 w-3" />
                    0 zł
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {history.length === 0 && (
          <div className="text-center py-8 text-[var(--text-3)]">
            <History className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Brak historii zmian taryf</p>
            <p className="text-xs">Dodaj pierwszą zmianę, aby śledzić oszczędności</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
