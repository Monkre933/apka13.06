import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sparkles, Send, User2, Bot } from "lucide-react";
import type { TariffCode } from "@/data/osdTariffs";

interface AiAdvisorProps {
  currentTariff: TariffCode;
  bestTariff: TariffCode;
  savings: number;
  annualKWh: number;
  power: number;
  osd: string;
}

export function AiAdvisor({ currentTariff, bestTariff, savings, annualKWh, power, osd }: AiAdvisorProps) {
  const [messages, setMessages] = useState<{ role: "user" | "assistant"; content: string }[]>([
    {
      role: "assistant",
      content: `Cześć! Jestem Twoim doradcą energetycznym. Na podstawie analizy Twojego zużycia (${annualKWh.toLocaleString("pl-PL")} kWh/rok) i mocy umownej (${power} kW) u operatora ${osd}, mam kilka rekomendacji.`,
    },
  ]);

  const [input, setInput] = useState("");

  const generateRecommendation = (question: string) => {
    const lowerQuestion = question.toLowerCase();
    
    if (lowerQuestion.includes("taryfa") || lowerQuestion.includes("zmiana")) {
      return savings > 0
        ? `Zalecam zmianę taryfy z ${currentTariff} na ${bestTariff}. To przyniesie oszczędność ${savings.toLocaleString("pl-PL")} zł rocznie. Wniosek do OSD jest bezpłatny i można go złożyć online. Proces zmiany trwa zazwyczaj 2-4 tygodnie.`
        : `Twoja obecna taryfa ${currentTariff} jest już optymalna dla Twojego profilu zużycia. Nie ma sensu jej zmieniać.`;
    }
    
    if (lowerQuestion.includes("moc") || lowerQuestion.includes("umowna")) {
      return power < 30 && annualKWh > 100000
        ? `Przy Twoim zużyciu ${annualKWh.toLocaleString("pl-PL")} kWh/rok, moc umowna ${power} kW może być za niska. Rozważ zwiększenie do ${Math.ceil(annualKWh / 3000)} kW, aby uniknąć kar za przekroczenie mocy.`
        : `Moc umowna ${power} kW jest odpowiednia dla Twojego profilu zużycia.`;
    }
    
    if (lowerQuestion.includes("oszczędność") || lowerQuestion.includes("ile")) {
      return savings > 0
        ? `Potencjalna oszczędność wynosi ${savings.toLocaleString("pl-PL")} zł rocznie. To ${(savings / 12).toFixed(0)} zł miesięcznie. W perspektywie 5 lat to ${(savings * 5).toLocaleString("pl-PL")} zł.`
        : `Twoja obecna taryfa jest optymalna, więc nie ma potencjalnych oszczędności na zmianie taryfy.`;
    }
    
    if (lowerQuestion.includes("kiedy") || lowerQuestion.includes("termin")) {
      return `Najlepszy moment na zmianę taryfy to teraz. Wniosek można złożyć w dowolnym momencie, a zmiana nastąpi w pierwszym dniu kolejnego miesiąca po złożeniu wniosku.`;
    }
    
    if (lowerQuestion.includes("jak") || lowerQuestion.includes("proces")) {
      return `Proces zmiany taryfy: 1) Złóż wniosek online na stronie OSD lub w punkcie obsługi klienta. 2) Podaj dane techniczne (moc umowna, zużycie). 3) Poczekaj na decyzję (2-4 tygodnie). 4) Zmiana nastąpi automatycznie.`;
    }
    
    return `Na podstawie analizy Twojego profilu zużycia (${annualKWh.toLocaleString("pl-PL")} kWh/rok, moc ${power} kW), ${savings > 0 ? `zalecam zmianę taryfy na ${bestTariff} dla oszczędności ${savings.toLocaleString("pl-PL")} zł/rok` : `Twoja obecna taryfa ${currentTariff} jest optymalna`}. Czy masz inne pytania dotyczące optymalizacji kosztów energii?`;
  };

  const handleSend = () => {
    if (!input.trim()) return;
    
    const userMessage = input.trim();
    setMessages(prev => [...prev, { role: "user", content: userMessage }]);
    setInput("");
    
    setTimeout(() => {
      const response = generateRecommendation(userMessage);
      setMessages(prev => [...prev, { role: "assistant", content: response }]);
    }, 500);
  };

  const quickQuestions = [
    "Czy warto zmienić taryfę?",
    "Ile mogę zaoszczędzić?",
    "Kiedy najlepiej zmienić taryfę?",
    "Jak wygląda proces zmiany?",
  ];

  return (
    <Card className="bg-[var(--bg-2)]/90 border-[var(--line)]">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold text-[var(--text)] flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[var(--brand)]" />
          AI Doradca Energetyczny
        </CardTitle>
        <p className="-mt-2 text-[12px] text-[var(--text-3)]">
          Zadawaj pytania dotyczące optymalizacji kosztów energii
        </p>
      </CardHeader>
      <CardContent>
        <div className="mb-4 max-h-[300px] overflow-y-auto space-y-3">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              {msg.role === "assistant" && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-secondary/60 text-[var(--brand)]">
                  <Bot className="h-4 w-4" />
                </div>
              )}
              <div
                className={`max-w-[80%] rounded-lg px-3 py-2 text-sm ${
                  msg.role === "user"
                    ? "bg-[var(--brand)] text-white"
                    : "bg-[var(--bg-3)]/40 text-[var(--text)]"
                }`}
              >
                {msg.content}
              </div>
              {msg.role === "user" && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-secondary/60 text-[var(--brand)]">
                  <User2 className="h-4 w-4" />
                </div>
              )}
            </div>
          ))}
        </div>
        
        <div className="mb-3 flex flex-wrap gap-2">
          {quickQuestions.map((q, i) => (
            <Button
              key={i}
              variant="outline"
              size="sm"
              onClick={() => {
                setInput(q);
                handleSend();
              }}
              className="text-[10px] h-7 border-[var(--line)] bg-[var(--bg-3)]/40 text-[var(--text-2)] hover:bg-[var(--brand)]/10"
            >
              {q}
            </Button>
          ))}
        </div>

        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="Zadaj pytanie..."
            className="bg-[var(--bg-3)]/40 border-[var(--line)] text-[var(--text)] text-sm"
          />
          <Button
            onClick={handleSend}
            disabled={!input.trim()}
            className="bg-[var(--brand)] text-white hover:bg-[var(--brand)]/90"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
