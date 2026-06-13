import { useEffect, useState } from "react";
import { TrendingUp, TrendingDown } from "lucide-react";

interface MarketData {
  name: string;
  value: string;
  change: string;
  changePercent: string;
  trend: "up" | "down";
}

const DEFAULT_MARKET_DATA: MarketData[] = [
  { name: "TTF gaz", value: "37.8 €/MWh", change: "+4.2%", changePercent: "+4.2%", trend: "up" },
  { name: "Brent", value: "82.4 $/bbl", change: "+1.1%", changePercent: "+1.1%", trend: "up" },
  { name: "EUA CO₂", value: "71.2 €/t", change: "-0.6%", changePercent: "-0.6%", trend: "down" },
  { name: "Wiatr PL", value: "6.4 GW", change: "+18%", changePercent: "+18%", trend: "up" },
  { name: "PV PL (peak)", value: "4.1 GW", change: "-32.6%", changePercent: "-32.6%", trend: "down" },
];

// Funkcja do pobierania danych rynkowych z API
// TODO: Zaimplementować prawdziwe API dla każdego źródła danych
async function fetchMarketData(): Promise<MarketData[]> {
  try {
    // Przykładowe API - do zastąpienia prawdziwymi endpointami
    // TTF gaz: https://api.example.com/ttf
    // Brent: https://api.example.com/brent
    // EUA CO₂: https://api.example.com/eua
    // Wiatr PL: https://api.example.com/wind-pl
    // PV PL: https://api.example.com/pv-pl

    // Na razie zwracamy domyślne dane
    // W przyszłości tutaj będzie fetch do prawdziwych API
    return DEFAULT_MARKET_DATA;
  } catch (error) {
    console.error("Błąd pobierania danych rynkowych:", error);
    return DEFAULT_MARKET_DATA;
  }
}

export default function MarketTicker() {
  const [marketData, setMarketData] = useState<MarketData[]>(DEFAULT_MARKET_DATA);

  useEffect(() => {
    // Pobierz dane przy pierwszym renderze
    fetchMarketData().then(setMarketData);

    // Aktualizuj dane co 5 minut
    const dataInterval = setInterval(() => {
      fetchMarketData().then(setMarketData);
    }, 5 * 60 * 1000); // 5 minut

    return () => clearInterval(dataInterval);
  }, []);

  // Duplikujemy dane wystarczająco dużo razy, aby uniknąć pustego przebiegu
  const duplicatedData = [...marketData, ...marketData, ...marketData, ...marketData, ...marketData];

  return (
    <div className="bg-[var(--bg-2)]/90 border-b border-[var(--line)] overflow-hidden">
      <div className="flex items-center py-2 ticker">
        <div className="flex items-center gap-8 whitespace-nowrap">
          {duplicatedData.map((item, index) => (
            <div key={`${item.name}-${index}`} className="flex items-center gap-2 px-4">
              <span className="text-xs font-semibold text-[var(--text-2)]">{item.name}</span>
              <span className="text-xs font-bold text-[var(--text)]">{item.value}</span>
              <div className="flex items-center gap-1">
                {item.trend === "up" ? (
                  <TrendingUp className="w-3 h-3 text-[var(--good)]" />
                ) : (
                  <TrendingDown className="w-3 h-3 text-[var(--bad)]" />
                )}
                <span
                  className={`text-xs font-semibold ${
                    item.trend === "up" ? "text-[var(--good)]" : "text-[var(--bad)]"
                  }`}
                >
                  {item.change}
                </span>
              </div>
              <span className="text-[var(--line)]">·</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
